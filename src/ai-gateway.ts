// @ottili/contracts-core — the AI gateway contract surface.
//
// Blueprint chapters 63 and 69. The gateway routes, enforces and measures. It does not price:
// there is no function here that turns tokens into money, no rate table and no running total,
// because the billable ledger belongs to `services/usage` in a later milestone and two ledgers
// over one fact is precisely the failure this boundary exists to prevent.
//
// `routeRequest` is the enforcement point and it runs *before* anything leaves. Attaching a
// policy label to a request that has already been sent is not enforcement, and that is what the
// frozen implementation did.

import { AI_GATEWAY_V2_SCHEMA } from './generated/schemas.js';
import type {
  AiGatewayCompanyAiPolicy,
  AiGatewayGenerationRequest,
  AiGatewayMeteredUnits,
  AiGatewayModelRegistration,
  AiGatewayProviderMeteringEvent,
  AiGatewayProviderProfile,
  AiGatewayRoutingDecision,
  AiGatewayRoutingPolicy,
  AiGatewayQuota,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  AiGateway,
  AiGatewayCompanyAiPolicy,
  AiGatewayDataUsePolicy,
  AiGatewayGenerationRequest,
  AiGatewayMeteredUnits,
  AiGatewayModality,
  AiGatewayModelRegistration,
  AiGatewayProfileKind,
  AiGatewayProviderMeteringEvent,
  AiGatewayProviderProfile,
  AiGatewayQuota,
  AiGatewayRegion,
  AiGatewayRoutingDecision,
  AiGatewayRoutingPolicy,
  AiGatewayRoutingRule,
} from './generated/types.js';

export const AI_GATEWAY_WIRE_TAG = 'ottili.ai-gateway/v2' as const;

export const PROVIDER_PROFILE_SCHEMA = subSchema(AI_GATEWAY_V2_SCHEMA, 'providerProfile');
export const MODEL_REGISTRATION_SCHEMA = subSchema(AI_GATEWAY_V2_SCHEMA, 'modelRegistration');
export const COMPANY_AI_POLICY_SCHEMA = subSchema(AI_GATEWAY_V2_SCHEMA, 'companyAiPolicy');
export const ROUTING_POLICY_SCHEMA = subSchema(AI_GATEWAY_V2_SCHEMA, 'routingPolicy');
export const GENERATION_REQUEST_SCHEMA = subSchema(AI_GATEWAY_V2_SCHEMA, 'generationRequest');
export const ROUTING_DECISION_SCHEMA = subSchema(AI_GATEWAY_V2_SCHEMA, 'routingDecision');
export const PROVIDER_METERING_EVENT_SCHEMA = subSchema(
  AI_GATEWAY_V2_SCHEMA,
  'providerMeteringEvent',
);

export function validateProviderProfile(value: unknown): readonly SchemaViolation[] {
  return validate(AI_GATEWAY_V2_SCHEMA, { schema_version: AI_GATEWAY_WIRE_TAG, profile: value });
}

export function validateMeteringEvent(value: unknown): readonly SchemaViolation[] {
  return validate(PROVIDER_METERING_EVENT_SCHEMA, value);
}

export interface RoutingInputs {
  readonly request: AiGatewayGenerationRequest;
  readonly policy: AiGatewayRoutingPolicy;
  readonly companyPolicy: AiGatewayCompanyAiPolicy;
  readonly models: ReadonlyMap<string, AiGatewayModelRegistration>;
  readonly profiles: ReadonlyMap<string, AiGatewayProviderProfile>;
  readonly quota: AiGatewayQuota | null;
  readonly usedRequestsInWindow: number;
  readonly usedInputTokensInWindow: number;
  readonly egressAllowed: boolean;
  readonly now: Date;
}

/**
 * Decide whether and where a request may go, before it goes.
 *
 * The order of refusals is deliberate. Tenancy and profile ownership come before anything a
 * caller controls, so a BYOK profile belonging to another company is refused as `wrong_company`
 * rather than leaking that the profile exists through a different error. Data-use, retention and
 * region are compared as values rather than trusted as labels: the model's registration states
 * what the provider does, the company's policy states what it permits, and the decision is the
 * comparison of the two.
 */
