// @ottili/contracts-core — the legal contract surface.
//
// Blueprint chapters 81 and 82, and LEGAL_COMPLIANCE_AND_GOVERNANCE.md in full. Every function
// here answers a question a lawyer would ask and a schema check cannot: may this be published,
// does this acceptance still cover this company, is this claim still true today.
//
// The thing that makes the module worth having is what it refuses to do. There is no function
// that produces an approval, no function that marks a source verified, and no function that
// turns a draft into a contract. Those are human acts; this validates records of them.

import { LEGAL_V2_SCHEMA } from './generated/schemas.js';
import type {
  LegalAcceptance,
  LegalAiCapability,
  LegalApplicabilityRule,
  LegalApprovalRecord,
  LegalComplianceClaim,
  LegalDebtRecord,
  LegalLegalDocument,
  LegalDocumentStatus,
  LegalGateEvaluation,
  LegalLegalEntity,
  LegalOssComponent,
  LegalReleaseGateId,
  LegalReleaseProfile,
  LegalSubprocessor,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';

export type { LegalLegalDocument as LegalDocument } from './generated/types.js';

export type {
  Legal,
  LegalAcceptance,
  LegalAcceptanceChannel,
  LegalAiCapability,
  LegalApplicabilityRule,
  LegalApplicabilityStatus,
  LegalApprovalRecord,
  LegalAuditStatus,
  LegalComplianceClaim,
  LegalCustomerType,
  LegalDebtRecord,
  LegalDeploymentMode,
  LegalLegalDocument,
  LegalDocumentStatus,
  LegalDocumentType,
  LegalGateEvaluation,
  LegalGateOutcome,
  LegalLegalEntity,
  LegalOssComponent,
  LegalReleaseGateId,
  LegalReleaseProfile,
  LegalSubprocessor,
} from './generated/types.js';

export const LEGAL_WIRE_TAG = 'ottili.legal/v2' as const;

export const LEGAL_DOCUMENT_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'legalDocument');
export const LEGAL_ACCEPTANCE_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'acceptance');
export const LEGAL_ENTITY_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'legalEntity');
export const LEGAL_SUBPROCESSOR_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'subprocessor');
export const LEGAL_CLAIM_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'complianceClaim');
export const LEGAL_DEBT_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'debtRecord');
export const LEGAL_AI_CAPABILITY_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'aiCapability');
export const LEGAL_OSS_COMPONENT_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'ossComponent');
export const LEGAL_GATE_EVALUATION_SCHEMA = subSchema(LEGAL_V2_SCHEMA, 'gateEvaluation');

export function validateLegalDocument(value: unknown): readonly SchemaViolation[] {
  return validate(LEGAL_V2_SCHEMA, { schema_version: LEGAL_WIRE_TAG, document: value });
}

export function validateAcceptance(value: unknown): readonly SchemaViolation[] {
  return validate(LEGAL_ACCEPTANCE_SCHEMA, value);
}

/* -------------------------------------------------------------- the state machine */

/**
 * The transitions §9 permits, and only those.
 *
 * `WITHDRAWN` is reachable from every live state because withdrawing a document is always
 * possible and never conditional; `EFFECTIVE` is reachable only through `APPROVED`, which is the
 * whole point of having the state.
 */
const TRANSITIONS: Readonly<Record<LegalDocumentStatus, readonly LegalDocumentStatus[]>> =
  Object.freeze({
    DRAFT: ['LEGAL_REVIEW', 'WITHDRAWN'],
    LEGAL_REVIEW: ['DRAFT', 'APPROVED', 'WITHDRAWN'],
    APPROVED: ['SCHEDULED', 'EFFECTIVE', 'WITHDRAWN'],
    SCHEDULED: ['EFFECTIVE', 'WITHDRAWN'],
    EFFECTIVE: ['SUPERSEDED', 'WITHDRAWN'],
    SUPERSEDED: [],
    WITHDRAWN: [],
  });

export type TransitionRefusal =
  | 'unknown_transition'
  | 'terminal_state'
  | 'approval_required'
  | 'approval_expired'
  | 'effective_date_required'
  | 'source_unverified';

export interface TransitionCheck {
  readonly allowed: boolean;
  readonly refusal?: TransitionRefusal;
  readonly detail?: string;
}

const ALLOWED = Object.freeze({ allowed: true }) as TransitionCheck;

