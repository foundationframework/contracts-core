// @ottili/contracts-core — the Foundation bootstrap contract surface.
//
// Blueprint chapters 25 to 28 and workstreams D1/F. This module exposes the schema, its named
// sub-schemas and the handful of predicates that are properties of the contract rather than of
// any implementation: which reason codes deny outright, which of them describe a snapshot the
// client must purge, and how a held revision set is compared against a fresh one.
//
// Nothing here fetches, caches or decides. The client that speaks this contract lives in
// `@ottili/foundation-client`, the runtime that consumes it in `@ottili/foundation-core`, and
// the server that produces it in `services/gateway`. A contract package that also aggregated
// would be the Foundation backend monolith chapter 16 forbids.

import { FOUNDATION_V2_SCHEMA } from './generated/schemas.js';
import type { FoundationManifestRevisions, FoundationReasonCode } from './generated/types.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  Foundation,
  FoundationActionSummary,
  FoundationActorContext,
  FoundationCapabilityAvailability,
  FoundationCompanyContext,
  FoundationEffectiveCustomization,
  FoundationEntitlementSnapshot,
  FoundationManifestRevisions,
  FoundationNavigationItem,
  FoundationPermissionSnapshot,
  FoundationPreferenceSnapshot,
  FoundationPreferencesPatch,
  FoundationProductGrantContext,
  FoundationRealtimeBinding,
  FoundationReasonCode,
  FoundationServiceHealth,
  FoundationSessionContext,
  FoundationStreamEvent,
  FoundationStreamResumeDecision,
} from './generated/types.js';

export const FOUNDATION_BOOTSTRAP_WIRE_TAG = 'ottili.foundation.bootstrap/v2' as const;
export const FOUNDATION_STREAM_EVENT_WIRE_TAG = 'ottili.foundation.stream-event/v2' as const;

/**
 * The reason codes under which no Foundation surface may render authorised content.
 *
 * Separated from the merely degraded ones because the two produce opposite behaviour: a
 * degraded dependency leaves the product usable with a reduced surface, while a denial means
 * the answer to "may this actor see this" was no. Collapsing them into one "error" state is
 * how a permission denial becomes a retry button.
 */
const DENYING: ReadonlySet<FoundationReasonCode> = new Set<FoundationReasonCode>([
  'contract_violation',
  'contract_version_unknown',
  'company_scope_mismatch',
  'product_scope_mismatch',
  'actor_scope_mismatch',
  'session_generation_stale',
  'session_terminated',
  'reauthentication_required',
  'step_up_required',
  'permission_missing',
  'entitlement_missing',
  'product_not_granted',
  'snapshot_expired',
  'snapshot_foreign',
  'snapshot_key_unknown',
  'snapshot_key_revoked',
  'snapshot_signature_invalid',
  'snapshot_payload_forbidden',
]);

export function isDenyingReason(code: FoundationReasonCode): boolean {
  return DENYING.has(code);
}

/**
 * Reason codes that mean a stored degraded snapshot is not merely unusable now but must be
 * destroyed. A snapshot that failed verification stays a liability for as long as it exists.
 */
const PURGING: ReadonlySet<FoundationReasonCode> = new Set<FoundationReasonCode>([
  'snapshot_expired',
  'snapshot_foreign',
  'snapshot_key_unknown',
  'snapshot_key_revoked',
  'snapshot_signature_invalid',
  'snapshot_payload_forbidden',
  'session_terminated',
]);

export function requiresSnapshotPurge(code: FoundationReasonCode): boolean {
  return PURGING.has(code);
}

/**
 * The manifest surfaces a client caches independently, read from the schema's own `required`
 * list rather than restated here. A surface added to the contract without being added to a
 * consumer's invalidation set would otherwise cache forever.
 */
export const MANIFEST_SURFACES: readonly (keyof FoundationManifestRevisions)[] = Object.freeze(
  (
    (
      subSchema(FOUNDATION_V2_SCHEMA as JsonSchema, 'manifestRevisions') as {
        required?: readonly string[];
      }
    ).required ?? []
  ).slice() as (keyof FoundationManifestRevisions)[],
);

/**
 * Which cached manifest surfaces moved between two revision sets.
 *
 * Returns names, not a boolean: "something changed, reload everything" is what a client does
 * when it cannot tell which surface moved, and reloading everything on a translations bump is
 * how a shell flickers for no reason.
 */
export function changedManifests(
  held: FoundationManifestRevisions,
  fresh: FoundationManifestRevisions,
): readonly (keyof FoundationManifestRevisions)[] {
  return MANIFEST_SURFACES.filter((surface) => held[surface] !== fresh[surface]);
}

/**
 * The bootstrap response schema itself.
 *
 * Exported as a value because an operation descriptor names the schema it validates against, and
 * a descriptor that named a sub-schema of the bootstrap document would validate a fragment while
 * claiming to have validated the response.
 */
export const FOUNDATION_BOOTSTRAP_SCHEMA: JsonSchema = FOUNDATION_V2_SCHEMA as JsonSchema;

export function foundationSubSchema(name: string): JsonSchema {
  return subSchema(FOUNDATION_V2_SCHEMA as JsonSchema, name);
}

export function validateFoundationBootstrap(value: unknown): readonly SchemaViolation[] {
  return validate(FOUNDATION_V2_SCHEMA as JsonSchema, value);
}

export function validateFoundationPreferences(value: unknown): readonly SchemaViolation[] {
  return validate(foundationSubSchema('preferenceSnapshot'), value);
}

export function validateFoundationPreferencesPatch(value: unknown): readonly SchemaViolation[] {
  return validate(foundationSubSchema('preferencesPatch'), value);
}

export function validateFoundationStreamEvent(value: unknown): readonly SchemaViolation[] {
  return validate(foundationSubSchema('streamEvent'), value);
}

export function validateFoundationStreamResumeDecision(value: unknown): readonly SchemaViolation[] {
  return validate(foundationSubSchema('streamResumeDecision'), value);
}
