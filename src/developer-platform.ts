// @ottili/contracts-core — the Developer Platform contract surface.
//
// Blueprint chapters 17, 19, 35 and 62. This is the *inbound* half of the credential story: a
// developer's API key, a developer's OAuth application, and the webhooks the platform sends
// about its own events. The outbound half — connections to somebody else's API, their OAuth
// callbacks and their credentials — is `./integrations`, and the two never share a table.
//
// Three functions here are the whole security surface. `apiKeyVerdict` decides whether a
// presented key may act, in an order where revocation is checked before scope so a revoked key
// with the right scope is still refused. `oauthClientFindings` refuses a public client that
// carries a secret or skips PKCE. And `deliverySignatureMaterial` fixes exactly what is signed,
// because a signature over the body alone can be replayed onto a different subscription.

import { DEVELOPER_PORTAL_V2_SCHEMA } from './generated/schemas.js';
import type {
  DeveloperPortalApiKey,
  DeveloperPortalDeliveryState,
  DeveloperPortalDeveloperQuota,
  DeveloperPortalOauthClient,
  DeveloperPortalWebhookDelivery,
  DeveloperPortalWebhookSubscription,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  DeveloperPortal,
  DeveloperPortalApiKey,
  DeveloperPortalDeliveryState,
  DeveloperPortalDeveloperAccount,
  DeveloperPortalDeveloperQuota,
  DeveloperPortalOauthClient,
  DeveloperPortalRevocation,
  DeveloperPortalWebhookDelivery,
  DeveloperPortalWebhookSubscription,
} from './generated/types.js';

export const DEVELOPER_PLATFORM_WIRE_TAG = 'ottili.developer-platform/v2' as const;

export const DEVELOPER_ACCOUNT_SCHEMA = subSchema(DEVELOPER_PORTAL_V2_SCHEMA, 'developerAccount');
export const DEVELOPER_QUOTA_SCHEMA = subSchema(DEVELOPER_PORTAL_V2_SCHEMA, 'developerQuota');
export const API_KEY_SCHEMA = subSchema(DEVELOPER_PORTAL_V2_SCHEMA, 'apiKey');
export const OAUTH_CLIENT_SCHEMA = subSchema(DEVELOPER_PORTAL_V2_SCHEMA, 'oauthClient');
export const WEBHOOK_SUBSCRIPTION_SCHEMA = subSchema(
  DEVELOPER_PORTAL_V2_SCHEMA,
  'webhookSubscription',
);
export const WEBHOOK_DELIVERY_SCHEMA = subSchema(DEVELOPER_PORTAL_V2_SCHEMA, 'webhookDelivery');
export const REVOCATION_SCHEMA = subSchema(DEVELOPER_PORTAL_V2_SCHEMA, 'revocation');

export function validateApiKey(value: unknown): readonly SchemaViolation[] {
  return validate(DEVELOPER_PORTAL_V2_SCHEMA, {
    schema_version: DEVELOPER_PLATFORM_WIRE_TAG,
    api_key: value,
  });
}

export function validateOauthClient(value: unknown): readonly SchemaViolation[] {
  return validate(OAUTH_CLIENT_SCHEMA, value);
}

export function validateWebhookSubscription(value: unknown): readonly SchemaViolation[] {
  return validate(WEBHOOK_SUBSCRIPTION_SCHEMA, value);
}

// -------------------------------------------------------------------------------- API keys

/**
 * The digest a presented key is compared against.
 *
 * The prefix is part of the material. Without it, a key's digest is a function of its secret
 * alone, and two accounts that happened to be issued the same secret — which is exactly what a
 * broken entropy source produces — would be indistinguishable.
 */
export function apiKeySecretDigest(prefix: string, secret: string): string {
  return canonicalDigest({ prefix, secret } as unknown as JsonValue);
}

export type ApiKeyVerdict = {
  readonly accepted: boolean;
  readonly reason_code:
    | 'accepted'
    | 'unknown_subject'
    | 'wrong_company'
    | 'key_revoked'
    | 'key_expired'
    | 'account_suspended'
    | 'scope_missing'
    | 'secret_mismatch';
  readonly key_id: string | null;
};

