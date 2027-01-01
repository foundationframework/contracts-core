// @ottili/contracts-core — the privacy contract surface.
//
// Blueprint chapters 79 and 80. Every function here decides something a status field cannot: when
// an answer is due, whether a deletion actually reached the stores that hold the data, and
// whether a legal hold covers the thing somebody is about to delete.

import { PRIVACY_V2_SCHEMA } from './generated/schemas.js';
import type {
  PrivacyBreachCase,
  PrivacyCaseType,
  PrivacyConnectorReceipt,
  PrivacyConsentCategory,
  PrivacyConsentRecord,
  PrivacyConsentVendor,
  PrivacyLegalHold,
  PrivacyPrivacyCase,
  PrivacyRetentionPolicy,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Privacy,
  PrivacyBreachCase,
  PrivacyCaseState,
  PrivacyCaseType,
  PrivacyConnectorReceipt,
  PrivacyConsentCategory,
  PrivacyConsentRecord,
  PrivacyConsentVendor,
  PrivacyDenialGround,
  PrivacyIdentityAssurance,
  PrivacyLegalHold,
  PrivacyPrivacyCase,
  PrivacyRetentionPolicy,
} from './generated/types.js';

export const PRIVACY_WIRE_TAG = 'ottili.privacy/v2' as const;

export const PRIVACY_CASE_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'privacyCase');
export const CONNECTOR_RECEIPT_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'connectorReceipt');
export const RETENTION_POLICY_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'retentionPolicy');
export const LEGAL_HOLD_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'legalHold');
export const CONSENT_RECORD_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'consentRecord');
export const CONSENT_VENDOR_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'consentVendor');
export const BREACH_CASE_SCHEMA = subSchema(PRIVACY_V2_SCHEMA, 'breachCase');

export function validatePrivacyCase(value: unknown): readonly SchemaViolation[] {
  return validate(PRIVACY_V2_SCHEMA, { case: value, schema_version: PRIVACY_WIRE_TAG });
}

/* ------------------------------------------------------------------- deadlines */

const DAY_MS = 86_400_000;

/**
 * The baseline answer period per case type, in days.
 *
 * One month for the data-subject rights, which is the GDPR baseline §10 names. Consent
 * withdrawal is not one month: withdrawal has to take effect, and a month of continued
 * processing after somebody withdrew is the thing withdrawal exists to stop. A complaint
 * referral has no answer period of its own — it is forwarded, and the deadline that then applies
 * is the authority's.
 */
export const BASELINE_DEADLINE_DAYS: Readonly<Record<PrivacyCaseType, number | null>> =
  Object.freeze({
    access: 30,
    portability_export: 30,
    correction: 30,
    restriction: 30,
    objection: 30,
    deletion: 30,
    consent_withdrawal: 1,
    automated_decision_objection: 30,
    complaint_referral: null,
  });

/** The longest a case may be extended to. Two further months, from the same baseline. */
export const MAXIMUM_EXTENSION_DAYS = 60;

export function baselineDueAt(type: PrivacyCaseType, receivedAt: Date): string | null {
  const days = BASELINE_DEADLINE_DAYS[type];
  if (days === null) return null;
  return new Date(receivedAt.getTime() + days * DAY_MS).toISOString();
}

export type ExtensionRefusal = 'not_extendable' | 'too_long' | 'no_reason' | 'already_closed';

/**
 * Whether a case may be extended, and to when.
 *
 * An extension needs a reason and a bound. Both are refusals rather than clamps: silently
 * shortening an over-long extension would let a caller ask for a year and be told nothing.
 */
export function checkExtension(input: {
  readonly kase: PrivacyPrivacyCase;
  readonly extendTo: Date;
  readonly reason: string;
}): { readonly allowed: boolean; readonly refusal?: ExtensionRefusal; readonly detail?: string } {
  const { kase } = input;
  if (kase.closed_at !== null && kase.closed_at !== undefined) {
    return { allowed: false, detail: 'The case is closed.', refusal: 'already_closed' };
  }
  if (BASELINE_DEADLINE_DAYS[kase.type] === null) {
    return {
      allowed: false,
      detail: `${kase.type} has no answer period of its own to extend.`,
      refusal: 'not_extendable',
    };
  }
  if (input.reason.trim().length < 8) {
    return { allowed: false, detail: 'An extension needs a reason.', refusal: 'no_reason' };
  }
  const limit = Date.parse(kase.received_at) + MAXIMUM_EXTENSION_DAYS * DAY_MS;
  if (input.extendTo.getTime() > limit) {
    return {
      allowed: false,
      detail: `The furthest permitted extension is ${new Date(limit).toISOString()}.`,
      refusal: 'too_long',
    };
  }
  return { allowed: true };
}

