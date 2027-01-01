// @ottili/contracts-core — the commercial billing contract surface.
//
// Blueprint chapters 29, 39 and 63. The payment-processing module next door decides whether
// money may leave the platform. This one decides what is owed, what a credit covers and what a
// refund is allowed to be — and it does the arithmetic, because arithmetic done twice in two
// services is arithmetic that will eventually disagree.
//
// Two rules run through everything here. Money is integer minor units and unit prices are
// integer micros of a minor unit, so a rate of a tenth of a cent per thousand tokens is exact
// rather than nearly exact. And rating is separated from settlement: `rateUsage` produces a
// priced line and touches no balance, `creditApplication` decides how much of a line a credit
// covers, and only the billing service writes either — `services/usage` calls the first and
// never the second.

import { BILLING_V2_SCHEMA } from './generated/schemas.js';
import type {
  BillingCharge,
  BillingCreditGrant,
  BillingMoney,
  BillingPriceVersion,
  BillingRate,
  BillingRatedUsage,
  BillingRefundReceipt,
  BillingSagaStep,
  BillingUsageEvent,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Billing,
  BillingCharge,
  BillingChargeState,
  BillingCreditGrant,
  BillingCreditLedgerEntry,
  BillingMeteringReconciliationEntry,
  BillingMetric,
  BillingMoney,
  BillingPriceVersion,
  BillingRate,
  BillingRatedUsage,
  BillingRefund,
  BillingRefundReceipt,
  BillingSagaStep,
  BillingUsageAggregate,
  BillingUsageEvent,
} from './generated/types.js';

export const BILLING_WIRE_TAG = 'ottili.billing/v2' as const;

export const PRICE_VERSION_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'priceVersion');
export const USAGE_EVENT_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'usageEvent');
export const RATED_USAGE_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'ratedUsage');
export const USAGE_AGGREGATE_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'usageAggregate');
export const CREDIT_GRANT_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'creditGrant');
export const CREDIT_LEDGER_ENTRY_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'creditLedgerEntry');
export const CHARGE_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'charge');
export const REFUND_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'refund');
export const REFUND_RECEIPT_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'refundReceipt');
export const SAGA_STEP_SCHEMA = subSchema(BILLING_V2_SCHEMA, 'sagaStep');
export const METERING_RECONCILIATION_SCHEMA = subSchema(
  BILLING_V2_SCHEMA,
  'meteringReconciliationEntry',
);

export function validateUsageEvent(value: unknown): readonly SchemaViolation[] {
  return validate(USAGE_EVENT_SCHEMA, value);
}

export function validateRatedUsage(value: unknown): readonly SchemaViolation[] {
  return validate(RATED_USAGE_SCHEMA, value);
}

export function validateCharge(value: unknown): readonly SchemaViolation[] {
  return validate(BILLING_V2_SCHEMA, { schema_version: BILLING_WIRE_TAG, charge: value });
}

// ------------------------------------------------------------------------------- ingestion

/** The digest a raw metering fact is bound to. An edited usage event fails verification. */
export function usageEventDigest(event: Omit<BillingUsageEvent, 'content_digest'>): string {
  return canonicalDigest({
    usage_event_id: event.usage_event_id,
    company_id: event.company_id,
    product_id: event.product_id,
    source: event.source,
    source_event_id: event.source_event_id,
    metric: event.metric,
    quantity: event.quantity,
    region: event.region ?? null,
    occurred_at: event.occurred_at,
  } as unknown as JsonValue);
}

export function usageEventIsIntact(event: BillingUsageEvent): boolean {
  const { content_digest: stored, ...rest } = event;
  return usageEventDigest(rest) === stored;
}

export function ratedUsageDigest(rated: Omit<BillingRatedUsage, 'content_digest'>): string {
  return canonicalDigest({
    rated_id: rated.rated_id,
    company_id: rated.company_id,
    usage_event_id: rated.usage_event_id,
    price_version_id: rated.price_version_id,
    metric: rated.metric,
    quantity: rated.quantity,
    billable_quantity: rated.billable_quantity,
    amount_minor: rated.amount.amount_minor,
    currency: rated.amount.currency,
    credit_policy_id: rated.credit_policy_id ?? null,
    rated_at: rated.rated_at,
  } as unknown as JsonValue);
}

