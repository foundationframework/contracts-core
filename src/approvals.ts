// @ottili/contracts-core — the approvals contract surface.
//
// Blueprint chapters 33 and 63. Every predicate here answers one question: may this grant still
// be acted on? The answer is never "yes because a row says granted" — it is a comparison of the
// input digest, the policy revision, the company and the clock against what was approved. That
// comparison is the mechanism; a service that skipped it would still pass a schema check.

import { APPROVALS_V2_SCHEMA } from './generated/schemas.js';
import type {
  ApprovalsApprovalRequest,
  ApprovalsDecision,
  ApprovalsReceipt,
  ApprovalsRequirement,
  ApprovalsResumeCheck,
  ApprovalsResumeVerdict,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Approvals,
  ApprovalsApprovalRequest,
  ApprovalsDecision,
  ApprovalsReceipt,
  ApprovalsRequestState,
  ApprovalsRequirement,
  ApprovalsResumeCheck,
  ApprovalsResumeVerdict,
  ApprovalsRevocation,
  ApprovalsSubject,
} from './generated/types.js';

export const APPROVALS_WIRE_TAG = 'ottili.approvals/v2' as const;

export const APPROVAL_REQUEST_SCHEMA = subSchema(APPROVALS_V2_SCHEMA, 'approvalRequest');
export const APPROVAL_DECISION_SCHEMA = subSchema(APPROVALS_V2_SCHEMA, 'decision');
export const APPROVAL_RECEIPT_SCHEMA = subSchema(APPROVALS_V2_SCHEMA, 'receipt');
export const APPROVAL_REQUIREMENT_SCHEMA = subSchema(APPROVALS_V2_SCHEMA, 'requirement');
export const RESUME_CHECK_SCHEMA = subSchema(APPROVALS_V2_SCHEMA, 'resumeCheck');
export const RESUME_VERDICT_SCHEMA = subSchema(APPROVALS_V2_SCHEMA, 'resumeVerdict');

export function validateApprovalRequest(value: unknown): readonly SchemaViolation[] {
  return validate(APPROVALS_V2_SCHEMA, { schema_version: APPROVALS_WIRE_TAG, request: value });
}

export function validateApprovalReceipt(value: unknown): readonly SchemaViolation[] {
  return validate(APPROVAL_RECEIPT_SCHEMA, value);
}

/**
 * The digest an approval is bound to.
 *
 * Canonical JSON, so key order and whitespace cannot make two identical inputs look different,
 * and two different inputs cannot be made to look the same by reordering. This is the same
 * function the caller must use to produce the digest it asks approval for; a caller that hashed
 * its own serialisation would produce a digest that never matches and an approval that never
 * resumes.
 */
export function approvalInputDigest(input: JsonValue): string {
  return canonicalDigest(input);
}

/**
 * Whether a decision may be counted.
 *
 * The requester deciding their own request is refused unless the requirement explicitly allows
 * it, and a second decision by an actor who already decided is refused always — a quorum of two
 * that one person can satisfy twice is a quorum of one with extra steps.
 */
export type DecisionRefusal =
  | 'not_pending'
  | 'not_eligible'
  | 'self_approval'
  | 'already_decided'
  | 'step_up_required'
  | 'step_up_stale'
  | 'expired';

export function decisionRefusal(input: {
  readonly request: ApprovalsApprovalRequest;
  readonly deciderId: string;
  readonly deciderRoles: readonly string[];
  readonly stepUpAt: Date | null;
  readonly now: Date;
  readonly delegatedBy?: string | null;
}): DecisionRefusal | null {
  const { request, deciderId, now } = input;
  if (request.state !== 'pending') return 'not_pending';
  if (Date.parse(request.expires_at) <= now.getTime()) return 'expired';

  const requirement = request.requirement;
  const named = requirement.eligible_actors ?? [];
  // A delegate counts when the person who asked is an eligible decider for this request. The
  // delegate is still the decider of record — the quorum counts them, and the unique index
  // `approval_decisions_one_per_decider` still holds — but the audit trail now says who asked.
  //
  // The delegator's eligibility is read off the request's own `eligible_actors` list, never off
  // the decider's session: the session carries the delegate's roles, not the delegator's, and a
  // delegation whose eligibility rests on the delegate's own roles is a delegation the delegate
  // could grant themselves by naming themselves. A requirement that wants delegation must name
  // its delegators; one that does not admits no delegate.
  const delegator = input.delegatedBy ?? null;
  const delegatorEligible = delegator !== null && named.includes(delegator);
  const eligible =
    named.includes(deciderId) ||
    input.deciderRoles.some((role) => requirement.eligible_roles.includes(role)) ||
    delegatorEligible;
  if (!eligible) return 'not_eligible';

  if (deciderId === request.requested_by && requirement.requester_may_decide !== true)
    return 'self_approval';
  if (request.decisions.some((d) => d.decider_id === deciderId)) return 'already_decided';

  if (requirement.step_up) {
    if (input.stepUpAt === null) return 'step_up_required';
    const maxAge = requirement.step_up_max_age_seconds ?? 300;
    if (now.getTime() - input.stepUpAt.getTime() > maxAge * 1000) return 'step_up_stale';
  }
  return null;
}