/** Whether a case is past the date it must be answered by. */
export function isOverdue(kase: PrivacyPrivacyCase, now: Date): boolean {
  if (kase.closed_at !== null && kase.closed_at !== undefined) return false;
  const due = kase.extended_to ?? kase.due_at;
  return Date.parse(due) <= now.getTime();
}

/* ---------------------------------------------------------------- legal holds */

/**
 * Whether a hold is in force right now.
 *
 * Expiry is checked here rather than by a sweeper. A hold whose expiry has passed stops holding
 * at the moment it passes, which is the only reading under which "expires 2026-12-01" is a
 * statement about the world rather than about a job schedule.
 */
export function holdIsActive(hold: PrivacyLegalHold, now: Date): boolean {
  if (hold.status === 'released') return false;
  if (hold.released_at !== null && hold.released_at !== undefined) return false;
  return Date.parse(hold.expires_at) > now.getTime();
}

export interface DeletionTarget {
  readonly company_id: string;
  readonly data_class: string;
  readonly product?: string | null;
  readonly subject_ref?: string | null;
}

/**
 * The holds that actually cover a deletion target.
 *
 * Scope is a conjunction: a hold covers a target only when the company matches *and* the data
 * class matches, and product and subject narrow it further when declared. A hold on one
 * company's invoices does not stop another company's account deletion, and reading it as though
 * it did is how "legal hold" becomes a reason nothing is ever deleted.
 */
export function holdsCovering(
  holds: readonly PrivacyLegalHold[],
  target: DeletionTarget,
  now: Date,
): readonly PrivacyLegalHold[] {
  return holds.filter((hold) => {
    if (!holdIsActive(hold, now)) return false;
    if (!hold.scope.companies.includes(target.company_id)) return false;
    if (!hold.scope.data_classes.includes(target.data_class)) return false;
    const products = hold.scope.products;
    if (products !== undefined && products.length > 0) {
      if (target.product === null || target.product === undefined) return false;
      if (!products.includes(target.product)) return false;
    }
    const subjects = hold.scope.subject_refs;
    if (subjects !== undefined && subjects.length > 0) {
      if (target.subject_ref === null || target.subject_ref === undefined) return false;
      if (!subjects.includes(target.subject_ref)) return false;
    }
    return true;
  });
}

export type HoldRefusal = 'no_authority' | 'no_expiry' | 'no_review' | 'review_after_expiry';

/**
 * Whether a hold may be placed.
 *
 * The refusals are all about the hold outliving its reason. An indefinite hold suspends a
 * retention promise permanently, and a hold whose review date is after its expiry is one nobody
 * will ever look at while it is in force.
 */
export function checkHold(hold: PrivacyLegalHold): {
  readonly allowed: boolean;
  readonly refusal?: HoldRefusal;
  readonly detail?: string;
} {
  if (hold.authority_ref.trim().length < 3) {
    return {
      allowed: false,
      detail: 'A hold needs an authority outside this system.',
      refusal: 'no_authority',
    };
  }
  const expires = Date.parse(hold.expires_at);
  if (!Number.isFinite(expires)) {
    return { allowed: false, detail: 'A hold needs an expiry.', refusal: 'no_expiry' };
  }
  const review = Date.parse(hold.review_at);
  if (!Number.isFinite(review)) {
    return { allowed: false, detail: 'A hold needs a review date.', refusal: 'no_review' };
  }
  if (review > expires) {
    return {
      allowed: false,
      detail: 'The review date is after the expiry, so the hold would never be reviewed in force.',
      refusal: 'review_after_expiry',
    };
  }
  return { allowed: true };
}

/* --------------------------------------------------------------- retention */

/** When a record becomes deletable under a policy, given when its trigger fired. */
export function retentionDueAt(policy: PrivacyRetentionPolicy, triggeredAt: Date): string {
  return new Date(triggeredAt.getTime() + policy.retain_days * DAY_MS).toISOString();
}

/**
 * The backup expiry, which is separate and usually longer.
 *
 * Chapter 79: backups have separate expiry and restore filtering. A deletion that claimed to
 * cover backups by deleting from the live store is the claim this field exists to prevent.
 */
export function backupRetentionDueAt(
  policy: PrivacyRetentionPolicy,
  triggeredAt: Date,
): string | null {
  const days = policy.backup_retain_days;
  if (days === null || days === undefined) return null;
  return new Date(triggeredAt.getTime() + days * DAY_MS).toISOString();
}

/**
 * The connector classes a lifecycle answer must reach.
 *
 * All seven from chapter 79. A deletion that produced receipts from the primary store and search
 * and stopped there has not been proven to have reached files, caches, analytics, backups or the
 * subprocessors — and the four it skipped are exactly where a customer would later find their
 * data.
 */