export function ratedUsageIsIntact(rated: BillingRatedUsage): boolean {
  const { content_digest: stored, ...rest } = rated;
  return ratedUsageDigest(rest) === stored;
}

// ---------------------------------------------------------------------------------- rating

/**
 * The price version in force at an instant.
 *
 * Never "the latest one": a line metered three weeks ago is rated at the price that was in force
 * three weeks ago, and a service that reaches for the newest version silently reprices history
 * every time somebody publishes a rate change.
 */
export function priceVersionAt(
  versions: readonly BillingPriceVersion[],
  at: string,
): BillingPriceVersion | null {
  const t = Date.parse(at);
  const candidates = versions.filter(
    (v) =>
      v.state !== 'draft' &&
      Date.parse(v.effective_from) <= t &&
      (v.effective_to === null || v.effective_to === undefined || Date.parse(v.effective_to) > t),
  );
  if (candidates.length === 0) return null;
  return candidates.reduce((newest, v) =>
    Date.parse(v.effective_from) > Date.parse(newest.effective_from) ? v : newest,
  );
}

export function rateFor(version: BillingPriceVersion, metric: string): BillingRate | null {
  return version.rates.find((r) => r.metric === metric) ?? null;
}

/**
 * Price a quantity, exactly.
 *
 * `unit_price_micros` is millionths of a minor unit, so the product is computed in BigInt and
 * rounded half-up to minor units at the very end. Doing this in floating point costs a cent per
 * few thousand lines, which is small enough that nobody notices and large enough that the
 * financial reconciliation never closes.
 */
export function priceQuantity(rate: BillingRate, billableQuantity: number): number {
  if (billableQuantity <= 0) return 0;
  const micros = BigInt(rate.unit_price_micros) * BigInt(billableQuantity);
  const million = 1000000n;
  const whole = micros / million;
  const remainder = micros % million;
  return Number(remainder * 2n >= million ? whole + 1n : whole);
}

export type RatingVerdict = {
  readonly accepted: boolean;
  readonly reason_code:
    | 'accepted'
    | 'replayed'
    | 'no_price_version'
    | 'price_version_not_effective'
    | 'unpriced_metric'
    | 'duplicate_source_event'
    | 'quantity_invalid'
    | 'wrong_company';
  readonly billable_quantity: number;
  readonly amount: BillingMoney | null;
  readonly price_version_id: string | null;
};

/**
 * Whether a usage event may be rated, and to what.
 *
 * `duplicate_source_event` is a refusal rather than a silent skip: the AI gateway's metering
 * table is already idempotent on the provider's request id, so a second event with the same
 * source id means either a replay this service must not double-count or a source that has
 * started reusing ids — and the second is worth an alert.
 */
export function ratingVerdict(input: {
  readonly event: BillingUsageEvent;
  readonly companyId: string;
  readonly versions: readonly BillingPriceVersion[];
  readonly alreadyRated: boolean;
  readonly includedRemaining: number;
  readonly creditPolicyId: string | null;
}): RatingVerdict {
  const answer = (
    accepted: boolean,
    reason: RatingVerdict['reason_code'],
    billable = 0,
    amount: BillingMoney | null = null,
    priceVersionId: string | null = null,
  ): RatingVerdict =>
    Object.freeze({
      accepted,
      reason_code: reason,
      billable_quantity: billable,
      amount,
      price_version_id: priceVersionId,
    });

  if (input.event.company_id !== input.companyId) return answer(false, 'wrong_company');
  if (input.alreadyRated) return answer(false, 'duplicate_source_event');
  if (input.event.quantity < 0) return answer(false, 'quantity_invalid');

  const version = priceVersionAt(input.versions, input.event.occurred_at);
  if (version === null) {
    return answer(
      false,
      input.versions.length === 0 ? 'no_price_version' : 'price_version_not_effective',
    );
  }
  const rate = rateFor(version, input.event.metric);
  if (rate === null) return answer(false, 'unpriced_metric');

  const included = Math.max(0, Math.min(input.includedRemaining, input.event.quantity));
  const billable = input.event.quantity - included;
  return answer(
    true,
    'accepted',
    billable,
    Object.freeze({
      amount_minor: priceQuantity(rate, billable),
      currency: version.currency,
    }) as BillingMoney,
    version.price_version_id,
  );
}

// --------------------------------------------------------------------------------- credits

