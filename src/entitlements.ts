// @ottili/contracts-core — the entitlement contract surface.
//
// Blueprint chapter 28. Entitlements answer "has this company been granted this capability?".
// They never answer "may this actor act", which is why nothing here takes an actor.

import { ENTITLEMENTS_V2_SCHEMA } from './generated/schemas.js';
import type { EntitlementsGrantState } from './generated/types.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  Entitlements,
  EntitlementsCapabilityGrant,
  EntitlementsEntitlementDecision,
  EntitlementsEntitlementSnapshot,
  EntitlementsGrantSource,
  EntitlementsGrantState,
  EntitlementsPlanLimit,
  EntitlementsProductGrant,
  EntitlementsReasonCode,
} from './generated/types.js';

export const ENTITLEMENTS_WIRE_TAG = 'ottili.entitlements/v2' as const;

/**
 * Which grant states actually carry the right.
 *
 * `trial` does — a trial is a grant with an expiry, not a lesser permission. `suspended`,
 * `expired` and `denied` do not, and they are kept apart so a billing lapse reads differently
 * from a refusal in the audit trail.
 */
const EFFECTIVE: ReadonlySet<EntitlementsGrantState> = new Set<EntitlementsGrantState>([
  'granted',
  'trial',
]);

export function isEffectiveGrantState(state: EntitlementsGrantState): boolean {
  return EFFECTIVE.has(state);
}

export function entitlementsSubSchema(name: string): JsonSchema {
  return subSchema(ENTITLEMENTS_V2_SCHEMA as JsonSchema, name);
}

export function validateEntitlements(value: unknown): readonly SchemaViolation[] {
  return validate(ENTITLEMENTS_V2_SCHEMA as JsonSchema, value);
}

export function validateEntitlementSnapshot(value: unknown): readonly SchemaViolation[] {
  return validate(entitlementsSubSchema('entitlementSnapshot'), value);
}

export function validateEntitlementDecision(value: unknown): readonly SchemaViolation[] {
  return validate(entitlementsSubSchema('entitlementDecision'), value);
}
