// @ottili/contracts-core — the Cloud control plane contract surface.
//
// Blueprint chapters 61-63, 69 and 87. These predicates decide four things and nothing else:
// whether a workload may be placed, whether a release may be admitted into an environment,
// whether what is running is healthy, and what a rollback would restore.
//
// The one thing worth reading twice is `verificationVerdict`. It takes objectives, journeys and
// an observation count, and it has no parameter through which a pipeline result could arrive.
// That is deliberate: chapter 87's gate reads "SLI-based status reacts correctly to real journey
// and dependency failures and ignores mere CI green signals", and the only way to make that
// enforceable rather than aspirational is to give the function no way to hear about CI. A
// deployment that ran a green workflow and measured nothing is `unknown`, and `unknown` never
// promotes.

import { CLOUD_V2_SCHEMA } from './generated/schemas.js';
import type {
  CloudCanaryDecision,
  CloudCohort,
  CloudDeploymentReceipt,
  CloudDeploymentState,
  CloudLeaseState,
  CloudEvidenceBundle,
  CloudMount,
  CloudRegionQuota,
  CloudReleaseBinding,
  CloudRollbackManifest,
  CloudStatusInput,
  CloudVerificationVerdict,
  CloudWorkloadSpec,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Cloud,
  CloudCanaryDecision,
  CloudCohort,
  CloudDeployment,
  CloudDeploymentPlan,
  CloudDeploymentReceipt,
  CloudDeploymentState,
  CloudEnvironment,
  CloudEnvironmentKind,
  CloudEnvironmentRevision,
  CloudEvidenceBundle,
  CloudFleetEvent,
  CloudMount,
  CloudMountKind,
  CloudRegionQuota,
  CloudReleaseBinding,
  CloudRollbackManifest,
  CloudStatusInput,
  CloudVerificationVerdict,
  CloudWorkloadSpec,
} from './generated/types.js';

export const CLOUD_WIRE_TAG = 'ottili.cloud/v2' as const;

export const ENVIRONMENT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'environment');
export const ENVIRONMENT_REVISION_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'environmentRevision');
export const RELEASE_BINDING_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'releaseBinding');
export const WORKLOAD_SPEC_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'workloadSpec');
export const DEPLOYMENT_PLAN_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'deploymentPlan');
export const DEPLOYMENT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'deployment');
export const VERIFICATION_VERDICT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'verificationVerdict');
export const CANARY_DECISION_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'canaryDecision');
export const ROLLBACK_MANIFEST_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'rollbackManifest');
export const DEPLOYMENT_RECEIPT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'deploymentReceipt');
export const FLEET_EVENT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'fleetEvent');
export const STATUS_INPUT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'statusInput');
export const EVIDENCE_BUNDLE_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'evidenceBundle');
export const REGION_QUOTA_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'regionQuota');

export function validateWorkloadSpec(value: unknown): readonly SchemaViolation[] {
  return validate(WORKLOAD_SPEC_SCHEMA, value);
}

export function validateDeploymentPlan(value: unknown): readonly SchemaViolation[] {
  return validate(DEPLOYMENT_PLAN_SCHEMA, value);
}

// ------------------------------------------------------------------------------ placement

/**
 * The mount shapes a target-path workload may never carry.
 *
 * Item 9 of the milestone names four; `host_path` is here as well, because a host path is the
 * general case the other four are instances of, and allowing the general case while refusing
 * four specific spellings of it is not a rule, it is a spelling test.
 */
export const FORBIDDEN_MOUNT_KINDS = Object.freeze([
  'repository',
  'docker_socket',
  'host_ssh',
  'mutable_checkout',
  'host_path',
] as const);

export type MountFinding = {
  readonly kind: string;
  readonly target_path: string;
  readonly reason_code:
    | 'repository_mount'
    | 'docker_socket_mount'
    | 'host_ssh_mount'
    | 'mutable_checkout_mount'
    | 'host_path_mount'
    | 'writable_artifact_mount';
};

