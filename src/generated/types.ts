// GENERATED FILE — DO NOT EDIT.
//
// Source: packages/contracts-core/src/contracts/*.schema.json
// Generator: tooling/contracts/generate.mjs
//
// Regeneration is a required gate. A hand edit here is detected as a generation diff,
// which is the whole point of keeping the schema source and the language bindings apart.

// ---------------------------------------------------------------- action.v1.schema.json
export type ActionActionId = string;
export type ActionSemver = string;
export type ActionDataClass =
  | 'public'
  | 'operational'
  | 'business_contact'
  | 'customer_content'
  | 'personal_data'
  | 'special_category'
  | 'company_confidential'
  | 'secret';
export type ActionDataDestination =
  | 'none'
  | 'ottili_internal'
  | 'customer_tenant'
  | 'third_party'
  | 'public_internet';
export type ActionSchemaRef = string;
export interface ActionActionDefinitionCompensationActionShape {
  readonly id: ActionActionId;
  readonly version_range: string;
}
export interface ActionActionDefinitionSecretRefsItem {
  readonly ref: string;
  readonly purpose: string;
}
export interface ActionActionDefinitionApprovalShape {
  readonly policy: string;
  readonly expires_in_seconds: number;
}
export interface ActionActionDefinition {
  readonly id: ActionActionId;
  readonly version: ActionSemver;
  readonly owner: string;
  readonly input_schema: ActionSchemaRef;
  readonly output_schema: ActionSchemaRef;
  readonly required_permissions: readonly string[];
  readonly required_entitlements?: readonly string[] | null;
  readonly effects: ActionEffects;
  readonly supports_dry_run: boolean;
  readonly idempotency: 'required' | 'supported' | 'none';
  readonly revision_precondition?: 'required' | 'supported' | 'none';
  readonly timeout_seconds: number;
  readonly cancellation: 'cooperative' | 'transactional' | 'unsupported';
  readonly retry_safety: 'safe' | 'idempotency_key_required' | 'unsafe';
  readonly cost_budget_schema?: string | null;
  readonly compensation_action?: ActionActionDefinitionCompensationActionShape | null;
  readonly secret_refs?: readonly ActionActionDefinitionSecretRefsItem[] | null;
  readonly provider_data_use_profile?: string | null;
  readonly approval?: ActionActionDefinitionApprovalShape | null;
  readonly effect_summary_schema: ActionSchemaRef;
}
export interface ActionEffects {
  readonly mutation: 'none' | 'create' | 'update' | 'delete' | 'mixed';
  readonly externality: 'none' | 'ottili' | 'third_party' | 'public';
  readonly reversibility: 'reversible' | 'compensatable' | 'irreversible';
  readonly reads: readonly ActionDataClass[];
  readonly writes: readonly ActionDataClass[];
  readonly destinations: readonly ActionDataDestination[];
}
export interface ActionPreflightRequest {
  readonly schema_version: 'ottili.action.preflight-request/v1';
  readonly action_id: ActionActionId;
  readonly action_version: ActionSemver;
  readonly input_digest: string;
  readonly dry_run: boolean;
  readonly idempotency_key?: string | null;
}
export interface ActionPreflightResult {
  readonly schema_version: 'ottili.action.preflight-result/v1';
  readonly decision: 'allow' | 'deny' | 'challenge' | 'approval_required';
  readonly policy_revision: string;
  readonly reason_code: string;
  readonly declared_effects: ActionEffects;
  readonly plan_digest: string;
  readonly approval_ref?: string | null;
  readonly expires_at?: string | null;
}
export interface ActionExecutionRequest {
  readonly schema_version: 'ottili.action.execution-request/v1';
  readonly action_id: ActionActionId;
  readonly action_version: ActionSemver;
  readonly plan_digest: string;
  readonly input_digest: string;
  readonly idempotency_key?: string | null;
  readonly if_match?: string | null;
  readonly approval_ref?: string | null;
}
export interface ActionReceiptResourceRevisionsItem {
  readonly type: string;
  readonly id: string;
  readonly revision: string;
}
export interface ActionReceiptCostShape {
  readonly currency: string;
  readonly amount_minor: number;
}
export interface ActionReceipt {
  readonly schema_version: 'ottili.action.receipt/v1';
  readonly receipt_id: string;
  readonly action_id: ActionActionId;
  readonly action_version: ActionSemver;
  readonly action_digest: string;
  readonly outcome: 'succeeded' | 'failed' | 'compensated' | 'cancelled' | 'denied' | 'timed_out';
  readonly occurred_at: string;
  readonly actor_chain: Readonly<Record<string, unknown>>;
  readonly company_id: string;
  readonly policy_revision: string;
  readonly idempotency_key?: string | null;
  readonly input_digest: string;
  readonly declared_effects: ActionEffects;
  readonly observed_effects: ActionEffects;
  readonly resource_revisions?: readonly ActionReceiptResourceRevisionsItem[] | null;
  readonly cost?: ActionReceiptCostShape | null;
  readonly provider_data_use_profile?: string | null;
  readonly compensation_receipt_id?: string | null;
  readonly trace_id: string;
}
export interface Action {
  readonly schema_version: 'ottili.action/v1';
  readonly definition: ActionActionDefinition;
}

// ---------------------------------------------------------------- ai-gateway.v2.schema.json
export type AiGatewayTimestamp = string;
export type AiGatewayDigest = string;
export type AiGatewayId = string;
export type AiGatewayRevision = string;
export type AiGatewayOwnerId = string;
export type AiGatewaySecretRef = string;
export type AiGatewayRegion = 'eu' | 'us' | 'uk' | 'ch' | 'global';
export type AiGatewayModality =
  | 'text_generation'
  | 'chat_generation'
  | 'embedding'
  | 'rerank'
  | 'transcription'
  | 'image_generation';
export interface AiGatewayModelRegistration {
  readonly model_id: string;
  readonly provider_id: string;
  readonly display_name?: string | null;
  readonly modalities: readonly AiGatewayModality[];
  readonly context_tokens: number;
  readonly max_output_tokens?: number | null;
  readonly regions: readonly AiGatewayRegion[];
  readonly data_use: AiGatewayDataUsePolicy;
  readonly deprecated_at?: string | null;
  readonly revision: AiGatewayRevision;
}
export interface AiGatewayDataUsePolicy {
  readonly trains_on_input: boolean;
  readonly retention_days: number;
  readonly regions: readonly AiGatewayRegion[];
  readonly sub_processors?: readonly string[];
}
export type AiGatewayProfileKind = 'platform' | 'byok';
export interface AiGatewayProviderProfile {
  readonly profile_id: AiGatewayId;
  readonly kind: AiGatewayProfileKind;
  readonly company_id?: string | null;
  readonly provider_id: string;
  readonly credential_ref: AiGatewaySecretRef;
  readonly regions: readonly AiGatewayRegion[];
  readonly egress_hosts?: readonly string[];
  readonly state: 'active' | 'degraded' | 'disabled' | 'revoked';
  readonly owner: AiGatewayOwnerId;
  readonly revision: AiGatewayRevision;
}
export interface AiGatewayCompanyAiPolicy {
  readonly company_id: AiGatewayId;
  readonly allow_training: boolean;
  readonly max_retention_days: number;
  readonly allowed_regions: readonly AiGatewayRegion[];
  readonly allowed_providers?: readonly string[];
  readonly redaction_required?: boolean;
  readonly revision: AiGatewayRevision;
}
export interface AiGatewayRoutingRule {
  readonly rule_id: string;
  readonly modality: AiGatewayModality;
  readonly model_id: string;
  readonly profile_id: AiGatewayId;
  readonly priority: number;
  readonly company_ids?: readonly AiGatewayId[];
  readonly product_ids?: readonly string[];
}
export interface AiGatewayRoutingPolicy {
  readonly policy_id: AiGatewayId;
  readonly rules: readonly AiGatewayRoutingRule[];
  readonly fallback: 'refuse' | 'named_rule';
  readonly fallback_rule_id?: string | null;
  readonly revision: AiGatewayRevision;
}
export interface AiGatewayQuota {
  readonly scope: 'company' | 'company_product' | 'profile' | 'platform';
  readonly window_seconds: number;
  readonly max_requests: number;
  readonly max_input_tokens: number;
  readonly max_output_tokens?: number | null;
}
export interface AiGatewayGenerationRequest {
  readonly request_id: AiGatewayId;
  readonly company_id: AiGatewayId;
  readonly product_id: string;
  readonly actor_id?: string | null;
  readonly modality: AiGatewayModality;
  readonly requested_model_id?: string | null;
  readonly input_digest: AiGatewayDigest;
  readonly estimated_input_tokens: number;
  readonly max_output_tokens?: number | null;
  readonly redaction_applied?: boolean;
  readonly idempotency_key?: string | null;
  readonly requested_at: AiGatewayTimestamp;
}
export interface AiGatewayRoutingDecision {
  readonly allowed: boolean;
  readonly reason_code:
    | 'routed'
    | 'no_matching_rule'
    | 'model_unknown'
    | 'model_deprecated'
    | 'provider_disabled'
    | 'region_not_allowed'
    | 'training_not_allowed'
    | 'retention_exceeds_policy'
    | 'provider_not_allowed'
    | 'redaction_required'
    | 'context_exceeded'
    | 'quota_exceeded'
    | 'rate_limited'
    | 'byok_profile_missing'
    | 'wrong_company'
    | 'egress_denied';
  readonly model_id?: string | null;
  readonly profile_id?: string | null;
  readonly region?: null | AiGatewayRegion;
  readonly matched_rule_id?: string | null;
  readonly policy_revision: AiGatewayRevision;
}
export interface AiGatewayProviderMeteringEvent {
  readonly event_id: AiGatewayId;
  readonly company_id: AiGatewayId;
  readonly product_id: string;
  readonly request_id?: string | null;
  readonly provider_id: string;
  readonly provider_request_id: string;
  readonly model_id: string;
  readonly profile_id: AiGatewayId;
  readonly profile_kind: AiGatewayProfileKind;
  readonly region: AiGatewayRegion;
  readonly modality: AiGatewayModality;
  readonly units: AiGatewayMeteredUnits;
  readonly raw_cost_minor?: number | null;
  readonly raw_cost_currency?: string | null;
  readonly policy_revision: AiGatewayRevision;
  readonly occurred_at: AiGatewayTimestamp;
  readonly content_digest: AiGatewayDigest;
}
export interface AiGatewayMeteredUnits {
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly cached_input_tokens?: number | null;
  readonly embeddings?: number | null;
  readonly images?: number | null;
  readonly audio_seconds?: number | null;
}
export interface AiGateway {
  readonly schema_version: 'ottili.ai-gateway/v2';
  readonly profile: AiGatewayProviderProfile;
}

// ---------------------------------------------------------------- app-manifest.v2.schema.json
export type AppManifestQualifiedName = string;
export type AppManifestSemver = string;
export type AppManifestHttpsOrigin = string;
export type AppManifestActionUri = string;
export type AppManifestManifestId = string;
export type AppManifestCapabilityId = string;
export type AppManifestSettingKey = string;
export type AppManifestSettingsScopeKind = 'device' | 'user' | 'product' | 'company' | 'platform';
export type AppManifestSettingValueType =
  | 'boolean'
  | 'integer'
  | 'number'
  | 'string'
  | 'enum'
  | 'duration_seconds'
  | 'secret_ref'
  | 'json';
export type AppManifestDataClass =
  | 'public'
  | 'operational'
  | 'company_confidential'
  | 'personal_data'
  | 'secret';
export type AppManifestContributionPoint =
  | 'settings_sections'
  | 'quick_create'
  | 'search_providers'
  | 'flow_triggers';
export type AppManifestPointHandler = string;
export type AppManifestPointSlot = string;
export type AppManifestPointScope = string;
export interface AppManifestPointSettingsSection {
  readonly point: 'settings_sections';
  readonly id: AppManifestManifestId;
  readonly handler: AppManifestPointHandler;
  readonly slot: AppManifestPointSlot;
  readonly section_key: AppManifestSettingKey;
  readonly config?: Readonly<Record<string, unknown>>;
  readonly required_permissions?: readonly string[];
}
export interface AppManifestPointQuickCreate {
  readonly point: 'quick_create';
  readonly id: AppManifestManifestId;
  readonly handler: AppManifestPointHandler;
  readonly slot: AppManifestPointSlot;
  readonly command: AppManifestManifestId;
  readonly config?: Readonly<Record<string, unknown>>;
  readonly required_permissions?: readonly string[];
}
export interface AppManifestPointSearchProvider {
  readonly point: 'search_providers';
  readonly id: AppManifestManifestId;
  readonly handler: AppManifestPointHandler;
  readonly slot: AppManifestPointSlot;
  readonly provider_kind: AppManifestPointScope;
  readonly result_schema: Readonly<Record<string, unknown>>;
  readonly config?: Readonly<Record<string, unknown>>;
  readonly required_permissions?: readonly string[];
}
export interface AppManifestPointFlowTrigger {
  readonly point: 'flow_triggers';
  readonly id: AppManifestManifestId;
  readonly handler: AppManifestPointHandler;
  readonly slot: AppManifestPointSlot;
  readonly event: AppManifestPointScope;
  readonly config?: Readonly<Record<string, unknown>>;
  readonly required_permissions?: readonly string[];
}
export type AppManifestProductPoint = string;
export type AppManifestProductPointContract = string;
export type AppManifestProductPointExclusivity = 'company_unique' | 'shared';
export type AppManifestProductPointIsolation =
  | 'installation_scoped'
  | 'company_scoped'
  | 'platform_shared';
export interface AppManifestPointProductOwned {
  readonly point: AppManifestProductPoint;
  readonly id: AppManifestManifestId;
  readonly handler: AppManifestPointHandler;
  readonly slot: AppManifestPointSlot;
  readonly scope: AppManifestPointScope;
  readonly claim?: AppManifestPointScope;
  readonly config?: Readonly<Record<string, unknown>>;
  readonly required_permissions?: readonly string[];
}
export interface AppManifestBundleSignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface AppManifestBundle {
  readonly canonicalization: 'rfc8785-json';
  readonly manifest_digest: string;
  readonly digest: string;
  readonly signature: AppManifestBundleSignature;
}
export interface AppManifestEntrypointsUi {
  readonly type: 'cross_origin_iframe';
  readonly url: string;
  readonly origin: AppManifestHttpsOrigin;
  readonly protocol_version: 'ottili.extension.bridge/v2';
}
export interface AppManifestEntrypointsServiceShape {
  readonly type: 'https';
  readonly base_url: string;
}
export interface AppManifestEntrypoints {
  readonly ui: AppManifestEntrypointsUi;
  readonly service?: AppManifestEntrypointsServiceShape | null;
}
export interface AppManifestCompatibility {
  readonly platform: string;
  readonly products?: Readonly<Record<string, unknown>> | null;
  readonly modules?: Readonly<Record<string, unknown>> | null;
}
export interface AppManifestPermissions {
  readonly requested: readonly string[];
}
export interface AppManifestEntitlements {
  readonly requires: readonly AppManifestCapabilityId[];
  readonly provides?: readonly AppManifestCapabilityId[];
}
export interface AppManifestContributions {
  readonly routes: readonly Readonly<Record<string, unknown>>[];
  readonly record_sections: readonly Readonly<Record<string, unknown>>[];
  readonly actions: readonly Readonly<Record<string, unknown>>[];
  readonly flow_nodes: readonly Readonly<Record<string, unknown>>[];
  readonly webhooks: readonly Readonly<Record<string, unknown>>[];
  readonly navigation?: readonly Readonly<Record<string, unknown>>[];
  readonly commands?: readonly Readonly<Record<string, unknown>>[];
  readonly ai_tools?: readonly Readonly<Record<string, unknown>>[];
  readonly widgets?: readonly Readonly<Record<string, unknown>>[];
  readonly custom_fields?: readonly Readonly<Record<string, unknown>>[];
  readonly reports?: readonly Readonly<Record<string, unknown>>[];
  readonly file_views?: readonly Readonly<Record<string, unknown>>[];
  readonly data_adapters?: readonly Readonly<Record<string, unknown>>[];
}
export interface AppManifestDataUse {
  readonly purposes: readonly string[];
  readonly reuse: 'none' | 'aggregated_statistics' | 'publisher_product_improvement';
  readonly ai_training: boolean;
}
export interface AppManifestData {
  readonly classes: readonly string[];
  readonly retention_on_uninstall:
    | 'delete_immediately'
    | 'delete_after_30d'
    | 'delete_after_90d'
    | 'retain_legal_hold';
  readonly use?: AppManifestDataUse;
}
export interface AppManifestNetwork {
  readonly allowed_origins: readonly AppManifestHttpsOrigin[];
}
export interface AppManifestSettingsDeclarationsItem {
  readonly key: AppManifestSettingKey;
  readonly title: string;
  readonly description?: string | null;
  readonly value_type: AppManifestSettingValueType;
  readonly options?: readonly (boolean | number | number | string)[] | null;
  readonly default_value: boolean | number | number | string | null;
  readonly writable_scopes?: readonly AppManifestSettingsScopeKind[];
  readonly data_class: AppManifestDataClass;
  readonly requires_approval?: boolean;
}
export interface AppManifestSettingsContributionsItem {
  readonly contribution: AppManifestManifestId;
  readonly schema: Readonly<Record<string, unknown>>;
}
export interface AppManifestSettings {
  readonly declarations: readonly AppManifestSettingsDeclarationsItem[];
  readonly contributions?: readonly AppManifestSettingsContributionsItem[];
}
export interface AppManifestHealthProbesItem {
  readonly id: AppManifestManifestId;
  readonly uri: string;
  readonly interval_seconds: number;
  readonly timeout_seconds?: number;
}
export interface AppManifestHealth {
  readonly probes: readonly AppManifestHealthProbesItem[];
}
export interface AppManifestLifecycle {
  readonly install: AppManifestActionUri;
  readonly uninstall: AppManifestActionUri;
}
export interface AppManifestSupport {
  readonly owner: string;
  readonly contact_url: string;
  readonly response_target_hours: number;
}
export interface AppManifest {
  readonly schema_version: 'ottili.app/v2';
  readonly app_id: string;
  readonly version: AppManifestSemver;
  readonly publisher_id: string;
  readonly trust_tier: 'first_party' | 'verified_partner' | 'third_party';
  readonly bundle: AppManifestBundle;
  readonly entrypoints: AppManifestEntrypoints;
  readonly compatibility: AppManifestCompatibility;
  readonly permissions: AppManifestPermissions;
  readonly entitlements?: AppManifestEntitlements;
  readonly contributions: AppManifestContributions;
  readonly contribution_points?: readonly (
    | AppManifestPointSettingsSection
    | AppManifestPointQuickCreate
    | AppManifestPointSearchProvider
    | AppManifestPointFlowTrigger
    | AppManifestPointProductOwned
  )[];
  readonly data: AppManifestData;
  readonly network: AppManifestNetwork;
  readonly settings?: AppManifestSettings;
  readonly health?: AppManifestHealth;
  readonly lifecycle: AppManifestLifecycle;
  readonly support?: AppManifestSupport;
}

// ---------------------------------------------------------------- approvals.v2.schema.json
export type ApprovalsTimestamp = string;
export type ApprovalsDigest = string;
export type ApprovalsId = string;
export type ApprovalsRevision = string;
export type ApprovalsOwnerId = string;
export type ApprovalsRequestState =
  | 'pending'
  | 'granted'
  | 'denied'
  | 'expired'
  | 'revoked'
  | 'superseded'
  | 'cancelled';
export interface ApprovalsSubject {
  readonly kind:
    | 'action'
    | 'flow_run'
    | 'payment'
    | 'file_release'
    | 'setting_change'
    | 'integration_grant'
    | 'ai_request';
  readonly reference: string;
  readonly input_digest: ApprovalsDigest;
  readonly resource_revision?: ApprovalsRevision;
  readonly summary_key?: string | null;
  readonly product_id?: string | null;
}
export interface ApprovalsRequirement {
  readonly min_decisions: number;
  readonly eligible_roles: readonly string[];
  readonly step_up: boolean;
  readonly step_up_max_age_seconds?: number | null;
  readonly requester_may_decide?: boolean;
  readonly eligible_actors?: readonly ApprovalsId[];
}
export interface ApprovalsDecision {
  readonly decision_id: ApprovalsId;
  readonly decider_id: ApprovalsId;
  readonly verdict: 'grant' | 'deny';
  readonly decided_at: ApprovalsTimestamp;
  readonly policy_revision: ApprovalsRevision;
  readonly step_up_challenge_id?: string | null;
  readonly comment?: string | null;
  readonly delegated_by?: ApprovalsId;
}
export interface ApprovalsRevocation {
  readonly revoked_by: ApprovalsId;
  readonly revoked_at: ApprovalsTimestamp;
  readonly reason_code:
    | 'withdrawn'
    | 'input_changed'
    | 'policy_changed'
    | 'actor_removed'
    | 'security_incident'
    | 'operator_action';
  readonly detail?: string | null;
}
export interface ApprovalsApprovalRequest {
  readonly request_id: ApprovalsId;
  readonly company_id: ApprovalsId;
  readonly state: ApprovalsRequestState;
  readonly subject: ApprovalsSubject;
  readonly requirement: ApprovalsRequirement;
  readonly requested_by: ApprovalsId;
  readonly requested_at: ApprovalsTimestamp;
  readonly expires_at: ApprovalsTimestamp;
  readonly policy_revision: ApprovalsRevision;
  readonly decisions: readonly ApprovalsDecision[];
  readonly revocation?: null | ApprovalsRevocation;
  readonly superseded_by?: string | null;
  readonly settled_at?: string | null;
  readonly revision: ApprovalsRevision;
  readonly snapshot?: ApprovalsApprovalSnapshot;
}
export interface ApprovalsReceipt {
  readonly receipt_id: ApprovalsId;
  readonly request_id: ApprovalsId;
  readonly company_id: ApprovalsId;
  readonly subject: ApprovalsSubject;
  readonly outcome: 'granted' | 'denied' | 'expired' | 'revoked' | 'cancelled';
  readonly deciders: readonly ApprovalsId[];
  readonly policy_revision: ApprovalsRevision;
  readonly issued_at: ApprovalsTimestamp;
  readonly content_digest: ApprovalsDigest;
}
export interface ApprovalsResumeCheck {
  readonly request_id: ApprovalsId;
  readonly company_id: ApprovalsId;
  readonly input_digest: ApprovalsDigest;
  readonly policy_revision: ApprovalsRevision;
  readonly resource_revision?: ApprovalsRevision;
}
export interface ApprovalsResumeVerdict {
  readonly allowed: boolean;
  readonly reason_code:
    | 'granted'
    | 'not_found'
    | 'wrong_company'
    | 'not_granted'
    | 'input_changed'
    | 'resource_changed'
    | 'policy_changed'
    | 'expired'
    | 'revoked'
    | 'already_consumed';
  readonly receipt_id?: string | null;
  readonly state?: ApprovalsRequestState;
}
export interface ApprovalsApprovalSnapshot {
  readonly deciders: readonly ApprovalsId[];
  readonly quorum_reached: boolean;
  readonly content_digest: ApprovalsDigest;
  readonly granted_at?: ApprovalsTimestamp;
}
export interface ApprovalsBulkDecision {
  readonly request_ids: readonly ApprovalsId[];
  readonly verdict: 'grant' | 'deny';
  readonly comment?: string | null;
  readonly delegated_by?: ApprovalsId;
}
export interface ApprovalsBulkVerdict {
  readonly request_ids: readonly ApprovalsId[];
  readonly state: ApprovalsRequestState;
  readonly applied: boolean;
  readonly reason_code?: string | null;
}
export interface Approvals {
  readonly schema_version: 'ottili.approvals/v2';
  readonly request: ApprovalsApprovalRequest;
}

// ---------------------------------------------------------------- audit.v1.schema.json
export interface AuditTrailQuery {
  readonly limit?: number;
  readonly resource?: string;
  readonly actor?: string;
  readonly cursor?: string | null;
}
export interface AuditTrailPage {
  readonly entries: readonly AuditTrailEntry[];
  readonly next_cursor: string | null;
}
export interface AuditTrailEntry {
  readonly kind: 'event' | 'decision';
  readonly position_key: string;
  readonly occurred_at: string;
  readonly event?: Readonly<Record<string, unknown>> | null;
  readonly decision?: Readonly<Record<string, unknown>> | null;
}
export interface AuditDecisionSubject {
  readonly kind: string;
  readonly reference: string;
  readonly product_id?: string | null;
}
export interface AuditDecision {
  readonly decision_id: string;
  readonly request_id: string;
  readonly decider_id: string;
  readonly verdict: 'grant' | 'deny';
  readonly decided_at: string;
  readonly policy_revision: string;
  readonly step_up_challenge_id?: string | null;
  readonly comment?: string | null;
  readonly subject: AuditDecisionSubject;
  readonly requested_by: string;
}
export interface Audit {
  readonly schema_version: 'ottili.audit/v1';
}

// ---------------------------------------------------------------- auth.v2.schema.json
export type AuthCanonicalId = string;
export type AuthDigest = string;
export type AuthGeneration = number;
export type AuthAssuranceLevel = number;
export type AuthAudience =
  | 'ottili.interactive'
  | 'ottili.service'
  | 'ottili.bimbo'
  | 'ottili.system'
  | 'ottili.public';
export type AuthSessionStatus =
  | 'pending_authorization'
  | 'active'
  | 'reauthentication_required'
  | 'expired'
  | 'revoked'
  | 'signed_out';
export type AuthTerminalReason =
  | 'signed_out'
  | 'revoked_by_subject'
  | 'revoked_by_operator'
  | 'refresh_replay_detected'
  | 'credential_reset'
  | 'absolute_lifetime_exceeded'
  | 'idle_timeout_exceeded'
  | 'membership_removed'
  | 'expiry_unreadable'
  | 'account_switched';
export type AuthReasonCode =
  | 'ok'
  | 'session_unknown'
  | 'session_terminal'
  | 'session_generation_stale'
  | 'refresh_token_unknown'
  | 'refresh_token_expired'
  | 'refresh_token_already_rotated'
  | 'refresh_family_revoked'
  | 'absolute_lifetime_exceeded'
  | 'idle_timeout_exceeded'
  | 'expiry_unreadable'
  | 'assurance_insufficient'
  | 'membership_inactive'
  | 'credential_reset_required'
  | 'step_up_required'
  | 'step_up_binding_mismatch'
  | 'step_up_replayed'
  | 'step_up_expired'
  | 'step_up_unsatisfied'
  | 'audience_mismatch'
  | 'scope_not_granted'
  | 'service_lifetime_exceeded'
  | 'service_domain_mismatch'
  | 'company_binding_violated'
  | 'operator_context_required'
  | 'consent_required'
  | 'device_unrecognised'
  | 'pkce_state_mismatch'
  | 'pkce_method_unsupported'
  | 'pkce_verifier_mismatch'
  | 'return_target_not_allowlisted'
  | 'rate_limited';
export interface AuthSessionState {
  readonly session_id: AuthCanonicalId;
  readonly family_id: AuthCanonicalId;
  readonly subject_id: AuthCanonicalId;
  readonly audience: AuthAudience;
  readonly company_id: string | null;
  readonly generation: AuthGeneration;
  readonly scope_epoch: number;
  readonly status: AuthSessionStatus;
  readonly assurance_level: AuthAssuranceLevel;
  readonly issued_at: string;
  readonly expires_at: string;
  readonly absolute_expires_at: string;
  readonly idle_expires_at: string;
  readonly terminal_at: string | null;
  readonly terminal_reason:
    | 'signed_out'
    | 'revoked_by_subject'
    | 'revoked_by_operator'
    | 'refresh_replay_detected'
    | 'credential_reset'
    | 'absolute_lifetime_exceeded'
    | 'idle_timeout_exceeded'
    | 'membership_removed'
    | 'expiry_unreadable'
    | 'account_switched'
    | null;
}
export interface AuthRefreshPresentation {
  readonly family_id: AuthCanonicalId;
  readonly token_id: AuthCanonicalId;
  readonly presented_generation: AuthGeneration;
  readonly presented_at: string;
}
export interface AuthRefreshDecision {
  readonly decision: 'rotate' | 'deny';
  readonly reason_code: AuthReasonCode;
  readonly next_generation: number | null;
  readonly family_revoked: boolean;
}
export interface AuthCookieBinding {
  readonly name: string;
  readonly host: string;
  readonly path: string;
  readonly same_site: 'Strict' | 'Lax';
  readonly secure: true;
  readonly http_only: true;
  readonly max_age_seconds: number;
}
export interface AuthAuthorizationRequest {
  readonly client_id: string;
  readonly redirect_uri: string;
  readonly scope: readonly string[];
  readonly state: string;
  readonly code_challenge: string;
  readonly code_challenge_method: 'S256';
  readonly prompt?: 'none' | 'login' | 'consent' | 'select_account' | null;
  readonly max_age_seconds?: number | null;
  readonly return_to: string | null;
}
export interface AuthAuthorizationCallback {
  readonly state: string | null;
  readonly code: string | null;
  readonly error: string | null;
  readonly error_description: string | null;
}
export interface AuthStepUpChallenge {
  readonly challenge_id: AuthCanonicalId;
  readonly company_id: string | null;
  readonly actor_id: AuthCanonicalId;
  readonly operation_id: string;
  readonly input_digest: AuthDigest;
  readonly policy_revision: string;
  readonly binding_digest: AuthDigest;
  readonly required_assurance: AuthAssuranceLevel;
  readonly status: 'pending' | 'satisfied' | 'resumed' | 'expired' | 'failed';
  readonly issued_at: string;
  readonly expires_at: string;
}
export interface AuthStepUpResumeRequest {
  readonly challenge_id: AuthCanonicalId;
  readonly operation_id: string;
  readonly input_digest: AuthDigest;
  readonly policy_revision: string;
}
export interface AuthWorkloadIdentity {
  readonly workload_id: AuthCanonicalId;
  readonly owner: string;
  readonly domain: string;
  readonly audience: 'ottili.service' | 'ottili.system' | 'ottili.bimbo';
  readonly allowed_scopes: readonly string[];
  readonly max_token_lifetime_seconds: number;
  readonly company_binding: 'inherited' | 'fixed' | 'none';
}
export interface AuthServiceTokenGrant {
  readonly token_id: AuthCanonicalId;
  readonly workload_id: AuthCanonicalId;
  readonly domain: string;
  readonly audience: 'ottili.service' | 'ottili.system' | 'ottili.bimbo';
  readonly company_id: string | null;
  readonly scopes: readonly string[];
  readonly actor_chain_digest: AuthDigest;
  readonly originating_actor_id: AuthCanonicalId;
  readonly issued_at: string;
  readonly expires_at: string;
}
export interface AuthCredentialResetRequest {
  readonly subject_id: AuthCanonicalId;
  readonly kind: 'password_change' | 'recovery_completion' | 'operator_forced_reset';
  readonly requested_at: string;
  readonly assurance_level: AuthAssuranceLevel;
}
export interface AuthDeviceConsentGrant {
  readonly consent_id: AuthCanonicalId;
  readonly subject_id: AuthCanonicalId;
  readonly company_id: AuthCanonicalId;
  readonly client_id: string;
  readonly device_digest: AuthDigest;
  readonly scopes: readonly string[];
  readonly granted_at: string;
  readonly expires_at: string;
  readonly revoked_at: string | null;
}
export interface Auth {
  readonly schema_version: 'ottili.auth/v2';
  readonly session: AuthSessionState;
}