/**
 * Whether a presented key may perform an operation.
 *
 * The order is the security property. Company scope is checked first — a key belonging to
 * another tenant is not "missing a scope", it is not this tenant's key at all. Revocation and
 * expiry are checked before scope, so a revoked key never produces a refusal that says "add this
 * scope". A key in `rotating` is still usable: rotation is an overlap window, and refusing the
 * old key the moment the new one is issued is an outage for everyone who has not redeployed.
 */
export function apiKeyVerdict(input: {
  readonly key: DeveloperPortalApiKey | null;
  readonly companyId: string;
  readonly presentedDigest: string;
  readonly requiredScope: string | null;
  readonly accountState: string | null;
  readonly now: string;
}): ApiKeyVerdict {
  const answer = (
    accepted: boolean,
    reason: ApiKeyVerdict['reason_code'],
    keyId: string | null = input.key?.key_id ?? null,
  ): ApiKeyVerdict => Object.freeze({ accepted, reason_code: reason, key_id: keyId });

  if (input.key === null) return answer(false, 'unknown_subject', null);
  if (input.key.company_id !== input.companyId) return answer(false, 'wrong_company');
  if (input.key.state === 'revoked') return answer(false, 'key_revoked');
  if (
    input.key.state === 'expired' ||
    (input.key.expires_at != null && Date.parse(input.key.expires_at) <= Date.parse(input.now))
  ) {
    return answer(false, 'key_expired');
  }
  if (input.accountState !== null && input.accountState !== 'active') {
    return answer(false, 'account_suspended');
  }
  if (input.key.secret_digest !== input.presentedDigest) return answer(false, 'secret_mismatch');
  if (input.requiredScope !== null && !input.key.scopes.includes(input.requiredScope)) {
    return answer(false, 'scope_missing');
  }
  return answer(true, 'accepted');
}

// ---------------------------------------------------------------------------- OAuth clients

export type ClientFinding = {
  readonly reason_code:
    | 'public_client_secret'
    | 'pkce_required'
    | 'redirect_uri_invalid'
    | 'redirect_uri_wildcard'
    | 'redirect_uri_fragment'
    | 'confidential_client_no_secret';
  readonly detail: string;
};

/**
 * A redirect URI that may be registered.
 *
 * HTTPS everywhere except loopback, no wildcard, no fragment. The fragment rule is the
 * non-obvious one: a registered URI with a fragment cannot be compared for equality against what
 * the authorization endpoint receives, because the fragment never reaches the server — so a
 * comparison that ignores it is a comparison that accepts a URI nobody registered.
 */
export function redirectUriFinding(uri: string): ClientFinding | null {
  if (uri.includes('*')) {
    return Object.freeze({ reason_code: 'redirect_uri_wildcard' as const, detail: uri });
  }
  if (uri.includes('#')) {
    return Object.freeze({ reason_code: 'redirect_uri_fragment' as const, detail: uri });
  }
  const loopback = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:[0-9]{1,5})?(\/|$)/;
  if (uri.startsWith('https://') || loopback.test(uri)) return null;
  return Object.freeze({ reason_code: 'redirect_uri_invalid' as const, detail: uri });
}

export function oauthClientFindings(
  client: Pick<
    DeveloperPortalOauthClient,
    'client_type' | 'secret_digest' | 'pkce_required' | 'redirect_uris'
  >,
): readonly ClientFinding[] {
  const findings: ClientFinding[] = [];
  if (client.client_type === 'public') {
    if (client.secret_digest != null) {
      findings.push(
        Object.freeze({
          reason_code: 'public_client_secret' as const,
          detail: 'a public client cannot keep a secret; it ships inside the binary',
        }),
      );
    }
    if (!client.pkce_required) {
      findings.push(
        Object.freeze({ reason_code: 'pkce_required' as const, detail: 'public client' }),
      );
    }
  } else if (client.secret_digest == null) {
    findings.push(
      Object.freeze({
        reason_code: 'confidential_client_no_secret' as const,
        detail: 'a confidential client with no secret authenticates with nothing',
      }),
    );
  }
  for (const uri of client.redirect_uris) {
    const finding = redirectUriFinding(uri);
    if (finding !== null) findings.push(finding);
  }
  return Object.freeze(findings);
}