/**
 * The state a request reaches once this decision is recorded.
 *
 * One deny settles the whole request: a quorum is a threshold for granting, never for denying,
 * and requiring two denials to stop something is how a dangerous action proceeds because the
 * second reviewer was on holiday.
 */
export function settleState(
  requirement: ApprovalsRequirement,
  decisions: readonly ApprovalsDecision[],
): 'pending' | 'granted' | 'denied' {
  if (decisions.some((d) => d.verdict === 'deny')) return 'denied';
  const grants = new Set(decisions.filter((d) => d.verdict === 'grant').map((d) => d.decider_id));
  return grants.size >= requirement.min_decisions ? 'granted' : 'pending';
}

/**
 * Whether a grant may be acted on right now.
 *
 * Every member of the resume check is compared. The order matters for the reason code only — a
 * caller presenting the wrong company should be told that rather than "input changed", because the
 * two mean very different things about what went wrong. The resource revision is compared only
 * when the approval was bound to one: a request opened without a `resource_revision` is not pinned
 * to a particular revision, but one that was pinned refuses a check naming a different revision.
 */
export function resumeVerdict(input: {
  readonly request: ApprovalsApprovalRequest | null;
  readonly check: ApprovalsResumeCheck;
  readonly consumed: boolean;
  readonly now: Date;
}): ApprovalsResumeVerdict {
  const { request, check, now } = input;
  const deny = (reason: ApprovalsResumeVerdict['reason_code']): ApprovalsResumeVerdict =>
    Object.freeze({ allowed: false, reason_code: reason, receipt_id: null });

  if (request === null) return deny('not_found');
  if (request.company_id !== check.company_id) return deny('wrong_company');
  if (request.state === 'revoked') return deny('revoked');
  if (request.state === 'expired' || Date.parse(request.expires_at) <= now.getTime())
    return deny('expired');
  if (request.state !== 'granted') return deny('not_granted');
  if (request.subject.input_digest !== check.input_digest) return deny('input_changed');
  const boundResourceRevision = request.subject.resource_revision ?? null;
  if (boundResourceRevision !== null && (check.resource_revision ?? null) !== boundResourceRevision)
    return deny('resource_changed');
  if (request.policy_revision !== check.policy_revision) return deny('policy_changed');
  if (input.consumed) return deny('already_consumed');
  return Object.freeze({ allowed: true, reason_code: 'granted', receipt_id: null });
}

/**
 * The digest that binds a receipt to what it attests.
 *
 * Everything an auditor would need to re-derive is in it, including the deciders. A receipt with
 * an edited decider list produces a different digest and fails verification rather than reading
 * as though somebody else approved.
 */
export function receiptDigest(receipt: Omit<ApprovalsReceipt, 'content_digest'>): string {
  return canonicalDigest({
    receipt_id: receipt.receipt_id,
    request_id: receipt.request_id,
    company_id: receipt.company_id,
    subject: receipt.subject as unknown as JsonValue,
    outcome: receipt.outcome,
    deciders: [...receipt.deciders].sort(),
    policy_revision: receipt.policy_revision,
    issued_at: receipt.issued_at,
  } as unknown as JsonValue);
}

export function receiptIsIntact(receipt: ApprovalsReceipt): boolean {
  return receiptDigest(receipt) === receipt.content_digest;
}
