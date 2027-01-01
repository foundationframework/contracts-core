// @ottili/contracts-core — the payment processing contract surface.
//
// Blueprint chapter 39. This is the *processing port* and nothing else. There is no invoice
// here, no allocation, no credit balance and no dunning state, because those are business
// records a product owns and `contract://platform/billing/v2` is left free for the commercial
// ledger a later milestone builds. What these predicates decide is whether a request may leave
// the platform, whether a second request is the same request, and whether what the provider
// reported matches what the platform believes.

import { PAYMENT_PROCESSING_V2_SCHEMA } from './generated/schemas.js';
import type {
  PaymentProcessingMoney,
  PaymentProcessingPaymentRequest,
  PaymentProcessingProcessorProfile,
  PaymentProcessingProviderReceipt,
  PaymentProcessingSubmitVerdict,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  PaymentProcessing,
  PaymentProcessingCurrency,
  PaymentProcessingMoney,
  PaymentProcessingPaymentRequest,
  PaymentProcessingProcessorProfile,
  PaymentProcessingProviderReceipt,
  PaymentProcessingReconciliationEntry,
  PaymentProcessingRequestState,
  PaymentProcessingSubmitVerdict,
} from './generated/types.js';

export const PAYMENT_PROCESSING_WIRE_TAG = 'ottili.payment-processing/v2' as const;

export const PAYMENT_REQUEST_SCHEMA = subSchema(PAYMENT_PROCESSING_V2_SCHEMA, 'paymentRequest');
export const PROVIDER_RECEIPT_SCHEMA = subSchema(PAYMENT_PROCESSING_V2_SCHEMA, 'providerReceipt');
export const PROCESSOR_PROFILE_SCHEMA = subSchema(PAYMENT_PROCESSING_V2_SCHEMA, 'processorProfile');
export const RECONCILIATION_ENTRY_SCHEMA = subSchema(
  PAYMENT_PROCESSING_V2_SCHEMA,
  'reconciliationEntry',
);
export const SUBMIT_VERDICT_SCHEMA = subSchema(PAYMENT_PROCESSING_V2_SCHEMA, 'submitVerdict');

export function validatePaymentRequest(value: unknown): readonly SchemaViolation[] {
  return validate(PAYMENT_PROCESSING_V2_SCHEMA, {
    schema_version: PAYMENT_PROCESSING_WIRE_TAG,
    request: value,
  });
}

export function validateProviderReceipt(value: unknown): readonly SchemaViolation[] {
  return validate(PROVIDER_RECEIPT_SCHEMA, value);
}

/**
 * The digest that decides whether two requests with one key are the same request.
 *
 * Amount, currency, operation, processor and business reference are all in it. A caller that
 * changed the amount and reused the key has a bug, and sending the second request would charge
 * the new amount under the old promise — so the digest is compared and the second is refused.
 */
export function requestBodyDigest(input: {
  readonly companyId: string;
  readonly processorId: string;
  readonly operation: string;
  readonly amount: PaymentProcessingMoney;
  readonly businessReference: string | null;
  readonly parentRequestId: string | null;
}): string {
  return canonicalDigest({
    company_id: input.companyId,
    processor_id: input.processorId,
    operation: input.operation,
    amount_minor: input.amount.amount_minor,
    currency: input.amount.currency,
    business_reference: input.businessReference,
    parent_request_id: input.parentRequestId,
  } as unknown as JsonValue);
}

/**
 * Whether a submission may proceed, replay an existing one, or must be refused.
 *
 * `replayed` is a success: the caller gets the original request back and no second charge is
 * made. `idempotency_conflict` is the dangerous case and is a refusal, never a new request —
 * the frozen implementation logged a warning and submitted anyway.
 */