function refuse(refusal: TransitionRefusal, detail: string): TransitionCheck {
  return Object.freeze({ allowed: false, detail, refusal });
}

/**
 * Whether a document may move to `to`, now.
 *
 * The two interesting refusals are `approval_required` and `source_unverified`, and they are
 * checked in that order because they are different failures: the first is a missing human act,
 * the second is a document whose *source* was never confirmed against official records. LEG-003
 * is exactly the second, and it is the reason an import can never produce an approved document
 * however many times it runs.
 */
export function documentTransition(
  document: LegalLegalDocument,
  to: LegalDocumentStatus,
  now: Date,
): TransitionCheck {
  const allowed = TRANSITIONS[document.status] ?? [];
  if (allowed.length === 0) {
    return refuse('terminal_state', `${document.status} is terminal.`);
  }
  if (!allowed.includes(to)) {
    return refuse(
      'unknown_transition',
      `${document.status} does not lead to ${to}; it leads to ${allowed.join(', ')}.`,
    );
  }
  if (to === 'WITHDRAWN') return ALLOWED;

  if (to === 'APPROVED') {
    if (!document.source_verified) {
      return refuse(
        'source_unverified',
        `${document.document_id}@${document.version} was imported with source_verified:false. ` +
          'A verified document is a new version with verified evidence, not this one relabelled.',
      );
    }
    const approval = document.approval;
    if (approval === null || approval === undefined) {
      return refuse(
        'approval_required',
        'APPROVED requires an approval record. This system validates one; it cannot produce one.',
      );
    }
    const expired = approvalExpired(approval, now);
    if (expired) {
      return refuse('approval_expired', `The approval ${approval.approval_ref} has expired.`);
    }
  }

  if (to === 'EFFECTIVE' || to === 'SCHEDULED') {
    if (document.effective_at === null || document.effective_at === undefined) {
      return refuse(
        'effective_date_required',
        'A document cannot become effective without the date it becomes effective on.',
      );
    }
  }
  return ALLOWED;
}

export function approvalExpired(approval: LegalApprovalRecord, now: Date): boolean {
  const expires = approval.expires_at;
  if (expires === null || expires === undefined) return false;
  return Date.parse(expires) <= now.getTime();
}

/**
 * Roles that may never appear as an approver.
 *
 * The schema's `approver_role` enum already excludes engineering, so this catches the other
 * shape of the same problem: a legal role claimed by the actor who is asking for the approval.
 */
export type ApprovalRefusal =
  | 'self_approval'
  | 'approval_expired'
  | 'evidence_missing'
  | 'wrong_role_for_gate';

export interface ApprovalCheck {
  readonly accepted: boolean;
  readonly refusal?: ApprovalRefusal;
  readonly detail?: string;
}

/**
 * Whether an approval record may be attached by this actor.
 *
 * Self-approval is refused unconditionally. There is no `requester_may_approve` option, because
 * unlike an operational approval — where a single-person team is a real situation — a legal
 * approval is exactly the thing that must come from somebody other than the person shipping.
 */
export function checkApproval(input: {
  readonly approval: LegalApprovalRecord;
  readonly requestedByActorId: string;
  readonly now: Date;
  readonly requiredRoles?: readonly string[];
}): ApprovalCheck {
  const { approval, requestedByActorId, now } = input;
  if (approval.approver_id === requestedByActorId) {
    return {
      accepted: false,
      detail: `${requestedByActorId} cannot approve their own submission.`,
      refusal: 'self_approval',
    };
  }
  if (approvalExpired(approval, now)) {
    return { accepted: false, detail: 'The approval has expired.', refusal: 'approval_expired' };
  }
  if (approval.evidence_refs.length === 0) {
    return {
      accepted: false,
      detail: 'An approval with no evidence reference is an assertion.',
      refusal: 'evidence_missing',
    };
  }
  const required = input.requiredRoles;
  if (required !== undefined && required.length > 0 && !required.includes(approval.approver_role)) {
    return {
      accepted: false,
      detail: `This gate requires ${required.join(' or ')}; the approval is by a ${approval.approver_role}.`,
      refusal: 'wrong_role_for_gate',
    };
  }
  return { accepted: true };
}

/* --------------------------------------------------------- the applicability engine */

