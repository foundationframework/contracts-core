// @ottili/contracts-core — the Marketplace contract surface.
//
// Blueprint chapters 23, 24 and 82. Marketplace owns discovery, review, commercial metadata and
// the orchestration around them. It executes nothing and it books nothing: the extension runtime
// runs code, `services/billing` moves money, and the two functions here that touch either of
// those subjects — `checkRefundTransition` and `refundIdempotencyKey` — describe a request and a
// receipt rather than a ledger entry.
//
// Three properties are worth reading before the code:
//
//   `submissionAuthority` is computed, never stored. A publisher's right to submit is a function
//   of which document digests they have accepted *now*; storing it as a flag is how a publisher
//   keeps submitting under terms that were replaced last quarter.
//
//   `reviewVerdict` refuses a manual check with no evidence. A high-risk permission whose gate
//   was "approved" by a reviewer who wrote nothing is indistinguishable from one nobody looked
//   at, and the milestone's rule is that first-party status does not bypass the risk gates
//   either.
//
//   `REFUND_TRANSITIONS` has no edge from `refund_failed` back to `refund_approved`. A failed
//   provider call is retried by re-entering `refund_processing` under the same idempotency key;
//   re-approving would mint a second key and, eventually, a second refund.

import { MARKETPLACE_V2_SCHEMA } from './generated/schemas.js';
import type {
  MarketplaceAdvisory,
  MarketplaceDisclosureBundle,
  MarketplaceListingState,
  MarketplaceRefundState,
  MarketplaceReviewCheck,
  MarketplaceRolloutCohort,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';
import { HIGH_RISK_PERMISSION_PREFIXES, highRiskPermissions } from './extensions.js';
import { parseRange } from './semver.js';

export type {
  Marketplace,
  MarketplaceAdvisory,
  MarketplaceAdvisoryNotification,
  MarketplaceAgreementAcceptance,
  MarketplaceCommercialMetadata,
  MarketplaceDataUse,
  MarketplaceDisclosureBundle,
  MarketplaceLegalDocumentRef,
  MarketplaceListing,
  MarketplaceListingState,
  MarketplaceListingVersion,
  MarketplaceNotificationState,
  MarketplacePublisher,
  MarketplaceRefundRequest,
  MarketplaceRefundState,
  MarketplaceReviewCheck,
  MarketplaceReviewRecord,
  MarketplaceRolloutCohort,
  MarketplaceSubprocessor,
  MarketplaceSupportOwner,
} from './generated/types.js';

export const MARKETPLACE_WIRE_TAG = 'ottili.marketplace/v2' as const;

export const PUBLISHER_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'publisher');
export const AGREEMENT_ACCEPTANCE_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'agreementAcceptance');
export const LISTING_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'listing');
export const LISTING_VERSION_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'listingVersion');
export const DISCLOSURE_BUNDLE_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'disclosureBundle');
export const REVIEW_RECORD_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'reviewRecord');
export const ROLLOUT_COHORT_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'rolloutCohort');
export const REFUND_REQUEST_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'refundRequest');
export const ADVISORY_SCHEMA = subSchema(MARKETPLACE_V2_SCHEMA, 'advisory');
export const ADVISORY_NOTIFICATION_SCHEMA = subSchema(
  MARKETPLACE_V2_SCHEMA,
  'advisoryNotification',
);

export function validateListingVersion(value: unknown): readonly SchemaViolation[] {
  return validate(LISTING_VERSION_SCHEMA, value);
}

export interface CompatibilityMatrixFinding {
  readonly path: string;
  readonly keyword: 'unparseable_range';
  readonly message: string;
}

function matrixRangeFindings(path: string, value: unknown): readonly CompatibilityMatrixFinding[] {
  if (typeof value === 'string' && parseRange(value) !== null) return [];
  return [
    {
      path,
      keyword: 'unparseable_range',
      message: `${path} must declare a SemVer version range`,
    },
  ];
}

/**
 * Every compatibility range in a listing version's declaration that does not parse.
 *
 * A published listing version's compatibility is a matrix over the Platform, the Foundation and
 * the product and module surfaces it was built against; every entry names a SemVer range. A value
 * that does not parse as a range is refused at admission time rather than stored — otherwise a
 * publisher could ship a meaningless string and later claim the matrix was satisfied. These
 * findings mirror the closed-vocabulary refusals already produced for the manifest's own range by
 * `manifestFindings`, but against the Marketplace's own declaration.
 */