// ---------------------------------------------------------------- billing.v2.schema.json
export type BillingTimestamp = string;
export type BillingDigest = string;
export type BillingId = string;
export type BillingRevision = string;
export type BillingOwnerId = string;
export type BillingSlug = string;
export type BillingCurrency = string;
export type BillingMinorAmount = number;
export interface BillingMoney {
  readonly amount_minor: BillingMinorAmount;
  readonly currency: BillingCurrency;
}
export type BillingMetric = string;
export interface BillingRate {
  readonly metric: BillingMetric;
  readonly unit: 'token' | 'request' | 'second' | 'gibibyte_hour' | 'item';
  readonly unit_price_micros: number;
  readonly included_units: number;
}
export interface BillingPriceVersion {
  readonly price_version_id: BillingId;
  readonly currency: BillingCurrency;
  readonly rates: readonly BillingRate[];
  readonly effective_from: BillingTimestamp;
  readonly effective_to?: string | null;
  readonly state: 'draft' | 'active' | 'superseded';
  readonly owner: BillingOwnerId;
  readonly revision: BillingRevision;
}
export interface BillingUsageEvent {
  readonly usage_event_id: BillingId;
  readonly company_id: BillingId;
  readonly product_id: BillingOwnerId;
  readonly source: 'ai_gateway' | 'files' | 'flows' | 'cloud' | 'search' | 'sandbox';
  readonly source_event_id: string;
  readonly metric: BillingMetric;
  readonly quantity: number;
  readonly region?: string | null;
  readonly occurred_at: BillingTimestamp;
  readonly content_digest: BillingDigest;
}
export interface BillingRatedUsage {
  readonly rated_id: BillingId;
  readonly company_id: BillingId;
  readonly usage_event_id: BillingId;
  readonly price_version_id: BillingId;
  readonly metric: BillingMetric;
  readonly quantity: number;
  readonly billable_quantity: number;
  readonly amount: BillingMoney;
  readonly credit_policy_id: string | null;
  readonly rated_at: BillingTimestamp;
  readonly content_digest: BillingDigest;
}
export interface BillingUsageAggregate {
  readonly company_id: BillingId;
  readonly period_start: BillingTimestamp;
  readonly period_end: BillingTimestamp;
  readonly metric: BillingMetric;
  readonly quantity: number;
  readonly billable_quantity: number;
  readonly amount: BillingMoney;
  readonly line_count: number;
}
export interface BillingMeteringReconciliationEntry {
  readonly entry_id: BillingId;
  readonly company_id: BillingId;
  readonly source: 'ai_gateway' | 'files' | 'flows' | 'cloud' | 'search' | 'sandbox';
  readonly source_event_id: string | null;
  readonly period_start: BillingTimestamp;
  readonly period_end: BillingTimestamp;
  readonly outcome:
    | 'matched'
    | 'missing_ingest'
    | 'missing_rating'
    | 'duplicate_rating'
    | 'quantity_mismatch'
    | 'unpriced_metric';
  readonly source_quantity?: number | null;
  readonly rated_quantity?: number | null;
  readonly compared_at: BillingTimestamp;
  readonly resolved_at?: string | null;
}
export interface BillingCreditGrant {
  readonly grant_id: BillingId;
  readonly company_id: BillingId;
  readonly amount: BillingMoney;
  readonly remaining: BillingMoney;
  readonly reason: 'purchase' | 'promotion' | 'goodwill' | 'migration' | 'refund';
  readonly state: 'active' | 'exhausted' | 'expired' | 'revoked';
  readonly expires_at?: string | null;
  readonly granted_by: BillingId;
  readonly granted_at: BillingTimestamp;
  readonly revision: BillingRevision;
}
export interface BillingCreditLedgerEntry {
  readonly entry_id: BillingId;
  readonly company_id: BillingId;
  readonly grant_id: BillingId;
  readonly direction: 'credit' | 'debit';
  readonly amount: BillingMoney;
  readonly balance_after: BillingMoney;
  readonly reference: string;
  readonly occurred_at: BillingTimestamp;
  readonly content_digest: BillingDigest;
}
export type BillingChargeState =
  | 'draft'
  | 'pending'
  | 'settled'
  | 'failed'
  | 'unknown'
  | 'refunded'
  | 'partially_refunded'
  | 'void';
export interface BillingCharge {
  readonly charge_id: BillingId;
  readonly company_id: BillingId;
  readonly amount: BillingMoney;
  readonly credited: BillingMoney;
  readonly state: BillingChargeState;
  readonly payment_request_id?: string | null;
  readonly period_start?: string | null;
  readonly period_end?: string | null;
  readonly idempotency_key: string;
  readonly body_digest: BillingDigest;
  readonly requested_by: BillingId;
  readonly requested_at: BillingTimestamp;
  readonly settled_at?: string | null;
  readonly revision: BillingRevision;
}
export interface BillingRefund {
  readonly refund_id: BillingId;
  readonly charge_id: BillingId;
  readonly company_id: BillingId;
  readonly amount: BillingMoney;
  readonly reason_code:
    | 'customer_request'
    | 'service_credit'
    | 'duplicate_charge'
    | 'marketplace_uninstall'
    | 'billing_error'
    | 'chargeback';
  readonly state: 'requested' | 'submitted' | 'settled' | 'failed' | 'unknown';
  readonly payment_request_id?: string | null;
  readonly requested_by: BillingId;
  readonly requested_by_owner: BillingOwnerId;
  readonly idempotency_key: string;
  readonly requested_at: BillingTimestamp;
  readonly settled_at?: string | null;
}
export interface BillingRefundReceipt {
  readonly receipt_id: BillingId;
  readonly refund_id: BillingId;
  readonly charge_id: BillingId;
  readonly company_id: BillingId;
  readonly amount: BillingMoney;
  readonly outcome: 'settled' | 'failed' | 'unknown';
  readonly requested_by_owner: BillingOwnerId;
  readonly occurred_at: BillingTimestamp;
  readonly content_digest: BillingDigest;
}
export interface BillingSagaStep {
  readonly step_id: BillingId;
  readonly saga_id: BillingId;
  readonly company_id: BillingId;
  readonly step:
    | 'reserve_credit'
    | 'charge'
    | 'grant_entitlement'
    | 'release_credit'
    | 'refund'
    | 'revoke_entitlement';
  readonly state: 'pending' | 'applied' | 'compensated' | 'failed' | 'unknown';
  readonly compensates_step_id?: string | null;
  readonly reason_code?: string | null;
  readonly attempt: number;
  readonly occurred_at: BillingTimestamp;
}
export interface BillingBillingVerdict {
  readonly accepted: boolean;
  readonly reason_code:
    | 'accepted'
    | 'replayed'
    | 'idempotency_conflict'
    | 'wrong_company'
    | 'no_price_version'
    | 'price_version_not_effective'
    | 'unpriced_metric'
    | 'duplicate_source_event'
    | 'quantity_invalid'
    | 'currency_mismatch'
    | 'insufficient_credit'
    | 'charge_not_settled'
    | 'over_refund'
    | 'already_refunded'
    | 'entitlement_not_granted';
  readonly record_id?: string | null;
}
export interface Billing {
  readonly schema_version: 'ottili.billing/v2';
  readonly charge: BillingCharge;
}

// ---------------------------------------------------------------- binding.v2.schema.json
export type BindingTimestamp = string;
export type BindingRevision = string;
export type BindingCompanyId = string;
export type BindingEntityType = string;
export type BindingProviderId = string;
export type BindingConnectionId = string;
export type BindingBindingMode = 'native' | 'mirror' | 'federated' | 'migration';
export type BindingSystemOfRecordSide = 'ottili' | 'provider';
export type BindingConflictPolicy = 'provider' | 'ottili' | 'newest' | 'manual';
export type BindingFieldGroupMap = Readonly<Record<string, unknown>>;
export type BindingConflictPolicyMap = Readonly<Record<string, unknown>>;
export type BindingMaturity = 0 | 1 | 2 | 3;
export type BindingCutoverPhase = 'import' | 'parallel' | 'freeze' | 'switched';
export interface BindingCutover {
  readonly phase: BindingCutoverPhase;
  readonly plan_ref: string;
}
export type BindingBindingStatus = 'active' | 'degraded' | 'paused' | 'error';
export interface BindingBinding {
  readonly company_id: BindingCompanyId;
  readonly entity_type: BindingEntityType;
  readonly mode: BindingBindingMode;
  readonly provider: BindingProviderId;
  readonly connection_id?: null | BindingConnectionId;
  readonly system_of_record: BindingFieldGroupMap;
  readonly conflict_policy: BindingConflictPolicyMap;
  readonly maturity: BindingMaturity;
  readonly cutover?: null | BindingCutover;
  readonly status: BindingBindingStatus;
  readonly revision: BindingRevision;
  readonly created_at: BindingTimestamp;
  readonly updated_at: BindingTimestamp;
}
export interface BindingBindingAuditEntry {
  readonly entry_id: string;
  readonly entity_type: BindingEntityType;
  readonly change: 'created' | 'updated' | 'cutover' | 'degraded' | 'recovered' | 'revoked';
  readonly actor_id?: null | string;
  readonly policy_revision?: null | string;
  readonly detail?: null | string;
  readonly occurred_at: BindingTimestamp;
}
export interface BindingExternalRef {
  readonly system: string;
  readonly id: string;
  readonly version?: null | string;
  readonly last_synced_at: BindingTimestamp;
  readonly hash: string;
}
export type BindingExternalRefs = readonly BindingExternalRef[];
export interface Binding {
  readonly schema_version: 'ottili.binding/v2';
  readonly binding: BindingBinding;
}

// ---------------------------------------------------------------- cloud-runtime.v1.schema.json
export type CloudRuntimeTimestamp = string;
export type CloudRuntimeDigest = string;
export type CloudRuntimeId = string;
export type CloudRuntimeImageRef = string;
export type CloudRuntimeSecretRef = string;
export type CloudRuntimeSlug = string;
export type CloudRuntimeDomain = string;
export type CloudRuntimeReasonCode = string;
export type CloudRuntimeNodeStatus =
  | 'enrolling'
  | 'ready'
  | 'cordoned'
  | 'draining'
  | 'unreachable'
  | 'decommissioned';
export type CloudRuntimeZone = string;
export interface CloudRuntimeResources {
  readonly cpu_millicores: number;
  readonly memory_bytes: number;
  readonly pids?: number;
  readonly storage_bytes?: number;
}
export interface CloudRuntimeEnvVar {
  readonly name: string;
  readonly value?: string;
  readonly secret_ref?: CloudRuntimeSecretRef;
}
export interface CloudRuntimeVolumeMount {
  readonly name: string;
  readonly mount_path: string;
  readonly size_bytes?: number;
  readonly read_only?: boolean;
}
export interface CloudRuntimePortMapping {
  readonly name: string;
  readonly port: number;
  readonly protocol?: 'http' | 'https' | 'tcp';
  readonly exposure: 'internal' | 'ingress';
}
export interface CloudRuntimeHealthJourney {
  readonly journey_id: string;
  readonly path?: string;
  readonly expected_status?: number;
  readonly timeout_ms?: number;
  readonly interval_ms?: number;
  readonly success_threshold?: number;
  readonly failure_threshold?: number;
}
export interface CloudRuntimeHealthProbe {
  readonly liveness: CloudRuntimeHealthJourney;
  readonly readiness: CloudRuntimeHealthJourney;
  readonly startup_grace_ms?: number;
}
export interface CloudRuntimeRestartPolicy {
  readonly policy: 'none' | 'on_failure' | 'always';
  readonly max_retries?: number;
  readonly initial_backoff_ms?: number;
  readonly max_backoff_ms?: number;
}
export interface CloudRuntimeWorkloadSpecLabels {
  readonly company_id: string;
  readonly environment: string;
  readonly release_id: CloudRuntimeId;
  readonly workload_type?: string;
  readonly app?: string;
  readonly version?: string;
  readonly managed_by?: string;
}
export interface CloudRuntimeWorkloadSpec {
  readonly image: CloudRuntimeImageRef;
  readonly resources: CloudRuntimeResources;
  readonly command?: readonly string[];
  readonly args?: readonly string[];
  readonly env?: readonly CloudRuntimeEnvVar[];
  readonly volumes?: readonly CloudRuntimeVolumeMount[];
  readonly ports?: readonly CloudRuntimePortMapping[];
  readonly health?: CloudRuntimeHealthProbe;
  readonly journeys?: readonly CloudRuntimeHealthJourney[];
  readonly restart_policy?: CloudRuntimeRestartPolicy;
  readonly network_zone?: CloudRuntimeZone;
  readonly replicas?: number;
  readonly labels: CloudRuntimeWorkloadSpecLabels;
  readonly node_selector?: Readonly<Record<string, unknown>>;
}
export type CloudRuntimeWorkloadState =
  | 'pending'
  | 'pulling'
  | 'created'
  | 'running'
  | 'healthy'
  | 'unhealthy'
  | 'restarting'
  | 'stopped'
  | 'failed'
  | 'destroyed';
export interface CloudRuntimeWorkload {
  readonly workload_id: CloudRuntimeId;
  readonly company_id: string;
  readonly environment_id: CloudRuntimeId;
  readonly release_id: CloudRuntimeId;
  readonly deployment_id?: CloudRuntimeId;
  readonly node_id?: CloudRuntimeId;
  readonly state: CloudRuntimeWorkloadState;
  readonly spec_digest: CloudRuntimeDigest;
  readonly image: CloudRuntimeImageRef;
  readonly health?: 'unknown' | 'healthy' | 'unhealthy' | 'degraded';
  readonly exit_reason?: CloudRuntimeReasonCode;
  readonly revision: number;
  readonly created_at: CloudRuntimeTimestamp;
  readonly updated_at: CloudRuntimeTimestamp;
}
export type CloudRuntimeLifecycleState =
  | 'queued'
  | 'preparing'
  | 'migrating'
  | 'deploying'
  | 'health_gating'
  | 'active'
  | 'failed'
  | 'rolled_back'
  | 'intervention_required';
export interface CloudRuntimeLifecycleTransition {
  readonly deployment_id: CloudRuntimeId;
  readonly from?: CloudRuntimeLifecycleState;
  readonly to: CloudRuntimeLifecycleState;
  readonly at: CloudRuntimeTimestamp;
  readonly attempt?: number;
  readonly evidence_ref?: string;
  readonly reason_code?: CloudRuntimeReasonCode;
}
export type CloudRuntimeRouteStatus = 'pending' | 'attached' | 'detached' | 'failed';
export interface CloudRuntimeRouteAttachment {
  readonly route_id: CloudRuntimeId;
  readonly domain: CloudRuntimeDomain;
  readonly workload_id: CloudRuntimeId;
  readonly port: number;
  readonly status: CloudRuntimeRouteStatus;
  readonly ingress_digest?: CloudRuntimeDigest;
  readonly attached_at?: CloudRuntimeTimestamp;
  readonly drifted?: boolean;
}
export interface CloudRuntimeProviderError {
  readonly code:
    | 'node_unreachable'
    | 'node_not_found'
    | 'node_cordoned'
    | 'capacity_exceeded'
    | 'quota_exceeded'
    | 'invalid_state'
    | 'image_pull_failed'
    | 'image_digest_mismatch'
    | 'signature_verification_failed'
    | 'invalid_spec'
    | 'health_probe_failed'
    | 'route_attach_failed'
    | 'route_detach_failed'
    | 'idempotency_conflict'
    | 'timeout'
    | 'cancelled'
    | 'unauthorized'
    | 'internal';
  readonly message: string;
  readonly retryable: boolean;
  readonly node_id?: CloudRuntimeId;
  readonly workload_id?: CloudRuntimeId;
  readonly details?: Readonly<Record<string, unknown>>;
}
export interface CloudRuntimeProviderCapabilities {
  readonly version: string;
  readonly methods: readonly (
    | 'registerNode'
    | 'heartbeat'
    | 'prepare'
    | 'pullImage'
    | 'createWorkload'
    | 'start'
    | 'stop'
    | 'restart'
    | 'healthProbe'
    | 'attachRoute'
    | 'detachRoute'
    | 'logs'
    | 'metrics'
    | 'destroy'
    | 'capabilities'
  )[];
  readonly idempotent_methods?: readonly (
    | 'registerNode'
    | 'prepare'
    | 'pullImage'
    | 'createWorkload'
    | 'start'
    | 'stop'
    | 'restart'
    | 'attachRoute'
    | 'detachRoute'
    | 'destroy'
  )[];
  readonly streaming_methods?: readonly ('logs' | 'metrics' | 'heartbeat')[];
}
export interface CloudRuntimeNodeAllocated {
  readonly cpu_millicores?: number;
  readonly memory_bytes?: number;
  readonly pids?: number;
  readonly storage_bytes?: number;
  readonly workloads?: number;
}
export interface CloudRuntimeNode {
  readonly node_id: CloudRuntimeId;
  readonly name: string;
  readonly address: string;
  readonly zone?: CloudRuntimeZone;
  readonly status: CloudRuntimeNodeStatus;
  readonly capacity: CloudRuntimeResources;
  readonly allocated?: CloudRuntimeNodeAllocated;
  readonly capabilities: readonly string[];
  readonly agent_version?: string;
  readonly labels?: Readonly<Record<string, unknown>>;
  readonly enrolled_at: CloudRuntimeTimestamp;
  readonly last_heartbeat?: CloudRuntimeTimestamp;
  readonly revision: number;
}
export interface CloudRuntimeNodeHeartbeat {
  readonly node_id: CloudRuntimeId;
  readonly at: CloudRuntimeTimestamp;
  readonly capacity?: CloudRuntimeResources;
  readonly state?: 'ok' | 'degraded' | 'draining';
  readonly agent_version?: string;
}
export interface CloudRuntimeMetricsSample {
  readonly workload_id: CloudRuntimeId;
  readonly at: CloudRuntimeTimestamp;
  readonly values: Readonly<Record<string, unknown>>;
}
export interface CloudRuntimeLogChunk {
  readonly workload_id: CloudRuntimeId;
  readonly stream: 'stdout' | 'stderr';
  readonly at: CloudRuntimeTimestamp;
  readonly lines: readonly string[];
}
export interface CloudRuntime {
  readonly schema_version: 'ottili.cloud-runtime/v1';
  readonly node?: CloudRuntimeNode;
  readonly node_heartbeat?: CloudRuntimeNodeHeartbeat;
  readonly workload_spec?: CloudRuntimeWorkloadSpec;
  readonly workload?: CloudRuntimeWorkload;
  readonly lifecycle_transition?: CloudRuntimeLifecycleTransition;
  readonly route_attachment?: CloudRuntimeRouteAttachment;
  readonly provider_error?: CloudRuntimeProviderError;
  readonly provider_capabilities?: CloudRuntimeProviderCapabilities;
  readonly metrics_sample?: CloudRuntimeMetricsSample;
  readonly log_chunk?: CloudRuntimeLogChunk;
}

// ---------------------------------------------------------------- cloud.v2.schema.json
export type CloudTimestamp = string;
export type CloudDigest = string;
export type CloudId = string;
export type CloudRevision = string;
export type CloudOwnerId = string;
export type CloudSecretRef = string;
export type CloudSlug = string;
export type CloudRegion = string;
export type CloudImageRef = string;
export type CloudEnvironmentKind = 'development' | 'test' | 'staging' | 'production';
export interface CloudEnvironment {
  readonly environment_id: CloudId;
  readonly company_id: CloudId;
  readonly name: CloudSlug;
  readonly kind: CloudEnvironmentKind;
  readonly region: CloudRegion;
  readonly config_revision_id: CloudId;
  readonly state: 'provisioning' | 'active' | 'suspended' | 'archived';
  readonly owner: CloudOwnerId;
  readonly revision: CloudRevision;
}
export interface CloudEnvironmentRevision {
  readonly config_revision_id: CloudId;
  readonly environment_id: CloudId;
  readonly company_id: CloudId;
  readonly settings: Readonly<Record<string, unknown>>;
  readonly secret_refs: readonly CloudSecretRef[];
  readonly config_digest: CloudDigest;
  readonly declared_by: CloudId;
  readonly declared_at: CloudTimestamp;
  readonly supersedes?: string | null;
}
export interface CloudReleaseBindingSignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface CloudReleaseBindingArtifactsItem {
  readonly artifact_id: CloudSlug;
  readonly kind: 'container' | 'package' | 'static' | 'migration';
  readonly image: CloudImageRef;
  readonly digest: CloudDigest;
}
export interface CloudReleaseBinding {
  readonly release_id: string;
  readonly manifest_digest: CloudDigest;
  readonly signature: CloudReleaseBindingSignature;
  readonly artifacts: readonly CloudReleaseBindingArtifactsItem[];
  readonly issued_by: CloudOwnerId;
  readonly bound_at: CloudTimestamp;
}
export type CloudMountKind =
  | 'config'
  | 'ephemeral'
  | 'artifact'
  | 'secret'
  | 'repository'
  | 'docker_socket'
  | 'host_ssh'
  | 'mutable_checkout'
  | 'host_path';
export interface CloudMount {
  readonly kind: CloudMountKind;
  readonly source?: string | null;
  readonly target_path: string;
  readonly read_only: boolean;
}
export interface CloudWorkloadSpecResources {
  readonly cpu_millis: number;
  readonly memory_mib: number;
  readonly ephemeral_storage_mib?: number | null;
}
export interface CloudWorkloadSpecIdentity {
  readonly workload_identity_ref: string;
  readonly secret_refs: readonly CloudSecretRef[];
}
export interface CloudWorkloadSpec {
  readonly workload_id: CloudId;
  readonly company_id: CloudId;
  readonly environment_id: CloudId;
  readonly name: CloudSlug;
  readonly image: CloudImageRef;
  readonly replicas: number;
  readonly resources: CloudWorkloadSpecResources;
  readonly identity: CloudWorkloadSpecIdentity;
  readonly egress_hosts: readonly string[];
  readonly region: CloudRegion;
  readonly mounts: readonly CloudMount[];
  readonly credential_ttl_seconds: number;
  readonly depends_on?: readonly CloudSlug[];
}
export interface CloudRegionQuota {
  readonly company_id: CloudId;
  readonly region: CloudRegion;
  readonly max_workloads: number;
  readonly max_replicas: number;
  readonly max_cpu_millis: number;
  readonly max_memory_mib: number;
}
export interface CloudCohort {
  readonly cohort_id: CloudSlug;
  readonly share_percent: number;
  readonly min_observations: number;
  readonly hold_seconds: number;
}
export interface CloudDeploymentPlan {
  readonly plan_id: CloudId;
  readonly company_id: CloudId;
  readonly environment_id: CloudId;
  readonly config_revision_id: CloudId;
  readonly release_id: string;
  readonly strategy: 'canary' | 'rolling' | 'recreate';
  readonly workloads: readonly CloudWorkloadSpec[];
  readonly cohorts: readonly CloudCohort[];
  readonly requires_approval: boolean;
  readonly plan_digest: CloudDigest;
  readonly created_by: CloudId;
  readonly created_at: CloudTimestamp;
  readonly expires_at: CloudTimestamp;
}
export type CloudDeploymentState =
  | 'planned'
  | 'approved'
  | 'deploying'
  | 'verifying'
  | 'promoting'
  | 'promoted'
  | 'rolling_back'
  | 'rolled_back'
  | 'failed'
  | 'unknown';
export interface CloudDeployment {
  readonly deployment_id: CloudId;
  readonly company_id: CloudId;
  readonly environment_id: CloudId;
  readonly plan_id: CloudId;
  readonly plan_digest: CloudDigest;
  readonly release_id: string;
  readonly state: CloudDeploymentState;
  readonly idempotency_key: string;
  readonly approval_receipt_id?: string | null;
  readonly active_cohort_id?: string | null;
  readonly started_by: CloudId;
  readonly started_at: CloudTimestamp;
  readonly finished_at?: string | null;
  readonly revision: CloudRevision;
}
export interface CloudVerificationVerdictObjectivesItem {
  readonly objective_id: string;
  readonly attainment_ppm: number;
  readonly target_ppm: number;
  readonly met: boolean;
}
export interface CloudVerificationVerdictJourneysItem {
  readonly journey_id: string;
  readonly outcome: 'passed' | 'failed' | 'not_run';
}
export interface CloudVerificationVerdict {
  readonly verdict: 'healthy' | 'unhealthy' | 'unknown';
  readonly reason_code:
    | 'objectives_met'
    | 'objective_breached'
    | 'journey_failed'
    | 'dependency_unreachable'
    | 'insufficient_observations'
    | 'not_measured';
  readonly objectives: readonly CloudVerificationVerdictObjectivesItem[];
  readonly journeys: readonly CloudVerificationVerdictJourneysItem[];
  readonly observations: number;
  readonly measured_at: CloudTimestamp;
}
export interface CloudCanaryDecision {
  readonly decision: 'continue' | 'hold' | 'stop' | 'rollback';
  readonly reason_code:
    | 'objectives_met'
    | 'objective_breached'
    | 'journey_failed'
    | 'insufficient_observations'
    | 'emergency_stop'
    | 'hold_window_open'
    | 'not_measured';
  readonly cohort_id: string | null;
  readonly decided_at: CloudTimestamp;
}
export interface CloudRollbackManifestWorkloadsItem {
  readonly name: CloudSlug;
  readonly image: CloudImageRef;
  readonly replicas: number;
}
export interface CloudRollbackManifest {
  readonly rollback_id: CloudId;
  readonly deployment_id: CloudId;
  readonly company_id: CloudId;
  readonly environment_id: CloudId;
  readonly from_release_id: string;
  readonly to_release_id: string;
  readonly to_config_revision_id: CloudId;
  readonly workloads: readonly CloudRollbackManifestWorkloadsItem[];
  readonly reason_code:
    | 'objective_breached'
    | 'journey_failed'
    | 'emergency_stop'
    | 'deploy_failed'
    | 'operator_requested'
    | 'verification_unknown';
  readonly manifest_digest: CloudDigest;
  readonly created_at: CloudTimestamp;
}
export interface CloudDeploymentReceipt {
  readonly receipt_id: CloudId;
  readonly deployment_id: CloudId;
  readonly company_id: CloudId;
  readonly step: 'plan' | 'approve' | 'deploy' | 'verify' | 'promote' | 'rollback' | 'reconcile';
  readonly outcome: 'succeeded' | 'failed' | 'unknown' | 'refused';
  readonly reason_code?: string | null;
  readonly idempotency_key: string;
  readonly occurred_at: CloudTimestamp;
  readonly content_digest: CloudDigest;
}
export type CloudLeaseState =
  | 'requested'
  | 'placed'
  | 'ready'
  | 'executing'
  | 'releasing'
  | 'released'
  | 'failed'
  | 'revoked'
  | 'unknown';
export interface CloudWorkloadLease {
  readonly lease_id: CloudId;
  readonly company_id: CloudId;
  readonly environment_id: CloudId;
  readonly workload_id?: string | null;
  readonly subject_id: CloudId;
  readonly purpose: 'managed_run';
  readonly run_ref: string;
  readonly region: CloudRegion;
  readonly state: CloudLeaseState;
  readonly reason_code?: string | null;
  readonly cleanup_state: 'pending' | 'verified' | 'incomplete';
  readonly expires_at: CloudTimestamp;
  readonly credential_ttl_seconds: number;
  readonly policy_revision: CloudRevision;
  readonly scope_epoch: number;
  readonly revision: CloudRevision;
  readonly created_at: CloudTimestamp;
  readonly updated_at: CloudTimestamp;
  readonly released_at?: string | null;
}
export interface CloudLeaseReceipt {
  readonly receipt_id: CloudId;
  readonly lease_id: CloudId;
  readonly company_id: CloudId;
  readonly step: 'acquire' | 'ready' | 'execute' | 'release' | 'revoke' | 'reconcile';
  readonly outcome: 'succeeded' | 'refused' | 'failed' | 'unknown' | 'replayed';
  readonly reason_code?: string | null;
  readonly idempotency_key: string;
  readonly workload_id?: string | null;
  readonly digest: CloudDigest;
  readonly at: CloudTimestamp;
}
export interface CloudFleetEvent {
  readonly event_id: CloudId;
  readonly company_id: CloudId;
  readonly workload_id: CloudId;
  readonly kind:
    | 'placed'
    | 'ready'
    | 'unready'
    | 'node_lost'
    | 'evicted'
    | 'secret_unavailable'
    | 'image_pull_failed'
    | 'terminated'
    | 'quota_exceeded';
  readonly detail?: string | null;
  readonly observed_at: CloudTimestamp;
}
export interface CloudStatusInput {
  readonly component: string;
  readonly source: 'sli' | 'incident' | 'release' | 'journey';
  readonly state: 'operational' | 'degraded' | 'outage' | 'maintenance' | 'unknown';
  readonly evidence_ref: string;
  readonly measured_at: CloudTimestamp;
}
export interface CloudEvidenceBundleEntriesItem {
  readonly kind:
    | 'plan'
    | 'release_binding'
    | 'receipt'
    | 'verification'
    | 'rollback_manifest'
    | 'fleet_event'
    | 'approval';
  readonly ref: string;
  readonly digest: CloudDigest;
}
export interface CloudEvidenceBundle {
  readonly bundle_id: CloudId;
  readonly deployment_id: CloudId;
  readonly company_id: CloudId;
  readonly entries: readonly CloudEvidenceBundleEntriesItem[];
  readonly bundle_digest: CloudDigest;
  readonly created_at: CloudTimestamp;
}
export interface Cloud {
  readonly schema_version: 'ottili.cloud/v2';
  readonly deployment: CloudDeployment;
}

// ---------------------------------------------------------------- commands.v2.schema.json
export type CommandsCommandId = string;
export type CommandsMessageKey = string;
export type CommandsRevision = string;
export type CommandsPaletteCategory = string;
export interface CommandsCommandEntry {
  readonly command_id: CommandsCommandId;
  readonly label_key: CommandsMessageKey;
  readonly category: CommandsPaletteCategory;
  readonly keywords: readonly string[];
  readonly available: boolean;
  readonly requires_step_up?: boolean;
  readonly unavailable_reason?:
    | 'permission_missing'
    | 'entitlement_missing'
    | 'product_not_granted'
    | 'dependency_degraded'
    | 'executor_unreachable'
    | null;
  readonly group_key?: CommandsMessageKey;
}
export interface CommandsCommandPalette {
  readonly revision: CommandsRevision;
  readonly entries: readonly CommandsCommandEntry[];
}
export type CommandsConsentScope = string;
export type CommandsLegalBasis =
  | 'contract'
  | 'legitimate_interest'
  | 'consent'
  | 'legal_obligation'
  | 'public_task';
