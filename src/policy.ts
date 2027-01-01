// @ottili/contracts-core — the policy decision contract surface.
//
// Blueprint chapter 28. The cache key lives here rather than in the policy service because the
// key is a property of the *contract*: every consumer that caches a decision must compute it the
// same way, and the dimension list is the schema's `cacheKeyInput`, not a service's opinion.

import { POLICY_V2_SCHEMA } from './generated/schemas.js';
import type { PolicyCacheKeyInput, PolicyDecisionResponse } from './generated/types.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  Policy,
  PolicyActionId,
  PolicyActorInput,
  PolicyCacheKeyInput,
  PolicyDecisionOutcome,
  PolicyDecisionRequest,
  PolicyDecisionResponse,
  PolicyEnvironmentInput,
  PolicyObligation,
  PolicyPolicyRevision,
  PolicyPolicyRule,
  PolicyReasonCode,
  PolicyResourceInput,
} from './generated/types.js';

export const POLICY_WIRE_TAG = 'ottili.policy/v2' as const;

/**
 * The authorization-relevant dimensions, read from the schema rather than restated.
 *
 * A dimension added to the schema is automatically part of the key; a dimension the engine
 * starts to depend on but forgets to add here is caught by `tests/spine/policy-cache.test.mjs`,
 * which mutates every field in turn and asserts the key moves.
 */
export const CACHE_KEY_DIMENSIONS: readonly string[] = Object.freeze([
  ...(((POLICY_V2_SCHEMA as JsonSchema)['$defs'] as Record<string, JsonSchema>)['cacheKeyInput']?.[
    'required'
  ] as readonly string[]),
]);

/**
 * The decision cache key.
 *
 * It is the canonical digest of the full dimension set, so two decisions share a key only when
 * every authorization-relevant input matched. A key that omitted, say, `operator_context_id`
 * would let a decision taken under an operator context be served to a request without one.
 */
export function decisionCacheKey(input: PolicyCacheKeyInput): string {
  return canonicalDigest(input as unknown as JsonValue);
}

/** A decision with `ttl_seconds: 0` must be taken again at execution time (chapter 28). */
export function isCacheable(decision: PolicyDecisionResponse): boolean {
  return decision.ttl_seconds > 0;
}

/** Only `allow` permits the operation. `challenge` and `approval_required` are not allows. */
export function permitsExecution(decision: PolicyDecisionResponse): boolean {
  return decision.decision === 'allow';
}

export function policySubSchema(name: string): JsonSchema {
  return subSchema(POLICY_V2_SCHEMA as JsonSchema, name);
}

export function validatePolicy(value: unknown): readonly SchemaViolation[] {
  return validate(POLICY_V2_SCHEMA as JsonSchema, value);
}

export function validateDecisionRequest(value: unknown): readonly SchemaViolation[] {
  return validate(policySubSchema('decisionRequest'), value);
}

export function validateDecisionResponse(value: unknown): readonly SchemaViolation[] {
  return validate(policySubSchema('decisionResponse'), value);
}

export function validateCacheKeyInput(value: unknown): readonly SchemaViolation[] {
  return validate(policySubSchema('cacheKeyInput'), value);
}