export function compatibilityRangeFindings(
  compatibility: unknown,
): readonly CompatibilityMatrixFinding[] {
  const c = (compatibility ?? {}) as Record<string, unknown>;
  const out: CompatibilityMatrixFinding[] = [
    ...matrixRangeFindings('$.compatibility.platform', c['platform']),
    ...matrixRangeFindings('$.compatibility.foundation', c['foundation']),
  ];
  for (const matrix of ['products', 'modules'] as const) {
    const entries = c[matrix];
    if (entries === null || entries === undefined) continue;
    if (typeof entries !== 'object') {
      out.push({
        path: `$.compatibility.${matrix}`,
        keyword: 'unparseable_range',
        message: `$.compatibility.${matrix} must be a map of names to SemVer version ranges`,
      });
      continue;
    }
    for (const [name, range] of Object.entries(entries)) {
      out.push(...matrixRangeFindings(`$.compatibility.${matrix}.${name}`, range));
    }
  }
  return out;
}

// -------------------------------------------------------------------- publisher and agreements

/**
 * The documents a publisher must have accepted before anything they submit can be reviewed.
 *
 * `app_end_user_terms_template` is not here: it is a template the publisher fills in per app,
 * and a listing version binds its own terms record. Requiring the template's acceptance for
 * submission authority would conflate a distribution agreement with a product's own terms.
 */
export const REQUIRED_SUBMISSION_DOCUMENTS: readonly string[] = Object.freeze([
  'developer_terms',
  'publisher_agreement',
]);

export interface RequiredDocument {
  readonly document_id: string;
  readonly version: string;
  readonly digest: string;
  readonly mandatory_from: string;
}

export interface AcceptanceRecord {
  readonly publisher_id: string;
  readonly document_id: string;
  readonly document_digest: string;
  readonly accepted_at: string;
}

export type SubmissionAuthority = {
  readonly authorised: boolean;
  readonly reason_code: 'authorised' | 'never_accepted' | 'stale_acceptance' | 'foreign_acceptance';
  readonly missing: readonly string[];
};

/**
 * Whether this publisher may submit right now.
 *
 * Computed from the acceptances against the currently mandatory digests, per document. A new
 * mandatory digest invalidates the old authority the moment `mandatory_from` passes, which is
 * the milestone's rule stated as arithmetic instead of a migration somebody has to remember to
 * run. An acceptance recorded against another publisher is reported separately from a missing
 * one: it usually means an agency accepted on the wrong account, and "you never accepted" would
 * send them looking in the wrong place.
 */
export function submissionAuthority(input: {
  readonly publisherId: string;
  readonly acceptances: readonly AcceptanceRecord[];
  readonly required: readonly RequiredDocument[];
  readonly now: string;
}): SubmissionAuthority {
  const answer = (
    authorised: boolean,
    reason: SubmissionAuthority['reason_code'],
    missing: readonly string[] = [],
  ): SubmissionAuthority =>
    Object.freeze({ authorised, reason_code: reason, missing: Object.freeze([...missing]) });

  const effective = new Map<string, RequiredDocument>();
  for (const document of input.required) {
    if (document.mandatory_from > input.now) continue;
    if (!REQUIRED_SUBMISSION_DOCUMENTS.includes(document.document_id)) continue;
    const current = effective.get(document.document_id);
    if (current === undefined || current.mandatory_from < document.mandatory_from) {
      effective.set(document.document_id, document);
    }
  }
  for (const id of REQUIRED_SUBMISSION_DOCUMENTS) {
    if (!effective.has(id)) {
      return answer(false, 'never_accepted', [id]);
    }
  }

  const missing: string[] = [];
  let foreign = false;
  let stale = false;
  for (const [id, document] of [...effective.entries()].sort()) {
    const mine = input.acceptances.filter(
      (a) => a.document_id === id && a.publisher_id === input.publisherId,
    );
    if (mine.length === 0) {
      const others = input.acceptances.filter(
        (a) => a.document_id === id && a.document_digest === document.digest,
      );
      if (others.length > 0) foreign = true;
      missing.push(id);
      continue;
    }
    if (!mine.some((a) => a.document_digest === document.digest)) {
      stale = true;
      missing.push(id);
    }
  }
  if (missing.length === 0) return answer(true, 'authorised');
  if (foreign) return answer(false, 'foreign_acceptance', missing);
  if (stale) return answer(false, 'stale_acceptance', missing);
  return answer(false, 'never_accepted', missing);
}