export type CreditApplication = {
  readonly credited_minor: number;
  readonly charged_minor: number;
  readonly draws: readonly { readonly grant_id: string; readonly amount_minor: number }[];
  readonly reason_code: 'fully_credited' | 'partially_credited' | 'no_credit' | 'currency_mismatch';
};

/**
 * How much of an amount the available credit covers, and from which grants.
 *
 * Grants are drawn in expiry order — soonest first — so a credit that is about to expire is used
 * before one that is not. Drawing newest-first is the natural implementation and it silently
 * expires the customer's oldest money.
 *
 * A currency mismatch credits nothing rather than converting. There is no exchange rate anywhere
 * in this system and inventing one inside a credit application would be the worst possible place
 * to put it.
 */
export function creditApplication(input: {
  readonly amount: BillingMoney;
  readonly grants: readonly BillingCreditGrant[];
  readonly now: string;
}): CreditApplication {
  const usable = input.grants
    .filter(
      (g) =>
        g.state === 'active' &&
        g.remaining.amount_minor > 0 &&
        (g.expires_at === null ||
          g.expires_at === undefined ||
          Date.parse(g.expires_at) > Date.parse(input.now)),
    )
    .sort((a, b) => {
      const ea = a.expires_at == null ? Number.POSITIVE_INFINITY : Date.parse(a.expires_at);
      const eb = b.expires_at == null ? Number.POSITIVE_INFINITY : Date.parse(b.expires_at);
      if (ea !== eb) return ea - eb;
      return a.grant_id.localeCompare(b.grant_id);
    });

  if (usable.some((g) => g.remaining.currency !== input.amount.currency)) {
    const matching = usable.filter((g) => g.remaining.currency === input.amount.currency);
    if (matching.length === 0) {
      return Object.freeze({
        credited_minor: 0,
        charged_minor: input.amount.amount_minor,
        draws: Object.freeze([]),
        reason_code: 'currency_mismatch' as const,
      });
    }
  }

  let remaining = input.amount.amount_minor;
  const draws: { grant_id: string; amount_minor: number }[] = [];
  for (const grant of usable) {
    if (remaining === 0) break;
    if (grant.remaining.currency !== input.amount.currency) continue;
    const draw = Math.min(remaining, grant.remaining.amount_minor);
    if (draw === 0) continue;
    draws.push({ grant_id: grant.grant_id, amount_minor: draw });
    remaining -= draw;
  }
  const credited = input.amount.amount_minor - remaining;
  return Object.freeze({
    credited_minor: credited,
    charged_minor: remaining,
    draws: Object.freeze(draws.map((d) => Object.freeze(d))),
    reason_code:
      credited === 0
        ? ('no_credit' as const)
        : remaining === 0
          ? ('fully_credited' as const)
          : ('partially_credited' as const),
  });
}

// --------------------------------------------------------------------------------- charges

export function chargeBodyDigest(input: {
  readonly companyId: string;
  readonly amountMinor: number;
  readonly currency: string;
  readonly periodStart: string | null;
  readonly periodEnd: string | null;
}): string {
  return canonicalDigest({
    company_id: input.companyId,
    amount_minor: input.amountMinor,
    currency: input.currency,
    period_start: input.periodStart,
    period_end: input.periodEnd,
  } as unknown as JsonValue);
}

export type RefundVerdict = {
  readonly accepted: boolean;
  readonly reason_code:
    | 'accepted'
    | 'replayed'
    | 'wrong_company'
    | 'charge_not_settled'
    | 'over_refund'
    | 'already_refunded'
    | 'currency_mismatch'
    | 'idempotency_conflict';
  readonly refundable_minor: number;
};

/**
 * Whether a refund may be booked, and for how much.
 *
 * `over_refund` compares against what has already been refunded, not against the charge alone:
 * two partial refunds that each fit under the charge can together exceed it, and that is the
 * shape the frozen implementation actually got wrong.
 *
 * A charge in `unknown` is not refundable. Refunding a payment nobody can confirm was taken is
 * how a platform pays a customer money it never received.
 */