export interface CommandsOfficeConsentRecord {
  readonly consent_id: CommandsRevision;
  readonly actor_id: string;
  readonly company_id: string;
  readonly product_id: string;
  readonly scope: CommandsConsentScope;
  readonly legal_basis: CommandsLegalBasis;
  readonly granted: boolean;
  readonly granted_at: string;
  readonly supersedes: string | null;
  readonly revision: CommandsRevision;
  readonly expires_at?: string | null;
}
export interface CommandsCommandRecord {
  readonly palette: CommandsCommandPalette;
  readonly consents: readonly CommandsOfficeConsentRecord[];
}
export interface Commands {
  readonly schema_version: 'ottili.foundation.commands/v2';
  readonly record: CommandsCommandRecord;
}

// ---------------------------------------------------------------- company.v2.schema.json
export type CompanyCanonicalId = string;
export type CompanyRoleName = 'owner' | 'company_admin' | 'employee' | 'viewer';
export type CompanyMembershipState = 'active' | 'invited' | 'suspended' | 'removed';
export type CompanyReasonCode =
  | 'ok'
  | 'company_unknown'
  | 'company_suspended'
  | 'company_deleted'
  | 'membership_unknown'
  | 'membership_inactive'
  | 'membership_removed'
  | 'role_unknown'
  | 'role_not_assignable'
  | 'role_escalation_denied'
  | 'invitation_unknown'
  | 'invitation_expired'
  | 'invitation_already_settled'
  | 'invitation_email_mismatch'
  | 'delegation_expired'
  | 'delegation_scope_exceeded'
  | 'delegation_self_grant'
  | 'operator_context_unknown'
  | 'operator_context_expired'
  | 'operator_scope_exceeded'
  | 'operator_reason_missing'
  | 'operator_target_is_home_company'
  | 'last_owner_cannot_be_removed'
  | 'company_scope_mismatch'
  | 'realm_unavailable'
  | 'realm_health_check_failed'
  | 'tenant_isolation_denied';
export interface CompanyCompanyRecord {
  readonly company_id: CompanyCanonicalId;
  readonly slug: string | null;
  readonly status: 'active' | 'suspended' | 'deleted';
  readonly data_region: string;
  readonly created_at: string;
  readonly revision: string;
  readonly display_name?: CompanyProfileDisplayName;
}
export interface CompanyMembershipRecord {
  readonly company_id: CompanyCanonicalId;
  readonly subject_id: CompanyCanonicalId;
  readonly state: CompanyMembershipState;
  readonly roles: readonly CompanyRoleName[];
  readonly joined_at: string;
  readonly updated_at: string;
  readonly revision: string;
}
export interface CompanyRoleAssignment {
  readonly company_id: CompanyCanonicalId;
  readonly subject_id: CompanyCanonicalId;
  readonly role: CompanyRoleName;
  readonly granted_by: CompanyCanonicalId;
  readonly granted_at: string;
  readonly expires_at: string | null;
}
export interface CompanyInvitation {
  readonly invitation_id: CompanyCanonicalId;
  readonly company_id: CompanyCanonicalId;
  readonly email_digest: string;
  readonly role: CompanyRoleName;
  readonly state: 'pending' | 'accepted' | 'revoked' | 'expired';
  readonly delivery_state:
    | 'not_applicable'
    | 'pending'
    | 'sent'
    | 'delivered'
    | 'failed'
    | 'bounced';
  readonly invited_by: CompanyCanonicalId;
  readonly issued_at: string;
  readonly expires_at: string;
  readonly settled_at: string | null;
}
export interface CompanyDelegationGrant {
  readonly delegation_id: CompanyCanonicalId;
  readonly company_id: CompanyCanonicalId;
  readonly delegator_id: CompanyCanonicalId;
  readonly delegate_id: CompanyCanonicalId;
  readonly scope: readonly string[];
  readonly reason_code: string;
  readonly granted_at: string;
  readonly expires_at: string;
  readonly revoked_at: string | null;
}
export interface CompanyOperatorContext {
  readonly context_id: CompanyCanonicalId;
  readonly operator_id: CompanyCanonicalId;
  readonly target_company_id: CompanyCanonicalId;
  readonly reason_code:
    | 'incident_response'
    | 'customer_support_request'
    | 'legal_or_regulatory'
    | 'data_subject_request'
    | 'migration_verification';
  readonly justification: string;
  readonly scope: readonly string[];
  readonly approved_by: CompanyCanonicalId;
  readonly audit_id: CompanyCanonicalId;
  readonly granted_at: string;
  readonly expires_at: string;
  readonly closed_at: string | null;
}
export interface CompanyCompanySwitch {
  readonly session_id: CompanyCanonicalId;
  readonly from_company_id: string | null;
  readonly to_company_id: CompanyCanonicalId;
  readonly generation: number;
  readonly scope_epoch: number;
  readonly switched_at: string;
}
export interface CompanyScopedWorkTicket {
  readonly ticket_id: CompanyCanonicalId;
  readonly kind: 'request' | 'stream' | 'cache_entry' | 'queue_message';
  readonly session_id: CompanyCanonicalId;
  readonly company_id: CompanyCanonicalId;
  readonly scope_epoch: number;
  readonly created_at: string;
}
export type CompanyCountryCode = string;
export type CompanyEmailAddress = string | null;
export type CompanyProfileDisplayName = string | null;
export type CompanyProfileLegalName = string | null;
export type CompanyProfileLegalForm =
  | 'gmbh'
  | 'ug'
  | 'ag'
  | 'kg'
  | 'ohg'
  | 'gbr'
  | 'eg'
  | 'ev'
  | 'ek'
  | 'se'
  | 'freelancer'
  | 'sole_proprietorship'
  | 'partnership'
  | 'llc'
  | 'corporation'
  | 'public_body'
  | 'nonprofit'
  | 'other'
  | null;
export type CompanyProfileRegistrationNumber = string | null;
export type CompanyProfileRegistrationCourt = string | null;
export type CompanyProfileVatId = string | null;
export interface CompanyProfileAddressShape {
  readonly line1: string;
  readonly line2?: string | null;
  readonly postal_code: string;
  readonly city: string;
  readonly region?: string | null;
  readonly country: CompanyCountryCode;
}
export type CompanyProfileAddress = CompanyProfileAddressShape | null;
export interface CompanyProfileContactShape {
  readonly name?: string | null;
  readonly email?: CompanyEmailAddress;
  readonly phone?: string | null;
}
export type CompanyProfileContact = CompanyProfileContactShape | null;
export type CompanyProfileBillingEmail = CompanyEmailAddress;
export type CompanyProfileWebsite = string | null;
export type CompanyProfileTimezone = string | null;
export type CompanyProfileLocale = 'en' | 'de' | null;
export interface CompanyCompanyProfileFields {
  readonly display_name?: CompanyProfileDisplayName;
  readonly legal_name?: CompanyProfileLegalName;
  readonly legal_form?: CompanyProfileLegalForm;
  readonly registration_number?: CompanyProfileRegistrationNumber;
  readonly registration_court?: CompanyProfileRegistrationCourt;
  readonly vat_id?: CompanyProfileVatId;
  readonly address?: CompanyProfileAddress;
  readonly contact?: CompanyProfileContact;
  readonly billing_email?: CompanyProfileBillingEmail;
  readonly website?: CompanyProfileWebsite;
  readonly timezone?: CompanyProfileTimezone;
  readonly locale?: CompanyProfileLocale;
}
export interface CompanyCompanyProfile {
  readonly company_id: CompanyCanonicalId;
  readonly display_name: CompanyProfileDisplayName;
  readonly legal_name: CompanyProfileLegalName;
  readonly legal_form: CompanyProfileLegalForm;
  readonly registration_number: CompanyProfileRegistrationNumber;
  readonly registration_court: CompanyProfileRegistrationCourt;
  readonly vat_id: CompanyProfileVatId;
  readonly address: CompanyProfileAddress;
  readonly contact: CompanyProfileContact;
  readonly billing_email: CompanyProfileBillingEmail;
  readonly website: CompanyProfileWebsite;
  readonly timezone: CompanyProfileTimezone;
  readonly locale: CompanyProfileLocale;
  readonly incomplete: readonly ('legal_name' | 'address' | 'vat_id' | 'billing_email')[];
  readonly revision: string | null;
  readonly updated_at: string | null;
  readonly updated_by: string | null;
}
export interface Company {
  readonly schema_version: 'ottili.company/v2';
  readonly company: CompanyCompanyRecord;
}

// ---------------------------------------------------------------- compatibility.v1.schema.json
export type CompatibilitySemver = string;
export interface CompatibilityChange {
  readonly code:
    | 'REQUIRED_FIELD_REMOVED'
    | 'REQUIRED_FIELD_ADDED'
    | 'OPTIONAL_FIELD_REMOVED'
    | 'OPTIONAL_FIELD_ADDED'
    | 'FIELD_TYPE_CHANGED'
    | 'ENUM_VALUE_REMOVED'
    | 'ENUM_VALUE_ADDED'
    | 'CONST_CHANGED'
    | 'PATTERN_NARROWED'
    | 'BOUND_NARROWED'
    | 'BOUND_WIDENED'
    | 'ADDITIONAL_PROPERTIES_CLOSED'
    | 'ADDITIONAL_PROPERTIES_OPENED'
    | 'OPERATION_REMOVED'
    | 'OPERATION_ADDED'
    | 'OPERATION_PATH_CHANGED'
    | 'SECURITY_SCHEME_CHANGED'
    | 'SECURITY_SCHEME_UNDEFINED'
    | 'COMPANY_SCOPE_WIDENED'
    | 'IDEMPOTENCY_WEAKENED'
    | 'REVISION_PRECONDITION_WEAKENED'
    | 'CURSOR_SEMANTICS_CHANGED'
    | 'EVENT_TYPE_REMOVED'
    | 'EVENT_TYPE_ADDED'
    | 'EVENT_REPLAY_INCOMPATIBLE'
    | 'ACTION_REMOVED'
    | 'ACTION_EFFECT_WIDENED'
    | 'ACTION_RETRY_SAFETY_WEAKENED'
    | 'WORKFLOW_INPUT_REQUIRED_ADDED'
    | 'WORKFLOW_INPUT_REMOVED'
    | 'WORKFLOW_OUTPUT_REMOVED'
    | 'WORKFLOW_SECRET_ADDED';
  readonly severity: 'PATCH' | 'MINOR' | 'BREAKING';
  readonly path: string;
  readonly detail: string;
}
export interface CompatibilitySubject {
  readonly contract_id: string;
  readonly kind: 'schema' | 'openapi' | 'event' | 'action' | 'workflow-interface';
}
export interface Compatibility {
  readonly schema_version: 'ottili.compatibility/v1';
  readonly subject: CompatibilitySubject;
  readonly from_version: CompatibilitySemver;
  readonly to_version: CompatibilitySemver;
  readonly severity: 'NONE' | 'PATCH' | 'MINOR' | 'BREAKING';
  readonly declared_breaking_release?: boolean | null;
  readonly changes: readonly CompatibilityChange[];
  readonly ranges?: Readonly<Record<string, unknown>> | null;
}

// ---------------------------------------------------------------- connector.v1.schema.json
export interface ConnectorCapabilities {
  readonly entities: readonly string[];
  readonly operations: readonly ('list' | 'read' | 'create' | 'update' | 'delete')[];
  readonly delta?: boolean;
  readonly webhooks?: boolean;
  readonly reconciliation?: boolean;
  readonly compensation?: boolean;
}
export interface ConnectorWebhooks {
  readonly signature?: 'hmac_sha256' | 'stripe' | 'github' | 'shopify' | 'custom';
  readonly secret_ref?: string;
  readonly timestamp_tolerance_seconds?: number;
}
export interface Connector {
  readonly schema_version: 'ottili.connector/v1';
  readonly connector_id: string;
  readonly provider_id: string;
  readonly version?: string;
  readonly connector_kind?: 'source' | 'publishing' | 'bidirectional';
  readonly maturity: 0 | 1 | 2 | 3;
  readonly capabilities: ConnectorCapabilities;
  readonly entities: Readonly<Record<string, unknown>>;
  readonly operations_map?: Readonly<Record<string, unknown>>;
  readonly webhooks?: ConnectorWebhooks;
  readonly data_classes?: readonly (
    | 'public'
    | 'internal'
    | 'company_confidential'
    | 'personal'
    | 'special_category'
  )[];
}

// ---------------------------------------------------------------- developer-portal.v2.schema.json
export type DeveloperPortalTimestamp = string;
export type DeveloperPortalDigest = string;
export type DeveloperPortalId = string;
export type DeveloperPortalRevision = string;
export type DeveloperPortalOwnerId = string;
export type DeveloperPortalSecretRef = string;
export type DeveloperPortalScope = string;
export interface DeveloperPortalDeveloperAccount {
  readonly account_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly display_name: string;
  readonly state: 'active' | 'suspended' | 'closed';
  readonly contact_email_digest: DeveloperPortalDigest;
  readonly created_at: DeveloperPortalTimestamp;
  readonly revision: DeveloperPortalRevision;
}
export interface DeveloperPortalDeveloperQuota {
  readonly account_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly window_seconds: number;
  readonly max_requests: number;
  readonly max_api_keys: number;
  readonly max_oauth_clients: number;
  readonly max_subscriptions: number;
}
export interface DeveloperPortalApiKey {
  readonly key_id: DeveloperPortalId;
  readonly account_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly prefix: string;
  readonly secret_digest: DeveloperPortalDigest;
  readonly scopes: readonly DeveloperPortalScope[];
  readonly state: 'active' | 'rotating' | 'revoked' | 'expired';
  readonly supersedes_key_id?: string | null;
  readonly expires_at?: string | null;
  readonly last_used_at?: string | null;
  readonly revoked_at?: string | null;
  readonly revocation_reason?:
    | null
    | 'operator_revoked'
    | 'developer_revoked'
    | 'rotation_completed'
    | 'account_suspended'
    | 'compromise_suspected'
    | 'quota_abuse';
  readonly created_by: DeveloperPortalId;
  readonly created_at: DeveloperPortalTimestamp;
  readonly revision: DeveloperPortalRevision;
}
export interface DeveloperPortalOauthClient {
  readonly client_id: DeveloperPortalId;
  readonly account_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly display_name: string;
  readonly client_type: 'confidential' | 'public';
  readonly secret_digest?: string | null;
  readonly redirect_uris: readonly string[];
  readonly grant_types: readonly ('authorization_code' | 'refresh_token' | 'client_credentials')[];
  readonly scopes: readonly DeveloperPortalScope[];
  readonly pkce_required: boolean;
  readonly state: 'active' | 'suspended' | 'revoked';
  readonly created_at: DeveloperPortalTimestamp;
  readonly revoked_at?: string | null;
  readonly revision: DeveloperPortalRevision;
}
export interface DeveloperPortalWebhookSubscription {
  readonly subscription_id: DeveloperPortalId;
  readonly account_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly endpoint_url: string;
  readonly event_types: readonly string[];
  readonly signing_secret_ref: DeveloperPortalSecretRef;
  readonly state: 'active' | 'paused' | 'disabled';
  readonly max_attempts: number;
  readonly created_at: DeveloperPortalTimestamp;
  readonly disabled_reason?:
    | null
    | 'developer_disabled'
    | 'operator_disabled'
    | 'repeated_failures'
    | 'endpoint_unreachable'
    | 'egress_denied'
    | 'account_suspended';
  readonly revision: DeveloperPortalRevision;
}
export type DeveloperPortalDeliveryState =
  | 'pending'
  | 'in_flight'
  | 'delivered'
  | 'failed'
  | 'unknown'
  | 'dead_letter';
export interface DeveloperPortalWebhookDelivery {
  readonly delivery_id: DeveloperPortalId;
  readonly subscription_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly event_id: DeveloperPortalId;
  readonly event_type: string;
  readonly attempt: number;
  readonly state: DeveloperPortalDeliveryState;
  readonly idempotency_key: string;
  readonly payload_digest: DeveloperPortalDigest;
  readonly signature?: string | null;
  readonly response_status?: number | null;
  readonly reason_code?: string | null;
  readonly scheduled_for: DeveloperPortalTimestamp;
  readonly delivered_at?: string | null;
  readonly content_digest: DeveloperPortalDigest;
}
export interface DeveloperPortalRevocation {
  readonly revocation_id: DeveloperPortalId;
  readonly company_id: DeveloperPortalId;
  readonly subject_kind: 'api_key' | 'oauth_client' | 'webhook_subscription';
  readonly subject_id: DeveloperPortalId;
  readonly reason_code:
    | 'operator_revoked'
    | 'developer_revoked'
    | 'rotation_completed'
    | 'account_suspended'
    | 'compromise_suspected'
    | 'quota_abuse';
  readonly revoked_by: DeveloperPortalId;
  readonly revoked_by_owner?: DeveloperPortalOwnerId;
  readonly revoked_at: DeveloperPortalTimestamp;
}
export interface DeveloperPortalDeveloperVerdict {
  readonly accepted: boolean;
  readonly reason_code:
    | 'accepted'
    | 'replayed'
    | 'wrong_company'
    | 'unknown_subject'
    | 'account_suspended'
    | 'key_revoked'
    | 'key_expired'
    | 'scope_missing'
    | 'quota_exceeded'
    | 'redirect_uri_invalid'
    | 'public_client_secret'
    | 'pkce_required'
    | 'endpoint_not_https'
    | 'egress_denied'
    | 'subscription_disabled'
    | 'unknown_event_type'
    | 'secret_value_supplied';
  readonly record_id?: string | null;
}
export interface DeveloperPortal {
  readonly schema_version: 'ottili.developer-platform/v2';
  readonly api_key: DeveloperPortalApiKey;
}

// ---------------------------------------------------------------- domain-manifest.v1.schema.json
export interface DomainManifestIntegritySignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface DomainManifestIntegrity {
  readonly canonicalization: 'rfc8785-json';
  readonly digest: string;
  readonly signature: DomainManifestIntegritySignature;
}
export interface DomainManifestTls {
  readonly min_version: '1.2' | '1.3';
  readonly hsts: boolean;
}
export interface DomainManifestRedirectsToShape {
  readonly host: string;
  readonly window_ends_at: string;
  readonly removal_gate: string;
}
export interface DomainManifest {
  readonly schema_version: 'ottili.domain/v1';
  readonly domain_id: string;
  readonly host: string;
  readonly owner: string;
  readonly purpose:
    | 'interactive_auth'
    | 'public_api'
    | 'internal_api'
    | 'console'
    | 'developer_portal'
    | 'product_surface'
    | 'public_web'
    | 'status'
    | 'docs'
    | 'trust_center';
  readonly environment: 'integration' | 'staging' | 'production';
  readonly tls: DomainManifestTls;
  readonly redirects_to?: DomainManifestRedirectsToShape | null;
  readonly integrity: DomainManifestIntegrity;
}

// ---------------------------------------------------------------- entitlements.v2.schema.json
export type EntitlementsSubjectId = string;
export type EntitlementsCanonicalId = string;
export type EntitlementsProductId = string;
export type EntitlementsCapabilityId = string;
export type EntitlementsRevisionId = string;
export type EntitlementsGrantState =
  | 'granted'
  | 'trial'
  | 'expired'
  | 'suspended'
  | 'denied'
  | 'member_granted'
  | 'member_revoked';
export type EntitlementsGrantSource = 'purchase' | 'trial' | 'operator' | 'migration' | 'bundled';
export type EntitlementsReasonCode =
  | 'granted'
  | 'product_not_granted'
  | 'product_expired'
  | 'product_suspended'
  | 'capability_not_granted'
  | 'capability_expired'
  | 'capability_not_in_product'
  | 'limit_exceeded'
  | 'company_unknown'
  | 'unknown_product'
  | 'unknown_capability'
  | 'snapshot_revision_stale';
export interface EntitlementsProductGrant {
  readonly company_id: EntitlementsCanonicalId;
  readonly product_id: EntitlementsProductId;
  readonly state: EntitlementsGrantState;
  readonly source: EntitlementsGrantSource;
  readonly plan_id: string | null;
  readonly granted_at: string;
  readonly expires_at: string | null;
  readonly revision: EntitlementsRevisionId;
}
export interface EntitlementsCapabilityGrant {
  readonly company_id: EntitlementsCanonicalId;
  readonly product_id: EntitlementsProductId;
  readonly capability_id: EntitlementsCapabilityId;
  readonly state: EntitlementsGrantState;
  readonly source: EntitlementsGrantSource;
  readonly granted_at: string;
  readonly expires_at: string | null;
  readonly revision: EntitlementsRevisionId;
}
export interface EntitlementsPlanLimit {
  readonly company_id: EntitlementsCanonicalId;
  readonly product_id: EntitlementsProductId;
  readonly limit_key: string;
  readonly limit_value: number;
  readonly period: 'total' | 'daily' | 'monthly';
  readonly revision: EntitlementsRevisionId;
}
export interface EntitlementsMemberProductGrant {
  readonly company_id: EntitlementsCanonicalId;
  readonly subject_id: EntitlementsSubjectId;
  readonly product_id: EntitlementsProductId;
  readonly state: 'member_granted' | 'member_revoked';
  readonly source: 'operator' | 'migration' | 'bundled';
  readonly granted_by: EntitlementsSubjectId;
  readonly granted_at: string;
  readonly revoked_at: string | null;
  readonly revision: EntitlementsRevisionId;
}
export interface EntitlementsEntitlementSnapshot {
  readonly company_id: EntitlementsCanonicalId;
  readonly revision: EntitlementsRevisionId;
  readonly generated_at: string;
  readonly products: readonly EntitlementsProductGrant[];
  readonly member_grants: readonly EntitlementsMemberProductGrant[];
  readonly capabilities: readonly EntitlementsCapabilityGrant[];
  readonly limits: readonly EntitlementsPlanLimit[];
}
export interface EntitlementsEntitlementDecision {
  readonly company_id: EntitlementsCanonicalId;
  readonly product_id: EntitlementsProductId;
  readonly capability_id: string | null;
  readonly entitled: boolean;
  readonly reason_code: EntitlementsReasonCode;
  readonly revision: EntitlementsRevisionId;
  readonly decided_at: string;
}
export interface Entitlements {
  readonly schema_version: 'ottili.entitlements/v2';
  readonly snapshot: EntitlementsEntitlementSnapshot;
}

// ---------------------------------------------------------------- envelope.v1.schema.json
export interface EnvelopeEnvelopeMeta {
  readonly contract_version: string;
  readonly contract_id?: string | null;
  readonly request_id: EnvelopeOpaqueId;
  readonly trace_id: EnvelopeOpaqueId;
  readonly revision?: string | null;
  readonly next_cursor?: string | null;
  readonly has_more?: boolean | null;
}
export type EnvelopeOpaqueId = string;
export interface Envelope {
  readonly schema_version: 'ottili.envelope/v1';
  readonly data:
    | Readonly<Record<string, unknown>>
    | readonly unknown[]
    | string
    | number
    | boolean
    | null;
  readonly meta: EnvelopeEnvelopeMeta;
}

// ---------------------------------------------------------------- event.v1.schema.json
export type EventEventType = string;
export type EventClassification =
  | 'public'
  | 'operational'
  | 'business_contact'
  | 'customer_content'
  | 'personal_data'
  | 'special_category'
  | 'company_confidential';
export interface EventEventResource {
  readonly type: string;
  readonly id: string;
  readonly revision?: string | null;
}
export interface EventEvent {
  readonly event_id: string;
  readonly event_type: EventEventType;
  readonly occurred_at: string;
  readonly recorded_at: string;
  readonly producer: string;
  readonly company_id: string;
  readonly product_id?: string | null;
  readonly actor: Readonly<Record<string, unknown>>;
  readonly resource: EventEventResource;
  readonly correlation_id: string;
  readonly causation_id?: string | null;
  readonly contract_version: string;
  readonly classification: readonly EventClassification[];
  readonly payload: Readonly<Record<string, unknown>>;
  readonly source_revision?: string | null;
  readonly payload_digest?: string | null;
  readonly retention_class?: EventRetentionClass | null;
}
export interface EventOutboxRecord {
  readonly schema_version: 'ottili.outbox-record/v1';
  readonly outbox_id: string;
  readonly company_id: string;
  readonly event_id: string;
  readonly event_type: EventEventType;
  readonly partition_key: string;
  readonly state: 'pending' | 'dispatched' | 'failed' | 'dead_letter';
  readonly attempts: number;
  readonly created_at: string;
  readonly dispatched_at?: string | null;
  readonly payload_digest: string;
  readonly last_error_code?: string | null;
  readonly available_at?: string | null;
  readonly dispatch_lease_expires_at?: string | null;
  readonly dispatch_fence?: number | null;
}
export interface EventJobRecordProgressShape {
  readonly completed: number;
  readonly total: number | null;
  readonly message_key?: string | null;
}
export interface EventJobRecordArtifactsItem {
  readonly kind: 'file' | 'report' | 'receipt' | 'audit' | 'event' | 'log';
  readonly ref: string;
  readonly digest?: string | null;
}
export interface EventJobRecordCancellationShape {
  readonly requested_at: string;
  readonly requested_by: Readonly<Record<string, unknown>>;
  readonly reason_code:
    | 'operator_request'
    | 'deadline_exceeded'
    | 'company_deleted'
    | 'policy_denied'
    | 'superseded';
  readonly acknowledged_at?: string | null;
}
export interface EventJobRecord {
  readonly schema_version: 'ottili.job-record/v1';
  readonly job_id: string;
  readonly job_type: string;
  readonly company_id: string;
  readonly state:
    | 'queued'
    | 'leased'
    | 'running'
    | 'waiting'
    | 'succeeded'
    | 'failed'
    | 'dead_letter'
    | 'cancelled';
  readonly attempts: number;
  readonly max_attempts: number;
  readonly enqueued_at: string;
  readonly lease_expires_at?: string | null;
  readonly actor_chain: Readonly<Record<string, unknown>>;
  readonly terminal_outcome_code?: string | null;
  readonly trace_id: string;
  readonly product_id?: string | null;
  readonly idempotency_key?: string | null;
  readonly lease_fence?: number | null;
  readonly leased_by?: string | null;
  readonly deadline_at?: string | null;
  readonly started_at?: string | null;
  readonly finished_at?: string | null;
  readonly waiting_on?: string | null;
  readonly progress?: EventJobRecordProgressShape | null;
  readonly artifacts?: readonly EventJobRecordArtifactsItem[];
  readonly cancellation?: EventJobRecordCancellationShape | null;
}
export interface EventAuditRecordEvidenceItem {
  readonly kind: 'event' | 'job' | 'receipt' | 'artifact' | 'approval' | 'file';
  readonly ref: string;
  readonly digest?: string | null;
}
export interface EventAuditRecord {
  readonly schema_version: 'ottili.audit-record/v1';
  readonly audit_id: string;
  readonly occurred_at: string;
  readonly company_id: string;
  readonly actor_chain: Readonly<Record<string, unknown>>;
  readonly operation: string;
  readonly outcome: 'allow' | 'deny' | 'challenge' | 'approval_required' | 'error';
  readonly reason_code?: string | null;
  readonly policy_revision: string;
  readonly resource?: Readonly<Record<string, unknown>> | null;
  readonly classification: readonly EventClassification[];
  readonly trace_id: string;
  readonly category?:
    | 'mutation'
    | 'policy'
    | 'approval'
    | 'deployment'
    | 'extension'
    | 'legal'
    | 'rooke_integration'
    | 'security'
    | 'retention'
    | null;
  readonly correlation_id?: string | null;
  readonly idempotency_key?: string | null;
  readonly evidence?: readonly EventAuditRecordEvidenceItem[];
}
export type EventRetentionClass =
  | 'transient'
  | 'operational_90d'
  | 'operational_400d'
  | 'security_2y'
  | 'financial_10y'
  | 'legal_hold';
export type EventAdmittedEvent = EventEvent;
export interface EventInboxRecord {
  readonly schema_version: 'ottili.inbox-record/v1';
  readonly consumer: string;
  readonly company_id: string;
  readonly event_id: string;
  readonly event_type: EventEventType;
  readonly partition_key: string;
  readonly sequence: number;
  readonly state:
    | 'applied'
    | 'in_progress'
    | 'failed'
    | 'dead_letter'
    | 'skipped_duplicate'
    | 'skipped_out_of_order';
  readonly first_seen_at: string;
  readonly applied_at?: string | null;
  readonly attempts: number;
  readonly last_error_code?: string | null;
  readonly effect_digest?: string | null;
  readonly delivery_digest?: string | null;
}
export interface EventDeadLetterRecord {
  readonly schema_version: 'ottili.dead-letter/v1';
  readonly dead_letter_id: string;
  readonly company_id: string;
  readonly consumer: string;
  readonly event_id: string;
  readonly event_type: EventEventType;
  readonly reason_code:
    | 'handler_error'
    | 'poison_payload'
    | 'schema_unknown'
    | 'schema_incompatible'
    | 'effect_conflict'
    | 'attempts_exhausted'
    | 'tenant_mismatch'
    | 'retention_expired';
  readonly attempts: number;
  readonly failed_at: string;
  readonly owner: string;
  readonly classification: readonly EventClassification[];
  readonly last_error_detail?: string | null;
}
export interface EventRecoveryReceiptWindowShape {
  readonly from: string;
  readonly to: string;
}
export interface EventRecoveryReceipt {
  readonly schema_version: 'ottili.recovery-receipt/v1';
  readonly receipt_id: string;
  readonly kind:
    | 'replay'
    | 'dead_letter_drain'
    | 'backup_restore'
    | 'reconciliation'
    | 'retention_purge';
  readonly company_id: string;
  readonly started_at: string;
  readonly completed_at: string;
  readonly requested: number;
  readonly succeeded: number;
  readonly failed: number;
  readonly skipped: number;
  readonly operator: Readonly<Record<string, unknown>>;
  readonly evidence_digest: string;
  readonly window?: EventRecoveryReceiptWindowShape | null;
  readonly retention_gap?: boolean | null;
  readonly truncated?: boolean | null;
  readonly deferred?: number | null;
}
export interface EventAuditReceiptRedactionsItem {
  readonly pointer: string;
  readonly data_class:
    | 'secret'
    | 'personal_data'
    | 'special_category'
    | 'customer_content'
    | 'company_confidential';
  readonly mechanism: 'removed' | 'masked' | 'hashed_reference' | 'tokenized';
  readonly reference?: string | null;
}
export interface EventAuditReceipt {
  readonly schema_version: 'ottili.audit-receipt/v1';
  readonly record: EventAuditRecord;
  readonly chain_index: number;
  readonly prev_receipt_hash: string | null;
  readonly content_digest: string;
  readonly receipt_hash: string;
  readonly sealed_at: string;
  readonly redactions?: readonly EventAuditReceiptRedactionsItem[];
}
export interface Event {
  readonly schema_version: 'ottili.event/v1';
  readonly event: EventEvent;
}

