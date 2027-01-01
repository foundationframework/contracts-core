// @ottili/contracts-core — the integrations contract surface.
//
// Blueprint chapters 35 and 62. What is here is the outbound half of a company's relationship
// with an external provider. What is not here, and must not be added, is anything belonging to
// the Developer Platform: API keys a developer issues, OAuth applications a developer registers
// and event-webhook subscriptions a developer subscribes to are a different authority over a
// different fact. This file has no predicate that would make sense for them, which is the
// cheapest possible guard against the boundary being crossed by accident.

import { INTEGRATIONS_V2_SCHEMA } from './generated/schemas.js';
import type {
  IntegrationsAuthorizationRequest,
  IntegrationsCallbackSignatureSpec,
  IntegrationsCallbackVerdict,
  IntegrationsProviderConnection,
  IntegrationsProviderProfile,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Integrations,
  IntegrationsAuthKind,
  IntegrationsAuthorizationRequest,
  IntegrationsCallbackSignatureSpec,
  IntegrationsCallbackVerdict,
  IntegrationsConnectionState,
  IntegrationsCredentialRef,
  IntegrationsProviderConnection,
  IntegrationsProviderProfile,
  IntegrationsScopeCheck,
} from './generated/types.js';

export const INTEGRATIONS_WIRE_TAG = 'ottili.integrations/v2' as const;

export const PROVIDER_PROFILE_SCHEMA = subSchema(INTEGRATIONS_V2_SCHEMA, 'providerProfile');
export const PROVIDER_CONNECTION_SCHEMA = subSchema(INTEGRATIONS_V2_SCHEMA, 'providerConnection');
export const AUTHORIZATION_REQUEST_SCHEMA = subSchema(
  INTEGRATIONS_V2_SCHEMA,
  'authorizationRequest',
);
export const CALLBACK_VERDICT_SCHEMA = subSchema(INTEGRATIONS_V2_SCHEMA, 'callbackVerdict');
export const CREDENTIAL_REF_SCHEMA = subSchema(INTEGRATIONS_V2_SCHEMA, 'credentialRef');

export function validateConnection(value: unknown): readonly SchemaViolation[] {
  return validate(INTEGRATIONS_V2_SCHEMA, {
    schema_version: INTEGRATIONS_WIRE_TAG,
    connection: value,
  });
}

export function validateProviderProfile(value: unknown): readonly SchemaViolation[] {
  return validate(PROVIDER_PROFILE_SCHEMA, value);
}

/**
 * Every string in a payload that looks like a credential.
 *
 * Used as an assertion rather than a filter: a caller that finds anything here has a bug to fix,
 * and redacting the value would let the bug ship. The patterns are deliberately broad — a false
 * positive costs a developer one minute, a false negative costs a tenant their provider account.
 */
const CREDENTIAL_SHAPES: readonly RegExp[] = Object.freeze([
  /\bBearer\s+[A-Za-z0-9._~+/-]{16,}/,
  // The separator class repeats *inside* the tail, not only before it. `sk_live_ABC…` and
  // `sk-proj-ABC…` are the two commonest real key formats and a pattern that stops at the second
  // separator matches neither — which is how this check passed a live Stripe key in review.
  /\b(sk|pk|rk|ghp|ghs|gho|xox[baprs]|AKIA)[-_][A-Za-z0-9_-]{16,}/,
  /\b(api[-_]?key|access[-_]?token|refresh[-_]?token|client[-_]?secret|private[-_]?key)[-_=:\s]+[A-Za-z0-9._~+/-]{12,}/i,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
]);

/**
 * Names that must never hold a value in a configuration record.
 *
 * Shape detection is necessary and not sufficient: a tenant pasting a 40-character opaque string
 * into a field called `api_key` produces something no pattern reliably recognises, and the field
 * name is the part that was always going to be honest. Both checks run.
 */
const CREDENTIAL_NAMES =
  /^(.*[-_])?(secret|password|passwd|pwd|token|api[-_]?key|apikey|access[-_]?key|private[-_]?key|credential|auth)([-_].*)?$/i;

export function isCredentialName(name: string): boolean {
  return CREDENTIAL_NAMES.test(name.trim());
}

export function credentialShapedStrings(value: JsonValue, path = '$'): readonly string[] {
  if (typeof value === 'string') {
    return CREDENTIAL_SHAPES.some((re) => re.test(value)) ? [path] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      credentialShapedStrings(item as JsonValue, `${path}[${index}]`),
    );
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) =>
      credentialShapedStrings(item as JsonValue, `${path}.${key}`),
    );
  }
  return [];
}

/**
 * Whether a connection may be used for a call needing these scopes.
 *
 * Checked at use time, not only at grant time. A provider that widens a token's scope later does
 * not widen what the platform will do with it, and a connection that has been revoked stops
 * working immediately rather than at the next refresh.
 *
 * `degraded` is a live state, not a refusal: the credential is deliberately kept through a
 * transient failure (refresh/exchange failures degrade, they never destroy), so outbound use
 * continues while the connection waits to heal. Revoked, disabled and pending refuse here.
 */
