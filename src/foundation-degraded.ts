// @ottili/contracts-core — the degraded-navigation snapshot contract surface.
//
// Blueprint chapter 25. The snapshot is the one Foundation artifact that outlives the authority
// that produced it: it sits in device storage and is read at exactly the moment nothing can be
// asked. Everything here therefore refuses rather than repairs.
//
// The verification itself needs a MAC, which is a capability rather than a contract, so it is
// injected. This module owns what is decidable from the bytes alone: the TTL ceiling, the
// allowlist, the binding comparison and the key-state rules.

import { FOUNDATION_DEGRADED_NAVIGATION_V1_SCHEMA } from './generated/schemas.js';
import type {
  FoundationDegradedNavigation,
  FoundationDegradedNavigationBinding,
  FoundationDegradedNavigationPayload,
  FoundationDegradedNavigationVerificationKey,
  FoundationDegradedNavigationVerificationSet,
} from './generated/types.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  FoundationDegradedNavigation,
  FoundationDegradedNavigationBinding,
  FoundationDegradedNavigationDegradedNavigationEntry,
  FoundationDegradedNavigationPayload,
  FoundationDegradedNavigationSignature,
  FoundationDegradedNavigationVerificationKey,
  FoundationDegradedNavigationVerificationSet,
} from './generated/types.js';

export const DEGRADED_NAVIGATION_WIRE_TAG = 'ottili.foundation.degraded-navigation/v1' as const;

/**
 * Fifteen minutes, from chapter 25, as a hard ceiling rather than a default.
 *
 * A default would be a value an issuer could raise; a ceiling is one a verifier enforces. The
 * verifier is the half that runs on a device you do not control, which is the half that has to
 * be right.
 */
export const MAX_SNAPSHOT_TTL_SECONDS = 900;

/**
 * The payload members chapter 25 permits, as data.
 *
 * The schema already refuses an unknown member — `additionalProperties` is false at every
 * level — and this list exists so the rule can be asserted a second time against the parsed
 * object by a caller that did not build it, and so a test can compare the enumerated
 * allowlist against the schema and fail if the two ever drift apart.
 */
export const DEGRADED_PAYLOAD_ALLOWLIST: readonly string[] = Object.freeze([
  'product_label_key',
  'product_icon',
  'navigation',
  'help_url',
  'status_url',
  'banner_key',
  'release_id',
]);

/**
 * Members that must never appear, named so a violation reports what was smuggled in rather
 * than only that something was.
 */
export const DEGRADED_PAYLOAD_FORBIDDEN: readonly string[] = Object.freeze([
  'permissions',
  'entitlements',
  'actions',
  'capabilities',
  'token',
  'access_token',
  'refresh_token',
  'session',
  'actor',
  'preferences',
  'realtime',
  'resources',
  'data',
]);

export type SnapshotRejection =
  | 'snapshot_expired'
  | 'snapshot_foreign'
  | 'snapshot_key_unknown'
  | 'snapshot_key_revoked'
  | 'snapshot_signature_invalid'
  | 'snapshot_payload_forbidden'
  | 'contract_violation';

/**
 * Whether the payload carries only what chapter 25 permits.
 *
 * Checked as an allowlist over the actual keys, so a member the schema gains without this list
 * gaining it is refused here. That direction is deliberate: a payload growing quietly is the
 * failure mode, and a check that trusted the schema alone would grow with it.
 */
export function payloadWithinAllowlist(payload: FoundationDegradedNavigationPayload): boolean {
  return Object.keys(payload).every((key) => DEGRADED_PAYLOAD_ALLOWLIST.includes(key));
}

/** The TTL the binding claims, in seconds. `null` when either timestamp is unreadable. */
export function snapshotTtlSeconds(binding: FoundationDegradedNavigationBinding): number | null {
  const issued = Date.parse(binding.issued_at);
  const expires = Date.parse(binding.expires_at);
  // Unreadable rather than zero: a snapshot whose lifetime cannot be computed is not a
  // snapshot with no lifetime. The v1 session helper returned `false` from `isExpired` for an
  // unparseable timestamp, which made an unreadable expiry an infinite one.
  if (Number.isNaN(issued) || Number.isNaN(expires)) return null;
  return Math.round((expires - issued) / 1000);
}

export function ttlWithinCeiling(binding: FoundationDegradedNavigationBinding): boolean {
  const ttl = snapshotTtlSeconds(binding);
  return ttl !== null && ttl > 0 && ttl <= MAX_SNAPSHOT_TTL_SECONDS;
}

/**
 * The key's usability at a point in time.
 *
 * `verify_only` is the rotation overlap: a key that no longer signs but still verifies, so a
 * snapshot minted seconds before a rotation is not destroyed by it. `revoked` stays in the set
 * on purpose — dropping it would make a revoked key indistinguishable from a rotation the
 * client has not yet fetched, and those two must not produce the same answer.
 */
export function keyUsableAt(
  key: FoundationDegradedNavigationVerificationKey,
  nowIso: string,
): SnapshotRejection | null {
  if (key.state === 'revoked') return 'snapshot_key_revoked';
  const now = Date.parse(nowIso);
  const from = Date.parse(key.not_before);
  const until = Date.parse(key.not_after);
  if (Number.isNaN(now) || Number.isNaN(from) || Number.isNaN(until)) return 'contract_violation';
  if (now < from || now >= until) return 'snapshot_key_unknown';
  return null;
}

export function findVerificationKey(
  set: FoundationDegradedNavigationVerificationSet,
  keyId: string,
): FoundationDegradedNavigationVerificationKey | null {
  return set.keys.find((key) => key.key_id === keyId) ?? null;
}

export function degradedSubSchema(name: string): JsonSchema {
  return subSchema(FOUNDATION_DEGRADED_NAVIGATION_V1_SCHEMA as JsonSchema, name);
}

export function validateDegradedSnapshot(value: unknown): readonly SchemaViolation[] {
  return validate(FOUNDATION_DEGRADED_NAVIGATION_V1_SCHEMA as JsonSchema, value);
}

export function validateVerificationSet(value: unknown): readonly SchemaViolation[] {
  return validate(degradedSubSchema('verificationSet'), value);
}

export type { FoundationDegradedNavigation as DegradedNavigationSnapshot };
