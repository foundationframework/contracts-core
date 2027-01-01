// @ottili/contracts-core — the Extension Runtime contract surface.
//
// Blueprint chapters 20-23, 33, 55, 62 and 63. Everything a host needs in order to refuse an
// extension lives here, as pure functions over data, so the refusal is the same in the service,
// in the Console, in the SDK's local simulator and in a publisher's own test run.
//
// Four things are deliberately shaped so that the unsafe case cannot be expressed:
//
//   `CONTRIBUTION_OWNERS` is a total map over a closed enum. There is no default branch and no
//   fallback owner, so a contribution type nobody added to the vocabulary has nowhere to be
//   registered — which is what "no unrecognized contribution is ignored" has to mean if it is to
//   be more than a code review comment.
//
//   `signatureMaterial` binds the manifest digest, the bundle digest, the app identity and the
//   key together. A signature over the manifest alone can be transplanted onto a different
//   bundle; that is the whole attack, and the fix is what is covered rather than how it is
//   checked.
//
//   `INSTALLATION_TRANSITIONS` has no edge from `signed` to `enabled`. Installation and
//   activation are separate states because a company admin has to consent between them, and a
//   graph that allowed the shortcut would make the consent optional in exactly the case where a
//   caller was in a hurry.
//
//   `grantFindings` compares granted against requested and returns the difference. A grant that
//   only stored what was granted could not be checked at all, which is why `permissionGrant`
//   carries both sets.

import { EXTENSIONS_V2_SCHEMA, APP_MANIFEST_V2_SCHEMA } from './generated/schemas.js';
import type {
  ExtensionsAdmissionVerdict,
  ExtensionsBridgeMessage,
  ExtensionsBridgeSession,
  ExtensionsContribution,
  ExtensionsContributionOwner,
  ExtensionsContributionType,
  ExtensionsConsentEvidence,
  ExtensionsEgressDecision,
  ExtensionsFinding,
  ExtensionsInstallationState,
  ExtensionsPublisherKey,
  ExtensionsRuntimeProfile,
  ExtensionsScopeChange,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';
import { satisfies } from './semver.js';

export type {
  Extensions,
  ExtensionsActor,
  ExtensionsAdmissionVerdict,
  ExtensionsBridgeMessage,
  ExtensionsBridgeSession,
  ExtensionsConsentEvidence,
  ExtensionsContribution,
  ExtensionsContributionOwner,
  ExtensionsContributionType,
  ExtensionsEgressDecision,
  ExtensionsFinding,
  ExtensionsInstallation,
  ExtensionsInstallationState,
  ExtensionsPermissionGrant,
  ExtensionsPublisherKey,
  ExtensionsRetentionReceipt,
  ExtensionsRuntimeProfile,
  ExtensionsScopeChange,
  ExtensionsTransitionReceipt,
  ExtensionsTransitionRequest,
} from './generated/types.js';

export const EXTENSION_WIRE_TAG = 'ottili.extension/v2' as const;
export const BRIDGE_PROTOCOL = 'ottili.extension.bridge/v2' as const;

export const PUBLISHER_KEY_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'publisherKey');
export const CONTRIBUTION_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'contribution');
export const INSTALLATION_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'installation');
export const TRANSITION_REQUEST_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'transitionRequest');
export const TRANSITION_RECEIPT_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'transitionReceipt');
export const PERMISSION_GRANT_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'permissionGrant');
export const CONSENT_EVIDENCE_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'consentEvidence');
export const BRIDGE_MESSAGE_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'bridgeMessage');
export const BRIDGE_SESSION_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'bridgeSession');
export const RETENTION_RECEIPT_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'retentionReceipt');
export const RUNTIME_PROFILE_SCHEMA = subSchema(EXTENSIONS_V2_SCHEMA, 'runtimeProfile');

const finding = (code: string, path: string, detail: string): ExtensionsFinding =>
  Object.freeze({ code, path, detail });

const violationFindings = (
  violations: readonly SchemaViolation[],
  code: string,
): readonly ExtensionsFinding[] =>
  violations.map((v) => finding(code, v.path, `${v.keyword}: ${v.message}`));

// ------------------------------------------------------------------ the contribution vocabulary

/**
 * Chapter 21's owner table, as data.
 *
 * A total map over the closed enum. `Record<ExtensionsContributionType, ...>` is the part that
 * matters: adding a member to the schema's enum regenerates the type and this object stops
 * compiling until somebody says which registry owns it.
 */
export const CONTRIBUTION_OWNERS: Readonly<
  Record<ExtensionsContributionType, ExtensionsContributionOwner>
> = Object.freeze({
  route: 'foundation_registry',
  navigation: 'foundation_registry',
  command: 'foundation_registry',
  action: 'action_registry',
  ai_tool: 'action_registry',
  widget: 'product_app_registry',
  record_section: 'product_app_registry',
  custom_field: 'product_app_registry',
  report: 'product_app_registry',
  flow_node: 'flows_node_registry',
  file_view: 'files_registry',
  data_adapter: 'data_lifecycle_registry',
  webhook: 'developer_platform_registry',
});