export type ConnectionRefusal =
  | 'wrong_company'
  | 'not_active'
  | 'no_credential'
  | 'credential_expired'
  | 'scope_missing';

export function connectionRefusal(input: {
  readonly connection: IntegrationsProviderConnection;
  readonly companyId: string;
  readonly requiredScopes: readonly string[];
  readonly now: Date;
}): ConnectionRefusal | null {
  const { connection } = input;
  if (connection.company_id !== input.companyId) return 'wrong_company';
  if (connection.state !== 'active' && connection.state !== 'degraded') return 'not_active';
  const credential = connection.credential;
  if (credential === null || credential === undefined) return 'no_credential';
  if (
    credential.expires_at !== null &&
    credential.expires_at !== undefined &&
    Date.parse(credential.expires_at) <= input.now.getTime()
  ) {
    return 'credential_expired';
  }
  const granted = new Set(connection.granted_scopes);
  if (!input.requiredScopes.every((scope) => granted.has(scope))) return 'scope_missing';
  return null;
}

/**
 * Whether an OAuth callback's `state` may be consumed.
 *
 * Single use and time-bounded. A state parameter that can be replayed lets an attacker who
 * observed one authorization complete a second one against the same connection.
 */
export type AuthorizationRefusal =
  | 'unknown_state'
  | 'state_consumed'
  | 'state_expired'
  | 'wrong_company';

export function authorizationRefusal(input: {
  readonly request: IntegrationsAuthorizationRequest | null;
  readonly companyId: string;
  readonly now: Date;
}): AuthorizationRefusal | null {
  const request = input.request;
  if (request === null) return 'unknown_state';
  if (request.company_id !== input.companyId) return 'wrong_company';
  if (request.consumed_at !== null && request.consumed_at !== undefined) return 'state_consumed';
  if (Date.parse(request.expires_at) <= input.now.getTime()) return 'state_expired';
  return null;
}

/**
 * The bytes a callback signature is computed over.
 *
 * The timestamp is inside the signed material when the provider sends one, which is what makes
 * the skew check meaningful: a signature over the body alone can be replayed forever, and every
 * provider that got this wrong shipped a "webhook signature" that verified a replay.
 */
export function callbackSigningMaterial(input: {
  readonly timestamp: string | null;
  readonly body: string;
}): string {
  return input.timestamp === null ? input.body : `${input.timestamp}.${input.body}`;
}

/** The idempotency digest of one inbound provider delivery. */
export function deliveryDigest(input: {
  readonly providerId: string;
  readonly connectionId: string;
  readonly signature: string;
  readonly body: string;
}): string {
  return canonicalDigest({
    provider_id: input.providerId,
    connection_id: input.connectionId,
    signature: input.signature,
    body: input.body,
  } as unknown as JsonValue);
}

/**
 * Whether an inbound callback is acceptable, given everything already resolved about it.
 *
 * `signatureValid` is computed by the caller with the algorithm the profile names, because the
 * comparison must be constant-time and that is a runtime concern. What this decides is the
 * order: an unknown provider is not told its signature was wrong, and a valid signature on a
 * revoked connection is still refused.
 */
export function callbackVerdict(input: {
  readonly profile: IntegrationsProviderProfile | null;
  readonly connection: IntegrationsProviderConnection | null;
  readonly spec: IntegrationsCallbackSignatureSpec | null;
  readonly signaturePresent: boolean;
  readonly signatureValid: boolean;
  readonly timestamp: string | null;
  readonly replayed: boolean;
  readonly bodyBytes: number;
  readonly maxBodyBytes: number;
  readonly now: Date;
}): IntegrationsCallbackVerdict {
  const deny = (reason: IntegrationsCallbackVerdict['reason_code']): IntegrationsCallbackVerdict =>
    Object.freeze({
      accepted: false,
      reason_code: reason,
      connection_id: null,
      delivery_digest: null,
    });

  if (input.profile === null) return deny('unknown_provider');
  if (input.bodyBytes > input.maxBodyBytes) return deny('payload_too_large');
  if (input.connection === null) return deny('unknown_connection');
  if (input.spec === null || !input.signaturePresent) return deny('signature_missing');
  if (input.spec.timestamp_header !== null && input.spec.timestamp_header !== undefined) {
    if (input.timestamp === null) return deny('timestamp_missing');
    const skew = Math.abs(input.now.getTime() - Date.parse(input.timestamp)) / 1000;
    if (!Number.isFinite(skew) || skew > input.spec.max_skew_seconds)
      return deny('timestamp_skewed');
  }
  if (!input.signatureValid) return deny('signature_invalid');
  if (input.replayed) return deny('replayed');
  if (input.connection.state === 'revoked' || input.connection.state === 'disabled') {
    return deny('connection_revoked');
  }
  return Object.freeze({
    accepted: true,
    reason_code: 'accepted',
    connection_id: input.connection.connection_id,
    delivery_digest: null,
  });
}