export interface ApplicabilityContext {
  readonly product: string;
  readonly release_profile: LegalReleaseProfile;
  readonly plan?: string | null;
  readonly customer_type: LegalLegalDocument extends never ? never : string;
  readonly region: string;
  readonly deployment_mode: string;
  readonly enabled_apps?: readonly string[];
}

/**
 * Whether a rule matches a context.
 *
 * Every dimension is a membership test against a declared list, and an **empty list matches
 * nothing**. That is the opposite of the usual convention and it is deliberate: the consequence
 * of a wrong match here is showing somebody a contract that does not govern them, or failing to
 * show them one that does. A document whose author forgot to say which products it covers
 * should cover none of them until they say.
 */
export function matchesApplicability(
  rule: LegalApplicabilityRule | null | undefined,
  context: ApplicabilityContext,
): boolean {
  if (rule === null || rule === undefined) return false;
  if (!rule.products.includes(context.product)) return false;
  if (!rule.release_profiles.includes(context.release_profile)) return false;
  if (!rule.customer_types.includes(context.customer_type as never)) return false;
  if (!rule.regions.includes(context.region)) return false;
  if (!rule.deployment_modes.includes(context.deployment_mode as never)) return false;
  const plans = rule.plans;
  if (plans !== undefined && plans.length > 0) {
    if (context.plan === null || context.plan === undefined) return false;
    if (!plans.includes(context.plan)) return false;
  }
  const app = rule.requires_enabled_app;
  if (app !== null && app !== undefined && app.length > 0) {
    if (!(context.enabled_apps ?? []).includes(app)) return false;
  }
  return true;
}

/**
 * Whether a document version is the one in force right now.
 *
 * `SCHEDULED` is deliberately not in force: it is approved and dated and has not arrived. A
 * reader served a scheduled version would be reading terms that do not yet bind anybody.
 */
export function isInForce(document: LegalLegalDocument, now: Date): boolean {
  if (document.status !== 'EFFECTIVE') return false;
  if (document.withdrawn_at !== null && document.withdrawn_at !== undefined) return false;
  const effective = document.effective_at;
  if (effective === null || effective === undefined) return false;
  if (Date.parse(effective) > now.getTime()) return false;
  const expires = document.expires_at;
  if (expires !== null && expires !== undefined && Date.parse(expires) <= now.getTime()) {
    return false;
  }
  return true;
}

/**
 * The documents that apply to a context, in one locale, right now.
 *
 * A missing locale is **not** filled in from another one. §21 requires that a missing approved
 * translation blocks that locale rather than falling back silently — a German reader shown the
 * English terms has been shown a document they did not agree to, in a language the contract does
 * not use.
 */
export function resolveApplicable(input: {
  readonly documents: readonly LegalLegalDocument[];
  readonly context: ApplicabilityContext;
  readonly locale: string;
  readonly now: Date;
}): {
  readonly applicable: readonly LegalLegalDocument[];
  readonly missingLocales: readonly string[];
} {
  const inScope = input.documents.filter(
    (document) =>
      matchesApplicability(document.applicability, input.context) && isInForce(document, input.now),
  );
  const byDocument = new Map<string, LegalLegalDocument[]>();
  for (const document of inScope) {
    const bucket = byDocument.get(document.document_id) ?? [];
    bucket.push(document);
    byDocument.set(document.document_id, bucket);
  }
  const applicable: LegalLegalDocument[] = [];
  const missingLocales: string[] = [];
  for (const [documentId, versions] of [...byDocument].sort(([left], [right]) =>
    left < right ? -1 : 1,
  )) {
    const localised = versions.find((version) => version.locale === input.locale);
    if (localised === undefined) {
      missingLocales.push(documentId);
      continue;
    }
    applicable.push(localised);
  }
  return { applicable, missingLocales };
}

/* ------------------------------------------------------------------- acceptance */

export type CoverageGapReason =
  | 'never_accepted'
  | 'digest_changed'
  | 'wrong_locale'
  | 'superseded_version'
  | 'wrong_company';

export interface CoverageGap {
  readonly document_id: string;
  readonly required_record_id: string;
  readonly required_digest: string;
  readonly reason: CoverageGapReason;
}

/**
 * Which of the applicable documents this company has not accepted as they now stand.
 *
 * Coverage is recomputed rather than stored. An acceptance holds a digest; the applicable set
 * holds the digest that is in force. When a document is superseded the two stop matching, and
 * coverage lapses without anybody remembering to run an invalidation — which is the failure mode
 * a stored `covered` boolean has.
 */