export function submitVerdict(input: {
  readonly profile: PaymentProcessingProcessorProfile | null;
  readonly existing: PaymentProcessingPaymentRequest | null;
  readonly bodyDigest: string;
  readonly operation: PaymentProcessingPaymentRequest['operation'];
  readonly amount: PaymentProcessingMoney;
  readonly companyMatches: boolean;
  readonly egressAllowed: boolean;
  readonly approvalPresent: boolean;
  readonly approvalRequired: boolean;
}): PaymentProcessingSubmitVerdict {
  const answer = (
    accepted: boolean,
    reason: PaymentProcessingSubmitVerdict['reason_code'],
    requestId: string | null = null,
    receiptId: string | null = null,
  ): PaymentProcessingSubmitVerdict =>
    Object.freeze({ accepted, reason_code: reason, request_id: requestId, receipt_id: receiptId });

  if (!input.companyMatches) return answer(false, 'wrong_company');

  if (input.existing !== null) {
    if (input.existing.body_digest !== input.bodyDigest) {
      return answer(false, 'idempotency_conflict', input.existing.request_id);
    }
    if (input.existing.state === 'in_flight' || input.existing.state === 'prepared') {
      return answer(false, 'in_flight', input.existing.request_id);
    }
    // An `unknown` request is not a settled one. Answering `replayed` here tells the caller the
    // payment already went through, when the truth is that nobody knows yet — and a caller who
    // believes it went through books revenue for a charge that may never have happened. It is
    // refused with its own reason until reconciliation settles it.
    if (input.existing.state === 'unknown') {
      return answer(false, 'unresolved', input.existing.request_id);
    }
    return answer(true, 'replayed', input.existing.request_id);
  }

  if (input.profile === null) return answer(false, 'unknown_processor');
  if (input.amount.amount_minor <= 0 && input.operation !== 'verify')
    return answer(false, 'amount_invalid');
  if (!input.profile.supported_currencies.includes(input.amount.currency)) {
    return answer(false, 'currency_unsupported');
  }
  if (!input.profile.capabilities.includes(input.operation))
    return answer(false, 'capability_unsupported');
  if (!input.egressAllowed) return answer(false, 'egress_denied');
  if (input.approvalRequired && !input.approvalPresent) return answer(false, 'approval_required');

  return answer(true, 'submitted');
}

/** The digest a provider receipt is bound to. An edited receipt fails verification. */
export function receiptDigest(
  receipt: Omit<PaymentProcessingProviderReceipt, 'content_digest'>,
): string {
  return canonicalDigest({
    receipt_id: receipt.receipt_id,
    request_id: receipt.request_id,
    company_id: receipt.company_id,
    processor_id: receipt.processor_id,
    provider_request_id: receipt.provider_request_id,
    outcome: receipt.outcome,
    amount_minor: receipt.amount.amount_minor,
    currency: receipt.amount.currency,
    received_at: receipt.received_at,
  } as unknown as JsonValue);
}

export function receiptIsIntact(receipt: PaymentProcessingProviderReceipt): boolean {
  return receiptDigest(receipt) === receipt.content_digest;
}

/**
 * The state a request reaches from a receipt.
 *
 * A timeout with no receipt becomes `unknown`, never `failed`. The difference is the whole
 * safety property: a request recorded as failed will be retried by somebody, and if the provider
 * did charge, that retry is a second charge. `unknown` is resolved by reconciliation instead.
 */
export function stateFromReceipt(
  receipt: PaymentProcessingProviderReceipt | null,
): PaymentProcessingPaymentRequest['state'] {
  if (receipt === null) return 'unknown';
  switch (receipt.outcome) {
    case 'succeeded':
      return 'succeeded';
    case 'declined':
    case 'failed':
      return 'failed';
    case 'refunded':
      return 'refunded';
    case 'voided':
      return 'failed';
    default:
      return 'unknown';
  }
}

/**
 * Compare one local request against what the provider reports.
 *
 * `missing_locally` is the direction that costs money: the provider charged and the platform has
 * no record, so it will never be reflected anywhere. It is a distinct outcome so it cannot be
 * summed into a count of "mismatches" and looked at once a quarter.
 */
export function reconcile(input: {
  readonly local: PaymentProcessingPaymentRequest | null;
  readonly localReceipt: PaymentProcessingProviderReceipt | null;
  readonly remoteAmount: PaymentProcessingMoney | null;
  readonly remoteOutcome: PaymentProcessingProviderReceipt['outcome'] | null;
  readonly remoteDuplicateCount: number;
}): {
  readonly outcome:
    | 'matched'
    | 'amount_mismatch'
    | 'state_mismatch'
    | 'missing_locally'
    | 'missing_remotely'
    | 'duplicate_remote';
} {
  if (input.remoteDuplicateCount > 1)
    return Object.freeze({ outcome: 'duplicate_remote' as const });
  if (input.local === null) return Object.freeze({ outcome: 'missing_locally' as const });
  if (input.remoteAmount === null || input.remoteOutcome === null) {
    return Object.freeze({ outcome: 'missing_remotely' as const });
  }
  if (
    input.local.amount.amount_minor !== input.remoteAmount.amount_minor ||
    input.local.amount.currency !== input.remoteAmount.currency
  ) {
    return Object.freeze({ outcome: 'amount_mismatch' as const });
  }
  const expected = stateFromReceipt({
    ...(input.localReceipt ?? ({} as PaymentProcessingProviderReceipt)),
    outcome: input.remoteOutcome,
  } as PaymentProcessingProviderReceipt);
  const settled = input.local.state === 'reconciled' ? 'succeeded' : input.local.state;
  if (settled !== expected) return Object.freeze({ outcome: 'state_mismatch' as const });
  return Object.freeze({ outcome: 'matched' as const });
}