export function refundVerdict(input: {
  readonly charge: BillingCharge | null;
  readonly companyId: string;
  readonly requested: BillingMoney;
  readonly alreadyRefundedMinor: number;
  readonly existingIdempotencyDigest: string | null;
  readonly requestDigest: string;
}): RefundVerdict {
  const answer = (
    accepted: boolean,
    reason: RefundVerdict['reason_code'],
    refundable = 0,
  ): RefundVerdict =>
    Object.freeze({ accepted, reason_code: reason, refundable_minor: refundable });

  if (input.charge === null || input.charge.company_id !== input.companyId) {
    return answer(false, 'wrong_company');
  }
  if (input.existingIdempotencyDigest !== null) {
    return input.existingIdempotencyDigest === input.requestDigest
      ? answer(true, 'replayed')
      : answer(false, 'idempotency_conflict');
  }
  if (input.charge.state !== 'settled' && input.charge.state !== 'partially_refunded') {
    return answer(false, 'charge_not_settled');
  }
  if (input.requested.currency !== input.charge.amount.currency) {
    return answer(false, 'currency_mismatch');
  }
  const refundable = input.charge.amount.amount_minor - input.alreadyRefundedMinor;
  if (refundable <= 0) return answer(false, 'already_refunded');
  if (input.requested.amount_minor > refundable) return answer(false, 'over_refund', refundable);
  return answer(true, 'accepted', refundable);
}

export function refundReceiptDigest(receipt: Omit<BillingRefundReceipt, 'content_digest'>): string {
  return canonicalDigest({
    receipt_id: receipt.receipt_id,
    refund_id: receipt.refund_id,
    charge_id: receipt.charge_id,
    company_id: receipt.company_id,
    amount_minor: receipt.amount.amount_minor,
    currency: receipt.amount.currency,
    outcome: receipt.outcome,
    requested_by_owner: receipt.requested_by_owner,
    occurred_at: receipt.occurred_at,
  } as unknown as JsonValue);
}

export function refundReceiptIsIntact(receipt: BillingRefundReceipt): boolean {
  const { content_digest: stored, ...rest } = receipt;
  return refundReceiptDigest(rest) === stored;
}

// ------------------------------------------------------------------------- entitlement saga

/**
 * The compensation for each forward step.
 *
 * A saga whose compensations live only in the code that runs them has no way to answer "what is
 * still outstanding" after a crash. This table is data, so the recovery path can read it.
 */
export const SAGA_COMPENSATIONS: Readonly<Record<string, string | null>> = Object.freeze({
  reserve_credit: 'release_credit',
  charge: 'refund',
  grant_entitlement: 'revoke_entitlement',
  release_credit: null,
  refund: null,
  revoke_entitlement: null,
});

export const SAGA_FORWARD_STEPS = Object.freeze([
  'reserve_credit',
  'charge',
  'grant_entitlement',
] as const);

export type SagaPlan = {
  readonly compensate: readonly BillingSagaStep['step'][];
  readonly reason_code: 'complete' | 'compensating' | 'in_progress' | 'stuck';
};

/**
 * What the saga must do next given what it has already done.
 *
 * A step in `unknown` makes the saga `stuck` rather than compensating. Compensating an unknown
 * charge means refunding a payment that may never have been taken — the same trap the payment
 * port refuses, one level up.
 */
export function sagaPlan(steps: readonly BillingSagaStep[]): SagaPlan {
  const applied = steps.filter((s) => s.state === 'applied');
  const compensated = new Set(
    steps.filter((s) => s.state === 'compensated').map((s) => s.step as string),
  );
  if (steps.some((s) => s.state === 'unknown')) {
    return Object.freeze({ compensate: Object.freeze([]), reason_code: 'stuck' as const });
  }
  const failed = steps.some((s) => s.state === 'failed');
  if (!failed) {
    const done = SAGA_FORWARD_STEPS.every((step) => applied.some((s) => s.step === step));
    return Object.freeze({
      compensate: Object.freeze([]),
      reason_code: done ? ('complete' as const) : ('in_progress' as const),
    });
  }
  // Compensate in reverse order of application: revoke the entitlement before refunding the
  // charge that paid for it, or a customer briefly holds an entitlement nobody is paying for.
  const compensate = [...applied]
    .reverse()
    .map((s) => SAGA_COMPENSATIONS[s.step])
    .filter((step): step is string => step !== null && step !== undefined)
    .filter((step) => !compensated.has(step));
  return Object.freeze({
    compensate: Object.freeze(compensate as BillingSagaStep['step'][]),
    reason_code: 'compensating' as const,
  });
}