const MOUNT_REASON: Readonly<Record<string, MountFinding['reason_code']>> = {
  repository: 'repository_mount',
  docker_socket: 'docker_socket_mount',
  host_ssh: 'host_ssh_mount',
  mutable_checkout: 'mutable_checkout_mount',
  host_path: 'host_path_mount',
};

/**
 * Every forbidden mount on a workload, named.
 *
 * A boolean would be cheaper and useless: an operator who is told "this workload has a forbidden
 * mount" has to go and find it, and the one thing an operator is short of during a failed deploy
 * is time. An artifact mount that is writable is also a finding — an immutable digest mounted
 * read-write is a mutable checkout wearing a different label.
 */
export function mountFindings(mounts: readonly CloudMount[]): readonly MountFinding[] {
  const findings: MountFinding[] = [];
  for (const mount of mounts) {
    const reason = MOUNT_REASON[mount.kind];
    if (reason !== undefined) {
      findings.push(
        Object.freeze({ kind: mount.kind, target_path: mount.target_path, reason_code: reason }),
      );
      continue;
    }
    if (mount.kind === 'artifact' && !mount.read_only) {
      findings.push(
        Object.freeze({
          kind: mount.kind,
          target_path: mount.target_path,
          reason_code: 'writable_artifact_mount' as const,
        }),
      );
    }
  }
  return Object.freeze(findings);
}

export type WorkloadFinding = {
  readonly workload: string;
  readonly reason_code:
    | MountFinding['reason_code']
    | 'mutable_image_reference'
    | 'egress_wildcard'
    | 'credential_lifetime_unbounded'
    | 'region_mismatch'
    | 'unknown_dependency';
  readonly detail: string;
};

/** The largest credential lifetime a workload may ask for. Chapter 62: credentials are short-lived. */
export const MAX_CREDENTIAL_TTL_SECONDS = 3600;

/**
 * Everything wrong with one workload, as a list rather than the first thing found.
 *
 * Returning early on the first finding makes a fix-and-rerun loop as long as the number of
 * defects, which is how a deploy gate becomes something people route around.
 */
export function workloadFindings(
  workload: CloudWorkloadSpec,
  context: { readonly environmentRegion: string; readonly names?: readonly string[] } = {
    environmentRegion: workload.region,
  },
): readonly WorkloadFinding[] {
  const findings: WorkloadFinding[] = [];
  const add = (reason: WorkloadFinding['reason_code'], detail: string): void => {
    findings.push(Object.freeze({ workload: workload.name, reason_code: reason, detail }));
  };

  for (const finding of mountFindings(workload.mounts)) {
    add(finding.reason_code, `${finding.kind} at ${finding.target_path}`);
  }
  if (!/@sha256:[0-9a-f]{64}$/.test(workload.image)) {
    add('mutable_image_reference', workload.image);
  }
  for (const host of workload.egress_hosts) {
    if (host === '*' || host.startsWith('*')) add('egress_wildcard', host);
  }
  if (workload.credential_ttl_seconds > MAX_CREDENTIAL_TTL_SECONDS) {
    add('credential_lifetime_unbounded', `${workload.credential_ttl_seconds}s`);
  }
  if (workload.region !== context.environmentRegion) {
    add('region_mismatch', `${workload.region} != ${context.environmentRegion}`);
  }
  if (context.names !== undefined) {
    for (const dependency of workload.depends_on ?? []) {
      if (!context.names.includes(dependency)) add('unknown_dependency', dependency);
    }
  }
  return Object.freeze(findings);
}

export type QuotaVerdict = {
  readonly within: boolean;
  readonly reason_code:
    | 'within_quota'
    | 'workload_count_exceeded'
    | 'replica_count_exceeded'
    | 'cpu_exceeded'
    | 'memory_exceeded'
    | 'no_quota';
  readonly requested: Readonly<Record<string, number>>;
};

/**
 * Whether a set of workloads fits the company's quota in one region.
 *
 * A missing quota is `no_quota` and refuses. Treating an absent quota as unlimited is how one
 * company's misconfigured autoscaler takes the region, and "we had not got round to setting a
 * quota for them yet" is not a thing anyone wants to say afterwards.
 */