export function acceptanceCoverage(input: {
  readonly applicable: readonly LegalLegalDocument[];
  readonly acceptances: readonly LegalAcceptance[];
  readonly companyId: string;
  readonly locale: string;
}): readonly CoverageGap[] {
  const gaps: CoverageGap[] = [];
  for (const document of input.applicable) {
    const forDocument = input.acceptances.filter(
      (acceptance) => acceptance.document_id === document.document_id,
    );
    if (forDocument.length === 0) {
      gaps.push({
        document_id: document.document_id,
        reason: 'never_accepted',
        required_digest: document.digest,
        required_record_id: document.record_id,
      });
      continue;
    }
    const forCompany = forDocument.filter(
      (acceptance) => acceptance.company_id === input.companyId,
    );
    if (forCompany.length === 0) {
      gaps.push({
        document_id: document.document_id,
        reason: 'wrong_company',
        required_digest: document.digest,
        required_record_id: document.record_id,
      });
      continue;
    }
    const exact = forCompany.find((acceptance) => acceptance.digest === document.digest);
    if (exact === undefined) {
      gaps.push({
        document_id: document.document_id,
        reason: 'digest_changed',
        required_digest: document.digest,
        required_record_id: document.record_id,
      });
      continue;
    }
    if (exact.locale !== input.locale) {
      gaps.push({
        document_id: document.document_id,
        reason: 'wrong_locale',
        required_digest: document.digest,
        required_record_id: document.record_id,
      });
    }
  }
  return gaps;
}

/** The digest an acceptance receipt is bound to. Canonical, so two identical receipts agree. */
export function acceptanceReceiptDigest(input: {
  readonly actor_id: string;
  readonly company_id: string;
  readonly record_id: string;
  readonly digest: string;
  readonly locale: string;
  readonly channel: string;
  readonly accepted_at: string;
  readonly policy_revision: string;
}): string {
  return canonicalDigest({
    accepted_at: input.accepted_at,
    actor_id: input.actor_id,
    channel: input.channel,
    company_id: input.company_id,
    digest: input.digest,
    locale: input.locale,
    policy_revision: input.policy_revision,
    record_id: input.record_id,
  });
}

/* -------------------------------------------------------------------- publication */

export type PublicationRefusal =
  | 'not_effective'
  | 'source_unverified'
  | 'digest_mismatch'
  | 'missing_effective_date'
  | 'missing_approver'
  | 'approval_expired'
  | 'entity_conflict'
  | 'missing_locale'
  | 'withdrawn'
  | 'no_applicability';

export interface PublicationCheck {
  readonly publishable: boolean;
  readonly refusals: readonly { readonly code: PublicationRefusal; readonly detail: string }[];
}

/**
 * G7, as a function.
 *
 * §16: an applicable `source_verified:false` source is a hard failure, not a warning. So are a
 * missing effective date, a missing approver, an expired approval and an entity conflict — each
 * is listed rather than short-circuited, because a publisher fixing one wants to know about the
 * other three now rather than after the next run.
 */