/** The App manifest array each contribution type is declared in. Also total, for the same reason. */
export const CONTRIBUTION_MANIFEST_KEYS: Readonly<Record<ExtensionsContributionType, string>> =
  Object.freeze({
    route: 'routes',
    navigation: 'navigation',
    command: 'commands',
    action: 'actions',
    ai_tool: 'ai_tools',
    widget: 'widgets',
    record_section: 'record_sections',
    custom_field: 'custom_fields',
    report: 'reports',
    flow_node: 'flow_nodes',
    file_view: 'file_views',
    data_adapter: 'data_adapters',
    webhook: 'webhooks',
  });

export const CONTRIBUTION_TYPES: readonly ExtensionsContributionType[] = Object.freeze(
  Object.keys(CONTRIBUTION_OWNERS).sort() as ExtensionsContributionType[],
);

export const CONTRIBUTION_REGISTRIES: readonly ExtensionsContributionOwner[] = Object.freeze(
  [...new Set(Object.values(CONTRIBUTION_OWNERS))].sort() as ExtensionsContributionOwner[],
);

const MANIFEST_KEY_TO_TYPE = new Map<string, ExtensionsContributionType>(
  (Object.keys(CONTRIBUTION_MANIFEST_KEYS) as ExtensionsContributionType[]).map((type) => [
    CONTRIBUTION_MANIFEST_KEYS[type],
    type,
  ]),
);

const ID_PATTERN = /^[a-z][a-z0-9]*([._-][a-z0-9]+)*$/;

export interface NormalisedContributions {
  readonly contributions: readonly ExtensionsContribution[];
  readonly findings: readonly ExtensionsFinding[];
}

/**
 * Flatten the manifest's per-type arrays into one list of contributions.
 *
 * An absent key and an empty array mean the same thing; a non-array does not. A manifest whose
 * `contributions.routes` is an object rather than an array is a validation error and not "zero
 * routes", which is the difference between a typo being caught and a typo silently removing
 * every route an App meant to contribute.
 */
export function normaliseContributions(manifest: unknown): NormalisedContributions {
  const findings: ExtensionsFinding[] = [];
  const contributions: ExtensionsContribution[] = [];
  const root = manifest as Record<string, unknown> | null;
  const declared = (root?.['contributions'] ?? null) as Record<string, unknown> | null;
  if (declared === null || typeof declared !== 'object' || Array.isArray(declared)) {
    return {
      contributions: Object.freeze([]),
      findings: Object.freeze([
        finding('contribution_block_missing', '$.contributions', 'contributions must be an object'),
      ]),
    };
  }

  const seen = new Set<string>();
  for (const key of Object.keys(declared).sort()) {
    const type = MANIFEST_KEY_TO_TYPE.get(key);
    if (type === undefined) {
      findings.push(
        finding(
          'contribution_unknown_type',
          `$.contributions.${key}`,
          `"${key}" is not one of the thirteen contribution vocabularies`,
        ),
      );
      continue;
    }
    const items = declared[key];
    if (items === undefined || items === null) continue;
    if (!Array.isArray(items)) {
      findings.push(
        finding('contribution_not_array', `$.contributions.${key}`, 'must be an array'),
      );
      continue;
    }
    items.forEach((item, index) => {
      const path = `$.contributions.${key}[${index}]`;
      if (typeof item !== 'object' || item === null || Array.isArray(item)) {
        findings.push(finding('contribution_not_object', path, 'must be an object'));
        return;
      }
      const record = item as Record<string, unknown>;
      const id = record['id'];
      if (typeof id !== 'string' || !ID_PATTERN.test(id) || id.length > 128) {
        findings.push(finding('contribution_id_invalid', `${path}.id`, String(id)));
        return;
      }
      const handler = record['handler'];
      if (typeof handler !== 'string' || handler.length === 0 || handler.length > 160) {
        findings.push(finding('contribution_handler_invalid', `${path}.handler`, String(handler)));
        return;
      }
      const permissions = record['required_permissions'];
      if (permissions !== undefined && !Array.isArray(permissions)) {
        findings.push(
          finding('contribution_not_array', `${path}.required_permissions`, 'must be an array'),
        );
        return;
      }
      const composite = `${type}:${id}`;
      if (seen.has(composite)) {
        findings.push(finding('contribution_duplicate', path, composite));
        return;
      }
      seen.add(composite);
      contributions.push(
        Object.freeze({
          contribution_id: id,
          type,
          owner: CONTRIBUTION_OWNERS[type],
          handler_key: handler,
          spec_digest: canonicalDigest(record as unknown as JsonValue),
          required_permissions: Object.freeze(
            ((permissions ?? []) as unknown[]).map((p) => String(p)).sort(),
          ),
        }),
      );
    });
  }
  contributions.sort((a, b) =>
    `${a.type}:${a.contribution_id}` < `${b.type}:${b.contribution_id}` ? -1 : 1,
  );
  return { contributions: Object.freeze(contributions), findings: Object.freeze(findings) };
}