export function quotaVerdict(
  workloads: readonly CloudWorkloadSpec[],
  quota: CloudRegionQuota | null,
): QuotaVerdict {
  const requested = Object.freeze({
    workloads: workloads.length,
    replicas: workloads.reduce((sum, w) => sum + w.replicas, 0),
    cpu_millis: workloads.reduce((sum, w) => sum + w.resources.cpu_millis * w.replicas, 0),
    memory_mib: workloads.reduce((sum, w) => sum + w.resources.memory_mib * w.replicas, 0),
  });
  const answer = (within: boolean, reason: QuotaVerdict['reason_code']): QuotaVerdict =>
    Object.freeze({ within, reason_code: reason, requested });

  if (quota === null) return answer(false, 'no_quota');
  if (requested.workloads > quota.max_workloads) return answer(false, 'workload_count_exceeded');
  if (requested.replicas > quota.max_replicas) return answer(false, 'replica_count_exceeded');
  if (requested.cpu_millis > quota.max_cpu_millis) return answer(false, 'cpu_exceeded');
  if (requested.memory_mib > quota.max_memory_mib) return answer(false, 'memory_exceeded');
  return answer(true, 'within_quota');
}

// -------------------------------------------------------------------------------- admission

export type ReleaseAdmission = {
  readonly admitted: boolean;
  readonly reason_code:
    | 'admitted'
    | 'signature_invalid'
    | 'manifest_digest_mismatch'
    | 'mutable_artifact'
    | 'stale_environment_revision'
    | 'plan_expired'
    | 'plan_digest_mismatch'
    | 'environment_not_active'
    | 'unapproved';
};

/**
 * Whether a plan may become a deployment.
 *
 * Every refusal here is one of the milestone's stop gates in executable form: a tampered or
 * unsigned manifest, a stale environment revision, a plan whose digest no longer matches what
 * was approved. Order matters — signature first, because a manifest whose signature does not
 * verify is not evidence of its own contents, and comparing digests against it would be
 * comparing against an attacker's numbers.
 */
export function releaseAdmission(input: {
  readonly binding: CloudReleaseBinding | null;
  readonly signatureValid: boolean;
  readonly expectedManifestDigest: string;
  readonly planDigest: string;
  readonly recomputedPlanDigest: string;
  readonly planConfigRevisionId: string;
  readonly currentConfigRevisionId: string;
  readonly environmentState: string;
  readonly planExpiresAt: string;
  readonly approvalPresent: boolean;
  readonly approvalRequired: boolean;
  readonly now: string;
}): ReleaseAdmission {
  const answer = (admitted: boolean, reason: ReleaseAdmission['reason_code']): ReleaseAdmission =>
    Object.freeze({ admitted, reason_code: reason });

  if (input.binding === null || !input.signatureValid) return answer(false, 'signature_invalid');
  if (input.binding.manifest_digest !== input.expectedManifestDigest) {
    return answer(false, 'manifest_digest_mismatch');
  }
  for (const artifact of input.binding.artifacts) {
    if (!/@sha256:[0-9a-f]{64}$/.test(artifact.image)) return answer(false, 'mutable_artifact');
  }
  if (input.planDigest !== input.recomputedPlanDigest) {
    return answer(false, 'plan_digest_mismatch');
  }
  if (input.planConfigRevisionId !== input.currentConfigRevisionId) {
    return answer(false, 'stale_environment_revision');
  }
  if (input.environmentState !== 'active') return answer(false, 'environment_not_active');
  if (Date.parse(input.planExpiresAt) <= Date.parse(input.now))
    return answer(false, 'plan_expired');
  if (input.approvalRequired && !input.approvalPresent) return answer(false, 'unapproved');
  return answer(true, 'admitted');
}

/**
 * The digest an approval binds to.
 *
 * It covers the environment revision, the release, the strategy, the cohort ladder and every
 * workload spec. Change any of them and the approval no longer matches, which is what item 5 of
 * the LD3 milestone learned the general form of: an approval that binds nothing specific
 * approves whatever happens next.
 */