export function publicationCheck(input: {
  readonly document: LegalLegalDocument;
  readonly archivedDigest?: string | null;
  readonly entities?: readonly LegalLegalEntity[];
  readonly now: Date;
}): PublicationCheck {
  const { document, now } = input;
  const refusals: { code: PublicationRefusal; detail: string }[] = [];

  if (document.withdrawn_at !== null && document.withdrawn_at !== undefined) {
    refusals.push({ code: 'withdrawn', detail: 'The document has been withdrawn.' });
  }
  if (!isInForce(document, now)) {
    refusals.push({
      code: 'not_effective',
      detail: `Status is ${document.status}; only an in-force EFFECTIVE version is publishable.`,
    });
  }
  if (!document.source_verified) {
    refusals.push({
      code: 'source_unverified',
      detail: 'source_verified is false. §16 makes this a hard G7 failure, not a warning.',
    });
  }
  if (document.effective_at === null || document.effective_at === undefined) {
    refusals.push({ code: 'missing_effective_date', detail: 'No effective date.' });
  }
  const approval = document.approval;
  if (approval === null || approval === undefined) {
    refusals.push({ code: 'missing_approver', detail: 'No approval record.' });
  } else if (approvalExpired(approval, now)) {
    refusals.push({
      code: 'approval_expired',
      detail: `Approval ${approval.approval_ref} expired at ${String(approval.expires_at)}.`,
    });
  }
  if (document.applicability === null || document.applicability === undefined) {
    refusals.push({
      code: 'no_applicability',
      detail: 'A document with no applicability rule governs nobody and must not be published.',
    });
  }
  const archived = input.archivedDigest;
  if (archived !== undefined && archived !== null && archived !== document.digest) {
    refusals.push({
      code: 'digest_mismatch',
      detail: `The archive holds ${archived}; the record claims ${document.digest}.`,
    });
  }
  const entities = input.entities ?? [];
  const conflicted = entities.filter(
    (entity) => entity.status === 'CONFLICTING' || entity.status === 'UNKNOWN',
  );
  if (conflicted.length > 0) {
    refusals.push({
      code: 'entity_conflict',
      detail: `Corporate truth is unresolved for ${conflicted.map((entity) => `${entity.entity_id}:${entity.role}`).join(', ')}.`,
    });
  }
  // An *empty* registry is the strongest form of unknown, and checking only for conflicts would
  // let a document publish because nobody had recorded an entity to conflict with. §1 is explicit
  // that UNKNOWN is a blocking value rather than permission to infer the operator from branding,
  // and "no record at all" is not a weaker statement than "recorded as unknown".
  if (!entities.some((entity) => entity.role === 'contracting' && entity.status === 'VERIFIED')) {
    refusals.push({
      code: 'entity_conflict',
      detail:
        'No verified contracting entity. A published legal document names who is bound by it, ' +
        'and an empty entity register does not.',
    });
  }
  return { publishable: refusals.length === 0, refusals };
}

/* ------------------------------------------------------------------------ claims */

/**
 * Whether a compliance claim may be shown today.
 *
 * Expiry is checked at read time, so a claim whose evidence lapsed is suppressed by the next
 * request rather than by a job somebody has to remember to run. `CERTIFIED` additionally
 * requires a named certification record: §21 is explicit that it can never be inferred.
 */
export function claimIsPublishable(
  claim: LegalComplianceClaim,
  now: Date,
): { readonly publishable: boolean; readonly reason?: string } {
  if (claim.evidence_state === 'UNVERIFIED' || claim.evidence_state === 'READY_FOR_ASSESSMENT') {
    return { publishable: false, reason: `evidence_state is ${claim.evidence_state}` };
  }
  const expires = claim.expires_at;
  if (expires !== null && expires !== undefined && Date.parse(expires) <= now.getTime()) {
    return { publishable: false, reason: `evidence expired at ${expires}` };
  }
  if ((claim.evidence_refs ?? []).length === 0) {
    return { publishable: false, reason: 'no evidence reference' };
  }
  if (claim.evidence_state === 'CERTIFIED') {
    const record = claim.certification_record;
    if (record === null || record === undefined || record.length === 0) {
      return {
        publishable: false,
        reason: 'CERTIFIED without a named external certification record',
      };
    }
  }
  return { publishable: true };
}

/* ------------------------------------------------------------------- release gates */

/**
 * Which gates a release profile must satisfy, from §16.
 *
 * `engineering_alpha` requires none of them, and that is the whole reason the table exists: a
 * red customer-facing gate must not stop local engineering work, and local engineering work must
 * not be mistaken for a customer-facing release.
 */
export const PROFILE_GATES: Readonly<Record<LegalReleaseProfile, readonly LegalReleaseGateId[]>> =
  Object.freeze({
    engineering_alpha: [],
    public_apache_package_alpha: ['G0', 'G6'],
    private_managed_beta: ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G7'],
    public_beta_free: ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'],
    paid: ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'],
    enterprise_ga: ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'],
  });

/** §15's accountable owner and required human approver per gate. */
export const GATE_OWNERS: Readonly<
  Record<
    LegalReleaseGateId,
    { readonly accountable: string; readonly approvers: readonly string[] }
  >