// ------------------------------------------------------------------------------- the disclosure

export function disclosureBundleDigest(bundle: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(bundle)) {
    if (key !== 'digest') covered[key] = bundle[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

/**
 * Whether the disclosure bundle may be shown to a company admin.
 *
 * Only released Legal Registry records may be rendered. `releasedRecords` is the set the Legal
 * service says is released; a document that is merely present in the registry, or present at a
 * URL, is not a released record, and the difference is exactly the one the legal governance
 * model draws.
 */
export function disclosureDisplayFindings(input: {
  readonly bundle: MarketplaceDisclosureBundle;
  readonly releasedRecords: readonly string[];
}): readonly string[] {
  const released = new Set(input.releasedRecords);
  const out: string[] = [];
  for (const [name, ref] of [
    ['terms', input.bundle.terms],
    ['privacy', input.bundle.privacy],
  ] as const) {
    if (!released.has(ref.registry_record_id)) {
      out.push(`${name}:${ref.registry_record_id} is not a released legal registry record`);
    }
  }
  if (
    disclosureBundleDigest(input.bundle as unknown as Record<string, unknown>) !==
    input.bundle.digest
  ) {
    out.push('disclosure digest does not match its contents');
  }
  return Object.freeze(out);
}

// --------------------------------------------------------------------------------- the listing

export const LISTING_TRANSITIONS: Readonly<
  Record<MarketplaceListingState, readonly MarketplaceListingState[]>
> = Object.freeze({
  draft: Object.freeze(['in_review'] as const),
  in_review: Object.freeze(['approved', 'draft'] as const),
  approved: Object.freeze(['published', 'removed'] as const),
  published: Object.freeze(['unpublished', 'removed'] as const),
  unpublished: Object.freeze(['published', 'removed'] as const),
  removed: Object.freeze([] as const),
});

export function checkListingTransition(
  from: MarketplaceListingState,
  to: MarketplaceListingState,
): boolean {
  return (LISTING_TRANSITIONS[from] ?? []).includes(to);
}

// ---------------------------------------------------------------------------------- the review

/**
 * The manual check every high-risk permission needs before a version can be approved.
 *
 * Keyed by the same prefixes `@ottili/contracts-core/extensions` uses, so the runtime and the
 * review pipeline cannot disagree about what counts as high risk.
 */
export const RISK_GATES: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(
    HIGH_RISK_PERMISSION_PREFIXES.map((prefix) => [prefix, `risk.${prefix.replace(/\./g, '_')}`]),
  ),
);

export function riskGatesFor(permissions: readonly string[]): readonly string[] {
  const risky = highRiskPermissions(permissions);
  return Object.freeze(
    [
      ...new Set(
        risky.map((permission) => {
          const prefix = HIGH_RISK_PERMISSION_PREFIXES.find(
            (p) => permission === p || permission.startsWith(`${p}.`),
          );
          // `highRiskPermissions` selected these by the same prefix list, so the lookup is total.
          return RISK_GATES[prefix as string] as string;
        }),
      ),
    ].sort(),
  );
}

export type ReviewVerdict = {
  readonly decision: 'approved' | 'rejected' | 'changes_requested' | 'pending';
  readonly reason_code:
    | 'approved'
    | 'automated_check_failed'
    | 'manual_check_missing'
    | 'manual_check_without_evidence'
    | 'risk_gate_missing'
    | 'awaiting_human_review';
  readonly missing_gates: readonly string[];
};

/**
 * The decision the recorded checks actually support.
 *
 * `first_party` is not a parameter. Chapter 22 says first-party status allows a reviewed
 * deployment channel and not unlimited permissions, so a first-party App asking for
 * `payments.charge` needs the same manual evidence a third-party one does — and the way to make
 * that true is to have nowhere in this function where the trust tier could be consulted.
 */
/** A manual check that actually says something, by somebody who is named. */
const hasEvidence = (check: MarketplaceReviewCheck): boolean =>
  check.mode === 'manual' &&
  check.outcome === 'pass' &&
  typeof check.evidence === 'string' &&
  check.evidence.trim().length > 0 &&
  typeof check.reviewer === 'string' &&
  check.reviewer.length > 0;

export function reviewVerdict(input: {
  readonly checks: readonly MarketplaceReviewCheck[];
  readonly requestedPermissions: readonly string[];
  readonly humanReviewComplete: boolean;
}): ReviewVerdict {
  const answer = (
    decision: ReviewVerdict['decision'],
    reason: ReviewVerdict['reason_code'],
    missing: readonly string[] = [],
  ): ReviewVerdict =>
    Object.freeze({ decision, reason_code: reason, missing_gates: Object.freeze([...missing]) });

  const failed = input.checks.filter((c) => c.outcome === 'fail' || c.outcome === 'blocked');
  if (failed.length > 0) {
    return answer(
      'changes_requested',
      'automated_check_failed',
      failed.map((c) => c.check_id).sort(),
    );
  }

  const required = riskGatesFor(input.requestedPermissions);
  const byGate = new Map(
    input.checks
      .filter((c) => c.risk_gate !== null && c.risk_gate !== undefined)
      .map((c) => [String(c.risk_gate), c]),
  );
  const missing = required.filter((gate) => !byGate.has(gate));
  if (missing.length > 0) return answer('rejected', 'risk_gate_missing', missing);

  const withoutEvidence = required.filter((gate) => {
    const check = byGate.get(gate);
    return check === undefined || !hasEvidence(check);
  });
  if (withoutEvidence.length > 0) {
    return answer('rejected', 'manual_check_without_evidence', withoutEvidence);
  }

  const manual = input.checks.filter((c) => c.mode === 'manual');
  if (manual.length === 0) return answer('pending', 'manual_check_missing');
  // Every manual pass needs evidence, not only the ones a risk gate demanded. Chapter 24 requires
  // "human review and decision evidence"; a manual check with an empty box records that somebody
  // clicked, which is the thing the requirement exists to be more than.
  const blank = manual.filter((c) => c.outcome === 'pass' && !hasEvidence(c));
  if (blank.length > 0) {
    return answer('pending', 'manual_check_without_evidence', blank.map((c) => c.check_id).sort());
  }
  if (!input.humanReviewComplete) return answer('pending', 'awaiting_human_review');
  return answer('approved', 'approved');
}

// -------------------------------------------------------------------------- the staged rollout

/**
 * Whether a cohort admits a company.
 *
 * The percentage mode hashes `(cohort, company)` rather than sampling. A sampled cohort answers
 * differently every time it is asked, so a company that installed at 10% would be outside the
 * cohort on the next request and be told the version does not exist.
 */
export function rolloutAdmits(cohort: MarketplaceRolloutCohort, companyId: string): boolean {
  if (cohort.state !== 'open') return false;
  if (cohort.mode === 'explicit') return (cohort.company_ids ?? []).includes(companyId);
  const percent = cohort.percent ?? 0;
  if (percent <= 0) return false;
  if (percent >= 100) return true;
  const digest = canonicalDigest({
    cohort_id: cohort.cohort_id,
    company_id: companyId,
  } as unknown as JsonValue);
  const bucket = Number.parseInt(digest.slice('sha256:'.length, 'sha256:'.length + 8), 16) % 100;
  return bucket < percent;
}

// --------------------------------------------------------------------------------- the refund

export const REFUND_TRANSITIONS: Readonly<
  Record<MarketplaceRefundState, readonly MarketplaceRefundState[]>
> = Object.freeze({
  refund_requested: Object.freeze(['refund_review'] as const),
  refund_review: Object.freeze(['refund_approved', 'refund_rejected'] as const),
  refund_approved: Object.freeze(['refund_processing'] as const),
  refund_rejected: Object.freeze([] as const),
  refund_processing: Object.freeze(['refunded', 'refund_failed'] as const),
  refunded: Object.freeze([] as const),
  refund_failed: Object.freeze(['refund_processing'] as const),
});

export const MAX_REFUND_ATTEMPTS = 8;

export function checkRefundTransition(
  from: MarketplaceRefundState,
  to: MarketplaceRefundState,
): boolean {
  return (REFUND_TRANSITIONS[from] ?? []).includes(to);
}

/**
 * The key `services/billing` sees for this refund, forever.
 *
 * Derived from the refund request and not from the attempt, so every retry after a provider
 * timeout presents the same key and Billing's own idempotency answers with the refund it already
 * booked. A key that included the attempt number would turn a retry into a second refund, which
 * is the exact failure the milestone's gate names.
 */
export function refundIdempotencyKey(input: {
  readonly refundId: string;
  readonly companyId: string;
  readonly orderId: string;
}): string {
  return canonicalDigest({
    company_id: input.companyId,
    order_id: input.orderId,
    refund_id: input.refundId,
  } as unknown as JsonValue).slice('sha256:'.length, 'sha256:'.length + 40);
}

/**
 * Writes Marketplace may never perform, named so a gate can grep for them.
 *
 * A list of table names rather than a code review convention. `tooling/extensions/extension-gate.mjs`
 * fails on any of these appearing in a Marketplace source file, which is how "Marketplace darf
 * weder Ledger noch Entitlement selbst mutieren" becomes checkable rather than promised.
 */
export const MARKETPLACE_FORBIDDEN_WRITES: readonly string[] = Object.freeze([
  'charge_lines',
  'charges',
  'credit_grants',
  'credit_ledger',
  'entitlement_grants',
  'entitlements',
  'rated_usage',
  'refund_lines',
  'refunds',
  'usage_events',
]);

// ------------------------------------------------------------------------------- the advisory

export function advisoryDigest(advisory: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(advisory)) {
    if (key !== 'digest') covered[key] = advisory[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

/**
 * The key that stops one advisory from notifying one installation twice.
 *
 * Advisory plus installation, not advisory plus company: a company with the same app installed
 * for two subsidiaries has two installations, two remediation decisions and therefore two
 * notifications.
 */
export function notificationDedupeKey(input: {
  readonly advisoryId: string;
  readonly installationId: string;
}): string {
  return canonicalDigest({
    advisory_id: input.advisoryId,
    installation_id: input.installationId,
  } as unknown as JsonValue).slice('sha256:'.length, 'sha256:'.length + 32);
}

/** Whether an unacknowledged notification is past its advisory's deadline. */
export function escalationDue(input: {
  readonly deadlineAt: string;
  readonly acknowledgedAt: string | null;
  readonly now: string;
}): boolean {
  if (input.acknowledgedAt !== null) return false;
  return input.now >= input.deadlineAt;
}

export type AdvisoryAction = 'none' | 'notify' | 'disable' | 'emergency_suspend';

/**
 * What an advisory does to an affected installation, and when.
 *
 * `emergency_suspend_immediately` acts before anybody acknowledges anything; the other policies
 * wait for the deadline. Severity does not decide this — the policy does — because "critical"
 * is a judgement and the suspension policy is a commitment somebody made in the advisory.
 */
export function advisoryAction(input: {
  readonly advisory: Pick<MarketplaceAdvisory, 'suspension_policy' | 'deadline_at'>;
  readonly acknowledgedAt: string | null;
  readonly remediated: boolean;
  readonly now: string;
}): AdvisoryAction {
  if (input.remediated) return 'none';
  if (input.advisory.suspension_policy === 'emergency_suspend_immediately') {
    return 'emergency_suspend';
  }
  const overdue = input.now >= input.advisory.deadline_at;
  if (!overdue) return 'notify';
  if (input.advisory.suspension_policy === 'disable_on_deadline') return 'disable';
  return 'notify';
}

/** Whether an advisory covers exactly these installed bytes. */
export function advisoryAffects(
  advisory: Pick<MarketplaceAdvisory, 'app_id' | 'affected_digests'>,
  installation: { readonly app_id: string; readonly bundle_digest: string },
): boolean {
  return (
    advisory.app_id === installation.app_id &&
    advisory.affected_digests.includes(installation.bundle_digest)
  );
}