export function planDigest(input: {
  readonly companyId: string;
  readonly environmentId: string;
  readonly configRevisionId: string;
  readonly releaseId: string;
  readonly manifestDigest: string;
  readonly strategy: string;
  readonly workloads: readonly CloudWorkloadSpec[];
  readonly cohorts: readonly CloudCohort[];
}): string {
  return canonicalDigest({
    company_id: input.companyId,
    environment_id: input.environmentId,
    config_revision_id: input.configRevisionId,
    release_id: input.releaseId,
    manifest_digest: input.manifestDigest,
    strategy: input.strategy,
    workloads: input.workloads
      .map((w) => ({
        name: w.name,
        image: w.image,
        replicas: w.replicas,
        cpu_millis: w.resources.cpu_millis,
        memory_mib: w.resources.memory_mib,
        region: w.region,
        egress_hosts: [...w.egress_hosts].sort(),
        identity: w.identity.workload_identity_ref,
        secret_refs: [...w.identity.secret_refs].sort(),
        mounts: w.mounts.map((m) => ({
          kind: m.kind,
          target_path: m.target_path,
          read_only: m.read_only,
        })),
        credential_ttl_seconds: w.credential_ttl_seconds,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    cohorts: input.cohorts.map((c) => ({
      cohort_id: c.cohort_id,
      share_percent: c.share_percent,
      min_observations: c.min_observations,
      hold_seconds: c.hold_seconds,
    })),
  } as unknown as JsonValue);
}

/**
 * The key that makes a retried deploy one deploy.
 *
 * Derived from the plan digest and never from the attempt: an attempt-keyed idempotency key is
 * a key that changes exactly when it needs to stay the same.
 */
export function deploymentIdempotencyKey(input: {
  readonly companyId: string;
  readonly environmentId: string;
  readonly planDigest: string;
}): string {
  return canonicalDigest({
    company_id: input.companyId,
    environment_id: input.environmentId,
    plan_digest: input.planDigest,
  } as unknown as JsonValue).slice('sha256:'.length, 'sha256:'.length + 48);
}

// ---------------------------------------------------------------------------- state machine

/**
 * The deployment state machine.
 *
 * Two edges are absent on purpose. There is none from `deploying` to `promoted`: promotion must
 * pass through `verifying`, so "it deployed" can never be recorded as "it is healthy". And there
 * is none from `unknown` to `failed` or to `promoted`: an unknown deployment is resolved by
 * `reconcile` against the fleet under the stored idempotency key, and by nothing else.
 */
export const DEPLOYMENT_TRANSITIONS: Readonly<
  Record<CloudDeploymentState, readonly CloudDeploymentState[]>
> = Object.freeze({
  planned: Object.freeze(['approved', 'failed'] as CloudDeploymentState[]),
  approved: Object.freeze(['deploying', 'failed'] as CloudDeploymentState[]),
  deploying: Object.freeze([
    'verifying',
    'failed',
    'unknown',
    'rolling_back',
  ] as CloudDeploymentState[]),
  verifying: Object.freeze([
    'promoting',
    'rolling_back',
    'failed',
    'unknown',
  ] as CloudDeploymentState[]),
  promoting: Object.freeze([
    'promoted',
    'rolling_back',
    'failed',
    'unknown',
  ] as CloudDeploymentState[]),
  promoted: Object.freeze([] as CloudDeploymentState[]),
  rolling_back: Object.freeze(['rolled_back', 'failed', 'unknown'] as CloudDeploymentState[]),
  rolled_back: Object.freeze([] as CloudDeploymentState[]),
  failed: Object.freeze([] as CloudDeploymentState[]),
  unknown: Object.freeze(['verifying', 'rolling_back', 'promoting'] as CloudDeploymentState[]),
});

export function isTerminalDeploymentState(state: CloudDeploymentState): boolean {
  return DEPLOYMENT_TRANSITIONS[state].length === 0;
}

export function checkTransition(
  from: CloudDeploymentState,
  to: CloudDeploymentState,
): { readonly allowed: boolean; readonly reason_code: string } {
  if (from === to) return Object.freeze({ allowed: false, reason_code: 'no_op' });
  if (isTerminalDeploymentState(from)) {
    return Object.freeze({ allowed: false, reason_code: 'terminal_state' });
  }
  const allowed = DEPLOYMENT_TRANSITIONS[from].includes(to);
  return Object.freeze({
    allowed,
    reason_code: allowed ? 'allowed' : 'illegal_transition',
  });
}

// ---------------------------------------------------------------------------- verification

/**
 * Whether what is running is healthy, on measured evidence only.
 *
 * There is no `workflowSucceeded` parameter and there never will be. The precedence is:
 * a failed journey outranks a met objective, a breached objective outranks a passed journey, an
 * unreachable dependency is unhealthy, and too few observations is `unknown` rather than
 * healthy — a canary that promotes on two requests measured nothing.
 */
export function verificationVerdict(input: {
  readonly objectives: readonly CloudVerificationVerdict['objectives'][number][];
  readonly journeys: readonly CloudVerificationVerdict['journeys'][number][];
  readonly observations: number;
  readonly minObservations: number;
  readonly dependencyUnreachable: boolean;
  readonly measuredAt: string;
}): CloudVerificationVerdict {
  const frozen = (
    verdict: CloudVerificationVerdict['verdict'],
    reason: CloudVerificationVerdict['reason_code'],
  ): CloudVerificationVerdict =>
    Object.freeze({
      verdict,
      reason_code: reason,
      objectives: Object.freeze([...input.objectives]),
      journeys: Object.freeze([...input.journeys]),
      observations: input.observations,
      measured_at: input.measuredAt,
    }) as CloudVerificationVerdict;

  if (input.dependencyUnreachable) return frozen('unhealthy', 'dependency_unreachable');
  if (input.journeys.some((j) => j.outcome === 'failed'))
    return frozen('unhealthy', 'journey_failed');
  if (input.objectives.some((o) => !o.met)) return frozen('unhealthy', 'objective_breached');

  const measuredObjectives = input.objectives.length > 0;
  const ranJourneys = input.journeys.some((j) => j.outcome === 'passed');
  if (!measuredObjectives && !ranJourneys) return frozen('unknown', 'not_measured');
  if (input.observations < input.minObservations) {
    return frozen('unknown', 'insufficient_observations');
  }
  return frozen('healthy', 'objectives_met');
}

/**
 * What to do with the current canary cohort.
 *
 * `stop` and `rollback` are different answers: an emergency stop freezes the ladder with the
 * cohort still serving, which is what an operator wants when they are not yet sure; a rollback
 * restores the previous release. A verdict of `unknown` never continues.
 */
export function canaryDecisionFor(input: {
  readonly verdict: CloudVerificationVerdict;
  readonly cohort: CloudCohort | null;
  readonly emergencyStop: boolean;
  readonly holdElapsedSeconds: number;
  readonly decidedAt: string;
}): CloudCanaryDecision {
  const answer = (
    decision: CloudCanaryDecision['decision'],
    reason: CloudCanaryDecision['reason_code'],
  ): CloudCanaryDecision =>
    Object.freeze({
      decision,
      reason_code: reason,
      cohort_id: input.cohort?.cohort_id ?? null,
      decided_at: input.decidedAt,
    }) as CloudCanaryDecision;

  if (input.emergencyStop) return answer('stop', 'emergency_stop');
  if (input.verdict.verdict === 'unhealthy') {
    return answer(
      'rollback',
      input.verdict.reason_code === 'journey_failed' ? 'journey_failed' : 'objective_breached',
    );
  }
  if (input.verdict.verdict === 'unknown') {
    return answer(
      'hold',
      input.verdict.reason_code === 'insufficient_observations'
        ? 'insufficient_observations'
        : 'not_measured',
    );
  }
  if (input.cohort !== null && input.holdElapsedSeconds < input.cohort.hold_seconds) {
    return answer('hold', 'hold_window_open');
  }
  return answer('continue', 'objectives_met');
}

// -------------------------------------------------------------------------------- receipts

export function rollbackManifestDigest(
  manifest: Omit<CloudRollbackManifest, 'manifest_digest'>,
): string {
  return canonicalDigest({
    rollback_id: manifest.rollback_id,
    deployment_id: manifest.deployment_id,
    company_id: manifest.company_id,
    environment_id: manifest.environment_id,
    from_release_id: manifest.from_release_id,
    to_release_id: manifest.to_release_id,
    to_config_revision_id: manifest.to_config_revision_id,
    workloads: manifest.workloads.map((w) => ({
      name: w.name,
      image: w.image,
      replicas: w.replicas,
    })),
    reason_code: manifest.reason_code,
    created_at: manifest.created_at,
  } as unknown as JsonValue);
}

export function rollbackManifestIsIntact(manifest: CloudRollbackManifest): boolean {
  const { manifest_digest: stored, ...rest } = manifest;
  return rollbackManifestDigest(rest) === stored;
}

export function receiptDigest(receipt: Omit<CloudDeploymentReceipt, 'content_digest'>): string {
  return canonicalDigest({
    receipt_id: receipt.receipt_id,
    deployment_id: receipt.deployment_id,
    company_id: receipt.company_id,
    step: receipt.step,
    outcome: receipt.outcome,
    reason_code: receipt.reason_code ?? null,
    idempotency_key: receipt.idempotency_key,
    occurred_at: receipt.occurred_at,
  } as unknown as JsonValue);
}

export function receiptIsIntact(receipt: CloudDeploymentReceipt): boolean {
  const { content_digest: stored, ...rest } = receipt;
  return receiptDigest(rest) === stored;
}

export function evidenceBundleDigest(bundle: Omit<CloudEvidenceBundle, 'bundle_digest'>): string {
  return canonicalDigest({
    bundle_id: bundle.bundle_id,
    deployment_id: bundle.deployment_id,
    company_id: bundle.company_id,
    entries: [...bundle.entries]
      .map((e) => ({ kind: e.kind, ref: e.ref, digest: e.digest }))
      .sort((a, b) => `${a.kind}:${a.ref}`.localeCompare(`${b.kind}:${b.ref}`)),
    created_at: bundle.created_at,
  } as unknown as JsonValue);
}

/**
 * Deterministic retry spacing.
 *
 * The jitter comes from the idempotency key rather than from a random source, so a failing
 * deployment's retry schedule is reproducible in a test and identical across the processes that
 * might pick it up. `Math.random` here would make the recovery path untestable.
 */
export const MAX_DEPLOY_ATTEMPTS = 5;

export function backoffDelayMs(attempt: number, idempotencyKey: string): number {
  const base = Math.min(2 ** Math.max(0, attempt - 1) * 1000, 60000);
  let hash = 0;
  for (let i = 0; i < idempotencyKey.length; i += 1) {
    hash = (hash * 31 + idempotencyKey.charCodeAt(i)) % 100000;
  }
  return base + (hash % Math.max(1, Math.floor(base / 4)));
}

// ---------------------------------------------------------------------------------- status

/**
 * A component's state from evidence, or `unknown`.
 *
 * The precedence is outage over degraded over maintenance over operational, and no input at all
 * is `unknown` rather than operational. The input type has four sources and none of them is a
 * build, so this function cannot be made to report a green pipeline as a working system even by
 * a caller that wants to.
 */
export function statusFromInputs(inputs: readonly CloudStatusInput[]): {
  readonly state: CloudStatusInput['state'];
  readonly evidence: readonly string[];
} {
  if (inputs.length === 0) {
    return Object.freeze({ state: 'unknown' as const, evidence: Object.freeze([] as string[]) });
  }
  const evidence = Object.freeze([...inputs].map((i) => `${i.source}:${i.evidence_ref}`).sort());
  const order: readonly CloudStatusInput['state'][] = [
    'outage',
    'degraded',
    'maintenance',
    'unknown',
    'operational',
  ];
  for (const state of order) {
    if (inputs.some((i) => i.state === state)) return Object.freeze({ state, evidence });
  }
  return Object.freeze({ state: 'unknown' as const, evidence });
}

/**
 * Whether a status claim may be projected publicly.
 *
 * It may not, in this milestone, and the refusal is a value rather than a comment: Prompt 22
 * flips `publicProjectionAllowed`, and until then every caller that asks gets `false` with the
 * reason attached.
 */
export const PUBLIC_PROJECTION_GATE = Object.freeze({
  allowed: false,
  reason_code: 'public_projection_locked_until_prompt_22',
} as const);

// ------------------------------------------------------------------------------ workload leases

export const WORKLOAD_LEASE_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'workloadLease');
export const LEASE_RECEIPT_SCHEMA = subSchema(CLOUD_V2_SCHEMA, 'leaseReceipt');

/**
 * A managed run's lease over one ephemeral workload.
 *
 * Two absences carry the properties. `released` is not reachable from `unknown`: a release whose
 * request timed out may or may not have torn the workload down, and only reconciliation against
 * the fleet resolves it — reporting a cleanup nobody observed is how a tenant's data stays on a
 * node. And `revoked` is reachable from every live state including `releasing`, because a company
 * switch or a policy change has to stop a workload that is already being torn down slowly.
 */
export const LEASE_TRANSITIONS: Readonly<Record<CloudLeaseState, readonly CloudLeaseState[]>> =
  Object.freeze({
    requested: Object.freeze(['placed', 'failed', 'revoked'] as CloudLeaseState[]),
    placed: Object.freeze(['ready', 'releasing', 'failed', 'revoked'] as CloudLeaseState[]),
    ready: Object.freeze(['executing', 'releasing', 'failed', 'revoked'] as CloudLeaseState[]),
    executing: Object.freeze(['releasing', 'failed', 'revoked'] as CloudLeaseState[]),
    releasing: Object.freeze(['released', 'unknown', 'revoked'] as CloudLeaseState[]),
    released: Object.freeze([] as CloudLeaseState[]),
    failed: Object.freeze(['releasing'] as CloudLeaseState[]),
    revoked: Object.freeze(['releasing'] as CloudLeaseState[]),
    unknown: Object.freeze(['released', 'failed'] as CloudLeaseState[]),
  });

/** The states in which a leased workload may be running a consumer's code. */
export const LEASE_EXECUTABLE_STATES: readonly CloudLeaseState[] = Object.freeze([
  'executing',
  'ready',
]);

export function checkLeaseTransition(
  from: CloudLeaseState,
  to: CloudLeaseState,
): { readonly allowed: boolean; readonly reason_code: string } {
  const next = LEASE_TRANSITIONS[from];
  if (next === undefined || LEASE_TRANSITIONS[to] === undefined) {
    return Object.freeze({ allowed: false, reason_code: 'unknown_state' });
  }
  if (next.includes(to)) return Object.freeze({ allowed: true, reason_code: 'allowed' });
  if (next.length === 0) return Object.freeze({ allowed: false, reason_code: 'terminal' });
  return Object.freeze({ allowed: false, reason_code: 'not_a_transition' });
}

/**
 * The key under which a lease request is idempotent.
 *
 * Company, purpose and the consumer's own run reference. Not the attempt and not a timestamp: a
 * consumer that retries after a dropped response must reach the lease it already has, and a
 * consumer that starts a genuinely new run has a different `run_ref` and therefore a different
 * lease.
 */
export function leaseIdempotencyKey(input: {
  readonly companyId: string;
  readonly purpose: string;
  readonly runRef: string;
}): string {
  return canonicalDigest({
    company_id: input.companyId,
    purpose: input.purpose,
    run_ref: input.runRef,
  } as unknown as JsonValue).slice('sha256:'.length, 'sha256:'.length + 40);
}

export type LeaseAdmission = {
  readonly admitted: boolean;
  readonly reason_code:
    | 'admitted'
    | 'environment_unknown'
    | 'environment_not_active'
    | 'region_mismatch'
    | 'quota_exceeded'
    | 'mount_forbidden'
    | 'workload_invalid'
    | 'lease_ttl_out_of_range'
    | 'scope_epoch_stale';
  readonly findings: readonly WorkloadFinding[];
};

export const MAX_LEASE_TTL_SECONDS = 14_400;
export const MIN_LEASE_TTL_SECONDS = 60;

/**
 * Whether a lease may be granted at all.
 *
 * The same quota, the same mount vocabulary and the same region rule a deployment passes. That is
 * the point of routing an ephemeral run through the control plane rather than beside it: there is
 * one fleet policy, and a managed run is subject to it exactly as a deployment is.
 */
export function leaseAdmission(input: {
  readonly environment: { readonly state: string; readonly region: string } | null;
  readonly requestedRegion: string;
  readonly workload: CloudWorkloadSpec;
  readonly quota: QuotaVerdict;
  readonly ttlSeconds: number;
  readonly sessionScopeEpoch: number;
  readonly requestedScopeEpoch: number;
}): LeaseAdmission {
  const answer = (
    admitted: boolean,
    reason: LeaseAdmission['reason_code'],
    findings: readonly WorkloadFinding[] = [],
  ): LeaseAdmission =>
    Object.freeze({ admitted, reason_code: reason, findings: Object.freeze([...findings]) });

  if (input.environment === null) return answer(false, 'environment_unknown');
  if (input.environment.state !== 'active') return answer(false, 'environment_not_active');
  // The scope epoch is checked before anything is placed. A request minted under a previous
  // company scope is not a slow request; it is work the switch already cancelled.
  if (input.requestedScopeEpoch !== input.sessionScopeEpoch) {
    return answer(false, 'scope_epoch_stale');
  }
  if (input.environment.region !== input.requestedRegion) return answer(false, 'region_mismatch');
  if (input.ttlSeconds < MIN_LEASE_TTL_SECONDS || input.ttlSeconds > MAX_LEASE_TTL_SECONDS) {
    return answer(false, 'lease_ttl_out_of_range');
  }
  // Validated against the contract before anything reads a field of it. `workloadFindings`
  // assumes a well-formed spec — it dereferences `resources.cpu_millis` — so a request body that
  // omits half the object used to become a TypeError and a 500 rather than a 422 with a path in
  // it. A malformed request is the caller's to fix and they have to be told which field.
  const violations = validate(WORKLOAD_SPEC_SCHEMA, input.workload);
  if (violations.length > 0) {
    return answer(
      false,
      'workload_invalid',
      violations.map((v) => ({
        workload: String((input.workload as { name?: unknown } | null)?.name ?? '?'),
        reason_code: 'unknown_dependency' as const,
        detail: `${v.path}: ${v.message}`,
      })),
    );
  }
  const findings = workloadFindings(input.workload, {
    environmentRegion: input.environment.region,
  });
  if (findings.length > 0) {
    // A forbidden mount is reported as itself rather than folded into "invalid". The four mount
    // shapes are the ones an operator has to be told about by name; everything else in the spec
    // is a shape problem the caller can read off the findings.
    const mount = findings.some((f) => f.reason_code.endsWith('_mount'));
    return answer(false, mount ? 'mount_forbidden' : 'workload_invalid', findings);
  }
  if (!input.quota.within) return answer(false, 'quota_exceeded');
  return answer(true, 'admitted');
}

/** The digest a lease receipt binds. Excludes the digest itself, so it can be recomputed. */
export function leaseReceiptDigest(receipt: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(receipt)) {
    if (key !== 'digest') covered[key] = receipt[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

/**
 * Fields a lease record may never carry.
 *
 * Chapter 8: Rooke owns Mission, Run, Goal, Task and the provider turn; the Platform owns fleet
 * placement. `run_ref` is opaque, and `tooling/cloud/cloud-gate.mjs` fails on any of these
 * appearing as a column of `workload_leases` — the boundary as a constraint rather than a
 * convention somebody remembers.
 */
export const LEASE_FORBIDDEN_FIELDS: readonly string[] = Object.freeze([
  'goal',
  'mission',
  'mission_id',
  'prompt',
  'task',
  'task_id',
  'transcript',
  'turn',
]);