// ---------------------------------------------------------------- extensions.v2.schema.json
export type ExtensionsTimestamp = string;
export type ExtensionsDigest = string;
export type ExtensionsId = string;
export type ExtensionsRevision = string;
export type ExtensionsPublisherId = string;
export type ExtensionsAppId = string;
export type ExtensionsSemver = string;
export type ExtensionsPermission = string;
export type ExtensionsHttpsOrigin = string;
export type ExtensionsOwnerId = string;
export interface ExtensionsPublisherKey {
  readonly key_id: string;
  readonly publisher_id: ExtensionsPublisherId;
  readonly algorithm: 'ed25519';
  readonly public_key: string;
  readonly state: 'active' | 'rotating' | 'revoked';
  readonly not_before: ExtensionsTimestamp;
  readonly not_after?: string | null;
  readonly revoked_at?: string | null;
  readonly revocation_reason?:
    | 'compromise'
    | 'rotation_completed'
    | 'publisher_suspended'
    | 'agreement_terminated'
    | 'advisory_remediation'
    | null;
  readonly created_at: ExtensionsTimestamp;
}
export type ExtensionsContributionType =
  | 'route'
  | 'navigation'
  | 'command'
  | 'action'
  | 'ai_tool'
  | 'widget'
  | 'record_section'
  | 'custom_field'
  | 'report'
  | 'flow_node'
  | 'file_view'
  | 'data_adapter'
  | 'webhook';
export type ExtensionsContributionOwner =
  | 'foundation_registry'
  | 'action_registry'
  | 'product_app_registry'
  | 'flows_node_registry'
  | 'files_registry'
  | 'data_lifecycle_registry'
  | 'developer_platform_registry';
export interface ExtensionsContribution {
  readonly contribution_id: string;
  readonly type: ExtensionsContributionType;
  readonly owner: ExtensionsContributionOwner;
  readonly handler_key: string;
  readonly spec_digest: ExtensionsDigest;
  readonly required_permissions?: readonly ExtensionsPermission[];
}
export type ExtensionsInstallationState =
  | 'submitted'
  | 'automated_review'
  | 'human_review'
  | 'approved'
  | 'signed'
  | 'install_pending'
  | 'installed_disabled'
  | 'enable_pending'
  | 'enabled'
  | 'update_pending'
  | 'rollback_pending'
  | 'suspend_pending'
  | 'suspended'
  | 'reinstatement_review'
  | 'uninstall_pending'
  | 'data_export_or_retention'
  | 'uninstalled'
  | 'emergency_suspended';
export interface ExtensionsInstallation {
  readonly installation_id: ExtensionsId;
  readonly company_id: ExtensionsId;
  readonly app_id: ExtensionsAppId;
  readonly app_version: ExtensionsSemver;
  readonly publisher_id: ExtensionsPublisherId;
  readonly trust_tier: 'first_party' | 'verified_partner' | 'third_party';
  readonly state: ExtensionsInstallationState;
  readonly manifest_digest: ExtensionsDigest;
  readonly bundle_digest: ExtensionsDigest;
  readonly key_id: string;
  readonly active_revision_id?: string | null;
  readonly previous_revision_id?: string | null;
  readonly suspension_reason?:
    | 'key_revoked'
    | 'publisher_suspended'
    | 'bundle_suspended'
    | 'advisory_deadline_missed'
    | 'advisory_emergency'
    | 'operator_emergency'
    | 'reinstated'
    | null;
  readonly revision: ExtensionsRevision;
  readonly created_at: ExtensionsTimestamp;
  readonly updated_at: ExtensionsTimestamp;
}
export interface ExtensionsTransitionRequest {
  readonly installation_id: ExtensionsId;
  readonly to_state: ExtensionsInstallationState;
  readonly expected_revision: ExtensionsRevision;
  readonly actor: ExtensionsActor;
  readonly policy: string;
  readonly idempotency_key: string;
  readonly timeout_ms: number;
  readonly compensation?: string | null;
  readonly consent_id?: string | null;
  readonly reason?: string | null;
}
export interface ExtensionsActor {
  readonly kind: 'company_admin' | 'publisher' | 'reviewer' | 'operator' | 'system';
  readonly subject_id: string;
  readonly authority: string;
  readonly operator_context_id?: string | null;
}
export interface ExtensionsTransitionReceipt {
  readonly receipt_id: ExtensionsId;
  readonly installation_id: ExtensionsId;
  readonly company_id: ExtensionsId;
  readonly from_state: ExtensionsInstallationState;
  readonly to_state: ExtensionsInstallationState;
  readonly idempotency_key: string;
  readonly outcome: 'committed' | 'compensated' | 'refused' | 'timed_out';
  readonly reason_code?: string | null;
  readonly revision_before: ExtensionsRevision;
  readonly revision_after: ExtensionsRevision;
  readonly contributions_registered?: number;
  readonly contributions_compensated?: number;
  readonly digest: ExtensionsDigest;
  readonly at: ExtensionsTimestamp;
}
export interface ExtensionsPermissionGrant {
  readonly grant_id: ExtensionsId;
  readonly installation_id: ExtensionsId;
  readonly company_id: ExtensionsId;
  readonly requested: readonly ExtensionsPermission[];
  readonly granted: readonly ExtensionsPermission[];
  readonly consent_id: string;
  readonly state: 'active' | 'superseded' | 'revoked';
  readonly granted_at: ExtensionsTimestamp;
  readonly revoked_at?: string | null;
}
export interface ExtensionsConsentEvidence {
  readonly consent_id: string;
  readonly company_id: ExtensionsId;
  readonly app_id: ExtensionsAppId;
  readonly app_version: ExtensionsSemver;
  readonly manifest_digest: ExtensionsDigest;
  readonly permissions_digest: ExtensionsDigest;
  readonly disclosure_digest: ExtensionsDigest;
  readonly policy_revision: ExtensionsRevision;
  readonly actor: ExtensionsActor;
  readonly accepted_at: ExtensionsTimestamp;
  readonly digest: ExtensionsDigest;
}
export interface ExtensionsScopeChange {
  readonly expanded: readonly ExtensionsPermission[];
  readonly narrowed: readonly ExtensionsPermission[];
  readonly requires_reconsent: boolean;
  readonly effective_immediately: readonly ExtensionsPermission[];
}
export interface ExtensionsBridgeMessage {
  readonly protocol: 'ottili.extension.bridge/v2';
  readonly kind: 'request' | 'response' | 'event' | 'ping';
  readonly correlation_id: string;
  readonly installation_id: ExtensionsId;
  readonly method?: string | null;
  readonly payload: Readonly<Record<string, unknown>>;
}
export interface ExtensionsBridgeSession {
  readonly session_id: ExtensionsId;
  readonly installation_id: ExtensionsId;
  readonly company_id: ExtensionsId;
  readonly frame_origin: ExtensionsHttpsOrigin;
  readonly csp: string;
  readonly max_message_bytes: number;
  readonly max_messages_per_minute: number;
  readonly state: 'open' | 'terminated';
  readonly termination_reason?:
    | 'unresponsive'
    | 'rate_exceeded'
    | 'size_exceeded'
    | 'protocol_violation'
    | 'installation_disabled'
    | 'closed_by_host'
    | null;
  readonly opened_at: ExtensionsTimestamp;
  readonly terminated_at?: string | null;
}
export interface ExtensionsEgressDecision {
  readonly allowed: boolean;
  readonly reason_code:
    | 'allowed'
    | 'origin_not_declared'
    | 'scheme_not_https'
    | 'destination_unparseable'
    | 'installation_not_enabled'
    | 'managed_runtime_disabled';
  readonly destination: string;
}
export interface ExtensionsRetentionReceipt {
  readonly receipt_id: ExtensionsId;
  readonly installation_id: ExtensionsId;
  readonly company_id: ExtensionsId;
  readonly data_class: string;
  readonly policy:
    | 'delete_immediately'
    | 'delete_after_30d'
    | 'delete_after_90d'
    | 'retain_legal_hold';
  readonly outcome: 'exported' | 'deleted' | 'deferred_to_expiry' | 'held' | 'failed';
  readonly export_digest?: string | null;
  readonly delete_after?: string | null;
  readonly hold_id?: string | null;
  readonly record_count?: number | null;
  readonly at: ExtensionsTimestamp;
}
export interface ExtensionsRuntimeProfile {
  readonly cross_origin_iframe: boolean;
  readonly https_webhook: boolean;
  readonly managed_code: boolean;
  readonly evidence: string | null;
}
export interface ExtensionsAdmissionVerdict {
  readonly admitted: boolean;
  readonly reason_code:
    | 'admitted'
    | 'forged_same_origin_mount'
    | 'manifest_invalid'
    | 'unknown_publisher'
    | 'unknown_key'
    | 'key_not_yet_valid'
    | 'key_expired'
    | 'key_revoked'
    | 'publisher_suspended'
    | 'bundle_suspended'
    | 'signature_invalid'
    | 'manifest_digest_mismatch'
    | 'bundle_digest_mismatch'
    | 'incompatible_platform'
    | 'contribution_unknown_type'
    | 'contribution_handler_missing'
    | 'high_risk_permission_unreviewed'
    | 'managed_runtime_disabled';
  readonly findings: readonly ExtensionsFinding[];
}
export interface ExtensionsFinding {
  readonly code: string;
  readonly path: string;
  readonly detail: string;
}
export interface Extensions {
  readonly schema_version: 'ottili.extension/v2';
  readonly installation: ExtensionsInstallation;
}

// ---------------------------------------------------------------- files-export.v2.schema.json
export type FilesExportTimestamp = string;
export type FilesExportDigest = string;
export type FilesExportId = string;
export type FilesExportExportState = 'requested' | 'building' | 'ready' | 'failed' | 'expired';
export interface FilesExportExportFileRef {
  readonly file_id: FilesExportId;
  readonly version: number;
  readonly digest: FilesExportDigest;
  readonly byte_size: number;
  readonly media_type: string;
  readonly name?: string | null;
  readonly company_id?: FilesExportId;
}
export interface FilesExportExportRecordGrant {
  readonly grant_id: FilesExportId;
  readonly file_id: string;
  readonly version: number;
  readonly issued_at: FilesExportTimestamp;
  readonly expires_at: FilesExportTimestamp;
  readonly single_use: boolean;
}
export interface FilesExportExportRecord {
  readonly export_id: FilesExportId;
  readonly case_id: string;
  readonly company_id: FilesExportId;
  readonly state: FilesExportExportState;
  readonly requested_by: FilesExportId;
  readonly requested_at: FilesExportTimestamp;
  readonly expires_at?: string | null;
  readonly files: readonly FilesExportExportFileRef[];
  readonly total_byte_size: number;
  readonly manifest_digest: FilesExportDigest;
  readonly failure_reason?: string | null;
  readonly grant: FilesExportExportRecordGrant;
}
export interface FilesExport {
  readonly schema_version: 'ottili.files-export/v2';
  readonly export: FilesExportExportRecord;
}

// ---------------------------------------------------------------- files-links.v2.schema.json
export type FilesLinksTimestamp = string;
export type FilesLinksId = string;
export type FilesLinksLinkState = 'active' | 'redeemed' | 'expired' | 'revoked';
export interface FilesLinksLinkRecord {
  readonly link_id: FilesLinksId;
  readonly file_id: string;
  readonly company_id: FilesLinksId;
  readonly version: number;
  readonly token: string;
  readonly state: FilesLinksLinkState;
  readonly created_by: FilesLinksId;
  readonly created_at: FilesLinksTimestamp;
  readonly expires_at: FilesLinksTimestamp;
  readonly single_use: boolean;
  readonly max_redeems: number;
  readonly redeem_count: number;
  readonly label?: string | null;
  readonly password_hash?: string | null;
  readonly revoked_by?: string | null;
  readonly revoked_at?: unknown;
  readonly product_id?: string | null;
  readonly note?: string | null;
}
export interface FilesLinks {
  readonly schema_version: 'ottili.files-links/v2';
  readonly link: FilesLinksLinkRecord;
}

// ---------------------------------------------------------------- files-quota.v2.schema.json
export type FilesQuotaTimestamp = string;
export type FilesQuotaId = string;
export type FilesQuotaQuotaState = 'ok' | 'hard';
export interface FilesQuotaQuotaRecord {
  readonly company_id: FilesQuotaId;
  readonly soft_limit_bytes: number;
  readonly hard_limit_bytes: number;
  readonly used_bytes: number;
  readonly state: FilesQuotaQuotaState;
  readonly updated_at: FilesQuotaTimestamp;
  readonly overage_bytes?: number;
}
export interface FilesQuota {
  readonly schema_version: 'ottili.files-quota/v2';
  readonly quota: FilesQuotaQuotaRecord;
}

// ---------------------------------------------------------------- files-retention.v2.schema.json
export type FilesRetentionTimestamp = string;
export type FilesRetentionId = string;
export type FilesRetentionRetentionClass = 'standard' | 'worm_legal' | 'worm_hold';
export interface FilesRetentionRetentionPolicy {
  readonly retention_class: FilesRetentionRetentionClass;
  readonly retained_until: FilesRetentionTimestamp;
  readonly legal_basis?: string | null;
  readonly case_id?: string | null;
}
export interface FilesRetentionLegalHold {
  readonly hold_id: FilesRetentionId;
  readonly company_id: FilesRetentionId;
  readonly file_id: string;
  readonly case_id: string | null;
  readonly placed_by: FilesRetentionId;
  readonly placed_at: FilesRetentionTimestamp;
  readonly released_by?: string | null;
  readonly released_at?: unknown;
  readonly reason?: string | null;
  readonly active: boolean;
}
export interface FilesRetentionRetentionRecord {
  readonly file_id: string;
  readonly company_id: FilesRetentionId;
  readonly policy: FilesRetentionRetentionPolicy;
  readonly previous_policy?: FilesRetentionRetentionPolicy | null;
  readonly holds: readonly FilesRetentionLegalHoldFilesV2[];
  readonly effective_retained_until: FilesRetentionTimestamp;
  readonly immutable?: boolean;
}
export interface FilesRetention {
  readonly schema_version: 'ottili.files-retention/v2';
  readonly retention: FilesRetentionRetentionRecord;
}

// ---------------------------------------------------------------- files-sdk.v2.schema.json
export type FilesSdkStoreKind = 'filesystem' | 'memory';
export interface FilesSdkBackendRecord {
  readonly store_kind: FilesSdkStoreKind;
  readonly root: string;
  readonly persistent: boolean;
  readonly supports_worm: boolean;
  readonly supports_retention: boolean;
  readonly store_id?: string | null;
  readonly read_only?: boolean;
}
export interface FilesSdk {
  readonly schema_version: 'ottili.files-sdk/v2';
  readonly backend: FilesSdkBackendRecord;
}

// ---------------------------------------------------------------- files.v2.schema.json
export type FilesTimestamp = string;
export type FilesDigest = string;
export type FilesId = string;
export type FilesRevision = string;
export type FilesOwnerId = string;
export type FilesMediaType = string;
export interface FilesObjectRef {
  readonly store_id: string;
  readonly key: string;
  readonly byte_size: number;
  readonly storage_class?: 'standard' | 'infrequent' | 'archive';
}
export type FilesScanState = 'pending' | 'scanning' | 'clean' | 'infected' | 'failed' | 'skipped';
export interface FilesScanResult {
  readonly state: FilesScanState;
  readonly scanner: string;
  readonly scanner_version: string;
  readonly decided_at: FilesTimestamp;
  readonly signature?: string | null;
  readonly reason?: string | null;
}
export type FilesUploadState = 'initiated' | 'uploading' | 'completed' | 'aborted' | 'expired';
export interface FilesUploadSession {
  readonly session_id: FilesId;
  readonly file_id: FilesId;
  readonly company_id: FilesId;
  readonly state: FilesUploadState;
  readonly declared_media_type: FilesMediaType;
  readonly declared_byte_size: number;
  readonly object: FilesObjectRef;
  readonly created_by: FilesId;
  readonly created_at: FilesTimestamp;
  readonly expires_at: FilesTimestamp;
  readonly completed_version?: string | null;
  readonly abort_reason?: string | null;
}
export interface FilesFileVersion {
  readonly version: number;
  readonly digest: FilesDigest;
  readonly byte_size: number;
  readonly media_type: FilesMediaType;
  readonly object: FilesObjectRef;
  readonly scan: FilesScanResult;
  readonly created_by: FilesId;
  readonly created_at: FilesTimestamp;
  readonly quarantined_at?: string | null;
  readonly released_at?: string | null;
}
export interface FilesAclSubject {
  readonly kind: 'actor' | 'company' | 'role' | 'product' | 'service';
  readonly id: string;
}
export interface FilesAclGrant {
  readonly subject: FilesAclSubject;
  readonly permissions: readonly (
    | 'read'
    | 'download'
    | 'write'
    | 'delete'
    | 'share'
    | 'administer'
  )[];
  readonly granted_by: FilesId;
  readonly granted_at: FilesTimestamp;
  readonly expires_at?: string | null;
}
export interface FilesRelation {
  readonly product_id: string;
  readonly subject_type: string;
  readonly subject_id: string;
  readonly relation: string;
  readonly created_at: FilesTimestamp;
}
export type FilesPreviewState = 'none' | 'pending' | 'ready' | 'unsupported' | 'failed';
export interface FilesPreview {
  readonly state: FilesPreviewState;
  readonly media_type?: string | null;
  readonly object?: null | FilesObjectRef;
  readonly width?: number | null;
  readonly height?: number | null;
  readonly generated_at?: string | null;
}
export interface FilesRetentionPolicy {
  readonly mode: 'indefinite' | 'days_after_creation' | 'days_after_last_access';
  readonly days?: number | null;
  readonly delete_at?: string | null;
}
export interface FilesRetentionLegalHoldFilesV2 {
  readonly held: boolean;
  readonly case_id?: string | null;
  readonly placed_by?: string | null;
  readonly placed_at?: string | null;
  readonly reason?: string | null;
}
export interface FilesRetentionFilesV2 {
  readonly policy: FilesRetentionPolicy;
  readonly legal_hold: FilesRetentionLegalHoldFilesV2;
}
export type FilesFileState = 'draft' | 'available' | 'quarantined' | 'deleted' | 'purged';
export interface FilesFileRecord {
  readonly file_id: FilesId;
  readonly company_id: FilesId;
  readonly state: FilesFileState;
  readonly name: string;
  readonly current_version: number | null;
  readonly versions: readonly FilesFileVersion[];
  readonly acl: readonly FilesAclGrant[];
  readonly relations: readonly FilesRelation[];
  readonly preview: FilesPreview;
  readonly retention: FilesRetentionFilesV2;
  readonly created_by: FilesId;
  readonly created_at: FilesTimestamp;
  readonly updated_at: FilesTimestamp;
  readonly deleted_at?: string | null;
  readonly revision: FilesRevision;
}
export interface FilesDownloadGrant {
  readonly grant_id: FilesId;
  readonly file_id: FilesId;
  readonly company_id: FilesId;
  readonly version: number;
  readonly subject_id: FilesId;
  readonly nonce: string;
  readonly issued_at: FilesTimestamp;
  readonly expires_at: FilesTimestamp;
  readonly single_use: boolean;
  readonly digest: FilesDigest;
  readonly redeemed_at?: string | null;
}
export interface FilesContribution {
  readonly product_id: string;
  readonly subject_type: string;
  readonly max_versions: number;
  readonly max_byte_size?: number | null;
  readonly allowed_media_types: readonly string[];
  readonly owner: FilesOwnerId;
  readonly retention_default?: null | FilesRetentionFilesV2;
}
export interface Files {
  readonly schema_version: 'ottili.files/v2';
  readonly file: FilesFileRecord;
}

// ---------------------------------------------------------------- flows.v2.schema.json
export type FlowsTimestamp = string;
export type FlowsDigest = string;
export type FlowsId = string;
export type FlowsRevision = string;
export type FlowsOwnerId = string;
export type FlowsNodeKey = string;
export type FlowsPortName = string;
export type FlowsPortType =
  | 'string'
  | 'integer'
  | 'number'
  | 'boolean'
  | 'json'
  | 'file_ref'
  | 'record_ref'
  | 'secret_ref'
  | 'list'
  | 'void';
export interface FlowsPort {
  readonly name: FlowsPortName;
  readonly type: FlowsPortType;
  readonly item_type?: null | FlowsPortType;
  readonly required: boolean;
  readonly title_key?: string | null;
}
export type FlowsNodeKind =
  | 'trigger'
  | 'action'
  | 'condition'
  | 'loop'
  | 'wait'
  | 'approval'
  | 'compensation'
  | 'product'
  | 'terminal';
export interface FlowsCompensation {
  readonly strategy: 'none' | 'action' | 'product_handler' | 'manual';
  readonly action_id?: string | null;
  readonly handler_key?: string | null;
  readonly endpoint_path?: string | null;
  readonly secret_ref?: string | null;
  readonly note_key?: string | null;
}
export interface FlowsExecutionTarget {
  readonly kind: 'product_endpoint' | 'worker_queue';
  readonly url?: string | null;
  readonly method?: 'POST' | 'PUT' | null;
  readonly secret_ref?: string | null;
  readonly job_type?: string | null;
  readonly queue?: string | null;
  readonly lease_seconds?: number | null;
  readonly max_attempts?: number | null;
}
export interface FlowsRetryPolicy {
  readonly max_attempts: number;
  readonly backoff: 'none' | 'fixed' | 'exponential';
  readonly initial_delay_seconds: number;
  readonly max_delay_seconds?: number | null;
  readonly retry_on?: readonly (
    | 'timeout'
    | 'dependency_unavailable'
    | 'dependency_degraded'
    | 'rate_limited'
    | 'conflict'
  )[];
}
export interface FlowsNodeDefinitionConfigItem {
  readonly name: FlowsPortName;
  readonly value: boolean | number | number | string | null;
}
export interface FlowsNodeDefinitionPositionAlt2 {
  readonly x: number;
  readonly y: number;
}
export interface FlowsNodeDefinition {
  readonly key: FlowsNodeKey;
  readonly kind: FlowsNodeKind;
  readonly type_id: string;
  readonly title_key?: string | null;
  readonly inputs: readonly FlowsPort[];
  readonly outputs: readonly FlowsPort[];
  readonly config?: readonly FlowsNodeDefinitionConfigItem[];
  readonly connection_ref?: string | null;
  readonly retry?: null | FlowsRetryPolicy;
  readonly timeout_seconds?: number | null;
  readonly compensation: FlowsCompensation;
  readonly position?: null | FlowsNodeDefinitionPositionAlt2;
}
export interface FlowsConnection {
  readonly from_node: FlowsNodeKey;
  readonly from_port: FlowsPortName;
  readonly to_node: FlowsNodeKey;
  readonly to_port: FlowsPortName;
  readonly condition_value?: string | null;
}
export interface FlowsSchedule {
  readonly kind: 'manual' | 'cron' | 'interval' | 'event';
  readonly enabled: boolean;
  readonly cron?: string | null;
  readonly timezone?: string | null;
  readonly interval_seconds?: number | null;
  readonly event_type?: string | null;
  readonly max_concurrent_runs?: number;
}
export interface FlowsFlowDefinition {
  readonly flow_id: FlowsId;
  readonly version: number;
  readonly company_id: FlowsId;
  readonly owner: FlowsOwnerId;
  readonly product_id?: string | null;
  readonly name: string;
  readonly state: 'draft' | 'published' | 'archived';
  readonly nodes: readonly FlowsNodeDefinition[];
  readonly connections: readonly FlowsConnection[];
  readonly schedule: FlowsSchedule;
  readonly created_by: FlowsId;
  readonly created_at: FlowsTimestamp;
  readonly published_at?: string | null;
  readonly content_digest: FlowsDigest;
  readonly revision: FlowsRevision;
}
export type FlowsRunState =
  | 'pending'
  | 'running'
  | 'waiting'
  | 'suspended'
  | 'compensating'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'timed_out';
export type FlowsNodeRunState =
  | 'pending'
  | 'running'
  | 'succeeded'
  | 'failed'
  | 'skipped'
  | 'compensated'
  | 'compensation_failed'
  | 'cancelled'
  | 'timed_out';
export interface FlowsNodeRun {
  readonly node_key: FlowsNodeKey;
  readonly state: FlowsNodeRunState;
  readonly attempt: number;
  readonly started_at: FlowsTimestamp;
  readonly finished_at?: string | null;
  readonly output_digest?: null | FlowsDigest;
  readonly approval_request_id?: string | null;
  readonly action_receipt_id?: string | null;
  readonly reason_code?: string | null;
  readonly error_detail?: string | null;
}
export interface FlowsFlowRun {
  readonly run_id: FlowsId;
  readonly flow_id: FlowsId;
  readonly flow_version: number;
  readonly company_id: FlowsId;
  readonly state: FlowsRunState;
  readonly trigger: 'manual' | 'schedule' | 'event' | 'api' | 'replay';
  readonly started_by: FlowsId;
  readonly started_at: FlowsTimestamp;
  readonly finished_at?: string | null;
  readonly node_runs: readonly FlowsNodeRun[];
  readonly idempotency_key: string;
  readonly replay_of?: string | null;
  readonly deadline_at?: string | null;
  readonly cancel_reason?: string | null;
  readonly revision: FlowsRevision;
}
export interface FlowsNodeTypeRegistrationEntitlementShape {
  readonly product_id: string;
  readonly entitlement_key?: string | null;
}
export interface FlowsNodeTypeRegistration {
  readonly type_id: string;
  readonly owner: FlowsOwnerId;
  readonly product_id?: string | null;
  readonly kind: FlowsNodeKind;
  readonly title_key?: string | null;
  readonly inputs: readonly FlowsPort[];
  readonly outputs: readonly FlowsPort[];
  readonly policy_action: string;
  readonly required_scopes?: readonly string[];
  readonly requires_connection_provider?: string | null;
  readonly compensation: FlowsCompensation;
  readonly version?: string | null;
  readonly input_schema?: Readonly<Record<string, unknown>> | null;
  readonly output_schema?: Readonly<Record<string, unknown>> | null;
  readonly timeout_seconds?: number | null;
  readonly retry?: null | FlowsRetryPolicy;
  readonly requires_idempotency?: boolean | null;
  readonly execution_target?: null | FlowsExecutionTarget;
  readonly entitlement?: FlowsNodeTypeRegistrationEntitlementShape | null;
  readonly node_type_namespace?: string | null;
  readonly revision: FlowsRevision;
}
export interface FlowsValidationFinding {
  readonly code:
    | 'unknown_node_type'
    | 'port_missing'
    | 'port_type_mismatch'
    | 'required_input_unconnected'
    | 'unknown_node_reference'
    | 'cycle_detected'
    | 'no_trigger'
    | 'multiple_triggers'
    | 'credential_in_config'
    | 'connection_provider_mismatch'
    | 'compensation_undeclared'
    | 'schedule_invalid'
    | 'permission_missing';
  readonly node_key?: string | null;
  readonly port_name?: string | null;
  readonly detail: string;
}
export interface Flows {
  readonly schema_version: 'ottili.flows/v2';
  readonly definition: FlowsFlowDefinition;
}

// ---------------------------------------------------------------- foundation-conformance.v2.schema.json
export type FoundationConformanceDigest = string;
export type FoundationConformanceTimestamp = string;
export type FoundationConformanceMeasurementState = 'MEASURED' | 'NOT_RUN' | 'BLOCKED';
export interface FoundationConformanceBrowserEnvironment {
  readonly engine: 'chromium' | 'firefox' | 'webkit';
  readonly engine_version: string;
  readonly platform:
    | 'linux-x86_64'
    | 'linux-arm64'
    | 'darwin-arm64'
    | 'darwin-x86_64'
    | 'win32-x86_64';
  readonly viewport_width: number;
  readonly viewport_height: number;
  readonly device_pixel_ratio: number;
  readonly color_scheme: 'light' | 'dark';
  readonly reduced_motion: boolean;
  readonly font_stack_digest: FoundationConformanceDigest;
}
export interface FoundationConformanceAxeViolation {
  readonly rule_id: string;
  readonly impact: 'minor' | 'moderate' | 'serious' | 'critical';
  readonly nodes: number;
  readonly help: string;
}
export interface FoundationConformanceAccessibilityResult {
  readonly fixture_id: string;
  readonly engine: 'axe-core';
  readonly engine_version: string;
  readonly rules_run: number;
  readonly violations: readonly FoundationConformanceAxeViolation[];
  readonly incomplete: number;
  readonly environment: FoundationConformanceBrowserEnvironment;
}
export interface FoundationConformanceKeyboardStep {
  readonly chord: string;
  readonly expected_focus: string;
  readonly actual_focus: string;
}
export interface FoundationConformanceKeyboardTrace {
  readonly fixture_id: string;
  readonly steps: readonly FoundationConformanceKeyboardStep[];
  readonly trapped: boolean;
  readonly restored_to: string | null;
}
export interface FoundationConformanceVisualBaseline {
  readonly fixture_id: string;
  readonly image_digest: FoundationConformanceDigest;
  readonly width: number;
  readonly height: number;
  readonly environment: FoundationConformanceBrowserEnvironment;
  readonly approved_at: FoundationConformanceTimestamp;
  readonly approved_note?: string;
}
export interface FoundationConformanceVisualComparison {
  readonly fixture_id: string;
  readonly baseline_digest: FoundationConformanceDigest;
  readonly candidate_digest: FoundationConformanceDigest;
  readonly differing_pixels: number;
  readonly total_pixels: number;
  readonly verdict: 'identical' | 'changed' | 'environment_mismatch';
}
export interface FoundationConformanceBundleMeasurement {
  readonly entry: string;
  readonly production_build: boolean;
  readonly raw_bytes: number;
  readonly gzip_bytes: number;
  readonly budget_gzip_bytes: number;
  readonly verdict: 'within_budget' | 'over_budget' | 'not_measured';
}
export interface FoundationConformanceRenderBudget {
  readonly fixture_id: string;
  readonly rows_total: number;
  readonly rows_rendered: number;
  readonly first_paint_ms: number;
  readonly scroll_frame_p95_ms: number;
  readonly budget_ms: number;
  readonly verdict: 'within_budget' | 'over_budget' | 'not_measured';
}
export interface FoundationConformanceTuiEnvironment {
  readonly platform:
    | 'linux-x86_64'
    | 'linux-arm64'
    | 'darwin-arm64'
    | 'darwin-x86_64'
    | 'win32-x86_64';
  readonly kernel: string;
  readonly terminal: string;
  readonly columns: number;
  readonly rows: number;
  readonly renderer_revision: string;
}
export interface FoundationConformanceLatencyDistribution {
  readonly samples: number;
  readonly p50_ms: number;
  readonly p95_ms: number;
  readonly p99_ms: number;
  readonly max_ms: number;
}
export interface FoundationConformanceTuiMeasurement {
  readonly measurement_id: string;
  readonly state: FoundationConformanceMeasurementState;
  readonly environment: FoundationConformanceTuiEnvironment;
  readonly input_latency: FoundationConformanceLatencyDistribution;
  readonly stream_lines: number;
  readonly stream_duration_ms: number;
  readonly backpressure_drops: number;
  readonly buffer_ceiling_lines?: number;
  readonly cancellation_honoured: boolean;
  readonly resize_correct: boolean;
  readonly unicode_correct: boolean;
  readonly raw_data_digest: FoundationConformanceDigest;
  readonly analysis_script_digest: FoundationConformanceDigest;
}
export interface FoundationConformanceRendererSpike {
  readonly platform:
    | 'linux-x86_64'
    | 'linux-arm64'
    | 'darwin-arm64'
    | 'darwin-x86_64'
    | 'win32-x86_64';
  readonly state: FoundationConformanceMeasurementState;
  readonly reason: string;
  readonly measurement_id?: string | null;
}
export interface FoundationConformanceConformanceRun {
  readonly run_id: string;
  readonly produced_at: FoundationConformanceTimestamp;
  readonly package_version: string;
  readonly accessibility: readonly FoundationConformanceAccessibilityResult[];
  readonly keyboard: readonly FoundationConformanceKeyboardTrace[];
  readonly visual: readonly FoundationConformanceVisualComparison[];
  readonly bundles: readonly FoundationConformanceBundleMeasurement[];
  readonly render: readonly FoundationConformanceRenderBudget[];
  readonly renderer_spikes: readonly FoundationConformanceRendererSpike[];
  readonly tui_measurements?: readonly FoundationConformanceTuiMeasurement[];
}
export interface FoundationConformance {
  readonly schema_version: 'ottili.foundation.conformance/v2';
  readonly run: FoundationConformanceConformanceRun;
}