> = Object.freeze({
  G0: { accountable: 'Corporate Legal', approvers: ['authorized_director', 'company_counsel'] },
  G1: { accountable: 'Privacy', approvers: ['privacy_counsel', 'dpo'] },
  G2: { accountable: 'Vendor Privacy', approvers: ['privacy_counsel', 'security_lead'] },
  G3: {
    accountable: 'Commercial Legal',
    approvers: ['commercial_counsel', 'authorized_business_owner'],
  },
  G4: { accountable: 'AI Governance', approvers: ['ai_legal_risk_approver', 'product_owner'] },
  G5: {
    accountable: 'Security/Product Compliance',
    approvers: ['security_lead', 'legal_product_approver'],
  },
  G6: { accountable: 'OSS Program', approvers: ['oss_legal_approver'] },
  G7: {
    accountable: 'Legal Operations',
    approvers: ['document_owner', 'authorized_legal_approver'],
  },
});

export interface GateEvidence {
  /** Open debt records, which block the gates they are filed against. */
  readonly debt: readonly LegalDebtRecord[];
  /** Approvals recorded for this gate, if any. */
  readonly approvals?: readonly LegalApprovalRecord[];
  /** Extra machine-checkable failures the caller has already established. */
  readonly findings?: readonly string[];
  /** True when the caller could not evaluate this gate here at all. */
  readonly blocked?: string | null;
}

/**
 * Evaluate one gate for one profile.
 *
 * A gate with open debt filed against it is `FAIL` whatever else is true — §18: debt cannot be
 * relabelled by adding UI. A gate the caller could not evaluate is `BLOCKED`, which is neither a
 * pass nor a failure, because nobody looked.
 *
 * A gate with no findings and no debt is still not `PASS` unless a human approval exists. This is
 * the rule the whole milestone turns on: the code can prove that the technical evidence is in
 * place and it cannot supply the approval, so the best a green service can report is
 * `BLOCKED — awaiting <role>`.
 */
export function evaluateGate(input: {
  readonly gate: LegalReleaseGateId;
  readonly releaseProfile: LegalReleaseProfile;
  readonly evidence: GateEvidence;
  readonly now: Date;
}): LegalGateEvaluation {
  const { gate, releaseProfile, evidence, now } = input;
  const owners = GATE_OWNERS[gate];
  const base = {
    accountable_owner: owners.accountable,
    evaluated_at: now.toISOString(),
    gate,
    release_profile: releaseProfile,
    required_human_approver: owners.approvers,
  } as const;

  if (!PROFILE_GATES[releaseProfile].includes(gate)) {
    return { ...base, open_debt: [], outcome: 'NOT_APPLICABLE', reasons: [] };
  }

  const openDebt = evidence.debt
    .filter((record) => record.gate.includes(gate) && isOpenDebt(record))
    .map((record) => record.id);
  const findings = [...(evidence.findings ?? [])];

  if (openDebt.length > 0) {
    return {
      ...base,
      open_debt: openDebt,
      outcome: 'FAIL',
      reasons: [...findings, `open legal debt: ${openDebt.join(', ')}`],
    };
  }
  if (findings.length > 0) {
    return { ...base, open_debt: [], outcome: 'FAIL', reasons: findings };
  }
  const blocked = evidence.blocked;
  if (blocked !== null && blocked !== undefined && blocked.length > 0) {
    return { ...base, open_debt: [], outcome: 'BLOCKED', reasons: [blocked] };
  }

  const approvals = (evidence.approvals ?? []).filter(
    (approval) =>
      owners.approvers.includes(approval.approver_role) && !approvalExpired(approval, now),
  );
  if (approvals.length === 0) {
    return {
      ...base,
      open_debt: [],
      outcome: 'BLOCKED',
      reasons: [
        `no current approval by ${owners.approvers.join(' or ')}. ` +
          'The technical evidence is in place; the human decision is not, and no code path can supply it.',
      ],
    };
  }
  return { ...base, open_debt: [], outcome: 'PASS', reasons: [] };
}

/** Debt is open until it has a resolution reference. A status change alone does not close it. */
export function isOpenDebt(record: LegalDebtRecord): boolean {
  const resolution = record.resolution_ref;
  return resolution === null || resolution === undefined || resolution.length === 0;
}

/** The overall verdict for a profile: the worst outcome across its required gates. */
export function releaseVerdict(
  evaluations: readonly LegalGateEvaluation[],
): 'RED' | 'BLOCKED' | 'GREEN' {
  const relevant = evaluations.filter((entry) => entry.outcome !== 'NOT_APPLICABLE');
  if (relevant.some((entry) => entry.outcome === 'FAIL')) return 'RED';
  if (relevant.some((entry) => entry.outcome === 'BLOCKED')) return 'BLOCKED';
  // A profile with no required gates — engineering_alpha — is green because nothing is claimed
  // about it publicly, not because it passed anything.
  return 'GREEN';
}