// -------------------------------------------------------------------------------- webhooks

/**
 * The idempotency key a receiver deduplicates on.
 *
 * Derived from the subscription and the event and never from the attempt, so every retry of the
 * same event carries the key the first attempt carried. An attempt-keyed value looks like an
 * idempotency key and defeats the entire purpose of one.
 */
export function deliveryIdempotencyKey(subscriptionId: string, eventId: string): string {
  return canonicalDigest({
    subscription_id: subscriptionId,
    event_id: eventId,
  } as unknown as JsonValue).slice('sha256:'.length, 'sha256:'.length + 48);
}

/**
 * Exactly what a delivery signature covers.
 *
 * Subscription, event, timestamp and payload digest. Signing the body alone lets a captured
 * request be replayed against another subscription of the same company; including the timestamp
 * is what makes a skew window meaningful at the receiver.
 */
export function deliverySignatureMaterial(input: {
  readonly subscriptionId: string;
  readonly eventId: string;
  readonly eventType: string;
  readonly payloadDigest: string;
  readonly timestamp: string;
}): string {
  return [
    'ottili-webhook-v1',
    input.subscriptionId,
    input.eventId,
    input.eventType,
    input.payloadDigest,
    input.timestamp,
  ].join('\n');
}

export function deliveryDigest(
  delivery: Omit<DeveloperPortalWebhookDelivery, 'content_digest'>,
): string {
  return canonicalDigest({
    delivery_id: delivery.delivery_id,
    subscription_id: delivery.subscription_id,
    company_id: delivery.company_id,
    event_id: delivery.event_id,
    event_type: delivery.event_type,
    attempt: delivery.attempt,
    idempotency_key: delivery.idempotency_key,
    payload_digest: delivery.payload_digest,
    scheduled_for: delivery.scheduled_for,
  } as unknown as JsonValue);
}

export function deliveryIsIntact(delivery: DeveloperPortalWebhookDelivery): boolean {
  const { content_digest: stored, ...rest } = delivery;
  return deliveryDigest(rest) === stored;
}

/**
 * The delivery state machine.
 *
 * `unknown` reaches neither `failed` nor `dead_letter`. A request whose connection dropped after
 * the bytes left may have been received exactly once; moving it to the dead-letter queue tells an
 * integrator it failed when nobody knows, and re-sending it on that belief creates the duplicate
 * their ledger cannot distinguish from a real second event. It resolves by reconciliation
 * against the receiver, under the idempotency key that was already sent.
 */
export const DELIVERY_TRANSITIONS: Readonly<
  Record<DeveloperPortalDeliveryState, readonly DeveloperPortalDeliveryState[]>
> = Object.freeze({
  pending: Object.freeze(['in_flight'] as DeveloperPortalDeliveryState[]),
  in_flight: Object.freeze(['delivered', 'failed', 'unknown'] as DeveloperPortalDeliveryState[]),
  failed: Object.freeze(['pending', 'dead_letter'] as DeveloperPortalDeliveryState[]),
  unknown: Object.freeze(['delivered'] as DeveloperPortalDeliveryState[]),
  delivered: Object.freeze([] as DeveloperPortalDeliveryState[]),
  dead_letter: Object.freeze(['pending'] as DeveloperPortalDeliveryState[]),
});

export function checkDeliveryTransition(
  from: DeveloperPortalDeliveryState,
  to: DeveloperPortalDeliveryState,
): boolean {
  return DELIVERY_TRANSITIONS[from].includes(to);
}

/** An HTTP status that will never succeed on retry. Retrying a 400 forever is a busy loop. */
export function deliveryRetryable(status: number | null): boolean {
  if (status === null) return true;
  if (status === 408 || status === 429) return true;
  return status >= 500;
}