// ------------------------------------------------------------------------ manifest and identity

/** The digest `bundle.manifest_digest` must equal: the manifest with `bundle` removed. */
export function appManifestDigest(manifest: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(manifest)) {
    if (key !== 'bundle') covered[key] = manifest[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

/**
 * Exactly what a publisher key signs.
 *
 * Manifest digest, bundle digest and identity together. A signature over the manifest alone
 * verifies just as well after somebody swaps the bundle underneath it, and a signature over the
 * bundle alone verifies after somebody rewrites the permissions the manifest asks for.
 */
export function signatureMaterial(manifest: Readonly<Record<string, unknown>>): string {
  const bundle = (manifest['bundle'] ?? {}) as Record<string, unknown>;
  const signature = (bundle['signature'] ?? {}) as Record<string, unknown>;
  return JSON.stringify({
    algorithm: signature['algorithm'] ?? null,
    app_id: manifest['app_id'] ?? null,
    bundle_digest: bundle['digest'] ?? null,
    key_id: signature['key_id'] ?? null,
    manifest_digest: appManifestDigest(manifest),
    publisher_id: manifest['publisher_id'] ?? null,
    schema_version: manifest['schema_version'] ?? null,
    version: manifest['version'] ?? null,
  });
}

/**
 * Permissions whose grant is never routine.
 *
 * Chapter 23 names payments, secrets, export, deletion, unrestricted network and AI training.
 * The match is on the permission's namespace prefix so a publisher cannot slip past the list by
 * inventing `payments.charge.create.v2`; and `first_party` does not exempt anything, which is
 * chapter 22's rule that first-party status buys a reviewed deployment channel and not unlimited
 * permissions.
 */
export const HIGH_RISK_PERMISSION_PREFIXES: readonly string[] = Object.freeze([
  'ai.training',
  'billing.charge',
  'data.delete',
  'data.export',
  'network.unrestricted',
  'payments',
  'secrets',
]);

export function highRiskPermissions(permissions: readonly string[]): readonly string[] {
  return Object.freeze(
    permissions
      .filter((p) =>
        HIGH_RISK_PERMISSION_PREFIXES.some((prefix) => p === prefix || p.startsWith(`${prefix}.`)),
      )
      .slice()
      .sort(),
  );
}

/**
 * Everything wrong with a manifest, in one pass.
 *
 * Schema first, then the checks a schema cannot express: that the UI entrypoint's URL actually
 * lives at the origin it declares, that every declared origin is in the egress allowlist, that
 * the compatibility ranges parse, and that the two fields the Marketplace admission policy
 * requires — `data.use` and `support` — are present. Those two are optional in the schema so
 * that manifests signed before they existed still validate; they are refused here, for every
 * trust tier, so that nothing installs without them.
 */
export function manifestFindings(
  manifest: unknown,
  options: { readonly platformVersion?: string; readonly hostOrigin?: string } = {},
): readonly ExtensionsFinding[] {
  const violations = validate(APP_MANIFEST_V2_SCHEMA, manifest);
  if (violations.length > 0) return violationFindings(violations, 'manifest_invalid');

  const record = manifest as Record<string, unknown>;
  const out: ExtensionsFinding[] = [];

  // A third-party web UI must run cross-origin. A manifest that names the platform's own host
  // origin as its UI origin (or resolves its UI URL to it) is a forged same-origin mount, even
  // though the sandbox token would still keep the frame opaque — the declarative claim itself is
  // what the milestone forbids.
  const isHostOrigin = (value: string): boolean => {
    if (typeof options.hostOrigin !== 'string' || options.hostOrigin === '') return false;
    const expected = options.hostOrigin.toLowerCase();
    if (value.toLowerCase() === expected) return true;
    try {
      return new URL(value).origin.toLowerCase() === expected;
    } catch {
      return false;
    }
  };

  const entrypoints = record['entrypoints'] as Record<string, unknown>;
  const ui = entrypoints['ui'] as Record<string, unknown>;
  const origin = String(ui['origin']);
  const url = String(ui['url']);
  if (isHostOrigin(origin) || isHostOrigin(url)) {
    out.push(
      finding(
        'forged_same_origin_mount',
        '$.entrypoints.ui.origin',
        `${origin} is the platform's own origin; a third-party UI must run cross-origin`,
      ),
    );
  }
  if (!url.startsWith(`${origin}/`) && url !== origin) {
    out.push(
      finding('ui_url_outside_origin', '$.entrypoints.ui.url', `${url} is not under ${origin}`),
    );
  }
  const network = record['network'] as Record<string, unknown>;
  const allowed = (network['allowed_origins'] as string[]) ?? [];
  if (!allowed.includes(origin)) {
    out.push(
      finding(
        'ui_origin_not_allowlisted',
        '$.network.allowed_origins',
        `${origin} hosts the UI but is not a declared egress origin`,
      ),
    );
  }
  const service = entrypoints['service'] as Record<string, unknown> | null | undefined;
  if (service !== null && service !== undefined) {
    const baseUrl = String(service['base_url']);
    if (!allowed.some((o) => baseUrl.startsWith(`${o}/`) || baseUrl === o)) {
      out.push(
        finding(
          'service_origin_not_allowlisted',
          '$.entrypoints.service.base_url',
          `${baseUrl} is not under any declared egress origin`,
        ),
      );
    }
  }

  const compatibility = record['compatibility'] as Record<string, unknown>;
  const platformRange = String(compatibility['platform']);
  if (options.platformVersion !== undefined && !satisfies(options.platformVersion, platformRange)) {
    out.push(
      finding(
        'incompatible_platform',
        '$.compatibility.platform',
        `platform ${options.platformVersion} does not satisfy ${platformRange}`,
      ),
    );
  }

  const data = record['data'] as Record<string, unknown>;
  if (data['use'] === undefined || data['use'] === null) {
    out.push(
      finding(
        'data_use_missing',
        '$.data.use',
        'the Marketplace admission policy requires a declared data use for every trust tier',
      ),
    );
  }
  if (record['support'] === undefined || record['support'] === null) {
    out.push(
      finding(
        'support_owner_missing',
        '$.support',
        'the Marketplace admission policy requires a named support owner',
      ),
    );
  }

  out.push(...normaliseContributions(manifest).findings);
  return Object.freeze(out);
}

// ------------------------------------------------------------------------------ publisher keys

export type KeyVerdict = {
  readonly usable: boolean;
  readonly reason_code:
    | 'usable'
    | 'unknown_key'
    | 'key_not_yet_valid'
    | 'key_expired'
    | 'key_revoked';
};

/**
 * Whether a key may verify a signature now.
 *
 * Revocation is checked before validity window, and both before anything about the manifest.
 * The order is the point: a revoked key that is also expired must report the revocation, because
 * "expired" invites somebody to fix it by issuing a longer-lived key from the same compromised
 * private half.
 */
export function keyVerdict(key: ExtensionsPublisherKey | null, now: string): KeyVerdict {
  const answer = (usable: boolean, reason: KeyVerdict['reason_code']): KeyVerdict =>
    Object.freeze({ usable, reason_code: reason });
  if (key === null) return answer(false, 'unknown_key');
  if (key.state === 'revoked') return answer(false, 'key_revoked');
  if (now < key.not_before) return answer(false, 'key_not_yet_valid');
  if (key.not_after !== null && key.not_after !== undefined && now >= key.not_after) {
    return answer(false, 'key_expired');
  }
  // `rotating` still verifies. Rotation is an overlap window; refusing the previous key the
  // moment a new one is published breaks every bundle already signed and in review.
  return answer(true, 'usable');
}

// ------------------------------------------------------------------------------------ admission

export interface AdmissionInput {
  readonly manifest: unknown;
  readonly key: ExtensionsPublisherKey | null;
  readonly publisherState: 'registered' | 'verified' | 'suspended' | 'terminated' | null;
  readonly bundleSuspended: boolean;
  readonly signatureVerified: boolean;
  readonly observedBundleDigest: string | null;
  readonly handlers: readonly string[];
  readonly manualReviewEvidence: readonly string[];
  readonly runtime: ExtensionsRuntimeProfile;
  readonly platformVersion: string;
  readonly hostOrigin?: string;
  readonly now: string;
}

/**
 * Whether a manifest and bundle may be admitted.
 *
 * The order is the security property, and it runs identity → key → signature → content:
 *
 *  1. the manifest must be a manifest at all;
 *  2. the publisher must exist and not be suspended;
 *  3. the key must be usable, revocation first;
 *  4. the signature must verify — everything after this point trusts the bytes, and nothing
 *     before it may;
 *  5. the digests must match what was actually delivered;
 *  6. compatibility, contributions and handlers;
 *  7. high-risk permissions must carry manual review evidence.
 *
 * Returning after the first failing group rather than accumulating across groups is deliberate
 * here, unlike `manifestFindings`: telling a caller that their contribution handler is missing
 * on a bundle whose signature does not verify is telling them about a document nobody has any
 * reason to believe.
 */
export function admission(input: AdmissionInput): ExtensionsAdmissionVerdict {
  const verdict = (
    admitted: boolean,
    reason: ExtensionsAdmissionVerdict['reason_code'],
    findings: readonly ExtensionsFinding[] = [],
  ): ExtensionsAdmissionVerdict =>
    Object.freeze({ admitted, reason_code: reason, findings: Object.freeze([...findings]) });

  const manifestIssues = manifestFindings(input.manifest, {
    platformVersion: input.platformVersion,
    ...(input.hostOrigin === undefined ? {} : { hostOrigin: input.hostOrigin }),
  });
  // A forged same-origin mount is a security denial, not a generic manifest failure (ch.36/62):
  // a third-party UI that claims the platform's own origin must be refused as its own first-class
  // state, never collapsed into `manifest_invalid`. The explicit boundary check is ordered before
  // every other content check because it is the cross-origin isolation property the milestone
  // guarantees, and it must not be hidden behind a later generic refusal.
  const forgedMount = manifestIssues.filter((f) => f.code === 'forged_same_origin_mount');
  if (forgedMount.length > 0) return verdict(false, 'forged_same_origin_mount', forgedMount);

  const incompatible = manifestIssues.filter((f) => f.code === 'incompatible_platform');
  const other = manifestIssues.filter((f) => f.code !== 'incompatible_platform');
  if (other.length > 0) return verdict(false, 'manifest_invalid', other);

  const record = input.manifest as Record<string, unknown>;
  const bundle = record['bundle'] as Record<string, unknown>;
  const signature = bundle['signature'] as Record<string, unknown>;

  if (input.publisherState === null) {
    return verdict(false, 'unknown_publisher', [
      finding('unknown_publisher', '$.publisher_id', String(record['publisher_id'])),
    ]);
  }
  if (input.publisherState === 'suspended' || input.publisherState === 'terminated') {
    return verdict(false, 'publisher_suspended', [
      finding('publisher_suspended', '$.publisher_id', input.publisherState),
    ]);
  }

  const key = keyVerdict(input.key, input.now);
  if (!key.usable) {
    // `usable` is unreachable here and is not an admission reason code, so the cast is not a
    // widening: the four failure codes are the intersection of the two vocabularies by design.
    const code = key.reason_code as Exclude<KeyVerdict['reason_code'], 'usable'>;
    return verdict(false, code, [
      finding(code, '$.bundle.signature.key_id', String(signature['key_id'])),
    ]);
  }
  if (input.key !== null && input.key.publisher_id !== record['publisher_id']) {
    return verdict(false, 'unknown_key', [
      finding(
        'key_publisher_mismatch',
        '$.bundle.signature.key_id',
        `${input.key.key_id} belongs to ${input.key.publisher_id}`,
      ),
    ]);
  }
  if (!input.signatureVerified) {
    return verdict(false, 'signature_invalid', [
      finding('signature_invalid', '$.bundle.signature.value', 'signature does not verify'),
    ]);
  }
  if (input.bundleSuspended) {
    return verdict(false, 'bundle_suspended', [
      finding('bundle_suspended', '$.bundle.digest', String(bundle['digest'])),
    ]);
  }

  const expected = appManifestDigest(record);
  if (bundle['manifest_digest'] !== expected) {
    return verdict(false, 'manifest_digest_mismatch', [
      finding(
        'manifest_digest_mismatch',
        '$.bundle.manifest_digest',
        `declared ${String(bundle['manifest_digest'])}, computed ${expected}`,
      ),
    ]);
  }
  if (input.observedBundleDigest !== null && input.observedBundleDigest !== bundle['digest']) {
    return verdict(false, 'bundle_digest_mismatch', [
      finding(
        'bundle_digest_mismatch',
        '$.bundle.digest',
        `declared ${String(bundle['digest'])}, delivered ${input.observedBundleDigest}`,
      ),
    ]);
  }

  if (incompatible.length > 0) return verdict(false, 'incompatible_platform', incompatible);

  const { contributions, findings: contributionFindings } = normaliseContributions(record);
  if (contributionFindings.length > 0) {
    return verdict(false, 'contribution_unknown_type', contributionFindings);
  }
  const known = new Set(input.handlers);
  const missing = contributions.filter((c) => !known.has(c.handler_key));
  if (missing.length > 0) {
    return verdict(
      false,
      'contribution_handler_missing',
      missing.map((c) =>
        finding(
          'contribution_handler_missing',
          `$.contributions.${CONTRIBUTION_MANIFEST_KEYS[c.type]}`,
          `${c.contribution_id} needs handler ${c.handler_key} in ${c.owner}`,
        ),
      ),
    );
  }

  const permissions = ((record['permissions'] as Record<string, unknown>)['requested'] ??
    []) as string[];
  const risky = highRiskPermissions(permissions);
  const reviewed = new Set(input.manualReviewEvidence);
  const unreviewed = risky.filter((p) => !reviewed.has(p));
  if (unreviewed.length > 0) {
    return verdict(
      false,
      'high_risk_permission_unreviewed',
      unreviewed.map((p) =>
        finding('high_risk_permission_unreviewed', '$.permissions.requested', p),
      ),
    );
  }

  const serviceEntry = (record['entrypoints'] as Record<string, unknown>)['service'];
  if (
    serviceEntry !== null &&
    serviceEntry !== undefined &&
    !input.runtime.https_webhook &&
    !input.runtime.managed_code
  ) {
    return verdict(false, 'managed_runtime_disabled', [
      finding('managed_runtime_disabled', '$.entrypoints.service', 'no server path is enabled'),
    ]);
  }

  return verdict(true, 'admitted');
}

// ------------------------------------------------------------------------------- the lifecycle

/**
 * Chapter 21's lifecycle graph, exactly.
 *
 * Three absences carry the milestone's stop gates. There is no edge from `signed` to `enabled`,
 * so consent cannot be skipped. There is no edge back into a review state from anything past
 * `signed`, so a submission cannot be re-reviewed into a different decision after it installed.
 * And `uninstalled` has no outgoing edge at all: reinstalling is a new installation with a new
 * consent, not a resurrection of the one whose data was just exported and scheduled for
 * deletion.
 */
export const INSTALLATION_TRANSITIONS: Readonly<
  Record<ExtensionsInstallationState, readonly ExtensionsInstallationState[]>
> = Object.freeze({
  submitted: Object.freeze(['automated_review'] as const),
  automated_review: Object.freeze(['human_review'] as const),
  human_review: Object.freeze(['approved'] as const),
  approved: Object.freeze(['signed'] as const),
  signed: Object.freeze(['install_pending'] as const),
  install_pending: Object.freeze(['installed_disabled'] as const),
  installed_disabled: Object.freeze([
    'enable_pending',
    'uninstall_pending',
    'suspend_pending',
  ] as const),
  enable_pending: Object.freeze(['enabled', 'installed_disabled', 'emergency_suspended'] as const),
  enabled: Object.freeze([
    'update_pending',
    'installed_disabled',
    'suspend_pending',
    'uninstall_pending',
    'emergency_suspended',
  ] as const),
  update_pending: Object.freeze(['enabled', 'rollback_pending', 'emergency_suspended'] as const),
  rollback_pending: Object.freeze(['enabled', 'emergency_suspended'] as const),
  suspend_pending: Object.freeze(['suspended'] as const),
  suspended: Object.freeze(['reinstatement_review', 'uninstall_pending'] as const),
  reinstatement_review: Object.freeze(['installed_disabled', 'suspended'] as const),
  uninstall_pending: Object.freeze(['data_export_or_retention'] as const),
  data_export_or_retention: Object.freeze(['uninstalled'] as const),
  uninstalled: Object.freeze([] as const),
  emergency_suspended: Object.freeze(['reinstatement_review', 'uninstall_pending'] as const),
});

/** The states in which extension code can run. Chapter 21's "any executable state". */
export const EXECUTABLE_STATES: readonly ExtensionsInstallationState[] = Object.freeze([
  'enable_pending',
  'enabled',
  'rollback_pending',
  'update_pending',
]);

export type TransitionCheck = {
  readonly allowed: boolean;
  readonly reason_code:
    | 'allowed'
    | 'unknown_state'
    | 'not_a_transition'
    | 'backwards'
    | 'skipped'
    | 'terminal';
};

const ORDER: readonly ExtensionsInstallationState[] = Object.freeze([
  'submitted',
  'automated_review',
  'human_review',
  'approved',
  'signed',
  'install_pending',
  'installed_disabled',
  'enable_pending',
  'enabled',
]);

/**
 * Whether one state may follow another.
 *
 * The reason code distinguishes a backwards move from a skipped one because they are different
 * bugs: backwards is usually a retry that lost its idempotency key, and skipped is usually a
 * caller that built its own state machine.
 */
export function checkTransition(
  from: ExtensionsInstallationState,
  to: ExtensionsInstallationState,
): TransitionCheck {
  const answer = (allowed: boolean, reason: TransitionCheck['reason_code']): TransitionCheck =>
    Object.freeze({ allowed, reason_code: reason });
  const next = INSTALLATION_TRANSITIONS[from];
  if (next === undefined || INSTALLATION_TRANSITIONS[to] === undefined) {
    return answer(false, 'unknown_state');
  }
  if (next.includes(to)) return answer(true, 'allowed');
  if (next.length === 0) return answer(false, 'terminal');
  const fromIndex = ORDER.indexOf(from);
  const toIndex = ORDER.indexOf(to);
  if (fromIndex >= 0 && toIndex >= 0) {
    if (toIndex < fromIndex) return answer(false, 'backwards');
    if (toIndex > fromIndex + 1) return answer(false, 'skipped');
  }
  return answer(false, 'not_a_transition');
}

/**
 * The key a retried transition re-states rather than re-runs.
 *
 * The target state is in the material. Without it a caller that enabled and then disabled under
 * one client-supplied key would get the enable's receipt back for the disable.
 */
export function transitionIdempotencyKey(input: {
  readonly installationId: string;
  readonly toState: ExtensionsInstallationState;
  readonly expectedRevision: string;
  readonly requestId: string;
}): string {
  return canonicalDigest({
    expected_revision: input.expectedRevision,
    installation_id: input.installationId,
    request_id: input.requestId,
    to_state: input.toState,
  } as unknown as JsonValue).slice('sha256:'.length, 'sha256:'.length + 40);
}

export function transitionReceiptDigest(receipt: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(receipt)) {
    if (key !== 'digest') covered[key] = receipt[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

// ------------------------------------------------------------------------- consent and grants

export function permissionsDigest(permissions: readonly string[]): string {
  return canonicalDigest([...permissions].sort() as unknown as JsonValue);
}

export function consentDigest(consent: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(consent)) {
    if (key !== 'digest') covered[key] = consent[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

/**
 * Whether a consent still covers what is about to happen.
 *
 * All three digests, not just the manifest's. A disclosure bundle edited after the admin
 * accepted it produces the same manifest digest and a different disclosure digest, and that is
 * exactly the case this exists to catch.
 */
export function consentBinds(
  consent: ExtensionsConsentEvidence,
  expected: {
    readonly manifestDigest: string;
    readonly permissionsDigest: string;
    readonly disclosureDigest: string;
  },
): boolean {
  return (
    consent.manifest_digest === expected.manifestDigest &&
    consent.permissions_digest === expected.permissionsDigest &&
    consent.disclosure_digest === expected.disclosureDigest &&
    consentDigest(consent as unknown as Record<string, unknown>) === consent.digest
  );
}

/** Every granted permission the request did not contain. Empty is the only acceptable answer. */
export function grantFindings(input: {
  readonly requested: readonly string[];
  readonly granted: readonly string[];
  readonly policyAllowed?: readonly string[] | null;
}): readonly ExtensionsFinding[] {
  const requested = new Set(input.requested);
  const out: ExtensionsFinding[] = [];
  for (const permission of [...input.granted].sort()) {
    if (!requested.has(permission)) {
      out.push(finding('grant_wider_than_request', '$.granted', permission));
    } else if (input.policyAllowed && !input.policyAllowed.includes(permission)) {
      out.push(finding('grant_wider_than_policy', '$.granted', permission));
    }
  }
  return Object.freeze(out);
}

/**
 * What an update does to the permission scope.
 *
 * Narrowing takes effect immediately and expansion needs re-consent. The asymmetry is the point:
 * waiting for an admin before *removing* a permission leaves a capability in place that nobody
 * asked for any more, and there is no version of "safer" in which that is the cautious choice.
 */
export function scopeChange(input: {
  readonly previouslyGranted: readonly string[];
  readonly nextRequested: readonly string[];
}): ExtensionsScopeChange {
  const granted = new Set(input.previouslyGranted);
  const next = new Set(input.nextRequested);
  const expanded = [...next].filter((p) => !granted.has(p)).sort();
  const narrowed = [...granted].filter((p) => !next.has(p)).sort();
  return Object.freeze({
    expanded: Object.freeze(expanded),
    narrowed: Object.freeze(narrowed),
    requires_reconsent: expanded.length > 0,
    effective_immediately: Object.freeze([...granted].filter((p) => next.has(p)).sort()),
  });
}

// ---------------------------------------------------------------------------------- the bridge

export const DEFAULT_MAX_MESSAGE_BYTES = 65536;
export const DEFAULT_MAX_MESSAGES_PER_MINUTE = 600;

/**
 * The Content-Security-Policy a third-party frame is served under.
 *
 * `sandbox allow-scripts` without `allow-same-origin` is what makes the frame an opaque origin:
 * it can run its own code and cannot reach the host's storage, cookies or DOM. `allow-popups`,
 * `allow-top-navigation` and `allow-downloads` are all absent, which is chapter 21's "CSP
 * disallows same-origin privilege, top navigation, downloads". `connect-src` is the manifest's
 * declared allowlist and nothing else, so the network destinations are the ones that were
 * reviewed.
 */
export function cspFor(input: {
  readonly allowedOrigins: readonly string[];
  readonly hostOrigin: string;
}): string {
  const connect = [...new Set(input.allowedOrigins)].sort().join(' ');
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    `connect-src ${connect.length > 0 ? connect : "'none'"}`,
    `frame-ancestors ${input.hostOrigin}`,
    "form-action 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    'sandbox allow-scripts',
  ].join('; ');
}

export interface BridgeCheckInput {
  readonly message: unknown;
  readonly session: ExtensionsBridgeSession;
  readonly observedOrigin: string;
  readonly sourceIsSessionFrame: boolean;
  readonly byteLength: number;
  readonly messagesInWindow: number;
  readonly openCorrelations: readonly string[];
  readonly installationState: ExtensionsInstallationState;
}

/**
 * Everything wrong with one inbound bridge message.
 *
 * All findings, not the first: a publisher whose frame posts from the wrong window *and* exceeds
 * the size limit should learn both in one round trip rather than in two deployments. The source
 * window check is separate from the origin check on purpose — `event.origin` is trustworthy but
 * says nothing about *which* frame on that origin sent it, and an app with two frames is exactly
 * the case where that matters.
 */
export function bridgeFindings(input: BridgeCheckInput): readonly ExtensionsFinding[] {
  const out: ExtensionsFinding[] = [];
  if (input.session.state !== 'open') {
    out.push(finding('session_closed', '$.session', input.session.state));
  }
  if (!EXECUTABLE_STATES.includes(input.installationState)) {
    out.push(finding('installation_not_executable', '$.installation', input.installationState));
  }
  if (input.observedOrigin !== input.session.frame_origin) {
    out.push(
      finding(
        'origin_mismatch',
        '$.origin',
        `${input.observedOrigin} is not ${input.session.frame_origin}`,
      ),
    );
  }
  if (!input.sourceIsSessionFrame) {
    out.push(finding('wrong_source_window', '$.source', 'not this session’s frame'));
  }
  if (input.byteLength > input.session.max_message_bytes) {
    out.push(
      finding(
        'message_too_large',
        '$.payload',
        `${input.byteLength} > ${input.session.max_message_bytes}`,
      ),
    );
  }
  if (input.messagesInWindow > input.session.max_messages_per_minute) {
    out.push(
      finding(
        'rate_exceeded',
        '$.session',
        `${input.messagesInWindow} > ${input.session.max_messages_per_minute} per minute`,
      ),
    );
  }
  const violations = validate(BRIDGE_MESSAGE_SCHEMA, input.message);
  if (violations.length > 0) {
    out.push(...violationFindings(violations, 'message_schema_invalid'));
    return Object.freeze(out);
  }
  const message = input.message as ExtensionsBridgeMessage;
  if (message.installation_id !== input.session.installation_id) {
    out.push(finding('installation_mismatch', '$.installation_id', message.installation_id));
  }
  if (message.kind === 'response' && !input.openCorrelations.includes(message.correlation_id)) {
    out.push(finding('unknown_correlation', '$.correlation_id', message.correlation_id));
  }
  if (message.kind === 'request' && input.openCorrelations.includes(message.correlation_id)) {
    out.push(finding('replayed_correlation', '$.correlation_id', message.correlation_id));
  }
  return Object.freeze(out);
}

// ---------------------------------------------------------------------------------- the egress

/**
 * Whether an outbound request from an extension may leave.
 *
 * The allowlist is the manifest's and nothing else. There is no company override and no runtime
 * flag, because a destination that can be added after review is a destination that was not
 * reviewed. A destination that does not parse is refused rather than compared as a string:
 * `https://evil.example.com#https://app.example.com` starts with nothing useful.
 */
export function egressVerdict(input: {
  readonly destination: string;
  readonly allowedOrigins: readonly string[];
  readonly installationState: ExtensionsInstallationState;
  readonly runtime: ExtensionsRuntimeProfile;
}): ExtensionsEgressDecision {
  const decide = (
    allowed: boolean,
    reason: ExtensionsEgressDecision['reason_code'],
  ): ExtensionsEgressDecision =>
    Object.freeze({ allowed, reason_code: reason, destination: input.destination.slice(0, 2048) });

  if (!EXECUTABLE_STATES.includes(input.installationState)) {
    return decide(false, 'installation_not_enabled');
  }
  if (!input.runtime.https_webhook && !input.runtime.managed_code) {
    return decide(false, 'managed_runtime_disabled');
  }
  let url: URL;
  try {
    url = new URL(input.destination);
  } catch {
    return decide(false, 'destination_unparseable');
  }
  if (url.protocol !== 'https:') return decide(false, 'scheme_not_https');
  if (!input.allowedOrigins.includes(url.origin)) return decide(false, 'origin_not_declared');
  return decide(true, 'allowed');
}

/**
 * The runtime profile this repository ships.
 *
 * `managed_code` is false and the gate refuses any other value without a MEASURED sandbox and
 * isolation spike behind it. The iframe and webhook paths are complete; the managed path is not
 * a path at all yet, and a profile that said otherwise would be the manifest-only security
 * theatre the milestone forbids.
 */
export const SHIPPED_RUNTIME_PROFILE: ExtensionsRuntimeProfile = Object.freeze({
  cross_origin_iframe: true,
  https_webhook: true,
  managed_code: false,
  evidence: 'docs/implementation/spikes/sandbox-isolation.v1.json',
});

// -------------------------------------------------------------------------------- uninstall

const DAY_MS = 86400000;

/**
 * When an uninstalled App's data may actually be removed.
 *
 * `retain_legal_hold` returns `null`, which is not "never" — it is "not on a clock", and the
 * hold has to be released by the privacy service before anything is deleted. Returning a far
 * future date instead would let the retention job eventually delete data under a live hold.
 */
export function retentionDeadline(
  policy: 'delete_immediately' | 'delete_after_30d' | 'delete_after_90d' | 'retain_legal_hold',
  uninstalledAt: string,
): string | null {
  const at = Date.parse(uninstalledAt);
  if (Number.isNaN(at)) return null;
  switch (policy) {
    case 'delete_immediately':
      return new Date(at).toISOString();
    case 'delete_after_30d':
      return new Date(at + 30 * DAY_MS).toISOString();
    case 'delete_after_90d':
      return new Date(at + 90 * DAY_MS).toISOString();
    case 'retain_legal_hold':
      return null;
    default:
      return null;
  }
}