export const REQUIRED_CONNECTOR_KINDS = Object.freeze([
  'primary_store',
  'files',
  'search',
  'cache',
  'analytics',
  'backup',
  'subprocessor',
] as const);

export type ConnectorKind = (typeof REQUIRED_CONNECTOR_KINDS)[number];

export interface ReconciliationResult {
  readonly complete: boolean;
  readonly missing: readonly ConnectorKind[];
  readonly failed: readonly string[];
  readonly held: readonly string[];
  readonly deferred: readonly string[];
}

/**
 * Whether a case's receipts add up to a complete answer.
 *
 * `not_applicable` counts as answered — a product with no search index has honestly answered the
 * search question. `failed` never counts, and neither does a missing class: silence and refusal
 * are the same amount of evidence, which is none.
 */
export function reconcileReceipts(
  receipts: readonly PrivacyConnectorReceipt[],
): ReconciliationResult {
  const seen = new Set<string>();
  const failed: string[] = [];
  const held: string[] = [];
  const deferred: string[] = [];
  for (const receipt of receipts) {
    if (receipt.outcome === 'failed') {
      failed.push(receipt.connector_id);
      continue;
    }
    if (receipt.outcome === 'held') held.push(receipt.connector_id);
    if (receipt.outcome === 'deferred_to_expiry') deferred.push(receipt.connector_id);
    seen.add(receipt.kind);
  }
  const missing = REQUIRED_CONNECTOR_KINDS.filter((kind) => !seen.has(kind));
  return {
    complete: missing.length === 0 && failed.length === 0,
    deferred,
    failed,
    held,
    missing,
  };
}

/**
 * The content digest that binds a receipt to the deletion or export it attests.
 *
 * Everything an auditor would need to re-derive is in it: the case, the store, the operation,
 * the outcome, the count of records affected, the retention endpoint if the answer is deferred,
 * and when it was recorded. A receipt with an edited outcome, count or timestamp produces a
 * different digest and fails verification rather than reading as evidence of something that did
 * not happen. `content_digest` is the schema digest over these bytes, so the stored row and the
 * canonical digest agree.
 */
export function receiptDigest(receipt: Omit<PrivacyConnectorReceipt, 'content_digest'>): string {
  return canonicalDigest({
    case_id: receipt.case_id,
    connector_id: receipt.connector_id,
    kind: receipt.kind,
    operation: receipt.operation ?? null,
    outcome: receipt.outcome,
    record_count: receipt.record_count ?? null,
    deferred_until: receipt.deferred_until ?? null,
    hold_id: receipt.hold_id ?? null,
    detail: receipt.detail ?? null,
    at: receipt.at,
  } as unknown as JsonValue);
}

export function receiptIsIntact(receipt: PrivacyConnectorReceipt): boolean {
  return receiptDigest(receipt) === receipt.content_digest;
}

/* ----------------------------------------------------------------- consent */

/** Categories that never need a choice, and the one that is always the rest. */
export const ALWAYS_ALLOWED: readonly PrivacyConsentCategory[] = Object.freeze([
  'strictly_necessary',
]);

/**
 * The current record: the one nothing else supersedes.
 *
 * Ordering by timestamp alone is wrong and was wrong here. Two records can share a timestamp — a
 * double-submitted banner, a clock with second resolution, a fixed clock in a test — and the sort
 * then picks arbitrarily, which means a withdrawal can lose to the grant it was meant to replace.
 * The supersession chain is the order; the timestamp is only a tie-break for records that are not
 * in one chain at all.
 */
export function currentConsent(
  records: readonly PrivacyConsentRecord[],
): PrivacyConsentRecord | undefined {
  if (records.length === 0) return undefined;
  const superseded = new Set(
    records
      .map((record) => record.supersedes_consent_id)
      .filter((id): id is string => typeof id === 'string' && id.length > 0),
  );
  const heads = records.filter((record) => !superseded.has(record.consent_id));
  // More than one head means two chains, which is a subject who chose on two devices. The most
  // recent of the heads is the honest answer, and it is the only place the clock decides.
  return [...heads].sort(
    (left, right) => Date.parse(right.recorded_at) - Date.parse(left.recorded_at),
  )[0];
}

/**
 * The categories a subject currently permits.
 *
 * Absent a record, only the strictly necessary category is permitted. Defaulting anything else to
 * granted is pre-ticking a box.
 */