// ---------------------------------------------------------------- foundation-customization.v2.schema.json
export type FoundationCustomizationCompanyId = string;
export type FoundationCustomizationActorId = string;
export type FoundationCustomizationRevision = string;
export type FoundationCustomizationDigest = string;
export type FoundationCustomizationTimestamp = string;
export type FoundationCustomizationSrgbHex = string;
export interface FoundationCustomizationSeedOverride {
  readonly ramp: string;
  readonly seed_srgb: FoundationCustomizationSrgbHex;
}
export interface FoundationCustomizationLayoutOverride {
  readonly slot:
    | 'navigation_variant'
    | 'navigation_order'
    | 'topbar_slots'
    | 'home_pattern'
    | 'density_default'
    | 'logo_url'
    | 'wordmark_key'
    | 'favicon_url'
    | 'support_url'
    | 'footer_links';
  readonly value: string;
}
export interface FoundationCustomizationCustomizationDraft {
  readonly draft_id: FoundationCustomizationRevision;
  readonly company_id: FoundationCustomizationCompanyId;
  readonly base_revision: FoundationCustomizationRevision;
  readonly theme_id: string;
  readonly seeds: readonly FoundationCustomizationSeedOverride[];
  readonly layout: readonly FoundationCustomizationLayoutOverride[];
  readonly created_by: FoundationCustomizationActorId;
  readonly created_at: FoundationCustomizationTimestamp;
  readonly content_digest: FoundationCustomizationDigest;
}
export interface FoundationCustomizationValidationFinding {
  readonly code:
    | 'ramp_not_reseedable'
    | 'ramp_unknown'
    | 'seed_unparseable'
    | 'contrast_below_floor'
    | 'focus_ring_indistinguishable'
    | 'layout_slot_unknown'
    | 'layout_value_rejected'
    | 'navigation_item_introduced'
    | 'navigation_item_hidden'
    | 'navigation_item_duplicated'
    | 'required_topbar_slot_removed'
    | 'topbar_slot_unknown'
    | 'base_revision_stale'
    | 'theme_unknown'
    | 'url_scheme_rejected'
    | 'message_key_unknown';
  readonly severity: 'blocking';
  readonly detail: string;
  readonly measured_ratio?: number | null;
  readonly required_ratio?: number | null;
}
export interface FoundationCustomizationValidationVerdict {
  readonly draft_digest: FoundationCustomizationDigest;
  readonly verdict: 'pass' | 'fail';
  readonly findings: readonly FoundationCustomizationValidationFinding[];
  readonly checked_pairs: number;
  readonly checked_at: FoundationCustomizationTimestamp;
}
export interface FoundationCustomizationPreviewRecord {
  readonly preview_id: FoundationCustomizationRevision;
  readonly draft_id: FoundationCustomizationRevision;
  readonly company_id: FoundationCustomizationCompanyId;
  readonly actor_id: FoundationCustomizationActorId;
  readonly draft_digest: FoundationCustomizationDigest;
  readonly issued_at: FoundationCustomizationTimestamp;
  readonly expires_at: FoundationCustomizationTimestamp;
}
export interface FoundationCustomizationPublication {
  readonly revision: FoundationCustomizationRevision;
  readonly company_id: FoundationCustomizationCompanyId;
  readonly draft_id: FoundationCustomizationRevision;
  readonly supersedes: string | null;
  readonly validation: FoundationCustomizationPassingVerdict;
  readonly published_by: FoundationCustomizationActorId;
  readonly published_at: FoundationCustomizationTimestamp;
  readonly content_digest: FoundationCustomizationDigest;
}
export type FoundationCustomizationPassingVerdict = FoundationCustomizationValidationVerdict;
export interface FoundationCustomizationRollback {
  readonly rollback_id: FoundationCustomizationRevision;
  readonly company_id: FoundationCustomizationCompanyId;
  readonly from_revision: FoundationCustomizationRevision;
  readonly to_revision: FoundationCustomizationRevision;
  readonly reason:
    | 'operator_request'
    | 'accessibility_regression'
    | 'brand_error'
    | 'incident'
    | 'legal_request';
  readonly performed_by: FoundationCustomizationActorId;
  readonly performed_at: FoundationCustomizationTimestamp;
}
export interface FoundationCustomizationCustomizationRecord {
  readonly company_id: FoundationCustomizationCompanyId;
  readonly current_revision: FoundationCustomizationRevision;
  readonly drafts?: readonly FoundationCustomizationCustomizationDraft[];
  readonly previews?: readonly FoundationCustomizationPreviewRecord[];
  readonly publications: readonly FoundationCustomizationPublication[];
  readonly rollbacks?: readonly FoundationCustomizationRollback[];
}
export interface FoundationCustomization {
  readonly schema_version: 'ottili.foundation.customization/v2';
  readonly record: FoundationCustomizationCustomizationRecord;
}

// ---------------------------------------------------------------- foundation-degraded-navigation.v1.schema.json
export type FoundationDegradedNavigationCanonicalId = string;
export type FoundationDegradedNavigationRevision = string;
export type FoundationDegradedNavigationDigest = string;
export type FoundationDegradedNavigationDottedId = string;
export type FoundationDegradedNavigationMessageKey = string;
export type FoundationDegradedNavigationKeyId = string;
export interface FoundationDegradedNavigationBinding {
  readonly actor_subject_hash: FoundationDegradedNavigationDigest;
  readonly company_id: FoundationDegradedNavigationCanonicalId;
  readonly product_id: FoundationDegradedNavigationDottedId;
  readonly issued_at: string;
  readonly expires_at: string;
  readonly key_id: FoundationDegradedNavigationKeyId;
  readonly registry_revision: FoundationDegradedNavigationRevision;
  readonly payload_digest: FoundationDegradedNavigationDigest;
}
export interface FoundationDegradedNavigationPayload {
  readonly product_label_key: FoundationDegradedNavigationMessageKey;
  readonly product_icon?: string | null;
  readonly navigation: readonly FoundationDegradedNavigationDegradedNavigationEntry[];
  readonly help_url?: string | null;
  readonly status_url?: string | null;
  readonly banner_key: FoundationDegradedNavigationMessageKey;
  readonly release_id: string;
}
export interface FoundationDegradedNavigationDegradedNavigationEntry {
  readonly id: FoundationDegradedNavigationDottedId;
  readonly label_key: FoundationDegradedNavigationMessageKey;
  readonly route: string;
  readonly icon?: string | null;
}
export interface FoundationDegradedNavigationSignature {
  readonly algorithm: 'hmac-sha256';
  readonly value: string;
}
export interface FoundationDegradedNavigationVerificationKey {
  readonly key_id: FoundationDegradedNavigationKeyId;
  readonly state: 'active' | 'verify_only' | 'revoked';
  readonly not_before: string;
  readonly not_after: string;
}
export interface FoundationDegradedNavigationVerificationSet {
  readonly schema_version: 'ottili.foundation.degraded-keys/v1';
  readonly revision: FoundationDegradedNavigationRevision;
  readonly keys: readonly FoundationDegradedNavigationVerificationKey[];
}
export interface FoundationDegradedNavigation {
  readonly schema_version: 'ottili.foundation.degraded-navigation/v1';
  readonly binding: FoundationDegradedNavigationBinding;
  readonly payload: FoundationDegradedNavigationPayload;
  readonly signature: FoundationDegradedNavigationSignature;
}

// ---------------------------------------------------------------- foundation-message-catalogue.v1.schema.json
export type FoundationMessageCatalogueMessageKey = string;
export type FoundationMessageCatalogueRevision = string;
export type FoundationMessageCatalogueLocale = string;
export type FoundationMessageCatalogueIcuMessage = string;
export interface FoundationMessageCatalogueCatalogueEntry {
  readonly key: FoundationMessageCatalogueMessageKey;
  readonly messages: Readonly<Record<string, unknown>>;
  readonly owner: string;
  readonly updated_at?: string;
}
export interface FoundationMessageCatalogue {
  readonly schema_version: 'ottili.foundation.message-catalogue/v1';
  readonly revision: FoundationMessageCatalogueRevision;
  readonly generated_at?: string;
  readonly supported_locales?: readonly string[];
  readonly pseudo_locales?: readonly string[];
  readonly catalogue: readonly FoundationMessageCatalogueCatalogueEntry[];
}

// ---------------------------------------------------------------- foundation-surface.v2.schema.json
export type FoundationSurfaceOwnerId = string;
export type FoundationSurfaceDigest = string;
export type FoundationSurfaceRevision = string;
export type FoundationSurfaceMessageKey = string;
export type FoundationSurfaceTokenName = string;
export type FoundationSurfaceRampName = string;
export type FoundationSurfaceRampStep = string;
export type FoundationSurfaceSrgbHex = string;
export interface FoundationSurfacePaletteRampStepsItem {
  readonly step: number;
  readonly srgb: FoundationSurfaceSrgbHex;
}
export interface FoundationSurfacePaletteRamp {
  readonly name: FoundationSurfaceRampName;
  readonly role:
    | 'brand'
    | 'accent'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'informative'
    | 'dataviz';
  readonly reseedable?: boolean;
  readonly steps: readonly FoundationSurfacePaletteRampStepsItem[];
}
export interface FoundationSurfaceColorRole {
  readonly token: FoundationSurfaceTokenName;
  readonly light: FoundationSurfaceRampStep;
  readonly dark: FoundationSurfaceRampStep;
  readonly purpose: 'surface' | 'text' | 'border' | 'fill' | 'overlay' | 'focus';
  readonly contrast_pair?: string | null;
  readonly min_contrast?: number | null;
}
export interface FoundationSurfaceTypeRole {
  readonly token: FoundationSurfaceTokenName;
  readonly size_px: number;
  readonly line_height_px: number;
  readonly weight: number;
  readonly tracking_milli_em?: number | null;
}
export interface FoundationSurfaceDimensionRolePerDensity {
  readonly compact: number;
  readonly comfortable: number;
  readonly spacious: number;
}
export interface FoundationSurfaceDimensionRole {
  readonly token: FoundationSurfaceTokenName;
  readonly per_density: FoundationSurfaceDimensionRolePerDensity;
}
export interface FoundationSurfaceElevationRole {
  readonly token: FoundationSurfaceTokenName;
  readonly level: number;
  readonly shadow_light: string;
  readonly shadow_dark: string;
}
export interface FoundationSurfaceMotionRole {
  readonly token: FoundationSurfaceTokenName;
  readonly duration_ms: number;
  readonly easing: 'linear' | 'standard' | 'decelerate' | 'accelerate';
  readonly reduced_motion: 'disable' | 'shorten' | 'keep';
  readonly keep_reason?: string | null;
}
export interface FoundationSurfaceFocusRole {
  readonly token: FoundationSurfaceTokenName;
  readonly width_px: number;
  readonly offset_px: number;
  readonly style: 'solid' | 'double';
}
export interface FoundationSurfaceLayerRole {
  readonly token: FoundationSurfaceTokenName;
  readonly index: number;
  readonly traps_focus: boolean;
}
export interface FoundationSurfaceDatavizSeries {
  readonly index: number;
  readonly color: FoundationSurfaceRampStep;
  readonly dash_pattern: 'solid' | 'dashed' | 'dotted' | 'dash-dot' | 'long-dash';
  readonly marker: 'circle' | 'square' | 'triangle' | 'diamond' | 'cross' | 'plus';
}
export interface FoundationSurfaceStatusRole {
  readonly status:
    | 'healthy'
    | 'warning'
    | 'critical'
    | 'informative'
    | 'neutral'
    | 'disabled'
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'overdue'
    | 'draft'
    | 'paused'
    | 'running'
    | 'queued'
    | 'scheduled'
    | 'cancelled'
    | 'succeeded'
    | 'failed';
  readonly intent: 'neutral' | 'informative' | 'success' | 'warning' | 'danger';
  readonly label_key: FoundationSurfaceMessageKey;
}
export interface FoundationSurfaceTokenSet {
  readonly ramps: readonly FoundationSurfacePaletteRamp[];
  readonly colors: readonly FoundationSurfaceColorRole[];
  readonly type: readonly FoundationSurfaceTypeRole[];
  readonly space: readonly FoundationSurfaceDimensionRole[];
  readonly radius: readonly FoundationSurfaceDimensionRole[];
  readonly elevation: readonly FoundationSurfaceElevationRole[];
  readonly motion: readonly FoundationSurfaceMotionRole[];
  readonly focus: readonly FoundationSurfaceFocusRole[];
  readonly layers: readonly FoundationSurfaceLayerRole[];
  readonly dataviz: readonly FoundationSurfaceDatavizSeries[];
  readonly status: readonly FoundationSurfaceStatusRole[];
}
export interface FoundationSurfaceThemeDescriptorSeedsItem {
  readonly ramp: FoundationSurfaceRampName;
  readonly seed_srgb: FoundationSurfaceSrgbHex;
}
export interface FoundationSurfaceThemeDescriptorSupports {
  readonly modes: readonly ('light' | 'dark')[];
  readonly densities: readonly ('compact' | 'comfortable' | 'spacious')[];
  readonly contrast: readonly ('standard' | 'high')[];
}
export interface FoundationSurfaceThemeDescriptor {
  readonly theme_id: string;
  readonly title_key: FoundationSurfaceMessageKey;
  readonly seeds: readonly FoundationSurfaceThemeDescriptorSeedsItem[];
  readonly supports: FoundationSurfaceThemeDescriptorSupports;
  readonly logo_url?: string | null;
}
export interface FoundationSurfaceKeyBinding {
  readonly chord: string;
  readonly action: string;
  readonly when:
    | 'always'
    | 'focus_within'
    | 'focus_on_trigger'
    | 'focus_on_item'
    | 'open'
    | 'editing';
}
export interface FoundationSurfaceComponentDescriptorAccessibility {
  readonly role: string;
  readonly name_source: 'content' | 'label_key' | 'caller' | 'none';
  readonly label_key?: string | null;
  readonly interactive: boolean;
  readonly keyboard: readonly FoundationSurfaceKeyBinding[];
  readonly focus_management?: 'none' | 'roving' | 'contained' | 'trap';
}
export interface FoundationSurfaceComponentDescriptorSlotsItem {
  readonly name: string;
  readonly required: boolean;
  readonly accepts?: string | null;
}
export interface FoundationSurfaceComponentDescriptor {
  readonly component_id: string;
  readonly family:
    | 'frame'
    | 'navigation'
    | 'form'
    | 'action'
    | 'data'
    | 'overlay'
    | 'feedback'
    | 'state'
    | 'flow'
    | 'stream'
    | 'visualisation'
    | 'collaboration';
  readonly renderers: readonly ('dom' | 'tui')[];
  readonly states: readonly (
    | 'ready'
    | 'loading'
    | 'empty'
    | 'partial'
    | 'stale'
    | 'offline'
    | 'permission_denied'
    | 'entitlement_locked'
    | 'approval_pending'
    | 'rate_limited'
    | 'maintenance'
    | 'degraded'
    | 'contract_mismatch'
    | 'conflict'
    | 'read_only'
    | 'failed'
  )[];
  readonly accessibility: FoundationSurfaceComponentDescriptorAccessibility;
  readonly slots: readonly FoundationSurfaceComponentDescriptorSlotsItem[];
  readonly actions?: readonly string[];
  readonly evidence_images?: readonly string[];
  readonly since: string;
}
export interface FoundationSurfacePatternDescriptor {
  readonly pattern_id: string;
  readonly title_key: FoundationSurfaceMessageKey;
  readonly components: readonly string[];
  readonly states: readonly string[];
  readonly evidence_images: readonly string[];
}
export interface FoundationSurfaceSurfaceCatalogue {
  readonly owner: FoundationSurfaceOwnerId;
  readonly revision: FoundationSurfaceRevision;
  readonly tokens: FoundationSurfaceTokenSet;
  readonly themes: readonly FoundationSurfaceThemeDescriptor[];
  readonly components: readonly FoundationSurfaceComponentDescriptor[];
  readonly patterns: readonly FoundationSurfacePatternDescriptor[];
  readonly source_digest?: string | null;
}
export interface FoundationSurface {
  readonly schema_version: 'ottili.foundation.surface/v2';
  readonly catalogue: FoundationSurfaceSurfaceCatalogue;
}

// ---------------------------------------------------------------- foundation.v2.schema.json
export type FoundationCanonicalId = string;
export type FoundationRevision = string;
export type FoundationDigest = string;
export type FoundationDottedId = string;
export type FoundationMessageKey = string;
export type FoundationRelativeRoute = string;
export type FoundationHttpsUrl = string;
export type FoundationReasonCode =
  | 'contract_violation'
  | 'contract_version_unknown'
  | 'revision_stale'
  | 'revision_inconsistent'
  | 'company_scope_mismatch'
  | 'product_scope_mismatch'
  | 'actor_scope_mismatch'
  | 'session_generation_stale'
  | 'session_terminated'
  | 'reauthentication_required'
  | 'step_up_required'
  | 'permission_missing'
  | 'entitlement_missing'
  | 'product_not_granted'
  | 'registry_unavailable'
  | 'policy_unavailable'
  | 'settings_unavailable'
  | 'dependency_degraded'
  | 'rate_limited'
  | 'snapshot_expired'
  | 'snapshot_foreign'
  | 'snapshot_key_unknown'
  | 'snapshot_key_revoked'
  | 'snapshot_signature_invalid'
  | 'snapshot_payload_forbidden'
  | 'stream_resume_unavailable'
  | 'stream_retention_gap';
export interface FoundationSessionContext {
  readonly session_id: FoundationCanonicalId;
  readonly generation: number;
  readonly scope_epoch: number;
  readonly expires_at: string;
  readonly assurance_level: number;
  readonly reauthentication_required: boolean;
}
export interface FoundationActorContext {
  readonly subject_id: FoundationCanonicalId;
  readonly actor_type: 'user' | 'service' | 'operator';
  readonly display_name: string;
  readonly avatar_url?: string | null;
  readonly operator_context_id?: string | null;
}
export interface FoundationCompanyContext {
  readonly company_id: FoundationCanonicalId;
  readonly slug: string;
  readonly display_name: string;
  readonly context_revision: FoundationRevision;
  readonly membership_role: FoundationCompanyRoleName;
}
export interface FoundationProductGrantContext {
  readonly product_id: FoundationDottedId;
  readonly grant_state: 'active' | 'locked' | 'suspended';
  readonly manifest_revision: FoundationRevision;
}
export interface FoundationPermissionSnapshot {
  readonly policy_revision: FoundationRevision;
  readonly granted: readonly FoundationDottedId[];
}
export interface FoundationEntitlementLimit {
  readonly limit_id: FoundationDottedId;
  readonly value: number;
}
export interface FoundationEntitlementSnapshot {
  readonly snapshot_revision: FoundationRevision;
  readonly products: readonly FoundationDottedId[];
  readonly capabilities: readonly FoundationDottedId[];
  readonly limits: readonly FoundationEntitlementLimit[];
}
export interface FoundationEffectiveCustomization {
  readonly revision: FoundationRevision;
  readonly theme_id: string;
  readonly density: 'compact' | 'comfortable' | 'spacious';
  readonly logo_url: string | null;
}
export interface FoundationNavigationItem {
  readonly id: FoundationDottedId;
  readonly label_key: FoundationMessageKey;
  readonly route: FoundationRelativeRoute;
  readonly icon?: string | null;
  readonly order: number;
  readonly required_permissions: readonly FoundationDottedId[];
  readonly required_entitlements?: readonly FoundationDottedId[] | null;
  readonly children?: readonly FoundationNavigationItem[] | null;
}
export interface FoundationActionSummary {
  readonly action_id: FoundationDottedId;
  readonly label_key: FoundationMessageKey;
  readonly available: boolean;
  readonly requires_step_up: boolean;
  readonly unavailable_reason?:
    | 'permission_missing'
    | 'entitlement_missing'
    | 'product_not_granted'
    | 'dependency_degraded'
    | null;
}
export interface FoundationCapabilityAvailability {
  readonly capability_id: FoundationDottedId;
  readonly available: boolean;
  readonly degraded_strategy?:
    | 'hide_surface'
    | 'reduce_surface'
    | 'poll'
    | 'fallback_surface'
    | 'read_only'
    | null;
}
export interface FoundationPreferenceSnapshot {
  readonly locale: string;
  readonly timezone: string;
  readonly currency: string;
  readonly theme: 'light' | 'dark' | 'system';
  readonly density: 'compact' | 'comfortable' | 'spacious';
  readonly reduced_motion: boolean;
  readonly high_contrast: boolean;
  readonly ui_scale: number;
  readonly screen_reader_optimized: boolean;
}
export interface FoundationPreferencesPatch {
  readonly locale?: string;
  readonly timezone?: string;
  readonly currency?: string;
  readonly theme?: 'light' | 'dark' | 'system';
  readonly density?: 'compact' | 'comfortable' | 'spacious';
  readonly reduced_motion?: boolean;
  readonly high_contrast?: boolean;
  readonly ui_scale?: number;
  readonly screen_reader_optimized?: boolean;
}
export interface FoundationManifestRevisions {
  readonly navigation: FoundationRevision;
  readonly commands: FoundationRevision;
  readonly settings: FoundationRevision;
  readonly translations: FoundationRevision;
  readonly customization: FoundationRevision;
}
export interface FoundationServiceHealth {
  readonly service_id: FoundationDottedId;
  readonly state: 'healthy' | 'degraded' | 'unavailable';
  readonly message_key?: string | null;
}
export interface FoundationRealtimeBinding {
  readonly endpoint: FoundationRelativeRoute;
  readonly company_id: FoundationCanonicalId;
  readonly product_id: FoundationDottedId;
  readonly scope_epoch: number;
  readonly retention_seconds: number;
  readonly resume_token?: string | null;
}
export interface FoundationStreamEvent {
  readonly schema_version: 'ottili.foundation.stream-event/v2';
  readonly event_id: string;
  readonly sequence: number;
  readonly event_type: FoundationDottedId;
  readonly company_id: FoundationCanonicalId;
  readonly product_id: FoundationDottedId;
  readonly scope_epoch: number;
  readonly occurred_at: string;
  readonly revision: FoundationRevision;
  readonly subject_ref?: string | null;
}
export interface FoundationStreamResumeDecision {
  readonly outcome: 'resumed' | 'retention_gap' | 'scope_changed' | 'unavailable';
  readonly scope_epoch: number;
  readonly next_sequence: number;
  readonly reason?: string | null;
}
export type FoundationCompanyRoleName = 'owner' | 'company_admin' | 'employee' | 'viewer';
export interface FoundationSearchProjectionRegistration {
  readonly projection: FoundationDottedId;
  readonly product_id: FoundationDottedId;
  readonly owner: FoundationDottedId;
  readonly subject_type: string;
  readonly policy_action: FoundationDottedId;
  readonly subject_id: FoundationCanonicalId;
  readonly revision: FoundationRevision;
}
export interface FoundationNotificationTemplateSummary {
  readonly template_key: FoundationMessageKey;
  readonly owner: FoundationDottedId;
  readonly product_id: FoundationDottedId;
  readonly subject_key: FoundationMessageKey;
  readonly body_key: FoundationMessageKey;
  readonly required_parameters: readonly string[];
  readonly allowed_channels: readonly (
    | 'inbox'
    | 'email'
    | 'sms'
    | 'push'
    | 'webhook_product'
    | 'chat'
  )[];
  readonly default_priority: 'low' | 'normal' | 'high' | 'security';
  readonly subject_id: FoundationCanonicalId;
  readonly category?: string | null;
  readonly revision: FoundationRevision;
}
export interface Foundation {
  readonly schema_version: 'ottili.foundation.bootstrap/v2';
  readonly revision: FoundationRevision;
  readonly generated_at: string;
  readonly session: FoundationSessionContext;
  readonly actor: FoundationActorContext;
  readonly company: FoundationCompanyContext;
  readonly product: FoundationProductGrantContext;
  readonly permissions: FoundationPermissionSnapshot;
  readonly entitlements: FoundationEntitlementSnapshot;
  readonly customization: FoundationEffectiveCustomization;
  readonly navigation: readonly FoundationNavigationItem[];
  readonly actions: readonly FoundationActionSummary[];
  readonly capabilities: readonly FoundationCapabilityAvailability[];
  readonly preferences: FoundationPreferenceSnapshot;
  readonly manifests: FoundationManifestRevisions;
  readonly services: readonly FoundationServiceHealth[];
  readonly realtime: FoundationRealtimeBinding;
  readonly search_projections: readonly FoundationSearchProjectionRegistration[];
  readonly notification_templates: readonly FoundationNotificationTemplateSummary[];
}

// ---------------------------------------------------------------- identity.v1.schema.json
export type IdentityCanonicalId = string;
export type IdentityActorType = 'user' | 'service_account' | 'bimbo' | 'system' | 'anonymous';
export interface IdentityActorRef {
  readonly actor_type: IdentityActorType;
  readonly actor_id: IdentityCanonicalId;
  readonly audience:
    | 'ottili.interactive'
    | 'ottili.service'
    | 'ottili.bimbo'
    | 'ottili.system'
    | 'ottili.public';
  readonly subject_hash?: string | null;
  readonly display_name_key?: string | null;
}
export interface IdentityDelegation {
  readonly delegator: IdentityActorRef;
  readonly delegate: IdentityActorRef;
  readonly granted_at: string;
  readonly expires_at: string;
  readonly scope: readonly string[];
  readonly reason_code: string;
}
export interface IdentityActorChain {
  readonly principal: IdentityActorRef;
  readonly effective: IdentityActorRef;
  readonly delegation_chain: readonly IdentityDelegation[];
}
export interface IdentityCompanyContext {
  readonly company_id: IdentityCanonicalId;
  readonly company_slug?: string | null;
  readonly membership_state: 'active' | 'invited' | 'suspended' | 'removed';
  readonly roles?: readonly string[];
}
export interface IdentityProductScopeShape {
  readonly product_id: string;
  readonly grant_state: 'granted' | 'trial' | 'expired' | 'denied';
  readonly module_id?: string | null;
}
export type IdentityProductScope = IdentityProductScopeShape | null;
export interface Identity {
  readonly schema_version: 'ottili.identity/v1';
  readonly actor_chain: IdentityActorChain;
  readonly company: IdentityCompanyContext;
  readonly product?: IdentityProductScope;
}

// ---------------------------------------------------------------- integrations.v2.schema.json
export type IntegrationsTimestamp = string;
export type IntegrationsDigest = string;
export type IntegrationsId = string;
export type IntegrationsRevision = string;
export type IntegrationsOwnerId = string;
export type IntegrationsSecretRef = string;
export type IntegrationsProviderId = string;
export type IntegrationsHttpsUrl = string;
export type IntegrationsAuthKind =
  | 'oauth2_authorization_code'
  | 'oauth2_client_credentials'
  | 'api_key'
  | 'basic'
  | 'mtls'
  | 'signed_request'
  | 'jwt_bearer_assertion'
  | 'sigv4';
export interface IntegrationsProviderProfile {
  readonly provider_id: IntegrationsProviderId;
  readonly display_name: string;
  readonly auth_kind: IntegrationsAuthKind;
  readonly authorization_url?: null | IntegrationsHttpsUrl;
  readonly token_url?: null | IntegrationsHttpsUrl;
  readonly revocation_url?: null | IntegrationsHttpsUrl;
  readonly scopes: readonly string[];
  readonly egress_hosts: readonly string[];
  readonly callback_signature?: null | IntegrationsCallbackSignatureSpec;
  readonly owner: IntegrationsOwnerId;
  readonly revision: IntegrationsRevision;
}
export interface IntegrationsCallbackSignatureSpec {
  readonly algorithm: 'hmac_sha256' | 'hmac_sha512' | 'ed25519' | 'rsa_pss_sha256';
  readonly header: string;
  readonly timestamp_header?: string | null;
  readonly signing_secret_ref: IntegrationsSecretRef;
  readonly max_skew_seconds: number;
}
export type IntegrationsConnectionState =
  | 'pending_authorization'
  | 'active'
  | 'degraded'
  | 'expired'
  | 'revoked'
  | 'disabled';
export interface IntegrationsCredentialRef {
  readonly access_ref: IntegrationsSecretRef;
  readonly refresh_ref?: null | IntegrationsSecretRef;
  readonly obtained_at: IntegrationsTimestamp;
  readonly expires_at?: string | null;
  readonly rotated_at?: string | null;
  readonly rotation_generation?: number;
}
export interface IntegrationsProviderConnection {
  readonly connection_id: IntegrationsId;
  readonly company_id: IntegrationsId;
  readonly provider_id: IntegrationsProviderId;
  readonly state: IntegrationsConnectionState;
  readonly display_name?: string | null;
  readonly external_account_id?: string | null;
  readonly granted_scopes: readonly string[];
  readonly credential?: null | IntegrationsCredentialRef;
  readonly created_by: IntegrationsId;
  readonly created_at: IntegrationsTimestamp;
  readonly updated_at: IntegrationsTimestamp;
  readonly last_used_at?: string | null;
  readonly last_error?: string | null;
  readonly revoked_at?: string | null;
  readonly revision: IntegrationsRevision;
}
export interface IntegrationsAuthorizationRequest {
  readonly authorization_id: IntegrationsId;
  readonly connection_id: IntegrationsId;
  readonly company_id: IntegrationsId;
  readonly provider_id: IntegrationsProviderId;
  readonly state: string;
  readonly code_challenge?: string | null;
  readonly code_verifier_ref?: null | IntegrationsSecretRef;
  readonly requested_scopes: readonly string[];
  readonly redirect_uri: IntegrationsHttpsUrl;
  readonly initiated_by: IntegrationsId;
  readonly initiated_at: IntegrationsTimestamp;
  readonly expires_at: IntegrationsTimestamp;
  readonly consumed_at?: string | null;
}
export interface IntegrationsCallbackVerdict {
  readonly accepted: boolean;
  readonly reason_code:
    | 'accepted'
    | 'unknown_provider'
    | 'unknown_connection'
    | 'signature_missing'
    | 'signature_invalid'
    | 'timestamp_missing'
    | 'timestamp_skewed'
    | 'replayed'
    | 'connection_revoked'
    | 'wrong_company'
    | 'payload_too_large';
  readonly connection_id?: string | null;
  readonly delivery_digest?: null | IntegrationsDigest;
}
export interface IntegrationsScopeCheck {
  readonly connection_id: IntegrationsId;
  readonly required_scopes: readonly string[];
  readonly purpose?: string | null;
}
export interface Integrations {
  readonly schema_version: 'ottili.integrations/v2';
  readonly connection: IntegrationsProviderConnection;
}