/* --------------------------------------------------------------------- AI and OSS */

export type AiReleaseRefusal =
  | 'no_intended_purpose'
  | 'role_undecided'
  | 'no_evaluation'
  | 'no_human_oversight'
  | 'no_transparency_notice'
  | 'no_incident_path'
  | 'prohibited'
  | 'not_approved'
  | 'classification_pending';

/**
 * Whether an AI capability may be enabled for a profile.
 *
 * §11 lists what a record must contain; this refuses on each missing piece by name rather than
 * with one "incomplete". A capability classified `prohibited` is refused for every profile, and a
 * `NEEDS_LEGAL_REVIEW` classification is refused for every customer-facing one — an unclassified
 * capability is not a low-risk capability.
 */
export function aiCapabilityRefusals(
  capability: LegalAiCapability,
  releaseProfile: LegalReleaseProfile,
): readonly AiReleaseRefusal[] {
  const refusals: AiReleaseRefusal[] = [];
  if (capability.risk_classification === 'prohibited') refusals.push('prohibited');
  if (releaseProfile === 'engineering_alpha') return refusals;

  if (capability.intended_purpose.trim().length < 8) refusals.push('no_intended_purpose');
  if (capability.ottili_role === 'UNDECIDED') refusals.push('role_undecided');
  if (capability.risk_classification === 'NEEDS_LEGAL_REVIEW') {
    refusals.push('classification_pending');
  }
  if ((capability.evaluation_refs ?? []).length === 0) refusals.push('no_evaluation');
  if (isBlank(capability.human_oversight)) refusals.push('no_human_oversight');
  // A deterministic path is honestly outside the AI-system role, so it owes no AI notice.
  if (capability.ottili_role !== 'not_ai' && isBlank(capability.transparency_notice_ref)) {
    refusals.push('no_transparency_notice');
  }
  if (isBlank(capability.incident_path_ref)) refusals.push('no_incident_path');
  if (capability.status !== 'APPROVED') refusals.push('not_approved');
  return refusals;
}

function isBlank(value: string | null | undefined): boolean {
  return value === null || value === undefined || value.trim().length === 0;
}

/**
 * G6: which components block the artifact they are in.
 *
 * `unknown`, `custom` and `prohibited` block. `allowed_with_notice` does not block and does
 * require the notice bundle to contain it, which is checked where the bundle is.
 */
export function blockingComponents(
  components: readonly LegalOssComponent[],
): readonly LegalOssComponent[] {
  return components.filter(
    (component) =>
      component.decision === 'unknown' ||
      component.decision === 'custom' ||
      component.decision === 'prohibited',
  );
}

/**
 * Whether real production flows stay inside the approved subprocessor set.
 *
 * §21(3): discovery must be a *subset*, and a generic or null provider is a finding rather than
 * an unknown to be ignored — "cloud hosting provider" on a public subprocessor list tells a
 * customer nothing they can act on.
 */
export function vendorDiscoveryFindings(input: {
  readonly discovered: readonly { readonly vendor_id: string; readonly host: string }[];
  readonly approved: readonly LegalSubprocessor[];
}): readonly string[] {
  const approved = new Map(
    input.approved
      .filter((entry) => entry.status === 'APPROVED')
      .map((entry) => [entry.subprocessor_id, entry]),
  );
  const findings: string[] = [];
  for (const flow of input.discovered) {
    const record = approved.get(flow.vendor_id);
    if (record === undefined) {
      findings.push(
        `${flow.vendor_id} (${flow.host}) is reached in production and is not an approved subprocessor`,
      );
      continue;
    }
    if (record.entity_name === null || record.entity_name === undefined) {
      findings.push(`${flow.vendor_id} is approved with no named entity`);
    }
    if (record.regions.length === 0) {
      findings.push(`${flow.vendor_id} is approved with no declared region`);
    }
    if (record.transfer_mechanism === 'UNKNOWN') {
      findings.push(`${flow.vendor_id} has no decided transfer mechanism`);
    }
  }
  return findings;
}