export function grantedCategories(
  records: readonly PrivacyConsentRecord[],
): readonly PrivacyConsentCategory[] {
  const newest = currentConsent(records);
  if (newest === undefined) return ALWAYS_ALLOWED;
  const granted = newest.decisions
    .filter((decision) => decision.granted)
    .map((decision) => decision.category);
  return [...new Set([...ALWAYS_ALLOWED, ...granted])];
}

export interface LoadedVendor {
  readonly host: string;
  readonly at_ms: number;
}

export interface ConsentScanFinding {
  readonly host: string;
  readonly vendor_id: string | null;
  readonly category: PrivacyConsentCategory | null;
  readonly reason: 'loaded_before_choice' | 'not_granted' | 'undisclosed_vendor';
}

/**
 * What loaded that should not have.
 *
 * Three distinct findings, because they are three distinct problems. A vendor that loaded before
 * the choice was made had no consent to rely on whatever the choice later was. A vendor that
 * loaded after a choice that did not grant its category is ignoring the choice. And a host that
 * matches no declared vendor is one nobody disclosed — the worst of the three, because it is
 * absent from the cookie policy as well as from the consent gate.
 */
export function scanConsentViolations(input: {
  readonly loaded: readonly LoadedVendor[];
  readonly vendors: readonly PrivacyConsentVendor[];
  readonly granted: readonly PrivacyConsentCategory[];
  readonly choiceAtMs: number | null;
}): readonly ConsentScanFinding[] {
  const findings: ConsentScanFinding[] = [];
  for (const entry of input.loaded) {
    const vendor = input.vendors.find((candidate) =>
      candidate.hosts.some((host) => entry.host === host || entry.host.endsWith(`.${host}`)),
    );
    if (vendor === undefined) {
      findings.push({
        category: null,
        host: entry.host,
        reason: 'undisclosed_vendor',
        vendor_id: null,
      });
      continue;
    }
    if (ALWAYS_ALLOWED.includes(vendor.category)) continue;
    if (input.choiceAtMs === null || entry.at_ms < input.choiceAtMs) {
      findings.push({
        category: vendor.category,
        host: entry.host,
        reason: 'loaded_before_choice',
        vendor_id: vendor.vendor_id,
      });
      continue;
    }
    if (!input.granted.includes(vendor.category)) {
      findings.push({
        category: vendor.category,
        host: entry.host,
        reason: 'not_granted',
        vendor_id: vendor.vendor_id,
      });
    }
  }
  return findings;
}

/* ------------------------------------------------------------------ breach */

export const AUTHORITY_NOTIFICATION_HOURS = 72;

/**
 * When the authority must be notified, from awareness rather than from detection.
 *
 * The clock starts when Ottili became aware, which is a decision somebody records, not the
 * moment a log line was written. A processor has no authority deadline of its own — its duty is
 * to tell the controller without undue delay — so this returns null for that role rather than a
 * date nobody owes.
 */
export function authorityDueAt(breach: PrivacyBreachCase): string | null {
  if (breach.role_decision !== 'controller') return null;
  return new Date(
    Date.parse(breach.aware_at) + AUTHORITY_NOTIFICATION_HOURS * 3_600_000,
  ).toISOString();
}

export type BreachFinding =
  | 'role_undecided'
  | 'authority_overdue'
  | 'notification_undecided'
  | 'controller_not_notified'
  | 'no_rationale_for_not_notifying';

/**
 * What is wrong with a breach case right now.
 *
 * A decision *not* to notify is a decision and needs a rationale; leaving it undecided past the
 * deadline is the failure mode where nothing is ever notified because nobody ever concluded it
 * had to be.
 */
export function breachFindings(breach: PrivacyBreachCase, now: Date): readonly BreachFinding[] {
  const findings: BreachFinding[] = [];
  if (breach.role_decision === 'UNDECIDED') findings.push('role_undecided');
  if (breach.notification_decision === 'UNDECIDED' || breach.notification_decision === undefined) {
    findings.push('notification_undecided');
  } else if (
    breach.notification_decision !== 'required' &&
    (breach.decision_rationale === null ||
      breach.decision_rationale === undefined ||
      breach.decision_rationale.trim().length === 0)
  ) {
    findings.push('no_rationale_for_not_notifying');
  }
  const due = breach.authority_due_at ?? authorityDueAt(breach);
  if (
    due !== null &&
    breach.notification_decision === 'required' &&
    (breach.authority_notified_at === null || breach.authority_notified_at === undefined) &&
    Date.parse(due) <= now.getTime()
  ) {
    findings.push('authority_overdue');
  }
  if (
    breach.role_decision === 'processor' &&
    (breach.controller_notified_at === null || breach.controller_notified_at === undefined) &&
    breach.state !== 'triage' &&
    breach.state !== 'not_a_breach'
  ) {
    findings.push('controller_not_notified');
  }
  return findings;
}