// ---------------------------------------------------------------- legal.v2.schema.json
export type LegalTimestamp = string;
export type LegalDate = string;
export type LegalDigest = string;
export type LegalId = string;
export type LegalOwnerId = string;
export type LegalLocale = string;
export type LegalDocumentStatus =
  | 'DRAFT'
  | 'LEGAL_REVIEW'
  | 'APPROVED'
  | 'SCHEDULED'
  | 'EFFECTIVE'
  | 'SUPERSEDED'
  | 'WITHDRAWN';
export type LegalAuditStatus =
  | 'CURRENT'
  | 'OUTDATED'
  | 'PARTIAL'
  | 'DRAFT'
  | 'MISSING'
  | 'DUPLICATE'
  | 'CONFLICTING'
  | 'SUPERSEDED';
export type LegalDocumentType =
  | 'imprint'
  | 'terms'
  | 'privacy_policy'
  | 'dpa'
  | 'tom'
  | 'subprocessors'
  | 'cookies'
  | 'acceptable_use'
  | 'api_terms'
  | 'publisher_agreement'
  | 'app_end_user_terms'
  | 'sla'
  | 'support_policy'
  | 'security_policy'
  | 'responsible_disclosure'
  | 'msa'
  | 'order_form'
  | 'nda'
  | 'beta_terms'
  | 'professional_services'
  | 'product_schedule'
  | 'retention_policy'
  | 'incident_procedure'
  | 'oss_notices'
  | 'data_act_switching'
  | 'accessibility_information'
  | 'license'
  | 'trademark_policy';
export type LegalReleaseProfile =
  | 'engineering_alpha'
  | 'public_apache_package_alpha'
  | 'private_managed_beta'
  | 'public_beta_free'
  | 'paid'
  | 'enterprise_ga';
export type LegalCustomerType = 'visitor' | 'b2c' | 'b2b' | 'mixed' | 'unresolved';
export type LegalDeploymentMode =
  | 'local'
  | 'managed'
  | 'customer_cloud'
  | 'self_hosted'
  | 'public_web';
export type LegalApplicabilityStatus =
  | 'REQUIRED'
  | 'LIKELY_REQUIRED'
  | 'CONDITIONAL'
  | 'OPTIONAL_BEST_PRACTICE'
  | 'NOT_CURRENTLY_APPLICABLE'
  | 'NEEDS_LEGAL_REVIEW';
export interface LegalApprovalRecord {
  readonly approval_ref: string;
  readonly approver_id: string;
  readonly approver_role:
    | 'authorized_director'
    | 'company_counsel'
    | 'privacy_counsel'
    | 'dpo'
    | 'commercial_counsel'
    | 'authorized_business_owner'
    | 'ai_legal_risk_approver'
    | 'product_owner'
    | 'security_lead'
    | 'legal_product_approver'
    | 'oss_legal_approver'
    | 'document_owner'
    | 'authorized_legal_approver';
  readonly approved_at: LegalTimestamp;
  readonly expires_at?: string | null;
  readonly evidence_refs: readonly string[];
}
export interface LegalApplicabilityRule {
  readonly products: readonly string[];
  readonly release_profiles: readonly LegalReleaseProfile[];
  readonly plans?: readonly string[];
  readonly customer_types: readonly LegalCustomerType[];
  readonly regions: readonly string[];
  readonly deployment_modes: readonly LegalDeploymentMode[];
  readonly requires_enabled_app?: string | null;
}
export interface LegalLegalDocument {
  readonly record_id: LegalId;
  readonly document_id: string;
  readonly type: LegalDocumentType;
  readonly locale: LegalLocale;
  readonly version: string;
  readonly digest: LegalDigest;
  readonly byte_length: number;
  readonly status: LegalDocumentStatus;
  readonly audit_status: LegalAuditStatus;
  readonly source_verified: boolean;
  readonly jurisdiction?: string | null;
  readonly effective_at?: string | null;
  readonly expires_at?: string | null;
  readonly published_at?: string | null;
  readonly public_url?: string | null;
  readonly supersedes_record_id?: string | null;
  readonly withdrawn_at?: string | null;
  readonly withdrawal_reason?: string | null;
  readonly owner: LegalOwnerId;
  readonly approval?: LegalApprovalRecord | null;
  readonly applicability?: LegalApplicabilityRule | null;
  readonly source_ref?: string | null;
  readonly created_at: LegalTimestamp;
}
export type LegalAcceptanceChannel =
  | 'web_clickwrap'
  | 'api'
  | 'signed_document'
  | 'order_form'
  | 'console_admin'
  | 'cli';
export interface LegalAcceptance {
  readonly acceptance_id: LegalId;
  readonly actor_id: string;
  readonly company_id: string;
  readonly record_id: LegalId;
  readonly document_id: string;
  readonly version: string;
  readonly digest: LegalDigest;
  readonly locale: LegalLocale;
  readonly channel: LegalAcceptanceChannel;
  readonly bundle_id?: string | null;
  readonly accepted_at: LegalTimestamp;
  readonly authority_basis:
    | 'self'
    | 'company_admin_representation'
    | 'signed_authority'
    | 'order_form_signatory';
  readonly policy_revision: string;
  readonly ip_evidence_ref?: string | null;
  readonly receipt_digest: LegalDigest;
}
export interface LegalLegalEntity {
  readonly entity_id: string;
  readonly legal_name?: string | null;
  readonly legal_form?: string | null;
  readonly register_id?: string | null;
  readonly vat_id?: string | null;
  readonly address?: string | null;
  readonly role:
    | 'contracting'
    | 'billing'
    | 'controller'
    | 'processor'
    | 'support'
    | 'licensor'
    | 'operator';
  readonly product_scope?: readonly string[];
  readonly status: 'VERIFIED' | 'UNKNOWN' | 'CONFLICTING' | 'PARTIAL' | 'MISSING';
  readonly evidence_refs: readonly string[];
  readonly valid_from: LegalDate;
  readonly valid_to?: string | null;
}
export interface LegalSubprocessor {
  readonly subprocessor_id: string;
  readonly entity_name: string | null;
  readonly service: string;
  readonly purpose?: string | null;
  readonly regions: readonly string[];
  readonly transfer_mechanism?:
    | 'none_required'
    | 'scc'
    | 'adequacy'
    | 'dpf'
    | 'derogation'
    | 'UNKNOWN';
  readonly dpa_ref?: string | null;
  readonly tia_ref?: string | null;
  readonly status: 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED' | 'UNVERIFIED' | 'RETIRED';
  readonly data_classes?: readonly string[];
}
export interface LegalComplianceClaimScope {
  readonly products: readonly string[];
  readonly regions: readonly string[];
  readonly customer_types: readonly LegalCustomerType[];
  readonly deployment_modes: readonly LegalDeploymentMode[];
}
export interface LegalComplianceClaim {
  readonly claim_id: string;
  readonly text: string;
  readonly owner: LegalOwnerId;
  readonly scope: LegalComplianceClaimScope;
  readonly evidence_state: 'UNVERIFIED' | 'READY_FOR_ASSESSMENT' | 'ASSESSED' | 'CERTIFIED';
  readonly evidence_refs?: readonly string[];
  readonly certification_record?: string | null;
  readonly assessed_at?: string | null;
  readonly expires_at?: string | null;
}
export type LegalReleaseGateId = 'G0' | 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7';
export type LegalGateOutcome = 'PASS' | 'FAIL' | 'BLOCKED' | 'NOT_APPLICABLE';
export interface LegalGateEvaluation {
  readonly gate: LegalReleaseGateId;
  readonly release_profile: LegalReleaseProfile;
  readonly outcome: LegalGateOutcome;
  readonly accountable_owner?: string | null;
  readonly required_human_approver?: readonly string[];
  readonly reasons: readonly string[];
  readonly open_debt?: readonly string[];
  readonly evaluated_at: LegalTimestamp;
}
export interface LegalDebtRecord {
  readonly id: string;
  readonly finding: string;
  readonly evidence_ref?: string | null;
  readonly audit_status: LegalAuditStatus;
  readonly severity: 'Critical' | 'High' | 'Medium' | 'Low';
  readonly products?: readonly string[];
  readonly owner: string;
  readonly gate: readonly LegalReleaseGateId[];
  readonly due_gate?: string | null;
  readonly resolution_ref?: string | null;
}
export interface LegalAiCapability {
  readonly capability_id: string;
  readonly product: string;
  readonly intended_purpose: string;
  readonly deployment_modes: readonly LegalDeploymentMode[];
  readonly model_source?: string | null;
  readonly provider?: string | null;
  readonly ottili_role:
    | 'provider'
    | 'deployer'
    | 'downstream_provider'
    | 'provider_and_deployer'
    | 'not_ai'
    | 'UNDECIDED';
  readonly risk_classification?:
    | 'minimal'
    | 'limited_risk_transparency'
    | 'high_risk'
    | 'prohibited'
    | 'NEEDS_LEGAL_REVIEW';
  readonly data_classes?: readonly string[];
  readonly autonomy: 'advisory' | 'assisted_action' | 'bounded_autonomous';
  readonly human_oversight?: string | null;
  readonly evaluation_refs?: readonly string[];
  readonly transparency_notice_ref?: string | null;
  readonly marking_required?: boolean;
  readonly incident_path_ref?: string | null;
  readonly status: 'DRAFT' | 'ASSESSED' | 'APPROVED' | 'BLOCKED' | 'WITHDRAWN';
  readonly approval?: LegalApprovalRecord | null;
}
export interface LegalOssComponent {
  readonly name: string;
  readonly version: string;
  readonly selected_license: string;
  readonly direct?: boolean;
  readonly scope: 'runtime' | 'dev' | 'bundled' | 'server_only';
  readonly modified?: boolean;
  readonly notice_required?: boolean;
  readonly source_offer_required?: boolean;
  readonly decision: 'allowed' | 'allowed_with_notice' | 'unknown' | 'custom' | 'prohibited';
  readonly reviewer?: string | null;
  readonly review_ref?: string | null;
}
export interface Legal {
  readonly schema_version: 'ottili.legal/v2';
  readonly document: LegalLegalDocument;
}

// ---------------------------------------------------------------- marketplace.v2.schema.json
export type MarketplaceTimestamp = string;
export type MarketplaceDigest = string;
export type MarketplaceId = string;
export type MarketplaceRevision = string;
export type MarketplacePublisherId = string;
export type MarketplaceAppId = string;
export type MarketplaceSemver = string;
export type MarketplacePermission = string;
export type MarketplaceHttpsUrl = string;
export type MarketplaceRegion = string;
export interface MarketplacePublisher {
  readonly publisher_id: MarketplacePublisherId;
  readonly legal_name: string;
  readonly state: 'registered' | 'verified' | 'suspended' | 'terminated';
  readonly support_owner: MarketplaceSupportOwner;
  readonly trader_status: 'trader' | 'non_trader' | 'unknown';
  readonly developer_account_id?: string | null;
  readonly suspended_reason?: string | null;
  readonly created_at: MarketplaceTimestamp;
}
export interface MarketplaceSupportOwner {
  readonly owner: string;
  readonly contact_url: MarketplaceHttpsUrl;
  readonly response_target_hours: number;
}
export interface MarketplaceAgreementAcceptance {
  readonly acceptance_id: MarketplaceId;
  readonly publisher_id: MarketplacePublisherId;
  readonly document_id: 'publisher_agreement' | 'developer_terms' | 'app_end_user_terms_template';
  readonly document_version: string;
  readonly document_digest: MarketplaceDigest;
  readonly actor: string;
  readonly authority: string;
  readonly policy_revision: MarketplaceRevision;
  readonly accepted_at: MarketplaceTimestamp;
  readonly superseded_at?: string | null;
}
export type MarketplaceListingState =
  | 'draft'
  | 'in_review'
  | 'approved'
  | 'published'
  | 'unpublished'
  | 'removed';
export interface MarketplaceListing {
  readonly listing_id: MarketplaceId;
  readonly app_id: MarketplaceAppId;
  readonly publisher_id: MarketplacePublisherId;
  readonly state: MarketplaceListingState;
  readonly published_version?: string | null;
  readonly removed_reason?: string | null;
  readonly revision: MarketplaceRevision;
  readonly created_at: MarketplaceTimestamp;
}
export interface MarketplaceListingVersion {
  readonly listing_version_id: MarketplaceId;
  readonly listing_id: MarketplaceId;
  readonly app_id: MarketplaceAppId;
  readonly app_version: MarketplaceSemver;
  readonly publisher_id: MarketplacePublisherId;
  readonly state: MarketplaceListingState;
  readonly manifest_digest: MarketplaceDigest;
  readonly bundle_digest: MarketplaceDigest;
  readonly disclosure: MarketplaceDisclosureBundle;
  readonly commercial: MarketplaceCommercialMetadata;
  readonly compatibility: MarketplaceCompatibilityDeclaration;
  readonly created_at: MarketplaceTimestamp;
}
export interface MarketplaceDisclosureBundle {
  readonly terms: MarketplaceLegalDocumentRef;
  readonly privacy: MarketplaceLegalDocumentRef;
  readonly subprocessors: readonly MarketplaceSubprocessor[];
  readonly permissions: readonly MarketplacePermission[];
  readonly data_use: MarketplaceDataUse;
  readonly egress: readonly string[];
  readonly retention:
    | 'delete_immediately'
    | 'delete_after_30d'
    | 'delete_after_90d'
    | 'retain_legal_hold';
  readonly regions: readonly MarketplaceRegion[];
  readonly support: MarketplaceSupportOwner;
  readonly digest: MarketplaceDigest;
}
export interface MarketplaceLegalDocumentRef {
  readonly registry_record_id: string;
  readonly version: string;
  readonly digest: MarketplaceDigest;
  readonly url: MarketplaceHttpsUrl;
}
export interface MarketplaceSubprocessor {
  readonly name: string;
  readonly purpose: string;
  readonly region: MarketplaceRegion;
  readonly role: 'processor' | 'subprocessor' | 'independent_controller';
}
export interface MarketplaceDataUse {
  readonly purposes: readonly string[];
  readonly classes: readonly string[];
  readonly reuse: 'none' | 'aggregated_statistics' | 'publisher_product_improvement';
  readonly ai_training: boolean;
}
export interface MarketplaceCommercialMetadata {
  readonly model: 'free' | 'one_time' | 'subscription' | 'usage_based';
  readonly currency: string;
  readonly price_minor?: number | null;
  readonly billing_period?: 'month' | 'year' | null;
  readonly entitlement_key: string;
  readonly refund_policy_id?: string | null;
}
export interface MarketplaceCompatibilityDeclaration {
  readonly platform: string;
  readonly foundation: string;
  readonly products?: Readonly<Record<string, unknown>> | null;
  readonly modules?: Readonly<Record<string, unknown>> | null;
}
export interface MarketplaceReviewCheck {
  readonly check_id: string;
  readonly mode: 'automated' | 'manual';
  readonly outcome: 'pass' | 'fail' | 'not_applicable' | 'blocked';
  readonly risk_gate?: string | null;
  readonly evidence?: string | null;
  readonly reviewer?: string | null;
  readonly at?: string | null;
}
export interface MarketplaceReviewRecord {
  readonly review_id: MarketplaceId;
  readonly listing_version_id: MarketplaceId;
  readonly stage: 'automated' | 'human';
  readonly decision: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  readonly checks: readonly MarketplaceReviewCheck[];
  readonly reviewer?: string | null;
  readonly rationale?: string | null;
  readonly opened_at: MarketplaceTimestamp;
  readonly decided_at?: string | null;
}
export interface MarketplaceRolloutCohort {
  readonly cohort_id: MarketplaceId;
  readonly listing_version_id: MarketplaceId;
  readonly mode: 'explicit' | 'percentage';
  readonly company_ids?: readonly MarketplaceId[];
  readonly percent?: number | null;
  readonly state: 'open' | 'paused' | 'closed';
}
export type MarketplaceRefundState =
  | 'refund_requested'
  | 'refund_review'
  | 'refund_approved'
  | 'refund_rejected'
  | 'refund_processing'
  | 'refunded'
  | 'refund_failed';
export interface MarketplaceRefundRequest {
  readonly refund_id: MarketplaceId;
  readonly company_id: MarketplaceId;
  readonly listing_id: MarketplaceId;
  readonly listing_version_id: MarketplaceId;
  readonly order_id: string;
  readonly entitlement_key: string;
  readonly reason_code:
    | 'not_as_described'
    | 'duplicate_purchase'
    | 'technical_failure'
    | 'unauthorized_purchase'
    | 'publisher_goodwill'
    | 'regulatory_withdrawal';
  readonly state: MarketplaceRefundState;
  readonly policy_id: string;
  readonly requested_by: string;
  readonly reviewed_by?: string | null;
  readonly rejection_reason?: string | null;
  readonly billing_refund_id?: string | null;
  readonly billing_receipt_digest?: string | null;
  readonly failure_reason?: string | null;
  readonly attempts?: number;
  readonly revision: MarketplaceRevision;
  readonly requested_at: MarketplaceTimestamp;
  readonly settled_at?: string | null;
}
export interface MarketplaceAdvisory {
  readonly advisory_id: MarketplaceId;
  readonly cve_id?: string | null;
  readonly publisher_id: MarketplacePublisherId;
  readonly app_id: MarketplaceAppId;
  readonly severity: 'low' | 'medium' | 'high' | 'critical';
  readonly affected_versions: readonly MarketplaceSemver[];
  readonly affected_digests: readonly MarketplaceDigest[];
  readonly remediation: string;
  readonly fixed_version?: string | null;
  readonly deadline_at: MarketplaceTimestamp;
  readonly suspension_policy: 'none' | 'disable_on_deadline' | 'emergency_suspend_immediately';
  readonly digest: MarketplaceDigest;
  readonly published_at: MarketplaceTimestamp;
}
export type MarketplaceNotificationState =
  | 'pending'
  | 'delivered'
  | 'acknowledged'
  | 'escalated'
  | 'dead_letter';
export interface MarketplaceAdvisoryNotification {
  readonly notification_id: MarketplaceId;
  readonly advisory_id: MarketplaceId;
  readonly company_id: MarketplaceId;
  readonly installation_id: MarketplaceId;
  readonly locale: string;
  readonly state: MarketplaceNotificationState;
  readonly attempts: number;
  readonly dedupe_key: string;
  readonly acknowledged_by?: string | null;
  readonly acknowledged_at?: string | null;
  readonly escalated_at?: string | null;
  readonly action_taken?: 'updated' | 'disabled' | 'emergency_suspended' | null;
  readonly created_at: MarketplaceTimestamp;
}
export interface Marketplace {
  readonly schema_version: 'ottili.marketplace/v2';
  readonly listing_version: MarketplaceListingVersion;
}

// ---------------------------------------------------------------- messenger.v2.schema.json
export type MessengerTimestamp = string;
export type MessengerId = string;
export type MessengerParticipantType = 'human' | 'agent' | 'system' | 'guest' | 'webhook' | 'bot';
export interface MessengerParticipant {
  readonly participant_id: string;
  readonly participant_type?: MessengerParticipantType;
}
export interface MessengerSubjectRef {
  readonly type: string;
  readonly id: string;
}
export interface MessengerConversation {
  readonly conversation_id: MessengerId;
  readonly company_id: MessengerId;
  readonly kind: 'dm' | 'group' | 'channel' | 'entity';
  readonly visibility?: 'public' | 'private' | 'shared';
  readonly name?: string | null;
  readonly slug?: string | null;
  readonly topic?: string | null;
  readonly description?: string | null;
  readonly subject_ref?: unknown;
  readonly archived_at?: unknown;
  readonly origin_surface?: string;
  readonly created_at?: MessengerTimestamp;
}
export interface MessengerContentBlock {
  readonly type:
    | 'text'
    | 'markdown'
    | 'code'
    | 'link'
    | 'mention'
    | 'file'
    | 'voice'
    | 'image'
    | 'system';
  readonly text?: string;
  readonly file_id?: string;
  readonly url?: string;
}
export interface MessengerMessage {
  readonly message_id: MessengerId;
  readonly conversation_id: MessengerId;
  readonly seq: number;
  readonly author_id: string;
  readonly author_type?: MessengerParticipantType;
  readonly origin_surface?: string;
  readonly kind: 'chat' | 'system' | 'ephemeral' | 'voice';
  readonly content_blocks?: readonly MessengerContentBlock[];
  readonly plain_text?: string;
  readonly thread_root_id?: string | null;
  readonly quote_message_id?: string | null;
  readonly taint?: Readonly<Record<string, unknown>>;
  readonly created_at?: MessengerTimestamp;
  readonly edited_at?: unknown;
  readonly deleted_at?: unknown;
}
export interface Messenger {
  readonly schema_version: 'ottili.messenger/v2';
  readonly conversation: MessengerConversation;
}

// ---------------------------------------------------------------- notifications.v2.schema.json
export type NotificationsTimestamp = string;
export type NotificationsDigest = string;
export type NotificationsId = string;
export type NotificationsRevision = string;
export type NotificationsOwnerId = string;
export type NotificationsMessageKey = string;
export type NotificationsLocale = string;
export interface NotificationsLocaleBinding {
  readonly subject_key: NotificationsMessageKey;
  readonly body_key: NotificationsMessageKey;
}
export type NotificationsChannel = 'inbox' | 'email' | 'sms' | 'push' | 'webhook_product' | 'chat';
export type NotificationsPriority = 'low' | 'normal' | 'high' | 'security';
export type NotificationsParameterValue = boolean | number | number | string | null;
export interface NotificationsTemplateParameter {
  readonly name: string;
  readonly value: NotificationsParameterValue;
  readonly data_class?: 'public' | 'operational' | 'company_confidential' | 'personal_data';
}
export interface NotificationsNotificationIntent {
  readonly intent_id: NotificationsId;
  readonly company_id: NotificationsId;
  readonly product_id: string;
  readonly template_key: NotificationsMessageKey;
  readonly parameters: readonly NotificationsTemplateParameter[];
  readonly recipients: readonly NotificationsId[];
  readonly priority: NotificationsPriority;
  readonly dedupe_key: string;
  readonly dedupe_window_seconds: number;
  readonly subject_reference?: string | null;
  readonly created_at: NotificationsTimestamp;
  readonly expires_at?: string | null;
}
export interface NotificationsTemplate {
  readonly template_key: NotificationsMessageKey;
  readonly owner: NotificationsOwnerId;
  readonly product_id: string;
  readonly subject_key: NotificationsMessageKey;
  readonly body_key: NotificationsMessageKey;
  readonly required_parameters: readonly string[];
  readonly allowed_channels: readonly NotificationsChannel[];
  readonly default_priority: NotificationsPriority;
  readonly category?: string | null;
  readonly revision: NotificationsRevision;
  readonly bindings?: Readonly<Record<string, unknown>>;
}
export interface NotificationsPreference {
  readonly actor_id: NotificationsId;
  readonly company_id: NotificationsId;
  readonly channel: NotificationsChannel;
  readonly category: string;
  readonly enabled: boolean;
  readonly quiet_hours_start?: number | null;
  readonly quiet_hours_end?: number | null;
  readonly revision: NotificationsRevision;
}
export type NotificationsDeliveryState =
  | 'queued'
  | 'sending'
  | 'delivered'
  | 'failed'
  | 'retrying'
  | 'suppressed'
  | 'dead_letter';
export interface NotificationsDeliveryAttempt {
  readonly attempt: number;
  readonly started_at: NotificationsTimestamp;
  readonly completed_at?: string | null;
  readonly outcome: 'delivered' | 'retryable_error' | 'permanent_error' | 'timeout';
  readonly provider_receipt_id?: string | null;
  readonly reason?: string | null;
}
export interface NotificationsDelivery {
  readonly delivery_id: NotificationsId;
  readonly intent_id: NotificationsId;
  readonly company_id: NotificationsId;
  readonly recipient_id: NotificationsId;
  readonly channel: NotificationsChannel;
  readonly locale: NotificationsLocale;
  readonly state: NotificationsDeliveryState;
  readonly attempts: readonly NotificationsDeliveryAttempt[];
  readonly suppressed_reason?: string | null;
  readonly created_at: NotificationsTimestamp;
  readonly settled_at?: string | null;
  readonly read_at?: string | null;
}
export interface NotificationsPublishVerdict {
  readonly accepted: boolean;
  readonly reason_code:
    | 'queued'
    | 'duplicate_suppressed'
    | 'unknown_template'
    | 'parameter_missing'
    | 'channel_not_allowed'
    | 'no_recipients'
    | 'wrong_company'
    | 'expired';
  readonly intent_id?: string | null;
  readonly duplicate_of?: string | null;
  readonly delivery_ids?: readonly NotificationsId[];
}
export interface Notifications {
  readonly schema_version: 'ottili.notifications/v2';
  readonly intent: NotificationsNotificationIntent;
}

// ---------------------------------------------------------------- observability.v2.schema.json
export type ObservabilityOwnerId = string;
export type ObservabilityTimestamp = string;
export type ObservabilityDigest = string;
export type ObservabilityMetricName = string;
export type ObservabilityLabelName = string;
export type ObservabilityCardinalityClass =
  | 'singleton'
  | 'small_enum'
  | 'bounded_registry'
  | 'per_service'
  | 'per_route';
export interface ObservabilityLabelBudget {
  readonly name: ObservabilityLabelName;
  readonly cardinality_class: ObservabilityCardinalityClass;
  readonly max_distinct_values: number;
  readonly note?: string | null;
}
export interface ObservabilityMetricConvention {
  readonly name: ObservabilityMetricName;
  readonly kind: 'counter' | 'gauge' | 'histogram';
  readonly owner: ObservabilityOwnerId;
  readonly labels: readonly ObservabilityLabelBudget[];
  readonly series_ceiling: number;
  readonly data_classes: readonly (
    | 'public'
    | 'operational'
    | 'business_contact'
    | 'customer_content'
    | 'personal_data'
    | 'special_category'
    | 'company_confidential'
    | 'secret'
  )[];
  readonly help?: string;
}
export interface ObservabilityRedactionRuleMatch {
  readonly kind: 'key_exact' | 'key_substring' | 'pointer' | 'value_pattern';
  readonly value: string;
}
export interface ObservabilityRedactionRule {
  readonly id: string;
  readonly match: ObservabilityRedactionRuleMatch;
  readonly applies_to: readonly (
    | 'log'
    | 'trace_attribute'
    | 'metric_label'
    | 'event_payload'
    | 'audit_receipt'
    | 'problem_detail'
  )[];
  readonly mechanism: 'removed' | 'masked' | 'hashed_reference' | 'tokenized';
  readonly data_class:
    | 'secret'
    | 'personal_data'
    | 'special_category'
    | 'customer_content'
    | 'company_confidential';
}
export interface ObservabilitySamplingRule {
  readonly id: string;
  readonly signal: 'trace' | 'log' | 'metric_exemplar';
  readonly decision:
    | 'success'
    | 'client_error'
    | 'server_error'
    | 'security_event'
    | 'slow_request'
    | 'job'
    | 'stream';
  readonly rate: 'always' | 'never' | number;
  readonly parent_respected?: boolean;
}
export type ObservabilitySliKind =
  | 'availability'
  | 'latency'
  | 'correctness'
  | 'freshness'
  | 'throughput'
  | 'coverage';
export interface ObservabilitySli {
  readonly kind: ObservabilitySliKind;
  readonly good: string;
  readonly total: string;
  readonly window_seconds: number;
  readonly threshold_seconds?: number | null;
}
export interface ObservabilityObjectiveErrorBudgetPolicy {
  readonly window_days: number;
  readonly exhausted_action:
    | 'freeze_feature_releases'
    | 'page_owner'
    | 'open_incident'
    | 'reduce_load'
    | 'notify_only';
}
export interface ObservabilityObjective {
  readonly id: string;
  readonly title: string;
  readonly owner: ObservabilityOwnerId;
  readonly on_call: string;
  readonly service: ObservabilityOwnerId;
  readonly journey: string;
  readonly sli: ObservabilitySli;
  readonly target_ratio: number;
  readonly error_budget_policy: ObservabilityObjectiveErrorBudgetPolicy;
  readonly alerts: readonly ObservabilityAlertRule[];
  readonly runbook: string;
  readonly state: 'declared' | 'measured' | 'retired';
  readonly dependencies?: readonly ObservabilityOwnerId[];
}
export interface ObservabilityAlertRule {
  readonly id: string;
  readonly severity: 'page' | 'ticket' | 'info';
  readonly condition: string;
  readonly for_seconds: number;
  readonly runbook_anchor: string;
  readonly burn_rate?: number | null;
}
export interface ObservabilityStatusRecordInputsItem {
  readonly objective_id: string;
  readonly attainment: number;
  readonly budget_remaining_ratio: number;
}
export interface ObservabilityStatusRecord {
  readonly component: ObservabilityOwnerId;
  readonly state:
    | 'operational'
    | 'degraded'
    | 'partial_outage'
    | 'major_outage'
    | 'maintenance'
    | 'unknown';
  readonly sli_backed: boolean;
  readonly computed_at: ObservabilityTimestamp;
  readonly inputs: readonly ObservabilityStatusRecordInputsItem[];
  readonly note_key?: string | null;
}
export interface ObservabilityIncidentReceiptPostIncidentActionsItem {
  readonly id: string;
  readonly owner: ObservabilityOwnerId;
  readonly due_at: ObservabilityTimestamp;
  readonly state: 'open' | 'done' | 'cancelled';
}
export interface ObservabilityIncidentReceipt {
  readonly schema_version: 'ottili.incident-receipt/v1';
  readonly incident_id: string;
  readonly severity: 'sev1' | 'sev2' | 'sev3' | 'sev4';
  readonly opened_at: ObservabilityTimestamp;
  readonly mitigated_at?: string | null;
  readonly closed_at?: string | null;
  readonly state: 'open' | 'mitigated' | 'closed' | 'post_incident_pending';
  readonly components: readonly ObservabilityOwnerId[];
  readonly objectives: readonly string[];
  readonly commander: string;
  readonly privacy_breach_assessed?: boolean | null;
  readonly post_incident_actions?: readonly ObservabilityIncidentReceiptPostIncidentActionsItem[];
}
export interface ObservabilityDrillReceipt {
  readonly schema_version: 'ottili.drill-receipt/v1';
  readonly drill_id: string;
  readonly kind:
    | 'backup_restore'
    | 'alert_route'
    | 'runbook_walkthrough'
    | 'failover'
    | 'incident_exercise';
  readonly component: ObservabilityOwnerId;
  readonly executed_at: ObservabilityTimestamp;
  readonly outcome: 'pass' | 'fail' | 'partial' | 'not_run' | 'blocked';
  readonly objective_seconds: number;
  readonly measured_seconds: number | null;
  readonly verified_by: readonly string[];
  readonly evidence_digest: ObservabilityDigest;
  readonly note?: string | null;
}
export interface ObservabilityReadinessRecordCapacityLimitsItem {
  readonly dimension: string;
  readonly limit: number;
  readonly unit: string;
}
export interface ObservabilityReadinessRecord {
  readonly component: ObservabilityOwnerId;
  readonly owner: ObservabilityOwnerId;
  readonly on_call: string;
  readonly escalation: readonly string[];
  readonly objectives: readonly string[];
  readonly dashboards: readonly string[];
  readonly runbooks: readonly string[];
  readonly capacity_limits: readonly ObservabilityReadinessRecordCapacityLimitsItem[];
  readonly dependencies: readonly ObservabilityOwnerId[];
  readonly incident_severity_scheme: string;
  readonly privacy_breach_hook: string;
  readonly status_page_component: ObservabilityOwnerId;
  readonly customer_communication_owner: string;
  readonly dr_objective_seconds: number;
  readonly dr_last_drill: string | null;
}
export interface ObservabilityObjectiveCatalogue {
  readonly generated_at: ObservabilityTimestamp;
  readonly objectives: readonly ObservabilityObjective[];
  readonly metrics: readonly ObservabilityMetricConvention[];
  readonly redactions: readonly ObservabilityRedactionRule[];
  readonly sampling: readonly ObservabilitySamplingRule[];
  readonly readiness: readonly ObservabilityReadinessRecord[];
}
export interface Observability {
  readonly schema_version: 'ottili.observability/v2';
  readonly catalogue: ObservabilityObjectiveCatalogue;
}