export function routeRequest(input: RoutingInputs): AiGatewayRoutingDecision {
  const revision = input.policy.revision;
  const deny = (reason: AiGatewayRoutingDecision['reason_code']): AiGatewayRoutingDecision =>
    Object.freeze({
      allowed: false,
      reason_code: reason,
      model_id: null,
      profile_id: null,
      region: null,
      matched_rule_id: null,
      policy_revision: revision,
    });

  if (input.companyPolicy.company_id !== input.request.company_id) return deny('wrong_company');
  if (input.companyPolicy.redaction_required && !input.request.redaction_applied) {
    return deny('redaction_required');
  }

  const candidates = [...input.policy.rules]
    .filter((rule) => rule.modality === input.request.modality)
    .filter((rule) => {
      const companies = rule.company_ids ?? [];
      if (companies.length > 0 && !companies.includes(input.request.company_id)) return false;
      const products = rule.product_ids ?? [];
      if (products.length > 0 && !products.includes(input.request.product_id)) return false;
      if (
        input.request.requested_model_id !== null &&
        input.request.requested_model_id !== undefined &&
        rule.model_id !== input.request.requested_model_id
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.priority - a.priority);

  if (candidates.length === 0) {
    if (input.policy.fallback === 'refuse') return deny('no_matching_rule');
    const fallbackId = input.policy.fallback_rule_id ?? null;
    const fallback = input.policy.rules.find((r) => r.rule_id === fallbackId);
    if (fallback === undefined) return deny('no_matching_rule');
    candidates.push(fallback);
  }

  // Every refusal reason from the *first* candidate is what the caller is told. Walking to a
  // lower-priority rule after a policy refusal would be routing around the tenant's own policy,
  // which is the one thing this function must never do.
  const rule = candidates[0] as (typeof candidates)[number];
  const model = input.models.get(rule.model_id);
  if (model === undefined) return deny('model_unknown');
  if (model.deprecated_at !== null && model.deprecated_at !== undefined) {
    if (Date.parse(model.deprecated_at) <= input.now.getTime()) return deny('model_deprecated');
  }

  const profile = input.profiles.get(rule.profile_id);
  if (profile === undefined) return deny('byok_profile_missing');
  if (profile.kind === 'byok') {
    if (profile.company_id !== input.request.company_id) return deny('wrong_company');
  }
  if (profile.state !== 'active') return deny('provider_disabled');

  const allowedProviders = input.companyPolicy.allowed_providers ?? [];
  if (allowedProviders.length > 0 && !allowedProviders.includes(model.provider_id)) {
    return deny('provider_not_allowed');
  }

  const region = pickRegion(model, profile, input.companyPolicy);
  if (region === null) return deny('region_not_allowed');

  if (model.data_use.trains_on_input && !input.companyPolicy.allow_training) {
    return deny('training_not_allowed');
  }
  if (model.data_use.retention_days > input.companyPolicy.max_retention_days) {
    return deny('retention_exceeds_policy');
  }

  if (input.request.estimated_input_tokens > model.context_tokens) return deny('context_exceeded');
  if (!input.egressAllowed) return deny('egress_denied');

  if (input.quota !== null) {
    if (input.usedRequestsInWindow >= input.quota.max_requests) return deny('quota_exceeded');
    if (
      input.usedInputTokensInWindow + input.request.estimated_input_tokens >
      input.quota.max_input_tokens
    ) {
      return deny('quota_exceeded');
    }
  }

  return Object.freeze({
    allowed: true,
    reason_code: 'routed',
    model_id: model.model_id,
    profile_id: profile.profile_id,
    region,
    matched_rule_id: rule.rule_id,
    policy_revision: revision,
  });
}

/**
 * The region a request would actually run in.
 *
 * The intersection of three lists, and `global` is not a wildcard that satisfies `eu`. A tenant
 * that requires EU processing is not served by a model whose only region is "global", because
 * "global" is precisely the answer that means nobody committed to anything.
 */
function pickRegion(
  model: AiGatewayModelRegistration,
  profile: AiGatewayProviderProfile,
  companyPolicy: AiGatewayCompanyAiPolicy,
): AiGatewayProviderProfile['regions'][number] | null {
  for (const region of companyPolicy.allowed_regions) {
    if (!model.regions.includes(region)) continue;
    if (!profile.regions.includes(region)) continue;
    if (!model.data_use.regions.includes(region)) continue;
    return region;
  }
  return null;
}

/**
 * The identity of one metering event.
 *
 * `(company_id, provider_id, provider_request_id)` and nothing else. A replayed provider
 * callback produces the same key and therefore no second event, which is the property the
 * billable ledger will depend on when it is built somewhere else.
 */
export function meteringIdempotencyKey(input: {
  readonly companyId: string;
  readonly providerId: string;
  readonly providerRequestId: string;
}): string {
  return `${input.companyId}:${input.providerId}:${input.providerRequestId}`;
}

/** The digest that makes a metering event tamper-evident. */
export function meteringDigest(
  event: Omit<AiGatewayProviderMeteringEvent, 'content_digest'>,
): string {
  return canonicalDigest({
    event_id: event.event_id,
    company_id: event.company_id,
    product_id: event.product_id,
    provider_id: event.provider_id,
    provider_request_id: event.provider_request_id,
    model_id: event.model_id,
    profile_id: event.profile_id,
    profile_kind: event.profile_kind,
    region: event.region,
    modality: event.modality,
    units: event.units as unknown as JsonValue,
    raw_cost_minor: event.raw_cost_minor ?? null,
    raw_cost_currency: event.raw_cost_currency ?? null,
    policy_revision: event.policy_revision,
    occurred_at: event.occurred_at,
  } as unknown as JsonValue);
}

export function meteringIsIntact(event: AiGatewayProviderMeteringEvent): boolean {
  return meteringDigest(event) === event.content_digest;
}

/**
 * Total units, for a quota window.
 *
 * Deliberately unit counts, never money. The temptation to add a `costOf` next to this is the
 * exact step that would make the gateway a second billing authority, so the function that would
 * need it does not exist here.
 */
export function sumUnits(events: readonly AiGatewayProviderMeteringEvent[]): AiGatewayMeteredUnits {
  let input = 0;
  let output = 0;
  let cached = 0;
  let embeddings = 0;
  for (const event of events) {
    input += event.units.input_tokens;
    output += event.units.output_tokens;
    cached += event.units.cached_input_tokens ?? 0;
    embeddings += event.units.embeddings ?? 0;
  }
  return Object.freeze({
    input_tokens: input,
    output_tokens: output,
    cached_input_tokens: cached,
    embeddings,
    images: null,
    audio_seconds: null,
  });
}