export function deliveryBackoffMs(attempt: number, idempotencyKey: string): number {
  const base = Math.min(2 ** Math.max(0, attempt - 1) * 2000, 300000);
  let hash = 0;
  for (let i = 0; i < idempotencyKey.length; i += 1) {
    hash = (hash * 33 + idempotencyKey.charCodeAt(i)) % 100000;
  }
  return base + (hash % Math.max(1, Math.floor(base / 4)));
}

export type EndpointFinding = {
  readonly reason_code: 'endpoint_not_https' | 'egress_denied' | 'endpoint_loopback';
  readonly detail: string;
};

/**
 * Whether a subscription endpoint may be registered.
 *
 * Loopback is refused here even though it is allowed for an OAuth redirect, and the asymmetry is
 * deliberate: a redirect runs in the developer's browser, a webhook runs in the platform's
 * network, and a URL pointing at the platform's own loopback is a request the platform makes to
 * itself — which is the shape of every SSRF that ever mattered.
 */
export function endpointFindings(
  url: string,
  egressAllowed: (host: string) => boolean,
): readonly EndpointFinding[] {
  const findings: EndpointFinding[] = [];
  let parsed: URL | null = null;
  try {
    parsed = new URL(url);
  } catch {
    return Object.freeze([
      Object.freeze({ reason_code: 'endpoint_not_https' as const, detail: url }),
    ]);
  }
  if (parsed.protocol !== 'https:') {
    findings.push(Object.freeze({ reason_code: 'endpoint_not_https' as const, detail: url }));
  }
  if (
    parsed.hostname === 'localhost' ||
    parsed.hostname === '127.0.0.1' ||
    parsed.hostname === '[::1]' ||
    parsed.hostname === '::1'
  ) {
    findings.push(Object.freeze({ reason_code: 'endpoint_loopback' as const, detail: url }));
  }
  if (!egressAllowed(parsed.hostname)) {
    findings.push(
      Object.freeze({ reason_code: 'egress_denied' as const, detail: parsed.hostname }),
    );
  }
  return Object.freeze(findings);
}

// ----------------------------------------------------------------------------------- quota

export type QuotaDecision = {
  readonly allowed: boolean;
  readonly reason_code: 'within_quota' | 'quota_exceeded' | 'no_quota';
  readonly limit: number;
  readonly used: number;
};

/**
 * Whether one more of something fits.
 *
 * A missing quota refuses. An account whose quota row was never written is not an account with
 * no limits; it is an account nobody has decided about, and defaulting that to unlimited is how
 * one developer's retry loop becomes everybody's incident.
 */
export function quotaDecision(input: {
  readonly quota: DeveloperPortalDeveloperQuota | null;
  readonly dimension: 'requests' | 'api_keys' | 'oauth_clients' | 'subscriptions';
  readonly used: number;
}): QuotaDecision {
  if (input.quota === null) {
    return Object.freeze({
      allowed: false,
      reason_code: 'no_quota' as const,
      limit: 0,
      used: input.used,
    });
  }
  const limit = {
    requests: input.quota.max_requests,
    api_keys: input.quota.max_api_keys,
    oauth_clients: input.quota.max_oauth_clients,
    subscriptions: input.quota.max_subscriptions,
  }[input.dimension];
  const allowed = input.used < limit;
  return Object.freeze({
    allowed,
    reason_code: allowed ? ('within_quota' as const) : ('quota_exceeded' as const),
    limit,
    used: input.used,
  });
}

/**
 * Whether a subscription may receive an event type at all.
 *
 * An exact match against the declared list, with no prefix wildcard. `billing.*` looks
 * convenient and means a subscription silently starts receiving event types that did not exist
 * when somebody reviewed what this integrator could see.
 */
export function subscriptionAccepts(
  subscription: DeveloperPortalWebhookSubscription,
  eventType: string,
): boolean {
  return subscription.state === 'active' && subscription.event_types.includes(eventType);
}