// ---------------------------------------------------------------- ooie.v2.schema.json
export type OoieOwnerId = string;
export type OoieTimestamp = string;
export type OoieDigest = string;
export type OoieCompanyId = string;
export type OoieFeatureId = string;
export type OoieSemver = string;
export interface OoieFeatureDefinitionWindow {
  readonly kind: 'trailing' | 'calendar' | 'since_inception';
  readonly seconds: number | null;
}
export interface OoieFeatureDefinition {
  readonly feature_id: OoieFeatureId;
  readonly version: OoieSemver;
  readonly owner: OoieOwnerId;
  readonly kind: 'count' | 'ratio' | 'duration_seconds' | 'amount' | 'recency_seconds' | 'flag';
  readonly inputs: readonly string[];
  readonly window: OoieFeatureDefinitionWindow;
  readonly point_in_time: 'recorded_at_bounded' | 'occurred_at_only';
  readonly data_classes: readonly (
    | 'public'
    | 'operational'
    | 'business_contact'
    | 'customer_content'
    | 'personal_data'
    | 'special_category'
    | 'company_confidential'
  )[];
  readonly description_key?: string | null;
}
export interface OoieFeatureValueSubject {
  readonly type: string;
  readonly id: string;
}
export interface OoieFeatureValue {
  readonly feature_id: OoieFeatureId;
  readonly definition_version: OoieSemver;
  readonly company_id: OoieCompanyId;
  readonly product_id?: string | null;
  readonly subject: OoieFeatureValueSubject;
  readonly as_of: OoieTimestamp;
  readonly observed_through: OoieTimestamp;
  readonly complete: boolean;
  readonly value: number | boolean | null;
  readonly event_count?: number | null;
  readonly source_revisions: readonly string[];
}
export interface OoieConfidence {
  readonly score: number;
  readonly interval_low: number;
  readonly interval_high: number;
  readonly sample_size: number;
  readonly method: 'threshold' | 'baseline_deviation' | 'rule_ensemble' | 'insufficient_data';
}
export interface OoieExplanationContributionsItem {
  readonly feature_id: OoieFeatureId;
  readonly definition_version: OoieSemver;
  readonly observed: number | boolean | null;
  readonly weight: number;
}
export interface OoieExplanationBaseline {
  readonly window_seconds: number;
  readonly statistic: 'mean' | 'median' | 'p95' | 'prior_period' | 'fixed_threshold';
  readonly value: number | null;
  readonly computed_at: OoieTimestamp;
}
export interface OoieExplanationEvidenceItem {
  readonly kind: 'event' | 'job' | 'audit' | 'receipt' | 'feature_value';
  readonly ref: string;
  readonly digest?: string | null;
}
export interface OoieExplanation {
  readonly summary_key: string;
  readonly contributions: readonly OoieExplanationContributionsItem[];
  readonly baseline: OoieExplanationBaseline;
  readonly evidence?: readonly OoieExplanationEvidenceItem[];
}
export type OoieSignalLifecycle = 'candidate' | 'shadow' | 'active' | 'suppressed' | 'retired';
export interface OoiePolicyGate {
  readonly action_id: string;
  readonly risk: 'high' | 'medium' | 'low';
  readonly authorization: 'autonomous' | 'policy_decision' | 'human_approval' | 'step_up_approval';
  readonly approval_policy: string | null;
}
export interface OoieOverride {
  readonly overridden_at: OoieTimestamp;
  readonly actor: Readonly<Record<string, unknown>>;
  readonly verdict: 'confirmed' | 'false_positive' | 'not_actionable' | 'duplicate' | 'deferred';
  readonly reason_code: string;
  readonly note_key?: string | null;
}
export interface OoieSignalSubject {
  readonly type: string;
  readonly id: string;
}
export interface OoieSignal {
  readonly signal_id: string;
  readonly signal_type: string;
  readonly definition_version: OoieSemver;
  readonly company_id: OoieCompanyId;
  readonly product_id?: string | null;
  readonly subject: OoieSignalSubject;
  readonly raised_at: OoieTimestamp;
  readonly as_of: OoieTimestamp;
  readonly lifecycle: OoieSignalLifecycle;
  readonly shadow: boolean;
  readonly severity: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  readonly confidence: OoieConfidence;
  readonly explanation: OoieExplanation;
  readonly policy_gate?: OoiePolicyGate | null;
  readonly override?: OoieOverride | null;
  readonly activated_at?: string | null;
  readonly correlation_id?: string | null;
}
export interface OoieShadowComparisonWindow {
  readonly from: OoieTimestamp;
  readonly to: OoieTimestamp;
}
export interface OoieShadowComparison {
  readonly signal_type: string;
  readonly definition_version: OoieSemver;
  readonly company_id: OoieCompanyId;
  readonly window: OoieShadowComparisonWindow;
  readonly raised: number;
  readonly confirmed: number;
  readonly false_positive: number;
  readonly unreviewed: number;
  readonly precision?: number | null;
  readonly computed_at: OoieTimestamp;
}
export interface Ooie {
  readonly schema_version: 'ottili.ooie/v2';
  readonly signal: OoieSignal;
}

// ---------------------------------------------------------------- payment-processing.v2.schema.json
export type PaymentProcessingTimestamp = string;
export type PaymentProcessingDigest = string;
export type PaymentProcessingId = string;
export type PaymentProcessingRevision = string;
export type PaymentProcessingOwnerId = string;
export type PaymentProcessingSecretRef = string;
export type PaymentProcessingCurrency = string;
export type PaymentProcessingMinorAmount = number;
export interface PaymentProcessingMoney {
  readonly amount_minor: PaymentProcessingMinorAmount;
  readonly currency: PaymentProcessingCurrency;
}
export interface PaymentProcessingProcessorProfile {
  readonly processor_id: string;
  readonly display_name: string;
  readonly credential_ref: PaymentProcessingSecretRef;
  readonly supported_currencies: readonly PaymentProcessingCurrency[];
  readonly capabilities: readonly (
    | 'authorize'
    | 'capture'
    | 'charge'
    | 'refund'
    | 'void'
    | 'payout'
    | 'verify'
  )[];
  readonly egress_hosts: readonly string[];
  readonly owner: PaymentProcessingOwnerId;
  readonly revision: PaymentProcessingRevision;
}
export type PaymentProcessingRequestState =
  | 'prepared'
  | 'in_flight'
  | 'succeeded'
  | 'failed'
  | 'unknown'
  | 'reconciled'
  | 'refunded'
  | 'partially_refunded';
export interface PaymentProcessingPaymentRequest {
  readonly request_id: PaymentProcessingId;
  readonly company_id: PaymentProcessingId;
  readonly processor_id: string;
  readonly operation: 'authorize' | 'capture' | 'charge' | 'refund' | 'void' | 'payout' | 'verify';
  readonly amount: PaymentProcessingMoney;
  readonly idempotency_key: string;
  readonly body_digest: PaymentProcessingDigest;
  readonly state: PaymentProcessingRequestState;
  readonly business_reference?: string | null;
  readonly parent_request_id?: string | null;
  readonly approval_receipt_id?: string | null;
  readonly requested_by: PaymentProcessingId;
  readonly requested_at: PaymentProcessingTimestamp;
  readonly settled_at?: string | null;
  readonly revision: PaymentProcessingRevision;
}
export interface PaymentProcessingProviderReceipt {
  readonly receipt_id: PaymentProcessingId;
  readonly request_id: PaymentProcessingId;
  readonly company_id: PaymentProcessingId;
  readonly processor_id: string;
  readonly provider_request_id: string;
  readonly outcome: 'succeeded' | 'declined' | 'failed' | 'pending' | 'refunded' | 'voided';
  readonly amount: PaymentProcessingMoney;
  readonly provider_code?: string | null;
  readonly provider_message?: string | null;
  readonly received_at: PaymentProcessingTimestamp;
  readonly content_digest: PaymentProcessingDigest;
}
export interface PaymentProcessingReconciliationEntry {
  readonly entry_id: PaymentProcessingId;
  readonly company_id: PaymentProcessingId;
  readonly processor_id: string;
  readonly request_id?: string | null;
  readonly provider_request_id?: string | null;
  readonly period_start: PaymentProcessingTimestamp;
  readonly period_end: PaymentProcessingTimestamp;
  readonly outcome:
    | 'matched'
    | 'amount_mismatch'
    | 'state_mismatch'
    | 'missing_locally'
    | 'missing_remotely'
    | 'duplicate_remote';
  readonly local_amount?: null | PaymentProcessingMoney;
  readonly remote_amount?: null | PaymentProcessingMoney;
  readonly compared_at: PaymentProcessingTimestamp;
  readonly resolved_at?: string | null;
  readonly resolution?: string | null;
}
export interface PaymentProcessingSubmitVerdict {
  readonly accepted: boolean;
  readonly reason_code:
    | 'submitted'
    | 'replayed'
    | 'idempotency_conflict'
    | 'unknown_processor'
    | 'currency_unsupported'
    | 'capability_unsupported'
    | 'egress_denied'
    | 'approval_required'
    | 'wrong_company'
    | 'amount_invalid'
    | 'in_flight'
    | 'unresolved';
  readonly request_id?: string | null;
  readonly receipt_id?: string | null;
}
export interface PaymentProcessing {
  readonly schema_version: 'ottili.payment-processing/v2';
  readonly request: PaymentProcessingPaymentRequest;
}

// ---------------------------------------------------------------- policy.v2.schema.json
export type PolicyCanonicalId = string;
export type PolicyDigest = string;
export type PolicyPolicyRevisionId = string;
export type PolicyActionId = string;
export type PolicyActorType = 'user' | 'service_account' | 'bimbo' | 'system' | 'anonymous';
export type PolicyAudience =
  | 'ottili.interactive'
  | 'ottili.service'
  | 'ottili.bimbo'
  | 'ottili.system'
  | 'ottili.public';
export type PolicyDecisionOutcome = 'allow' | 'deny' | 'challenge' | 'approval_required';
export type PolicyReasonCode =
  | 'allowed'
  | 'no_matching_rule'
  | 'permission_missing'
  | 'entitlement_missing'
  | 'product_not_granted'
  | 'membership_inactive'
  | 'company_scope_mismatch'
  | 'resource_company_mismatch'
  | 'operator_context_required'
  | 'operator_context_expired'
  | 'operator_scope_exceeded'
  | 'assurance_insufficient'
  | 'step_up_required'
  | 'approval_required'
  | 'delegation_expired'
  | 'delegation_scope_exceeded'
  | 'actor_chain_incoherent'
  | 'service_domain_mismatch'
  | 'service_scope_missing'
  | 'audience_mismatch'
  | 'unknown_action'
  | 'unknown_resource_type'
  | 'unknown_policy_revision'
  | 'namespace_not_owned'
  | 'rate_limited'
  | 'anonymous_not_permitted';
export interface PolicyActorInput {
  readonly principal_id: PolicyCanonicalId;
  readonly effective_id: PolicyCanonicalId;
  readonly actor_type: PolicyActorType;
  readonly audience: PolicyAudience;
  readonly delegation_scope: readonly string[];
  readonly assurance_level: number;
}
export interface PolicyResourceInput {
  readonly resource_type: string;
  readonly resource_id: string | null;
  readonly resource_company_id: string | null;
}
export interface PolicyEnvironmentInput {
  readonly environment: 'development' | 'staging' | 'production';
  readonly device_trust: 'unknown' | 'recognised' | 'managed';
  readonly network_class: 'public' | 'corporate' | 'internal';
}
export interface PolicyCacheKeyInput {
  readonly policy_revision: PolicyPolicyRevisionId;
  readonly action: PolicyActionId;
  readonly principal_id: PolicyCanonicalId;
  readonly effective_id: PolicyCanonicalId;
  readonly actor_type: PolicyActorType;
  readonly audience: PolicyAudience;
  readonly delegation_scope: readonly string[];
  readonly assurance_level: number;
  readonly company_id: string | null;
  readonly product_id: string | null;
  readonly resource_type: string;
  readonly resource_id: string | null;
  readonly resource_company_id: string | null;
  readonly environment: 'development' | 'staging' | 'production';
  readonly device_trust: 'unknown' | 'recognised' | 'managed';
  readonly network_class: 'public' | 'corporate' | 'internal';
  readonly operator_context_id: string | null;
  readonly service_token_id: string | null;
  readonly entitlement_revision: string | null;
  readonly membership_revision: string | null;
}
export interface PolicyDecisionRequest {
  readonly decision_id: PolicyCanonicalId;
  readonly action: PolicyActionId;
  readonly actor: PolicyActorInput;
  readonly company_id: string | null;
  readonly product_id: string | null;
  readonly resource: PolicyResourceInput;
  readonly environment: PolicyEnvironmentInput;
  readonly operator_context_id: string | null;
  readonly service_token_id: string | null;
  readonly requested_at: string;
}
export interface PolicyObligation {
  readonly type:
    | 'step_up'
    | 'approval'
    | 'audit_record'
    | 'operator_context'
    | 'rate_limit'
    | 'redact_fields'
    | 'require_budget'
    | 'four_eyes';
  readonly required_assurance: number | null;
  readonly audit_required: boolean;
  readonly expires_in_seconds: number | null;
  readonly fields?: readonly string[];
  readonly amount_minor?: number;
  readonly currency?: string;
}
export interface PolicyDecisionResponse {
  readonly decision_id: PolicyCanonicalId;
  readonly decision: PolicyDecisionOutcome;
  readonly reason_code: PolicyReasonCode;
  readonly policy_revision: PolicyPolicyRevisionId;
  readonly obligations: readonly PolicyObligation[];
  readonly ttl_seconds: number;
  readonly cache_key: PolicyDigest;
  readonly decided_at: string;
}
export interface PolicyPolicyRule {
  readonly action: PolicyActionId;
  readonly effect: 'allow' | 'deny' | 'challenge' | 'approval_required';
  readonly required_roles: readonly ('owner' | 'company_admin' | 'employee' | 'viewer')[];
  readonly required_entitlements: readonly string[];
  readonly required_assurance: number;
  readonly allows_operator_context: boolean;
  readonly allows_service_audience: boolean;
  readonly ttl_seconds: number;
}
export interface PolicyPolicyRevision {
  readonly revision_id: PolicyPolicyRevisionId;
  readonly namespace: string;
  readonly owner: string;
  readonly ruleset_digest: PolicyDigest;
  readonly rule_count: number;
  readonly published_at: string;
  readonly published_by: PolicyCanonicalId;
}
export interface Policy {
  readonly schema_version: 'ottili.policy/v2';
  readonly decision: PolicyDecisionResponse;
}

// ---------------------------------------------------------------- privacy.v2.schema.json
export type PrivacyTimestamp = string;
export type PrivacyDigest = string;
export type PrivacyId = string;
export type PrivacyOwnerId = string;
export type PrivacyCaseType =
  | 'access'
  | 'portability_export'
  | 'correction'
  | 'restriction'
  | 'objection'
  | 'deletion'
  | 'consent_withdrawal'
  | 'automated_decision_objection'
  | 'complaint_referral';
export type PrivacyCaseState =
  | 'intake'
  | 'identity_pending'
  | 'open'
  | 'discovering'
  | 'awaiting_approval'
  | 'fulfilling'
  | 'fulfilled'
  | 'partially_denied'
  | 'denied'
  | 'withdrawn'
  | 'expired';
export type PrivacyIdentityAssurance =
  | 'session'
  | 'verified_email'
  | 'elevated'
  | 'administrator_asserted'
  | 'unverified';
export type PrivacyDenialGround =
  | 'not_data_subject'
  | 'manifestly_unfounded'
  | 'excessive_repetition'
  | 'third_party_rights'
  | 'legal_obligation_to_retain'
  | 'legal_hold'
  | 'trade_secret'
  | 'out_of_scope'
  | 'identity_not_established';
export interface PrivacyPrivacyCaseScope {
  readonly products: readonly string[];
  readonly data_classes: readonly string[];
  readonly from?: string | null;
  readonly to?: string | null;
}
export interface PrivacyPrivacyCaseDenialsItem {
  readonly ground: PrivacyDenialGround;
  readonly detail: string;
  readonly scope_ref?: string | null;
}
export interface PrivacyPrivacyCase {
  readonly case_id: PrivacyId;
  readonly type: PrivacyCaseType;
  readonly state: PrivacyCaseState;
  readonly company_id: string;
  readonly subject_ref?: string | null;
  readonly requested_by_actor_id?: string | null;
  readonly received_at: PrivacyTimestamp;
  readonly due_at: PrivacyTimestamp;
  readonly extended_to?: string | null;
  readonly extension_reason?: string | null;
  readonly identity_assurance: PrivacyIdentityAssurance;
  readonly scope: PrivacyPrivacyCaseScope;
  readonly denials?: readonly PrivacyPrivacyCaseDenialsItem[];
  readonly result_ref?: string | null;
  readonly result_digest?: string | null;
  readonly closed_at?: string | null;
}
export interface PrivacyConnectorReceipt {
  readonly receipt_id: PrivacyId;
  readonly case_id: PrivacyId;
  readonly connector_id: string;
  readonly kind:
    | 'primary_store'
    | 'files'
    | 'search'
    | 'cache'
    | 'analytics'
    | 'backup'
    | 'subprocessor';
  readonly operation?: 'export' | 'delete' | 'anonymize' | 'restrict' | 'correct';
  readonly outcome: 'completed' | 'not_applicable' | 'deferred_to_expiry' | 'held' | 'failed';
  readonly record_count?: number | null;
  readonly deferred_until?: string | null;
  readonly hold_id?: string | null;
  readonly detail?: string | null;
  readonly content_digest?: PrivacyDigest;
  readonly at: PrivacyTimestamp;
}
export interface PrivacyRetentionPolicy {
  readonly policy_id: string;
  readonly version: number;
  readonly data_class: string;
  readonly product?: string | null;
  readonly trigger:
    | 'record_created'
    | 'last_activity'
    | 'account_deleted'
    | 'company_deleted'
    | 'contract_terminated'
    | 'app_uninstalled'
    | 'consent_withdrawn';
  readonly retain_days: number;
  readonly backup_retain_days?: number | null;
  readonly mechanism?: 'purge' | 'anonymize' | 'soft_delete_then_purge';
  readonly owner: PrivacyOwnerId;
  readonly evidence_ref?: string | null;
}
export interface PrivacyLegalHoldScope {
  readonly companies: readonly string[];
  readonly data_classes: readonly string[];
  readonly products?: readonly string[];
  readonly subject_refs?: readonly string[];
}
export interface PrivacyLegalHold {
  readonly hold_id: PrivacyId;
  readonly reason: string;
  readonly authority_ref: string;
  readonly scope: PrivacyLegalHoldScope;
  readonly created_at: PrivacyTimestamp;
  readonly expires_at: PrivacyTimestamp;
  readonly review_at: PrivacyTimestamp;
  readonly released_at?: string | null;
  readonly status: 'active' | 'expired' | 'released';
}
export type PrivacyConsentCategory =
  | 'strictly_necessary'
  | 'functional'
  | 'analytics'
  | 'marketing'
  | 'personalisation';
export interface PrivacyConsentVendor {
  readonly vendor_id: string;
  readonly display_name?: string | null;
  readonly category: PrivacyConsentCategory;
  readonly hosts: readonly string[];
  readonly subprocessor_id?: string | null;
  readonly status: 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED';
}
export interface PrivacyConsentRecordDecisionsItem {
  readonly category: PrivacyConsentCategory;
  readonly granted: boolean;
}
export interface PrivacyConsentRecord {
  readonly consent_id: PrivacyId;
  readonly subject_ref: string;
  readonly company_id?: string | null;
  readonly policy_version: string;
  readonly policy_digest?: string | null;
  readonly decisions: readonly PrivacyConsentRecordDecisionsItem[];
  readonly channel?: 'banner' | 'consent_center' | 'api' | 'do_not_track_default';
  readonly supersedes_consent_id?: string | null;
  readonly recorded_at: PrivacyTimestamp;
}
export interface PrivacyBreachCase {
  readonly breach_id: PrivacyId;
  readonly security_incident_ref?: string | null;
  readonly detected_at: PrivacyTimestamp;
  readonly aware_at: PrivacyTimestamp;
  readonly role_decision: 'controller' | 'processor' | 'UNDECIDED';
  readonly state:
    | 'triage'
    | 'assessing'
    | 'notifying_controller'
    | 'notifying_authority'
    | 'notifying_subjects'
    | 'remediating'
    | 'closed'
    | 'not_a_breach';
  readonly severity: 'low' | 'medium' | 'high' | 'critical';
  readonly affected_companies?: readonly string[];
  readonly data_classes?: readonly string[];
  readonly subject_count_estimate?: number | null;
  readonly authority_due_at?: string | null;
  readonly authority_notified_at?: string | null;
  readonly controller_notified_at?: string | null;
  readonly subjects_notified_at?: string | null;
  readonly notification_decision?:
    | 'required'
    | 'not_required_low_risk'
    | 'not_required_not_personal_data'
    | 'UNDECIDED';
  readonly decision_rationale?: string | null;
  readonly owner: PrivacyOwnerId;
  readonly closed_at?: string | null;
}
export interface Privacy {
  readonly schema_version: 'ottili.privacy/v2';
  readonly case: PrivacyPrivacyCase;
}

// ---------------------------------------------------------------- problem.v1.schema.json
export type ProblemProblemCode =
  | 'contract_violation'
  | 'unauthenticated'
  | 'reauthentication_required'
  | 'step_up_required'
  | 'permission_denied'
  | 'entitlement_required'
  | 'approval_required'
  | 'company_context_required'
  | 'company_access_denied'
  | 'not_found'
  | 'conflict'
  | 'revision_mismatch'
  | 'idempotency_key_required'
  | 'idempotency_key_reused'
  | 'validation_failed'
  | 'unknown_scope'
  | 'unsupported_contract_version'
  | 'invalid_cursor'
  | 'rate_limited'
  | 'quota_exceeded'
  | 'dependency_unavailable'
  | 'dependency_degraded'
  | 'timeout'
  | 'maintenance'
  | 'not_implemented'
  | 'internal_error';
export interface ProblemFieldErrorsItem {
  readonly path: string;
  readonly code: string;
  readonly message_key: string;
}
export interface Problem {
  readonly schema_version: 'ottili.problem/v1';
  readonly type: string;
  readonly code: ProblemProblemCode;
  readonly title: string;
  readonly status: number;
  readonly detail?: string | null;
  readonly instance?: string | null;
  readonly request_id: string;
  readonly trace_id: string;
  readonly retryable: boolean;
  readonly retry_after_seconds?: number | null;
  readonly field_errors?: readonly ProblemFieldErrorsItem[] | null;
}

// ---------------------------------------------------------------- product-manifest.v2.schema.json
export type ProductManifestDottedId = string;
export type ProductManifestSemver = string;
export type ProductManifestRange = string;
export type ProductManifestRouteBase = string;
export type ProductManifestRelativeRoute = string;
export type ProductManifestContractRef = string;
export type ProductManifestContractRefFragment = string;
export type ProductManifestActionDataClass =
  | 'public'
  | 'operational'
  | 'business_contact'
  | 'customer_content'
  | 'personal_data'
  | 'special_category'
  | 'company_confidential'
  | 'secret';
export type ProductManifestCapabilityId = string;
export type ProductManifestSettingKey = string;
export type ProductManifestSettingsScopeKind =
  | 'device'
  | 'user'
  | 'product'
  | 'company'
  | 'platform';
export type ProductManifestSettingValueType =
  | 'boolean'
  | 'integer'
  | 'number'
  | 'string'
  | 'enum'
  | 'duration_seconds'
  | 'secret_ref'
  | 'json';
export type ProductManifestSettingDataClass =
  | 'public'
  | 'operational'
  | 'company_confidential'
  | 'personal_data'
  | 'secret';
export type ProductManifestDeclarationId = string;
export type ProductManifestActionDataDestination =
  | 'none'
  | 'ottili_internal'
  | 'customer_tenant'
  | 'third_party'
  | 'public_internet';
export interface ProductManifestActionEffects {
  readonly mutation: 'none' | 'create' | 'update' | 'delete' | 'mixed';
  readonly externality: 'none' | 'ottili' | 'third_party' | 'public';
  readonly reversibility: 'reversible' | 'compensatable' | 'irreversible';
  readonly reads: readonly ProductManifestActionDataClass[];
  readonly writes: readonly ProductManifestActionDataClass[];
  readonly destinations: readonly ProductManifestActionDataDestination[];
}
export interface ProductManifestActionApproval {
  readonly policy: string;
  readonly expires_in_seconds: number;
}
export interface ProductManifestActionDeprecation {
  readonly status: 'deprecated' | 'withdrawn';
  readonly message_key: string;
  readonly sunset_at?: string | null;
}
export interface ProductManifestProductAction {
  readonly name: string;
  readonly version: ProductManifestSemver;
  readonly title_key?: string | null;
  readonly description_key?: string | null;
  readonly input_schema: ProductManifestContractRefFragment;
  readonly output_schema: ProductManifestContractRefFragment;
  readonly effect_summary_schema: ProductManifestContractRefFragment;
  readonly risk_class?: 'low' | 'moderate' | 'high' | 'critical';
  readonly required_permission: string;
  readonly required_entitlements?: readonly string[];
  readonly approval?: null | ProductManifestActionApproval;
  readonly idempotency: 'required' | 'supported' | 'none';
  readonly supports_dry_run?: boolean;
  readonly timeout_seconds?: number | null;
  readonly cancellation?: 'cooperative' | 'transactional' | 'unsupported';
  readonly effects: ProductManifestActionEffects;
  readonly deprecation?: null | ProductManifestActionDeprecation;
}
export interface ProductManifestIntegritySignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface ProductManifestIntegrity {
  readonly canonicalization: 'rfc8785-json';
  readonly digest: string;
  readonly signature: ProductManifestIntegritySignature;
}
export interface ProductManifestHost {
  readonly surface_id: ProductManifestDottedId;
  readonly route_base: ProductManifestRouteBase;
}
export interface ProductManifestDisplay {
  readonly name_key: string;
  readonly accent_token: string;
}
export interface ProductManifestRoutesItem {
  readonly id: ProductManifestDottedId;
  readonly path: ProductManifestRelativeRoute;
  readonly required_permissions: readonly string[];
}
export interface ProductManifestActionsShape {
  readonly catalog_ref: ProductManifestContractRef;
  readonly definitions?: readonly ProductManifestProductAction[];
}
export interface ProductManifestEntitlements {
  readonly requires: readonly ProductManifestCapabilityId[];
  readonly provides?: readonly ProductManifestCapabilityId[];
}
export interface ProductManifestSettingsDeclarationsItem {
  readonly key: ProductManifestSettingKey;
  readonly title: string;
  readonly description?: string | null;
  readonly value_type: ProductManifestSettingValueType;
  readonly options?: readonly (boolean | number | number | string)[] | null;
  readonly default_value: boolean | number | number | string | null;
  readonly writable_scopes?: readonly ProductManifestSettingsScopeKind[];
  readonly data_class: ProductManifestSettingDataClass;
  readonly requires_approval?: boolean;
}
export interface ProductManifestSettings {
  readonly declarations: readonly ProductManifestSettingsDeclarationsItem[];
}
export interface ProductManifestHealthProbesItem {
  readonly id: ProductManifestDeclarationId;
  readonly uri: string;
  readonly interval_seconds: number;
  readonly timeout_seconds?: number;
}
export interface ProductManifestHealth {
  readonly probes: readonly ProductManifestHealthProbesItem[];
}
export interface ProductManifestCompatibility {
  readonly foundation: ProductManifestRange;
  readonly contracts?: Readonly<Record<string, unknown>> | null;
}
export interface ProductManifestSearchProjectionsItem {
  readonly projection: string;
  readonly subject_type: string;
  readonly policy_action: string;
}
export interface ProductManifestNotificationTemplatesItem {
  readonly template_key: string;
  readonly subject_key: string;
  readonly body_key: string;
  readonly required_parameters: readonly string[];
  readonly allowed_channels: readonly (
    | 'inbox'
    | 'email'
    | 'sms'
    | 'push'
    | 'webhook_product'
    | 'chat'
  )[];
  readonly default_priority: 'low' | 'normal' | 'high' | 'security';
  readonly category?: string | null;
}
export interface ProductManifestSearchProvidersItem {
  readonly provider_id: string;
  readonly endpoint: string;
  readonly projection_kinds?: readonly (
    | 'product'
    | 'variant'
    | 'warehouse'
    | 'customer'
    | 'order'
    | 'invoice'
    | 'report'
    | 'custom'
  )[];
}
export interface ProductManifest {
  readonly schema_version: 'ottili.product/v2';
  readonly manifest_version: ProductManifestSemver;
  readonly product_family_id: ProductManifestDottedId;
  readonly namespace?: string;
  readonly product_id: ProductManifestDottedId;
  readonly product_version: ProductManifestSemver;
  readonly module_id: ProductManifestDottedId;
  readonly module_version: ProductManifestSemver;
  readonly owner: ProductManifestDottedId;
  readonly host: ProductManifestHost;
  readonly display: ProductManifestDisplay;
  readonly routes: readonly ProductManifestRoutesItem[];
  readonly capabilities?: Readonly<Record<string, unknown>> | null;
  readonly actions?: ProductManifestActionsShape | null;
  readonly data_classes: readonly string[];
  readonly events?: readonly string[] | null;
  readonly legal_profile?: string | null;
  readonly ai_profile?: string | null;
  readonly entitlements?: ProductManifestEntitlements;
  readonly settings?: ProductManifestSettings;
  readonly health?: ProductManifestHealth;
  readonly compatibility: ProductManifestCompatibility;
  readonly search_projections?: readonly ProductManifestSearchProjectionsItem[] | null;
  readonly notification_templates?: readonly ProductManifestNotificationTemplatesItem[] | null;
  readonly search_providers?: readonly ProductManifestSearchProvidersItem[] | null;
  readonly integrity: ProductManifestIntegrity;
}

// ---------------------------------------------------------------- projection.v1.schema.json
export interface ProjectionEntriesItem {
  readonly key: string;
  readonly value: string;
  readonly detail?: string | null;
}
export interface ProjectionIntegrity {
  readonly canonicalization: 'rfc8785-json';
  readonly digest: string;
}
export interface Projection {
  readonly schema_version: 'ottili.registry-projection/v1';
  readonly projection: 'version' | 'changelog' | 'status' | 'product' | 'api';
  readonly generated_at: string;
  readonly source_release_id: string;
  readonly source_revision_id: string;
  readonly source_chain_digest: string;
  readonly audience?:
    | 'engineering_alpha'
    | 'public_apache_package_alpha'
    | 'private_managed_beta'
    | 'public_beta_free'
    | 'paid_enterprise_ga';
  readonly published?: boolean;
  readonly entries: readonly ProjectionEntriesItem[];
  readonly integrity: ProjectionIntegrity;
}

// ---------------------------------------------------------------- registry-audit.v1.schema.json
export interface RegistryAudit {
  readonly schema_version: 'ottili.registry-audit/v1';
  readonly audit_id: string;
  readonly occurred_at: string;
  readonly actor: Readonly<Record<string, unknown>>;
  readonly operation: 'create' | 'update' | 'deprecate' | 'revoke';
  readonly record_kind:
    | 'product'
    | 'platform_surface'
    | 'app'
    | 'domain'
    | 'route'
    | 'capability_range'
    | 'release';
  readonly record_id: string;
  readonly expected_revision_id: string | null;
  readonly resulting_revision_id?: string | null;
  readonly outcome: 'accepted' | 'rejected';
  readonly reason_code:
    | 'accepted'
    | 'schema_invalid'
    | 'integrity_mismatch'
    | 'signature_invalid'
    | 'unknown_key'
    | 'revision_conflict'
    | 'record_revoked'
    | 'route_collision'
    | 'domain_collision'
    | 'auth_domain_contradiction'
    | 'retired_auth_domain'
    | 'unowned_operation'
    | 'owner_mismatch'
    | 'release_digest_mismatch'
    | 'immutable_identity_changed'
    | 'publisher_signature_missing'
    | 'publisher_signature_invalid'
    | 'publisher_key_algorithm_unsupported'
    | 'publisher_key_unknown'
    | 'publisher_key_revoked'
    | 'publisher_key_expired'
    | 'publisher_key_not_yet_valid'
    | 'publisher_key_company_mismatch'
    | 'publisher_key_environment_refused'
    | 'projection_refused'
    | 'permission_undeclared'
    | 'legal_profile_unknown'
    | 'compatibility_unsatisfiable'
    | 'environment_rollout_unknown'
    | 'route_id_collision'
    | 'action_namespace_not_owned'
    | 'action_version_ambiguous'
    | 'entitlement_self_granted'
    | 'entitlement_namespace_foreign'
    | 'setting_key_not_namespaced'
    | 'setting_key_duplicate'
    | 'setting_default_secret'
    | 'setting_options_invalid'
    | 'health_probe_duplicate'
    | 'health_probe_uri_invalid'
    | 'revision_store_unavailable';
  readonly detail?: string | null;
}

// ---------------------------------------------------------------- registry-revision.v1.schema.json
export interface RegistryRevisionCreatedBy {
  readonly actor_type: 'user' | 'service_account' | 'bimbo' | 'system';
  readonly actor_id: string;
  readonly audience: 'ottili.interactive' | 'ottili.service' | 'ottili.bimbo' | 'ottili.system';
}
export interface RegistryRevisionSignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface RegistryRevision {
  readonly schema_version: 'ottili.registry-revision/v1';
  readonly revision_id: string;
  readonly sequence: number;
  readonly record_kind:
    | 'product'
    | 'platform_surface'
    | 'app'
    | 'domain'
    | 'route'
    | 'capability_range'
    | 'release';
  readonly record_id: string;
  readonly previous_revision_id: string | null;
  readonly previous_chain_digest: string | null;
  readonly operation: 'create' | 'update' | 'deprecate' | 'revoke';
  readonly created_at: string;
  readonly created_by: RegistryRevisionCreatedBy;
  readonly record: Readonly<Record<string, unknown>>;
  readonly record_digest: string;
  readonly chain_digest: string;
  readonly signature: RegistryRevisionSignature;
}

// ---------------------------------------------------------------- release-manifest.v1.schema.json
export type ReleaseManifestSemver = string;
export type ReleaseManifestEnvironment = 'development' | 'staging' | 'production';
export type ReleaseManifestSecretRef = string;
export interface ReleaseManifestDeploymentVariable {
  readonly name: string;
  readonly required: boolean;
  readonly secret_refs: readonly ReleaseManifestSecretRef[];
}
export interface ReleaseManifestRollbackEvidence {
  readonly performed_at: string;
  readonly from_release_id: string;
  readonly to_release_id: string | null;
  readonly gate_outcome: 'passed' | 'failed';
  readonly manifest_digest: string;
}
export interface ReleaseManifestSubject {
  readonly kind:
    | 'product'
    | 'platform_surface'
    | 'app'
    | 'foundation'
    | 'service'
    | 'platform_packages';
  readonly id: string;
  readonly owner: string;
}
export interface ReleaseManifestSource {
  readonly repository: string;
  readonly commit: string;
  readonly tree_digest: string;
}
export interface ReleaseManifestVersionsComponentsItem {
  readonly name: string;
  readonly version: ReleaseManifestSemver;
}
export interface ReleaseManifestVersions {
  readonly release_version: ReleaseManifestSemver;
  readonly components: readonly ReleaseManifestVersionsComponentsItem[];
}
export interface ReleaseManifestContractsItem {
  readonly contract_id: string;
  readonly version: ReleaseManifestSemver;
  readonly schema_digest: string;
}
export interface ReleaseManifestArtifactsItem {
  readonly name: string;
  readonly kind: 'npm_tarball' | 'python_wheel' | 'container_image' | 'static_bundle';
  readonly digest: string;
}
export interface ReleaseManifestSbom {
  readonly format: 'cyclonedx-1.5-json' | 'spdx-2.3-json';
  readonly digest: string;
  readonly component_count: number;
}
export interface ReleaseManifestProvenance {
  readonly builder_id: string;
  readonly build_type: string;
  readonly invocation_digest: string;
  readonly materials_digest: string;
}
export interface ReleaseManifestMigration {
  readonly migration_version: string;
  readonly forward_only: boolean;
}
export interface ReleaseManifestAudience {
  readonly profile:
    | 'engineering_alpha'
    | 'public_apache_package_alpha'
    | 'private_managed_beta'
    | 'public_beta_free'
    | 'paid_enterprise_ga';
  readonly public_claim_allowed: boolean;
}
export interface ReleaseManifestHealthGateSli {
  readonly name: string;
  readonly operator: 'lt' | 'lte' | 'eq' | 'gte' | 'gt';
  readonly threshold: number;
}
export interface ReleaseManifestHealthGate {
  readonly objective:
    | 'all_required_components_ok'
    | 'all_required_components_healthy'
    | 'sli_within_objective';
  readonly sli?: ReleaseManifestHealthGateSli;
  readonly window_seconds: number;
  readonly min_observations: number;
  readonly required_components: readonly string[];
}
export interface ReleaseManifestDeployment {
  readonly environment: ReleaseManifestEnvironment;
  readonly promoted_from?: readonly ReleaseManifestEnvironment[] | null;
  readonly required_variables: readonly ReleaseManifestDeploymentVariable[];
}
export interface ReleaseManifestRollback {
  readonly strategy: 'redeploy_previous_digest' | 'forward_fix_only' | 'restore_from_backup';
  readonly target_release_id: string | null;
  readonly verified: boolean;
  readonly evidence?: ReleaseManifestRollbackEvidence;
}
export interface ReleaseManifestIntegritySignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface ReleaseManifestIntegrity {
  readonly canonicalization: 'rfc8785-json';
  readonly digest: string;
  readonly signature: ReleaseManifestIntegritySignature;
}
export interface ReleaseManifest {
  readonly schema_version: 'ottili.release/v1';
  readonly release_id: string;
  readonly subject: ReleaseManifestSubject;
  readonly source: ReleaseManifestSource;
  readonly versions: ReleaseManifestVersions;
  readonly contracts: readonly ReleaseManifestContractsItem[];
  readonly artifacts: readonly ReleaseManifestArtifactsItem[];
  readonly sbom: ReleaseManifestSbom;
  readonly provenance: ReleaseManifestProvenance;
  readonly migration: ReleaseManifestMigration;
  readonly audience: ReleaseManifestAudience;
  readonly health_gate?: ReleaseManifestHealthGate;
  readonly deployment?: ReleaseManifestDeployment;
  readonly rollback: ReleaseManifestRollback;
  readonly integrity: ReleaseManifestIntegrity;
}

// ---------------------------------------------------------------- request-context.v1.schema.json
export type RequestContextIdempotencyKey = string;
export type RequestContextIdempotencyKeyOrNull = string | null;
export type RequestContextRevision = string;
export interface RequestContextPageRequest {
  readonly limit: number;
  readonly cursor?: string | null;
}
export interface RequestContextCursorPayload {
  readonly v: 1;
  readonly sort: string;
  readonly last_key: string;
  readonly company_id?: string | null;
  readonly issued_at: string;
}
export interface RequestContextRevisionPrecondition {
  readonly mode: 'required' | 'supported' | 'none';
  readonly if_match?: string | null;
}
export interface RequestContext {
  readonly schema_version: 'ottili.request-context/v1';
  readonly request_id: string;
  readonly trace_id: string;
  readonly span_id?: string | null;
  readonly correlation_id?: string | null;
  readonly causation_id?: string | null;
  readonly idempotency_key?: RequestContextIdempotencyKeyOrNull;
  readonly if_match?: string | null;
  readonly company_id?: string | null;
}

// ---------------------------------------------------------------- rollout.v2.schema.json
export type RolloutTimestamp = string;
export type RolloutDigest = string;
export type RolloutId = string;
export type RolloutRevision = string;
export type RolloutOwnerId = string;
export type RolloutFlagKey = string;
export type RolloutFlagType = 'boolean' | 'string' | 'integer' | 'json';
export type RolloutEnvironment = 'development' | 'staging' | 'production';
export interface RolloutVariant {
  readonly key: string;
  readonly value: boolean | number | number | string | null;
  readonly description?: string | null;
}
export interface RolloutTargetRule {
  readonly rule_id: string;
  readonly variant_key: string;
  readonly company_ids?: readonly RolloutId[];
  readonly product_ids?: readonly string[];
  readonly environments?: readonly RolloutEnvironment[];
  readonly percentage?: number | null;
}
export interface RolloutKillSwitch {
  readonly engaged: boolean;
  readonly variant_key?: string | null;
  readonly engaged_by?: string | null;
  readonly engaged_at?: string | null;
  readonly reason?: string | null;
}
export interface RolloutFlagDefinition {
  readonly key: RolloutFlagKey;
  readonly owner: RolloutOwnerId;
  readonly description?: string | null;
  readonly flag_type: RolloutFlagType;
  readonly variants: readonly RolloutVariant[];
  readonly default_variant_key: string;
  readonly rules: readonly RolloutTargetRule[];
  readonly kill_switch: RolloutKillSwitch;
  readonly state: 'active' | 'archived';
  readonly expires_at?: string | null;
  readonly updated_by: RolloutId;
  readonly updated_at: RolloutTimestamp;
  readonly revision: RolloutRevision;
}
export interface RolloutEvaluationContext {
  readonly company_id: RolloutId;
  readonly environment: RolloutEnvironment;
  readonly product_id?: string | null;
  readonly actor_id?: string | null;
}
export interface RolloutEvaluation {
  readonly key: RolloutFlagKey;
  readonly variant_key: string;
  readonly value: boolean | number | number | string | null;
  readonly reason_code:
    | 'kill_switch'
    | 'rule_match'
    | 'percentage'
    | 'default'
    | 'unknown_flag'
    | 'archived'
    | 'expired';
  readonly matched_rule_id?: string | null;
  readonly flag_revision: RolloutRevision;
  readonly evaluated_at: RolloutTimestamp;
}
export interface RolloutSnapshot {
  readonly store_revision: RolloutRevision;
  readonly taken_at: RolloutTimestamp;
  readonly flags: readonly RolloutFlagDefinition[];
}
export interface Rollout {
  readonly schema_version: 'ottili.rollout/v2';
  readonly flag: RolloutFlagDefinition;
}

// ---------------------------------------------------------------- route-manifest.v1.schema.json
export interface RouteManifestOperationDeprecationShape {
  readonly since: string;
  readonly sunset_at: string;
  readonly adapter_id: string;
  readonly removal_gate: string;
}
export interface RouteManifestOperation {
  readonly operation_id: string;
  readonly method: 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly path: string;
  readonly owner: string;
  readonly contract_id: string;
  readonly auth_scheme:
    | 'session'
    | 'bearer_jwt'
    | 'api_key'
    | 'internal_service'
    | 'operator_admin'
    | 'public_anonymous';
  readonly company_scope: 'company_scoped' | 'user_scoped' | 'operator_scoped' | 'unscoped';
  readonly idempotency: 'required' | 'supported' | 'none';
  readonly revision_precondition?: 'required' | 'supported' | 'none';
  readonly classification: 'public' | 'internal' | 'operator';
  readonly deprecation?: RouteManifestOperationDeprecationShape | null;
}
export interface RouteManifestIntegritySignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface RouteManifestIntegrity {
  readonly canonicalization: 'rfc8785-json';
  readonly digest: string;
  readonly signature: RouteManifestIntegritySignature;
}
export interface RouteManifest {
  readonly schema_version: 'ottili.route-manifest/v1';
  readonly domain_id: string;
  readonly owner: string;
  readonly operations: readonly RouteManifestOperation[];
  readonly integrity: RouteManifestIntegrity;
}

// ---------------------------------------------------------------- search.v2.schema.json
export type SearchTimestamp = string;
export type SearchDigest = string;
export type SearchId = string;
export type SearchRevision = string;
export type SearchOwnerId = string;
export type SearchAclTerm = string;
export interface SearchAuthorizationInputs {
  readonly acl_terms: readonly SearchAclTerm[];
  readonly policy_action: string;
  readonly resource_id?: string | null;
  readonly revoked_at?: string | null;
}
export interface SearchFacetValue {
  readonly name: string;
  readonly value: string;
}
export interface SearchSearchDocument {
  readonly document_id: SearchId;
  readonly company_id: SearchId;
  readonly product_id: string;
  readonly projection: string;
  readonly subject_type: string;
  readonly subject_id: string;
  readonly title: string;
  readonly text: string;
  readonly facets: readonly SearchFacetValue[];
  readonly authorization: SearchAuthorizationInputs;
  readonly source_revision: SearchRevision;
  readonly indexed_at: SearchTimestamp;
  readonly deleted_at?: string | null;
}
export interface SearchSearchProjection {
  readonly projection: string;
  readonly product_id: string;
  readonly owner: SearchOwnerId;
  readonly subject_type: string;
  readonly policy_action: string;
  readonly revision: SearchRevision;
  readonly created_at?: SearchTimestamp;
  readonly updated_at?: SearchTimestamp;
}
export interface SearchSearchProjectionList {
  readonly product_id: string;
  readonly projections: readonly SearchSearchProjection[];
}
export interface SearchSearchQuery {
  readonly company_id: SearchId;
  readonly actor_id: SearchId;
  readonly text: string;
  readonly acl_terms: readonly SearchAclTerm[];
  readonly product_ids?: readonly string[];
  readonly projections?: readonly string[];
  readonly facets?: readonly SearchFacetValue[];
  readonly limit: number;
  readonly cursor?: string | null;
}
export interface SearchResultProvenance {
  readonly projection: string;
  readonly source_revision: SearchRevision;
  readonly indexed_at: SearchTimestamp;
  readonly pre_filter_terms: readonly SearchAclTerm[];
  readonly post_check: 'allowed' | 'denied' | 'not_evaluated';
  readonly policy_revision?: string | null;
}
export interface SearchSearchHit {
  readonly document_id: SearchId;
  readonly product_id: string;
  readonly subject_type: string;
  readonly subject_id: string;
  readonly title: string;
  readonly snippet?: string | null;
  readonly score: number;
  readonly provenance: SearchResultProvenance;
}
export interface SearchSearchResult {
  readonly hits: readonly SearchSearchHit[];
  readonly total_matched: number;
  readonly dropped_by_post_check: number;
  readonly dropped_stale?: number;
  readonly query_revision: SearchRevision;
  readonly evaluated_at: SearchTimestamp;
  readonly cursor?: string | null;
}
export interface SearchProjectionRegistration {
  readonly projection: string;
  readonly product_id: string;
  readonly owner: SearchOwnerId;
  readonly subject_type: string;
  readonly policy_action: string;
  readonly revision: SearchRevision;
}
export interface Search {
  readonly schema_version: 'ottili.search/v2';
  readonly document: SearchSearchDocument;
}

// ---------------------------------------------------------------- security.v2.schema.json
export type SecurityOwnerId = string;
export type SecurityTimestamp = string;
export type SecurityDigest = string;
export type SecurityCompanyId = string;
export type SecuritySecretRef = string;
export interface SecuritySecretRecordRotation {
  readonly interval_days: number;
  readonly last_rotated_at: SecurityTimestamp | null;
  readonly overlap_seconds: number;
  readonly state: 'current' | 'rotating' | 'overdue' | 'pinned';
}
export interface SecuritySecretRecord {
  readonly ref: SecuritySecretRef;
  readonly owner: SecurityOwnerId;
  readonly data_class: 'secret';
  readonly company_id?: SecurityCompanyId | null;
  readonly rotation: SecuritySecretRecordRotation;
  readonly state: 'active' | 'rotating' | 'revoked' | 'expired';
  readonly created_at: SecurityTimestamp;
  readonly last_accessed_at: SecurityTimestamp | null;
  readonly consumers: readonly SecurityOwnerId[];
}
export interface SecuritySecretAccessReceipt {
  readonly receipt_id: string;
  readonly ref: SecuritySecretRef;
  readonly workload_id: string;
  readonly company_id?: SecurityCompanyId | null;
  readonly requested_at: SecurityTimestamp;
  readonly outcome:
    | 'granted'
    | 'denied_policy'
    | 'denied_revoked'
    | 'denied_expired'
    | 'unknown_reference'
    | 'denied_wrong_company';
  readonly trace_id?: string | null;
}
export interface SecurityWorkloadAttestation {
  readonly workload_id: string;
  readonly audience: 'ottili.service' | 'ottili.system' | 'ottili.bimbo';
  readonly company_id?: SecurityCompanyId | null;
  readonly issued_at: SecurityTimestamp;
  readonly not_after: SecurityTimestamp;
  readonly binding_digest: SecurityDigest;
  readonly assurance: 'platform_signed' | 'mutual_tls' | 'environment_asserted';
}
export interface SecurityTrustBoundary {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly direction: 'inbound' | 'outbound' | 'bidirectional';
  readonly input_contract: string;
  readonly output_contract: string;
  readonly authentication: 'session' | 'workload' | 'signed_manifest' | 'none_public';
  readonly data_classes: readonly (
    | 'public'
    | 'operational'
    | 'business_contact'
    | 'customer_content'
    | 'personal_data'
    | 'special_category'
    | 'company_confidential'
    | 'secret'
  )[];
}
export interface SecurityEgressRule {
  readonly id: string;
  readonly owner: SecurityOwnerId;
  readonly host: string;
  readonly ports: readonly number[];
  readonly schemes: readonly ('https' | 'http')[];
  readonly purpose: string;
  readonly data_classes_out: readonly (
    | 'public'
    | 'operational'
    | 'business_contact'
    | 'customer_content'
    | 'personal_data'
    | 'special_category'
    | 'company_confidential'
  )[];
  readonly max_redirects?: number;
  readonly expires_at?: SecurityTimestamp | null;
}
export interface SecurityEgressDecision {
  readonly decision: 'allow' | 'deny';
  readonly reason_code:
    | 'allowed'
    | 'scheme_not_allowed'
    | 'host_not_allowlisted'
    | 'port_not_allowlisted'
    | 'private_address'
    | 'loopback_address'
    | 'link_local_address'
    | 'metadata_endpoint'
    | 'unspecified_address'
    | 'unique_local_address'
    | 'dns_resolution_failed'
    | 'dns_rebinding_detected'
    | 'redirect_limit_exceeded'
    | 'redirect_off_allowlist'
    | 'credentials_in_url'
    | 'rule_expired'
    | 'data_class_not_permitted';
  readonly requested_url_digest: SecurityDigest;
  readonly rule_id?: string | null;
  readonly hop: number;
  readonly resolved_addresses?: readonly string[];
  readonly evaluated_at: SecurityTimestamp;
}
export interface SecurityAbuseControl {
  readonly id: string;
  readonly scope: string;
  readonly sensitivity: 'sensitive_mutation' | 'authentication' | 'read' | 'public';
  readonly limit: number;
  readonly window_seconds: number;
  readonly key_dimensions: readonly (
    | 'company'
    | 'subject'
    | 'workload'
    | 'route'
    | 'source_prefix'
  )[];
  readonly on_exceeded: 'deny' | 'challenge' | 'queue';
  readonly on_backend_unavailable: 'deny' | 'allow';
}
export interface SecurityArtifactVerification {
  readonly artifact: string;
  readonly digest: SecurityDigest;
  readonly signature_state:
    | 'VERIFIED'
    | 'NOT_SIGNED'
    | 'SIGNATURE_INVALID'
    | 'KEY_UNKNOWN'
    | 'KEY_REVOKED';
  readonly provenance_state: 'VERIFIED' | 'ABSENT' | 'MISMATCHED';
  readonly key_id?: string | null;
  readonly verified_at: SecurityTimestamp;
}
export interface SecurityThreatModelDataFlowsItem {
  readonly from: string;
  readonly to: string;
  readonly data_classes: readonly (
    | 'public'
    | 'operational'
    | 'business_contact'
    | 'customer_content'
    | 'personal_data'
    | 'special_category'
    | 'company_confidential'
    | 'secret'
  )[];
}
export interface SecurityThreatModelMisuseCasesItemControlsItem {
  readonly id: string;
  readonly kind: 'preventive' | 'detective' | 'corrective';
  readonly test: string;
}
export interface SecurityThreatModelMisuseCasesItem {
  readonly id: string;
  readonly description: string;
  readonly controls: readonly SecurityThreatModelMisuseCasesItemControlsItem[];
}
export interface SecurityThreatModel {
  readonly id: string;
  readonly subject: string;
  readonly subject_kind: 'service' | 'action' | 'app_permission' | 'extension' | 'integration';
  readonly owner: SecurityOwnerId;
  readonly risk: 'high' | 'medium' | 'low';
  readonly assets: readonly string[];
  readonly data_flows: readonly SecurityThreatModelDataFlowsItem[];
  readonly boundaries: readonly string[];
  readonly misuse_cases: readonly SecurityThreatModelMisuseCasesItem[];
  readonly reviewed_at: SecurityTimestamp;
}
export interface SecuritySecurityExceptionScope {
  readonly component: SecurityOwnerId;
  readonly environments: readonly ('integration' | 'staging' | 'production')[];
}
export interface SecuritySecurityException {
  readonly id: string;
  readonly finding_ids: readonly string[];
  readonly scope: SecuritySecurityExceptionScope;
  readonly justification: string;
  readonly approver: string;
  readonly granted_at: SecurityTimestamp;
  readonly expires_at: SecurityTimestamp;
  readonly compensating_controls: readonly string[];
}
export interface SecurityVulnerabilityFinding {
  readonly id: string;
  readonly source: 'dependency' | 'sast' | 'secret_scan' | 'container' | 'iac' | 'manual';
  readonly severity: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  readonly component: SecurityOwnerId;
  readonly state: 'open' | 'fixed' | 'excepted' | 'false_positive';
  readonly detected_at: SecurityTimestamp;
  readonly exception_id?: string | null;
}
export interface SecuritySecurityRuntime {
  readonly generated_at: SecurityTimestamp;
  readonly egress: readonly SecurityEgressRule[];
  readonly abuse_controls: readonly SecurityAbuseControl[];
  readonly trust_boundaries: readonly SecurityTrustBoundary[];
  readonly threat_models: readonly SecurityThreatModel[];
  readonly exceptions: readonly SecuritySecurityException[];
}
export interface Security {
  readonly schema_version: 'ottili.security/v2';
  readonly runtime: SecuritySecurityRuntime;
}

// ---------------------------------------------------------------- settings.v2.schema.json
export type SettingsTimestamp = string;
export type SettingsDigest = string;
export type SettingsId = string;
export type SettingsRevision = string;
export type SettingsOwnerId = string;
export type SettingsSecretRef = string;
export type SettingsSettingKey = string;
export type SettingsScopeKind = 'device' | 'user' | 'product' | 'company' | 'platform';
export interface SettingsScope {
  readonly kind: SettingsScopeKind;
  readonly company_id?: string | null;
  readonly actor_id?: string | null;
  readonly product_id?: string | null;
  readonly device_id?: string | null;
}
export type SettingsValueType =
  | 'boolean'
  | 'integer'
  | 'number'
  | 'string'
  | 'enum'
  | 'duration_seconds'
  | 'secret_ref'
  | 'json';
export interface SettingsConstraints {
  readonly minimum?: number | null;
  readonly maximum?: number | null;
  readonly min_length?: number | null;
  readonly max_length?: number | null;
  readonly pattern?: string | null;
  readonly enum_values?: readonly string[];
}
export interface SettingsSettingDeclaration {
  readonly key: SettingsSettingKey;
  readonly owner: SettingsOwnerId;
  readonly title_key?: string | null;
  readonly value_type: SettingsValueType;
  readonly writable_scopes: readonly SettingsScopeKind[];
  readonly default_value: boolean | number | number | string | null;
  readonly constraints?: null | SettingsConstraints;
  readonly data_class:
    | 'public'
    | 'operational'
    | 'company_confidential'
    | 'personal_data'
    | 'secret';
  readonly policy_action?: string | null;
  readonly requires_approval?: boolean;
  readonly revision: SettingsRevision;
}
export interface SettingsSettingValue {
  readonly key: SettingsSettingKey;
  readonly scope: SettingsScope;
  readonly value: boolean | number | number | string | null;
  readonly set_by: SettingsId;
  readonly set_at: SettingsTimestamp;
  readonly approval_receipt_id?: string | null;
  readonly revision: SettingsRevision;
  readonly locked?: boolean;
}
export interface SettingsResolvedSetting {
  readonly key: SettingsSettingKey;
  readonly value: boolean | number | number | string | null;
  readonly source_scope: SettingsScopeKind;
  readonly value_type: SettingsValueType;
  readonly redacted: boolean;
  readonly revision?: string | null;
  readonly locked?: boolean;
}
export interface SettingsWriteRequest {
  readonly key: SettingsSettingKey;
  readonly scope: SettingsScope;
  readonly value: boolean | number | number | string | null;
  readonly actor_id: SettingsId;
  readonly if_match?: string | null;
  readonly approval_receipt_id?: string | null;
}
export interface SettingsWriteVerdict {
  readonly accepted: boolean;
  readonly reason_code:
    | 'written'
    | 'undeclared_key'
    | 'scope_not_writable'
    | 'type_mismatch'
    | 'constraint_violated'
    | 'revision_conflict'
    | 'revision_required'
    | 'secret_value_rejected'
    | 'permission_denied'
    | 'approval_required'
    | 'wrong_company';
  readonly revision?: string | null;
  readonly current_revision?: string | null;
}
export interface Settings {
  readonly schema_version: 'ottili.settings/v2';
  readonly declaration: SettingsSettingDeclaration;
}

// ---------------------------------------------------------------- shell-attach-conformance.v1.schema.json
export type ShellAttachConformanceProblemCode =
  | 'contract_violation'
  | 'unauthenticated'
  | 'reauthentication_required'
  | 'step_up_required'
  | 'permission_denied'
  | 'entitlement_required'
  | 'approval_required'
  | 'company_context_required'
  | 'company_access_denied'
  | 'not_found'
  | 'conflict'
  | 'revision_mismatch'
  | 'idempotency_key_required'
  | 'idempotency_key_reused'
  | 'validation_failed'
  | 'unknown_scope'
  | 'unsupported_contract_version'
  | 'invalid_cursor'
  | 'rate_limited'
  | 'quota_exceeded'
  | 'dependency_unavailable'
  | 'dependency_degraded'
  | 'timeout'
  | 'maintenance'
  | 'not_implemented'
  | 'internal_error';
export interface ShellAttachConformanceBoundary {
  readonly exported: boolean;
  readonly module_id: 'ottili.foundation.react/boundary';
  readonly marker: string;
}
export interface ShellAttachConformanceAttachDisposer {
  readonly safe_to_call_twice: boolean;
}
export interface ShellAttachConformanceAttach {
  readonly exported: boolean;
  readonly module_id: 'ottili.foundation.shell/attach';
  readonly idempotent: boolean;
  readonly disposer: ShellAttachConformanceAttachDisposer;
}
export interface ShellAttachConformanceIdempotency {
  readonly same_root_same_disposer: boolean;
  readonly distinct_roots_distinct_disposers: boolean;
}
export interface ShellAttachConformanceProblemDocument {
  readonly invalid_root_throws: boolean;
  readonly code: 'SHELL_ATTACH_INVALID_ROOT' | 'SHELL_ATTACH_DEGRADED';
}
export interface ShellAttachConformanceTenantIsolation {
  readonly registry_keyed_by_root: boolean;
  readonly disposer_targets_one_shell: boolean;
}
export interface ShellAttachConformance {
  readonly schema_version: 'ottili.foundation.shell-attach-conformance/v1';
  readonly product_id: string;
  readonly boundary: ShellAttachConformanceBoundary;
  readonly attach: ShellAttachConformanceAttach;
  readonly idempotency: ShellAttachConformanceIdempotency;
  readonly problem_document: ShellAttachConformanceProblemDocument;
  readonly tenant_isolation?: ShellAttachConformanceTenantIsolation;
}

// ---------------------------------------------------------------- surface-manifest.v1.schema.json
export type SurfaceManifestDottedId = string;
export type SurfaceManifestHttpsOrigin = string;
export interface SurfaceManifestIntegritySignature {
  readonly key_id: string;
  readonly algorithm: 'ed25519';
  readonly value: string;
}
export interface SurfaceManifestIntegrity {
  readonly canonicalization: 'rfc8785-json';
  readonly digest: string;
  readonly signature: SurfaceManifestIntegritySignature;
}
export interface SurfaceManifestHost {
  readonly origin: SurfaceManifestHttpsOrigin;
  readonly route_base: string;
}
export interface SurfaceManifest {
  readonly schema_version: 'ottili.platform-surface/v1';
  readonly platform_surface_id: SurfaceManifestDottedId;
  readonly owner: SurfaceManifestDottedId;
  readonly host: SurfaceManifestHost;
  readonly consumes_products: readonly SurfaceManifestDottedId[];
  readonly required_operator_permissions: readonly string[];
  readonly foundation_range: string;
  readonly release_id: string;
  readonly integrity: SurfaceManifestIntegrity;
}
