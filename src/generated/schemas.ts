// GENERATED FILE — DO NOT EDIT.
//
// Source: packages/contracts-core/src/contracts/*.schema.json
// Generator: tooling/contracts/generate.mjs
//
// Regeneration is a required gate. A hand edit here is detected as a generation diff,
// which is the whole point of keeping the schema source and the language bindings apart.

import type { JsonSchema } from '../validate.js';

/** Ottili Action definition, preflight, execution and receipt — canonical digest sha256:7072a1a87f1c91b785d56c0471c0efb302d513d1b3c2d440d6115909db50e38e */
export const ACTION_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/action/v1',
  title: 'Ottili Action definition, preflight, execution and receipt',
  description:
    "Blueprint chapter 33. An Action is an executable typed capability, machine-discoverable so Rooke can invoke it without screenshots. Platform owns the Action *framework* — this schema — and never a product's Action catalogue. Execution is preflight → optional dry run → plan disclosure → approval/step-up → execution-time reauthorization → execute → verify/compensate → receipt. A receipt whose observed effects exceed the declaration is a contract violation and a security event.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'definition'],
  properties: {
    schema_version: {
      const: 'ottili.action/v1',
    },
    definition: {
      $ref: '#/$defs/actionDefinition',
    },
  },
  $defs: {
    actionId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    dataClass: {
      enum: [
        'public',
        'operational',
        'business_contact',
        'customer_content',
        'personal_data',
        'special_category',
        'company_confidential',
        'secret',
      ],
    },
    dataDestination: {
      enum: ['none', 'ottili_internal', 'customer_tenant', 'third_party', 'public_internet'],
    },
    schemaRef: {
      description:
        "A reference to a registered contract schema. Platform never inlines a product's domain schema; it references the provider-owned contract.",
      type: 'string',
      pattern:
        '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+$',
    },
    actionDefinition: {
      type: 'object',
      additionalProperties: false,
      required: [
        'id',
        'version',
        'owner',
        'input_schema',
        'output_schema',
        'required_permissions',
        'effects',
        'supports_dry_run',
        'idempotency',
        'timeout_seconds',
        'cancellation',
        'retry_safety',
        'effect_summary_schema',
      ],
      properties: {
        id: {
          $ref: '#/$defs/actionId',
        },
        version: {
          $ref: '#/$defs/semver',
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        input_schema: {
          $ref: '#/$defs/schemaRef',
        },
        output_schema: {
          $ref: '#/$defs/schemaRef',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        required_entitlements: {
          type: ['array', 'null'],
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        effects: {
          $ref: '#/$defs/effects',
        },
        supports_dry_run: {
          type: 'boolean',
        },
        idempotency: {
          enum: ['required', 'supported', 'none'],
        },
        revision_precondition: {
          enum: ['required', 'supported', 'none'],
        },
        timeout_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 86400,
        },
        cancellation: {
          enum: ['cooperative', 'transactional', 'unsupported'],
        },
        retry_safety: {
          enum: ['safe', 'idempotency_key_required', 'unsafe'],
        },
        cost_budget_schema: {
          type: ['string', 'null'],
        },
        compensation_action: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['id', 'version_range'],
          properties: {
            id: {
              $ref: '#/$defs/actionId',
            },
            version_range: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
          },
        },
        secret_refs: {
          type: ['array', 'null'],
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['ref', 'purpose'],
            properties: {
              ref: {
                type: 'string',
                pattern: '^secret://[a-z0-9][a-z0-9./_-]*$',
              },
              purpose: {
                type: 'string',
                minLength: 1,
                maxLength: 256,
              },
            },
          },
        },
        provider_data_use_profile: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        approval: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['policy', 'expires_in_seconds'],
          properties: {
            policy: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
            expires_in_seconds: {
              type: 'integer',
              minimum: 60,
              maximum: 2592000,
            },
          },
        },
        effect_summary_schema: {
          $ref: '#/$defs/schemaRef',
        },
      },
    },
    effects: {
      type: 'object',
      additionalProperties: false,
      required: ['mutation', 'externality', 'reversibility', 'reads', 'writes', 'destinations'],
      properties: {
        mutation: {
          enum: ['none', 'create', 'update', 'delete', 'mixed'],
        },
        externality: {
          enum: ['none', 'ottili', 'third_party', 'public'],
        },
        reversibility: {
          enum: ['reversible', 'compensatable', 'irreversible'],
        },
        reads: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dataClass',
          },
        },
        writes: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dataClass',
          },
        },
        destinations: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dataDestination',
          },
        },
      },
    },
    preflightRequest: {
      type: 'object',
      additionalProperties: false,
      required: ['schema_version', 'action_id', 'action_version', 'input_digest', 'dry_run'],
      properties: {
        schema_version: {
          const: 'ottili.action.preflight-request/v1',
        },
        action_id: {
          $ref: '#/$defs/actionId',
        },
        action_version: {
          $ref: '#/$defs/semver',
        },
        input_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        dry_run: {
          type: 'boolean',
        },
        idempotency_key: {
          type: ['string', 'null'],
          pattern: '^[A-Za-z0-9][A-Za-z0-9._~-]{15,127}$',
        },
      },
    },
    preflightResult: {
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'decision',
        'policy_revision',
        'reason_code',
        'declared_effects',
        'plan_digest',
      ],
      properties: {
        schema_version: {
          const: 'ottili.action.preflight-result/v1',
        },
        decision: {
          enum: ['allow', 'deny', 'challenge', 'approval_required'],
        },
        policy_revision: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        reason_code: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        declared_effects: {
          $ref: '#/$defs/effects',
        },
        plan_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        approval_ref: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    executionRequest: {
      type: 'object',
      additionalProperties: false,
      required: ['schema_version', 'action_id', 'action_version', 'plan_digest', 'input_digest'],
      properties: {
        schema_version: {
          const: 'ottili.action.execution-request/v1',
        },
        action_id: {
          $ref: '#/$defs/actionId',
        },
        action_version: {
          $ref: '#/$defs/semver',
        },
        plan_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        input_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        idempotency_key: {
          type: ['string', 'null'],
          pattern: '^[A-Za-z0-9][A-Za-z0-9._~-]{15,127}$',
        },
        if_match: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 256,
        },
        approval_ref: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    receipt: {
      description:
        'Chapter 33: the receipt records actor chain, digests, policy revision, idempotency key, declared AND observed effects and destinations, cost, data-use profile, resource revisions, compensation and trace.',
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'receipt_id',
        'action_id',
        'action_version',
        'action_digest',
        'outcome',
        'occurred_at',
        'actor_chain',
        'company_id',
        'policy_revision',
        'input_digest',
        'declared_effects',
        'observed_effects',
        'trace_id',
      ],
      properties: {
        schema_version: {
          const: 'ottili.action.receipt/v1',
        },
        receipt_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        action_id: {
          $ref: '#/$defs/actionId',
        },
        action_version: {
          $ref: '#/$defs/semver',
        },
        action_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        outcome: {
          enum: ['succeeded', 'failed', 'compensated', 'cancelled', 'denied', 'timed_out'],
        },
        occurred_at: {
          type: 'string',
          format: 'date-time',
        },
        actor_chain: {
          type: 'object',
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        policy_revision: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        idempotency_key: {
          type: ['string', 'null'],
          pattern: '^[A-Za-z0-9][A-Za-z0-9._~-]{15,127}$',
        },
        input_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        declared_effects: {
          $ref: '#/$defs/effects',
        },
        observed_effects: {
          $ref: '#/$defs/effects',
        },
        resource_revisions: {
          type: ['array', 'null'],
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['type', 'id', 'revision'],
            properties: {
              type: {
                type: 'string',
                minLength: 1,
                maxLength: 128,
              },
              id: {
                type: 'string',
                minLength: 1,
                maxLength: 256,
              },
              revision: {
                type: 'string',
                minLength: 1,
                maxLength: 256,
              },
            },
          },
        },
        cost: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['currency', 'amount_minor'],
          properties: {
            currency: {
              type: 'string',
              pattern: '^[A-Z]{3}$',
            },
            amount_minor: {
              type: 'integer',
              minimum: 0,
            },
          },
        },
        provider_data_use_profile: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        compensation_receipt_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        trace_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
      },
    },
  },
};

/** Ottili AI gateway — model and provider registry, routing policy, data-use policy, generation and embedding ports, provider metering — canonical digest sha256:f45f409c7554fa7caf77f8f432305ce1eaa02b26c381faf2d51efbc0c7b760a9 */
export const AI_GATEWAY_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/ai-gateway/v2',
  title:
    'Ottili AI gateway — model and provider registry, routing policy, data-use policy, generation and embedding ports, provider metering',
  description:
    "Blueprint chapters 63 and 69. This promotes `contract://platform/ai-gateway/v2` from an owner-hosted surface to a canonical schema. The gateway routes, enforces and measures; it does not price. `providerMeteringEvent` carries the provider request id, the token counts, the model and profile, the company, the product, the region, the policy revision and the raw cost the provider reported — and it deliberately has no member for a billable amount, a credit, a rate or a running total, because the billable ledger is `services/usage` in a later milestone and two ledgers over one fact is the failure this boundary exists to prevent. Policy is enforced *before* a request leaves: the data-use, retention and region members are inputs to a decision the gateway makes, not labels attached to a request it already sent. BYOK and platform profiles are separate records with separate credential references, so a tenant's own key can never be charged to the platform's account or vice versa. And the schema carries no prompt, no evaluation and no conversation model: product prompts belong to LD3 and HQ, and the turn model belongs to Rooke.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'profile'],
  properties: {
    schema_version: {
      const: 'ottili.ai-gateway/v2',
    },
    profile: {
      $ref: '#/$defs/providerProfile',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    secretRef: {
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    region: {
      description:
        'Where a request may be processed. A closed list because a region is a legal commitment, not a hint: `eu` means the bytes do not leave the EU, and a free-form string is how that becomes unverifiable.',
      enum: ['eu', 'us', 'uk', 'ch', 'global'],
    },
    modality: {
      enum: [
        'text_generation',
        'chat_generation',
        'embedding',
        'rerank',
        'transcription',
        'image_generation',
      ],
    },
    modelRegistration: {
      description:
        'One model as the gateway knows it. `context_tokens` and `max_output_tokens` are here so a request that cannot fit is refused before it is billed by somebody, and `deprecated_at` exists so a model can be retired on a schedule instead of disappearing.',
      type: 'object',
      additionalProperties: false,
      required: [
        'model_id',
        'provider_id',
        'modalities',
        'context_tokens',
        'regions',
        'data_use',
        'revision',
      ],
      properties: {
        model_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*$',
          maxLength: 128,
        },
        provider_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        display_name: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        modalities: {
          type: 'array',
          minItems: 1,
          maxItems: 6,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/modality',
          },
        },
        context_tokens: {
          type: 'integer',
          minimum: 1,
          maximum: 100000000,
        },
        max_output_tokens: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 10000000,
        },
        regions: {
          type: 'array',
          minItems: 1,
          maxItems: 5,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/region',
          },
        },
        data_use: {
          $ref: '#/$defs/dataUsePolicy',
        },
        deprecated_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    dataUsePolicy: {
      description:
        'What the provider is permitted to do with what it is sent. `trains_on_input` false is a commitment the gateway refuses to route around: a request whose company policy forbids training cannot be sent to a model whose registration says it trains, and the check is a comparison rather than a hope.',
      type: 'object',
      additionalProperties: false,
      required: ['trains_on_input', 'retention_days', 'regions'],
      properties: {
        trains_on_input: {
          type: 'boolean',
        },
        retention_days: {
          description:
            'How long the provider keeps the request. Zero means it is not retained; null is not allowed, because "unknown retention" is a fact a tenant must be told rather than a field left empty.',
          type: 'integer',
          minimum: 0,
          maximum: 3650,
        },
        regions: {
          type: 'array',
          minItems: 1,
          maxItems: 5,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/region',
          },
        },
        sub_processors: {
          type: 'array',
          minItems: 0,
          maxItems: 16,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
      },
    },
    profileKind: {
      description:
        'Whose account pays and whose key is used. Keeping these as separate kinds rather than a nullable credential is what makes "the tenant\'s key was used on the platform\'s account" unrepresentable.',
      enum: ['platform', 'byok'],
    },
    providerProfile: {
      type: 'object',
      additionalProperties: false,
      required: [
        'profile_id',
        'kind',
        'provider_id',
        'credential_ref',
        'regions',
        'state',
        'owner',
        'revision',
      ],
      properties: {
        profile_id: {
          $ref: '#/$defs/id',
        },
        kind: {
          $ref: '#/$defs/profileKind',
        },
        company_id: {
          description:
            "Required for `byok` and null for `platform`. A BYOK profile without a company is a tenant key with no tenant, which is how one company's key gets used for another's request.",
          type: ['string', 'null'],
        },
        provider_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        credential_ref: {
          $ref: '#/$defs/secretRef',
        },
        regions: {
          type: 'array',
          minItems: 1,
          maxItems: 5,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/region',
          },
        },
        egress_hosts: {
          type: 'array',
          minItems: 0,
          maxItems: 16,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 253,
          },
        },
        state: {
          enum: ['active', 'degraded', 'disabled', 'revoked'],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    companyAiPolicy: {
      description:
        "What a company allows. This is the tenant's side of the comparison the gateway performs before every request.",
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'allow_training',
        'max_retention_days',
        'allowed_regions',
        'revision',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/id',
        },
        allow_training: {
          type: 'boolean',
        },
        max_retention_days: {
          type: 'integer',
          minimum: 0,
          maximum: 3650,
        },
        allowed_regions: {
          type: 'array',
          minItems: 1,
          maxItems: 5,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/region',
          },
        },
        allowed_providers: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 32,
          },
        },
        redaction_required: {
          type: 'boolean',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    routingRule: {
      type: 'object',
      additionalProperties: false,
      required: ['rule_id', 'modality', 'model_id', 'profile_id', 'priority'],
      properties: {
        rule_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9_-]{0,63}$',
        },
        modality: {
          $ref: '#/$defs/modality',
        },
        model_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        profile_id: {
          $ref: '#/$defs/id',
        },
        priority: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
        },
        company_ids: {
          type: 'array',
          minItems: 0,
          maxItems: 256,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        product_ids: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 32,
          },
        },
      },
    },
    routingPolicy: {
      type: 'object',
      additionalProperties: false,
      required: ['policy_id', 'rules', 'fallback', 'revision'],
      properties: {
        policy_id: {
          $ref: '#/$defs/id',
        },
        rules: {
          type: 'array',
          minItems: 0,
          maxItems: 128,
          items: {
            $ref: '#/$defs/routingRule',
          },
        },
        fallback: {
          description:
            'What happens when no rule matches. `refuse` rather than a default model, because silently routing to something the tenant did not choose is how a data-use commitment gets broken by a configuration gap.',
          enum: ['refuse', 'named_rule'],
        },
        fallback_rule_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    quota: {
      type: 'object',
      additionalProperties: false,
      required: ['scope', 'window_seconds', 'max_requests', 'max_input_tokens'],
      properties: {
        scope: {
          enum: ['company', 'company_product', 'profile', 'platform'],
        },
        window_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 2678400,
        },
        max_requests: {
          type: 'integer',
          minimum: 1,
          maximum: 100000000,
        },
        max_input_tokens: {
          type: 'integer',
          minimum: 1,
          maximum: 100000000000,
        },
        max_output_tokens: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 100000000000,
        },
      },
    },
    generationRequest: {
      description:
        'The versioned generation port. It carries an input *digest* and a token estimate, not the prompt: the gateway proxies bytes it does not store, and a schema with a prompt member would become a place prompts are kept. Product prompts stay with the product.',
      type: 'object',
      additionalProperties: false,
      required: [
        'request_id',
        'company_id',
        'product_id',
        'modality',
        'input_digest',
        'estimated_input_tokens',
        'requested_at',
      ],
      properties: {
        request_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        actor_id: {
          type: ['string', 'null'],
        },
        modality: {
          $ref: '#/$defs/modality',
        },
        requested_model_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        input_digest: {
          $ref: '#/$defs/digest',
        },
        estimated_input_tokens: {
          type: 'integer',
          minimum: 0,
          maximum: 100000000,
        },
        max_output_tokens: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 10000000,
        },
        redaction_applied: {
          type: 'boolean',
        },
        idempotency_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    routingDecision: {
      description:
        'What the gateway decided and why, recorded before the request leaves. Every refusal names the policy that refused, which is what turns "the AI is broken" into a sentence an operator can act on.',
      type: 'object',
      additionalProperties: false,
      required: ['allowed', 'reason_code', 'policy_revision'],
      properties: {
        allowed: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'routed',
            'no_matching_rule',
            'model_unknown',
            'model_deprecated',
            'provider_disabled',
            'region_not_allowed',
            'training_not_allowed',
            'retention_exceeds_policy',
            'provider_not_allowed',
            'redaction_required',
            'context_exceeded',
            'quota_exceeded',
            'rate_limited',
            'byok_profile_missing',
            'wrong_company',
            'egress_denied',
          ],
        },
        model_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        profile_id: {
          type: ['string', 'null'],
        },
        region: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/region',
            },
          ],
        },
        matched_rule_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    providerMeteringEvent: {
      description:
        "What the provider actually consumed, recorded once. Idempotent on `(company_id, provider_request_id)`: a replayed provider callback produces no second event, which is the property `services/usage` will depend on when it builds the billable ledger from these. `raw_cost_minor` is what the provider reported, in the provider's own currency — an input to pricing, not a price. There is no billable amount, no credit and no total here on purpose.",
      type: 'object',
      additionalProperties: false,
      required: [
        'event_id',
        'company_id',
        'product_id',
        'provider_id',
        'provider_request_id',
        'model_id',
        'profile_id',
        'profile_kind',
        'region',
        'modality',
        'units',
        'policy_revision',
        'occurred_at',
        'content_digest',
      ],
      properties: {
        event_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        product_id: {
          type: 'string',
          minLength: 1,
          maxLength: 32,
        },
        request_id: {
          type: ['string', 'null'],
        },
        provider_id: {
          type: 'string',
          minLength: 1,
          maxLength: 32,
        },
        provider_request_id: {
          description:
            "The provider's own identifier for the call. The idempotency key of this event and the join key for any later reconciliation against a provider invoice.",
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        model_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        profile_id: {
          $ref: '#/$defs/id',
        },
        profile_kind: {
          $ref: '#/$defs/profileKind',
        },
        region: {
          $ref: '#/$defs/region',
        },
        modality: {
          $ref: '#/$defs/modality',
        },
        units: {
          $ref: '#/$defs/meteredUnits',
        },
        raw_cost_minor: {
          description:
            "What the provider said it cost, in minor units of `raw_cost_currency`. Null when the provider does not report one. Pricing, margin and credit conversion are somebody else's job.",
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 999999999999,
        },
        raw_cost_currency: {
          type: ['string', 'null'],
          maxLength: 3,
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    meteredUnits: {
      description:
        "What was consumed, in the provider's own units. Every member is an integer count; there is no money here.",
      type: 'object',
      additionalProperties: false,
      required: ['input_tokens', 'output_tokens'],
      properties: {
        input_tokens: {
          type: 'integer',
          minimum: 0,
          maximum: 100000000000,
        },
        output_tokens: {
          type: 'integer',
          minimum: 0,
          maximum: 100000000000,
        },
        cached_input_tokens: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 100000000000,
        },
        embeddings: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 100000000,
        },
        images: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 1000000,
        },
        audio_seconds: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 100000000,
        },
      },
    },
  },
};

/** Ottili App Manifest v2 — canonical digest sha256:317792c665e5268c97470b487990d4a8ace66ce65dc4a52c6eaf5529658df706 */
export const APP_MANIFEST_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/app-manifest/v2',
  title: 'Ottili App Manifest v2',
  description:
    "Blueprint chapter 20. An App is installable per company and may be first- or third-party. Product and App manifests are deliberately separate schemas: Products define Ottili-owned product identity, Apps define tenant-installable contributions. Unknown fields fail closed — chapter 21's extension rule is enforced here by `additionalProperties: false` at every level.",
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'app_id',
    'version',
    'publisher_id',
    'trust_tier',
    'bundle',
    'entrypoints',
    'compatibility',
    'permissions',
    'contributions',
    'data',
    'network',
    'lifecycle',
  ],
  properties: {
    schema_version: {
      const: 'ottili.app/v2',
    },
    app_id: {
      type: 'string',
      pattern: '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    version: {
      $ref: '#/$defs/semver',
    },
    publisher_id: {
      type: 'string',
      pattern: '^pub_[a-z0-9][a-z0-9_-]{2,62}$',
    },
    trust_tier: {
      enum: ['first_party', 'verified_partner', 'third_party'],
    },
    bundle: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'manifest_digest', 'digest', 'signature'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        manifest_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
      },
    },
    entrypoints: {
      type: 'object',
      additionalProperties: false,
      required: ['ui'],
      properties: {
        ui: {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'url', 'origin', 'protocol_version'],
          properties: {
            type: {
              const: 'cross_origin_iframe',
            },
            url: {
              type: 'string',
              pattern: '^https://',
            },
            origin: {
              $ref: '#/$defs/httpsOrigin',
            },
            protocol_version: {
              const: 'ottili.extension.bridge/v2',
            },
          },
        },
        service: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['type', 'base_url'],
          properties: {
            type: {
              const: 'https',
            },
            base_url: {
              type: 'string',
              pattern: '^https://',
            },
          },
        },
      },
    },
    compatibility: {
      type: 'object',
      additionalProperties: false,
      required: ['platform'],
      properties: {
        platform: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        products: {
          type: ['object', 'null'],
          propertyNames: {
            $ref: '#/$defs/qualifiedName',
          },
        },
        modules: {
          type: ['object', 'null'],
          propertyNames: {
            $ref: '#/$defs/qualifiedName',
          },
        },
      },
    },
    permissions: {
      type: 'object',
      additionalProperties: false,
      required: ['requested'],
      properties: {
        requested: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
      },
    },
    entitlements: {
      description:
        "HQ 29.3 names `entitlements` among an App manifest's minimum metadata, chapter 22 makes availability entitlement-gated, and chapter 24 puts entitlement mapping under the Marketplace. This block therefore carries capability *ids* only — what the App needs, and what it hands a company — and nothing that decides their value: prices, plans and billing terms stay in `contract://platform/marketplace/v2`'s `commercialMetadata`, and whether an id is actually granted stays `contract://platform/entitlements/v2`'s decision. An App that could express a condition here (`unless`, `when`, a threshold) would be a second policy engine answering the same question as `contract://platform/policy/v2`, so the block has no room for one. Optional, for the same reason `data.use` and `support` are: an App gated only by its `trust_tier` names nothing, and requiring the key would invalidate manifests signed before the field existed — a signature over bytes that no longer validate is a worse failure than a submission refused with a reason a publisher can act on.",
      type: 'object',
      additionalProperties: false,
      required: ['requires'],
      properties: {
        requires: {
          description:
            'Capability ids that must be granted in the installing company before the installation may be enabled. An id nothing knows is refused at admission rather than installed as an entitlement the company never granted, which is the difference between an App discovering a missing entitlement and a company discovering an App that silently degraded.',
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/capabilityId',
          },
        },
        provides: {
          description:
            "Capability ids this App itself contributes to the installing company once it is enabled. Naming them is what makes the grant reviewable: a capability that appears only at runtime would be an App widening a company's authority without anything to consent to.",
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/capabilityId',
          },
        },
      },
    },
    contributions: {
      description:
        "Chapter 21/Q: every contribution vocabulary is closed and every declared contribution needs exactly one handler at install time. An unknown or non-array contribution key is rejected here, before any transaction opens. The five arrays chapter 20's example shows stay required; the eight chapter 21's owner table adds are optional, so an App that declares none of them does not have to write eight empty arrays — an absent key and an empty array mean the same thing, and the runtime normalises them that way. The item shapes belong to `contract://platform/extensions-package/v2`, where the registries that have to register them live; validating one contribution against two schemas is how two schemas drift apart.",
      type: 'object',
      additionalProperties: false,
      required: ['routes', 'record_sections', 'actions', 'flow_nodes', 'webhooks'],
      properties: {
        routes: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        record_sections: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        actions: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        flow_nodes: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        webhooks: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        navigation: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        commands: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        ai_tools: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        widgets: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        custom_fields: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        reports: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        file_views: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
        data_adapters: {
          type: 'array',
          items: {
            type: 'object',
          },
        },
      },
    },
    contribution_points: {
      description:
        'Two kinds of point live here, and the difference is who names it. Platform names four — `settings_sections`, `quick_create`, `search_providers`, `flow_triggers` (HQ 29.2 names eleven slots, chapter 21’s owner table has a contribution type for seven, and these are the four it does not) — so they are a closed enum Platform routes, with a handler contract Platform fixes. A product names its own, so those are a namespaced id whose leading segments ARE that product’s module id: LD3 29.2’s nine points and Rooke 29.2’s three are `one.ld3.channel_renderer`, `one.rooke.mcp_server` and so on. Neither kind is a member of `contributions`: that block is the closed thirteen-type vocabulary chapter 21 requires every registry to own end to end, and a fourteenth key inside it would be a promise `normaliseContributions` cannot keep — putting `channel_renderers` or `mcp_servers` there would make Platform the second authority for LD3’s and Rooke’s domain concepts (chapter 12) and would put their vocabulary into a Foundation handler table (chapter 13). LD3 29.1 states the division itself: “LD3 defines extension points.” It is a top-level block and deliberately not members of `contributions`. Platform carries the `config_schema` a point owner publishes and evaluates it; it never interprets it. A point nobody declared, or a binding that does not fit the declaration, is refused by name at activation rather than ignored (chapter 21: no unrecognized contribution is ignored). Optional, like `data.use` and `support`: an App that fills only `contributions` names nothing here, and requiring the key would invalidate manifests signed before the field existed.',
      type: 'array',
      maxItems: 32,
      uniqueItems: true,
      items: {
        description:
          'One binding of one App’s handler to one point. Exactly one of the five shapes matches: the four Platform-named slots pin `point` with `const`, and a namespaced product-owned point matches only `pointProductOwned`, because a dotted id cannot equal any of the four. A binding that fits none of them is a manifest error naming what it could have been, not a silent drop — chapter 21 requires that no unrecognized contribution is ignored.',
        oneOf: [
          {
            $ref: '#/$defs/pointSettingsSection',
          },
          {
            $ref: '#/$defs/pointQuickCreate',
          },
          {
            $ref: '#/$defs/pointSearchProvider',
          },
          {
            $ref: '#/$defs/pointFlowTrigger',
          },
          {
            $ref: '#/$defs/pointProductOwned',
          },
        ],
      },
    },
    data: {
      type: 'object',
      additionalProperties: false,
      required: ['classes', 'retention_on_uninstall'],
      properties: {
        classes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]*$',
          },
        },
        retention_on_uninstall: {
          enum: ['delete_immediately', 'delete_after_30d', 'delete_after_90d', 'retain_legal_hold'],
        },
        use: {
          description:
            'What the publisher does with what it reads. Optional in the schema and required by the Marketplace admission policy for every trust tier, `first_party` included: making it required here would invalidate manifests signed before the field existed, and a signature over bytes that no longer validate is a worse failure than a submission refused with a reason a publisher can act on.',
          type: 'object',
          additionalProperties: false,
          required: ['purposes', 'reuse', 'ai_training'],
          properties: {
            purposes: {
              type: 'array',
              minItems: 1,
              uniqueItems: true,
              items: {
                type: 'string',
                minLength: 1,
                maxLength: 160,
              },
            },
            reuse: {
              enum: ['none', 'aggregated_statistics', 'publisher_product_improvement'],
            },
            ai_training: {
              type: 'boolean',
            },
          },
        },
      },
    },
    network: {
      type: 'object',
      additionalProperties: false,
      required: ['allowed_origins'],
      properties: {
        allowed_origins: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/httpsOrigin',
          },
        },
      },
    },
    settings: {
      description:
        "HQ 29.3 names `settings` among an App manifest's minimum metadata, and chapter 34 makes Settings a Platform-owned surface rather than an App's private store — cross-app workflows call actions and events (chapter 22), never another App's configuration. Both halves below are therefore written in `contract://platform/settings/v2`'s *own* vocabulary, the same `key`, `value_type`, `writable_scopes`, `default_value` and `data_class` the settings service already understands, so a declaration here is the same record a company would write through the settings surface rather than a second kind of configuration that needs a second implementation. `writable_scopes` may only name scopes `contract://platform/settings/v2` actually has: `app` and `installation` do not exist there yet, and an App that asks for one is refused rather than handed a scope nothing can store or read back. Optional for the same reason `data.use` is.",
      type: 'object',
      additionalProperties: false,
      required: ['declarations'],
      properties: {
        declarations: {
          description:
            "The settings this App declares, in the settings service's own declaration shape. A key must be namespaced by the declaring App's own `app_id`, which is what stops two installed Apps claiming one key — the collision is then a registration failure at activation rather than whichever App wrote last.",
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['key', 'title', 'value_type', 'default_value', 'data_class'],
            properties: {
              key: {
                $ref: '#/$defs/settingKey',
              },
              title: {
                type: 'string',
                minLength: 1,
                maxLength: 160,
              },
              description: {
                type: ['string', 'null'],
                maxLength: 1024,
              },
              value_type: {
                $ref: '#/$defs/settingValueType',
              },
              options: {
                description:
                  'The permitted values of an `enum` setting. Required when `value_type` is `enum` and refused otherwise, because an enumeration nobody can enumerate is a setting a company cannot be shown in a UI.',
                type: ['array', 'null'],
                minItems: 1,
                uniqueItems: true,
                items: {
                  type: ['boolean', 'integer', 'number', 'string'],
                },
              },
              default_value: {
                description:
                  'Always present, even for a `secret_ref`, where it is null. A setting with no default has no answer when nothing has been set, and "undefined" reaching a caller is how a boolean becomes three-valued.',
                type: ['boolean', 'integer', 'number', 'string', 'null'],
              },
              writable_scopes: {
                type: 'array',
                minItems: 1,
                maxItems: 5,
                uniqueItems: true,
                items: {
                  $ref: '#/$defs/settingsScopeKind',
                },
              },
              data_class: {
                $ref: '#/$defs/dataClass',
              },
              requires_approval: {
                type: 'boolean',
              },
            },
          },
        },
        contributions: {
          description:
            "Per-contribution configuration: the JSON Schema each contribution's `config` is validated against, named by the contribution's `id`. The App's per-type arrays in `contributions` are loose objects by design — their item shape belongs to `contract://platform/extensions-package/v2` — which is exactly why a `config` an App ships has had nowhere to declare its shape. Platform evaluates these schemas; it never interprets what they mean, so a point id or a field name stays the owning product's vocabulary and not a second Platform one (chapter 12).",
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['contribution', 'schema'],
            properties: {
              contribution: {
                $ref: '#/$defs/manifestId',
              },
              schema: {
                description:
                  "The publisher's own JSON Schema document. It is carried and evaluated as written; the manifest contract constrains its *place*, never its content, because Platform re-deriving a model from somebody else's schema is how two schemas drift apart.",
                type: 'object',
              },
            },
          },
        },
      },
    },
    health: {
      description:
        "HQ 29.3 names `health` among an App manifest's minimum metadata. It is a probe declaration and nothing else: chapter 39 requires customer-visible status to derive from measured service objectives and release evidence rather than static product metadata, so a manifest may say *where* the host measures and may never state what the answer is. There is deliberately no status, no severity and no `healthy` flag — an App that could assert its own health would make a declaration a second authority over the measurement the host already owns. Absent means the host measures nothing beyond the transport it observes anyway: iframe liveness and bridge round trips. Every probe origin must also appear in `network.allowed_origins`; a probe the egress allowlist would refuse is refused at admission instead of at measurement, when the finding costs a company its monitoring rather than a publisher their submission.",
      type: 'object',
      additionalProperties: false,
      required: ['probes'],
      properties: {
        probes: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          uniqueItems: true,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['id', 'uri', 'interval_seconds'],
            properties: {
              id: {
                $ref: '#/$defs/manifestId',
              },
              uri: {
                type: 'string',
                pattern: '^https://',
              },
              interval_seconds: {
                type: 'integer',
                minimum: 60,
                maximum: 86400,
              },
              timeout_seconds: {
                type: 'integer',
                minimum: 1,
                maximum: 60,
              },
            },
          },
        },
      },
    },
    lifecycle: {
      type: 'object',
      additionalProperties: false,
      required: ['install', 'uninstall'],
      properties: {
        install: {
          $ref: '#/$defs/actionUri',
        },
        uninstall: {
          $ref: '#/$defs/actionUri',
        },
      },
    },
    support: {
      description:
        'Who a customer reaches when the App misbehaves. Optional for the same reason `data.use` is, and refused by the same admission policy.',
      type: 'object',
      additionalProperties: false,
      required: ['owner', 'contact_url', 'response_target_hours'],
      properties: {
        owner: {
          type: 'string',
          minLength: 1,
          maxLength: 160,
        },
        contact_url: {
          type: 'string',
          pattern: '^https://',
          maxLength: 2048,
        },
        response_target_hours: {
          type: 'integer',
          minimum: 1,
          maximum: 720,
        },
      },
    },
  },
  $defs: {
    qualifiedName: {
      description:
        'The one answer to "what is a module or product identifier?", which this schema previously gave three times and this tree eight. `compatibility.products` and `compatibility.modules` both carried `^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$`, which refuses a hyphen in the FIRST segment and therefore refuses every alran-core module id (`apps-extensions`, `shared-lib`, `core-ui-sample`) -- a product whose modules cannot be named is a product the compatibility sheet cannot describe. The pattern below is a STRICT SUPERSET of what those two fields accepted: every id the old one took is still taken, and additionally a segment may contain hyphens. It shares its shape with the grammar `properties.app_id` and `$defs/manifestId` already use in this file -- lowercase, hyphen inside a segment -- and adds the one rule that made the old pattern unusable: a segment may not END in a hyphen. Written once and `$ref`-ed, because a pattern copied into 33 schemas is a second authority that drifts, and because `ai-gateway.v2.schema.json` already answered the same question the other way round. A publisher can now read the rule instead of comparing eight spellings. The remaining 45 schemas that carry their own copy are recorded in `docs/lane-requests/integrator-64.md` section 4; they have no owner here.',
      type: 'string',
      pattern: '^[a-z]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9_-]*[a-z0-9])?)*$',
      maxLength: 128,
    },
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    httpsOrigin: {
      type: 'string',
      pattern: '^https://[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    actionUri: {
      type: 'string',
      pattern: '^action://[a-z0-9][a-z0-9.-]*/[a-z0-9][a-z0-9_-]*$',
    },
    manifestId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*([._-][a-z0-9]+)*$',
      maxLength: 128,
    },
    capabilityId: {
      description:
        "Byte-for-byte the `capabilityId` pattern of `contract://platform/entitlements/v2`. Repeated here on purpose rather than `$ref`-ed across documents, because the two schemas are generated separately into the TypeScript and Python contract runtimes and a cross-document reference is not something either validator can resolve; copying the pattern is the smaller risk than a reference nothing can check. A future single source for both is the contract owner's decision, recorded in `docs/lane-requests/contracts-core-1.md`.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    settingKey: {
      description:
        'Byte-for-byte the `settingKey` pattern of `contract://platform/settings/v2`, for the same reason as `capabilityId`. Namespaced by owner so two Apps cannot claim one key.',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,5}$',
      maxLength: 160,
    },
    settingsScopeKind: {
      description:
        'Byte-for-byte the `scopeKind` enum of `contract://platform/settings/v2`. It has five members and no `app` and no `installation`, and that absence is the contract as it stands rather than an oversight here: an App that needs a scope the settings service cannot store is refused at admission with a named reason, instead of being handed a scope that silently loses its value.',
      enum: ['device', 'user', 'product', 'company', 'platform'],
    },
    settingValueType: {
      description: 'Byte-for-byte the `valueType` enum of `contract://platform/settings/v2`.',
      enum: [
        'boolean',
        'integer',
        'number',
        'string',
        'enum',
        'duration_seconds',
        'secret_ref',
        'json',
      ],
    },
    dataClass: {
      description:
        'Byte-for-byte the `data_class` enum of `contract://platform/settings/v2`. Chapter 17 requires a declared data classification, and a setting nobody classified is a setting nobody knows how long to keep.',
      enum: ['public', 'operational', 'company_confidential', 'personal_data', 'secret'],
    },
    contributionPoint: {
      description:
        'The four slots PLATFORM itself names: HQ 29.2’s eleven minus the seven chapter 21’s owner table already has a contribution type for. Closed, because a slot Platform does not route is a slot nobody registered a handler for, and the failure mode of leaving it open is a UI region that renders and does nothing. Adding a fifth is a change to the host’s routing table, not to a manifest. A point a PRODUCT names is `productPoint` instead, and is deliberately not a member of this enum: what an LD3 channel renderer is belongs to LD3, and an enum of those names here would make Platform its second authority (chapter 12).',
      enum: ['settings_sections', 'quick_create', 'search_providers', 'flow_triggers'],
    },
    pointHandler: {
      description:
        'The host handler this binding is routed to. A `handler://` URI and not a bare name, because the App names a handler inside a scheme somebody resolves: a relative path or a bare string would be indistinguishable from a handler the host happens to have registered under that name.',
      type: 'string',
      pattern: '^handler://[a-z0-9][a-z0-9.-]*/[a-z0-9][a-z0-9_./-]*$',
      maxLength: 160,
    },
    pointSlot: {
      description:
        "The owning product's own name for the surface it renders, namespaced by that product. Platform routes the binding and never reads this; a Console that wants to group two Apps' sections reads a string the product chose.",
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,4}$',
      maxLength: 160,
    },
    pointScope: {
      description:
        'A namespaced identifier the owning product owns: an event name, or the kind of source a search provider reads. At least one dot, so a bare `crm` cannot collide across two products that both happen to call something a CRM. Platform stores and compares it and assigns no meaning to it (chapter 12).',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,4}$',
      maxLength: 160,
    },
    pointSettingsSection: {
      description:
        'One section of a company settings surface. `section_key` uses `settingKey` and is therefore namespaced by the declaring App, and it is the claim this slot is exclusive on: two enabled Apps in one company may not both own `com.example.app.billing`, because the Settings surface would have two sections answering to one key and no way to choose between them. The same key in two different companies is not a collision — each company has its own settings surface.',
      type: 'object',
      additionalProperties: false,
      required: ['point', 'id', 'handler', 'slot', 'section_key'],
      properties: {
        point: {
          const: 'settings_sections',
        },
        id: {
          $ref: '#/$defs/manifestId',
        },
        handler: {
          $ref: '#/$defs/pointHandler',
        },
        slot: {
          $ref: '#/$defs/pointSlot',
        },
        section_key: {
          $ref: '#/$defs/settingKey',
        },
        config: {
          type: 'object',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            maxLength: 160,
          },
        },
      },
    },
    pointQuickCreate: {
      description:
        'One entry of the `quick_create` shell region. `command` is the `id` of a `commands` contribution in the same manifest, and it is required: a quick-create entry that names no command is a button with nothing behind it, which is the defect this slot existed to end. The reference is resolved at activation, not at parse time, because a publisher may list a command the same manifest contributes.',
      type: 'object',
      additionalProperties: false,
      required: ['point', 'id', 'handler', 'slot', 'command'],
      properties: {
        point: {
          const: 'quick_create',
        },
        id: {
          $ref: '#/$defs/manifestId',
        },
        handler: {
          $ref: '#/$defs/pointHandler',
        },
        slot: {
          $ref: '#/$defs/pointSlot',
        },
        command: {
          $ref: '#/$defs/manifestId',
        },
        config: {
          type: 'object',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            maxLength: 160,
          },
        },
      },
    },
    pointSearchProvider: {
      description:
        "One source the search surface queries. `result_schema` is a JSON Schema for a single result and is required, because a search provider whose result shape is unstated is a provider the search contract cannot type and a client that has to guess. Platform evaluates the schema and never interprets it; `provider_kind` is the owning product's own name for the kind of source, namespaced by that product.",
      type: 'object',
      additionalProperties: false,
      required: ['point', 'id', 'handler', 'slot', 'provider_kind', 'result_schema'],
      properties: {
        point: {
          const: 'search_providers',
        },
        id: {
          $ref: '#/$defs/manifestId',
        },
        handler: {
          $ref: '#/$defs/pointHandler',
        },
        slot: {
          $ref: '#/$defs/pointSlot',
        },
        provider_kind: {
          $ref: '#/$defs/pointScope',
        },
        result_schema: {
          type: 'object',
        },
        config: {
          type: 'object',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            maxLength: 160,
          },
        },
      },
    },
    pointFlowTrigger: {
      description:
        "One event a flow may start on. Distinct from the `flow_nodes` contribution, which contributes a node a flow executes once it is already running: a trigger has no node to configure, so this shape has no node fields at all and `additionalProperties: false` refuses any. `event` is namespaced and is NOT an exclusive claim — several Apps may legitimately trigger on the same event, and the flow that runs is the company's choice, not a property of the event.",
      type: 'object',
      additionalProperties: false,
      required: ['point', 'id', 'handler', 'slot', 'event'],
      properties: {
        point: {
          const: 'flow_triggers',
        },
        id: {
          $ref: '#/$defs/manifestId',
        },
        handler: {
          $ref: '#/$defs/pointHandler',
        },
        slot: {
          $ref: '#/$defs/pointSlot',
        },
        event: {
          $ref: '#/$defs/pointScope',
        },
        config: {
          type: 'object',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            maxLength: 160,
          },
        },
      },
    },
    productPoint: {
      description:
        'A point the OWNING PRODUCT names, and nobody else. The leading segments are that product’s module id — `one.ld3.channel_renderer`, `one.rooke.mcp_server` — so the owner is legible from the id without a lookup, and no two products can reach the same point by choosing different words. That is the whole ownership argument: LD3 29.1 says LD3 defines its extension points, and a vocabulary whose names live in a Platform enum would put Platform back in charge of them (chapter 12). The pattern refuses an unnamespaced id, so a product point can never collide with one of `contributionPoint`’s four, and it requires at least one dot, so `channel_renderer` on its own is refused rather than guessed at. Two to five segments: a product, optionally a subsystem, and the surface.',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,4}$',
      maxLength: 160,
    },
    productPointContract: {
      description:
        'The contract a binding is routed through, named by the declaring product inside its own contract namespace: `ottili.ld3.channel-renderer/v1` for `owner_module` `one.ld3`. Namespaced, and leading with the owner’s own product segment, so two products can never publish the same contract id and a host resolving that id never has to guess which product meant it. A bare `ottili/v1` is refused: every product would publish it and the first declaration would answer for all of them.',
      type: 'string',
      pattern: '^ottili\\.[a-z][a-z0-9_-]*(\\.[a-z0-9][a-z0-9_-]*)*\\/v[1-9][0-9]{0,2}$',
      maxLength: 160,
    },
    productPointExclusivity: {
      description:
        'What the declaring product decided about two Apps in one company both binding this point. `company_unique` means the binding must carry an opaque `claim`, and no other committed binding of the same company may hold the same claim value: one renderer per channel, one importer per analytics source. `shared` means it must NOT carry one — several review checks on one stage are a feature, and which flow runs on one event is the company’s choice. Published rather than defaulted, because it is the product’s domain decision and not Platform’s. A binding carrying a claim under `shared` would be a value Platform stores, never reads and never reports, which is the shape of a silent hole.',
      enum: ['company_unique', 'shared'],
    },
    productPointIsolation: {
      description:
        'The failure boundary the declaring product promises for a binding (LD3 29.3 “failure isolation”). Carried on every binding row and handed to the host handler that runs it, because the host is what actually isolates. `platform_shared` is in the enum and refused by the service rather than left out, so the refusal has a name and the declaration that tried it is visible: LD3 29.4 forbids installing executable code into a core API process without an approved isolation model. Omitted means the App’s own entrypoints and trust tier decide, exactly as for every other contribution.',
      enum: ['installation_scoped', 'company_scoped', 'platform_shared'],
    },
    pointProductOwned: {
      description:
        'One binding to a point the owning product named. ONE uniform shape for every product point, and the reason is worth stating: the four Platform-named slots carry a field list each only because there are exactly four of them and Platform reads their meaning. There is no twelfth field list to write for a product point whose meaning the platform has never read, so a product point carries exactly what the platform can enforce without understanding it — `scope` (the product’s own namespaced name for what this binding serves) and `claim` (the product’s own exclusive key, required or forbidden by the declaration’s `exclusivity`) — plus what every binding carries. Everything product-specific lives in `config`, checked against the `config_schema` the product published for this point.',
      type: 'object',
      additionalProperties: false,
      required: ['point', 'id', 'handler', 'slot', 'scope'],
      properties: {
        point: {
          $ref: '#/$defs/productPoint',
        },
        id: {
          $ref: '#/$defs/manifestId',
        },
        handler: {
          $ref: '#/$defs/pointHandler',
        },
        slot: {
          $ref: '#/$defs/pointSlot',
        },
        scope: {
          $ref: '#/$defs/pointScope',
        },
        claim: {
          description:
            'The exclusive key this binding holds in its company. Required when the declaration says `company_unique` and refused when it says `shared` — see `productPointExclusivity`. Opaque to Platform, which stores it, compares it and reports it, and assigns no meaning to it.',
          $ref: '#/$defs/pointScope',
        },
        config: {
          type: 'object',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            maxLength: 160,
          },
        },
      },
    },
  },
};

/** Ottili approvals — durable requests, decisions, quorum, expiry, revocation and receipts — canonical digest sha256:e88c65e97c6fa8b00534a833d30f2ad30eebc695198a988d0ea8aea7a820b02a */
export const APPROVALS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/approvals/v2',
  title: 'Ottili approvals — durable requests, decisions, quorum, expiry, revocation and receipts',
  description:
    'Blueprint chapters 33 and 63. This promotes `contract://platform/approvals/v2` from an owner-hosted surface to a canonical schema. The property the whole mechanism rests on is that an approval authorizes one exact thing: the request carries the digest of the input it approves, the policy revision under which it was decided and the company it belongs to, and the resume check compares all three. An approval whose input changed by one byte no longer matches, which is what makes "approve the transfer" unable to become "approve a different transfer". Quorum is a count of *distinct* deciders recorded individually rather than a tally, so a second decision by the same actor cannot complete a quorum of two. Expiry and revocation are separate terminal states because they mean different things to an auditor: one is time passing, the other is somebody withdrawing consent.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'request'],
  properties: {
    schema_version: {
      const: 'ottili.approvals/v2',
    },
    request: {
      $ref: '#/$defs/approvalRequest',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    requestState: {
      description:
        '`pending` and `granted` are the only states from which anything may proceed, and `granted` proceeds only while the resume check passes. Everything else is terminal. `superseded` exists because an input change must not silently reopen a decision: the old request is closed with a reason a reader can follow to the new one.',
      enum: ['pending', 'granted', 'denied', 'expired', 'revoked', 'superseded', 'cancelled'],
    },
    subject: {
      description:
        'What is being approved, named by the mechanism that asked. `kind` is a closed vocabulary because each kind has a resume path the platform implements; a product cannot invent an approval kind and expect the platform to know how to resume it. Alongside the input digest, `resource_revision` pins the approval to the exact state of the resource it touches: if the resource moves to a different revision after the request, the supplied-digest is no longer what was approved and the grant must not resume.',
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'reference', 'input_digest'],
      properties: {
        kind: {
          enum: [
            'action',
            'flow_run',
            'payment',
            'file_release',
            'setting_change',
            'integration_grant',
            'ai_request',
          ],
        },
        reference: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        input_digest: {
          $ref: '#/$defs/digest',
        },
        resource_revision: {
          $ref: '#/$defs/revision',
        },
        summary_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        product_id: {
          type: ['string', 'null'],
          maxLength: 32,
        },
      },
    },
    requirement: {
      description:
        'How many distinct deciders are needed and who qualifies. `min_decisions` above one is a quorum; `step_up` requires each decider to have re-authenticated within the window, which is what stops an unattended session from approving anything.',
      type: 'object',
      additionalProperties: false,
      required: ['min_decisions', 'eligible_roles', 'step_up'],
      properties: {
        min_decisions: {
          type: 'integer',
          minimum: 1,
          maximum: 8,
        },
        eligible_roles: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
          },
        },
        step_up: {
          type: 'boolean',
        },
        step_up_max_age_seconds: {
          type: ['integer', 'null'],
          minimum: 30,
          maximum: 3600,
        },
        requester_may_decide: {
          type: 'boolean',
        },
        eligible_actors: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
      },
    },
    decision: {
      description:
        "One decider's answer, recorded whole. The step-up challenge id is kept so an auditor can prove the re-authentication happened rather than trusting a boolean that was set by the same code path that needed it to be true.",
      type: 'object',
      additionalProperties: false,
      required: ['decision_id', 'decider_id', 'verdict', 'decided_at', 'policy_revision'],
      properties: {
        decision_id: {
          $ref: '#/$defs/id',
        },
        decider_id: {
          $ref: '#/$defs/id',
        },
        verdict: {
          enum: ['grant', 'deny'],
        },
        decided_at: {
          $ref: '#/$defs/timestamp',
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        step_up_challenge_id: {
          type: ['string', 'null'],
        },
        comment: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
        delegated_by: {
          $ref: '#/$defs/id',
        },
      },
    },
    revocation: {
      type: 'object',
      additionalProperties: false,
      required: ['revoked_by', 'revoked_at', 'reason_code'],
      properties: {
        revoked_by: {
          $ref: '#/$defs/id',
        },
        revoked_at: {
          $ref: '#/$defs/timestamp',
        },
        reason_code: {
          enum: [
            'withdrawn',
            'input_changed',
            'policy_changed',
            'actor_removed',
            'security_incident',
            'operator_action',
          ],
        },
        detail: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    approvalRequest: {
      type: 'object',
      additionalProperties: false,
      required: [
        'request_id',
        'company_id',
        'state',
        'subject',
        'requirement',
        'requested_by',
        'requested_at',
        'expires_at',
        'policy_revision',
        'decisions',
        'revision',
      ],
      properties: {
        request_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        state: {
          $ref: '#/$defs/requestState',
        },
        subject: {
          $ref: '#/$defs/subject',
        },
        requirement: {
          $ref: '#/$defs/requirement',
        },
        requested_by: {
          $ref: '#/$defs/id',
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        decisions: {
          type: 'array',
          minItems: 0,
          maxItems: 8,
          items: {
            $ref: '#/$defs/decision',
          },
        },
        revocation: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/revocation',
            },
          ],
        },
        superseded_by: {
          type: ['string', 'null'],
        },
        settled_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        snapshot: {
          $ref: '#/$defs/approvalSnapshot',
        },
      },
    },
    receipt: {
      description:
        'The immutable record an approval leaves behind, and the only thing a caller may present as evidence that it happened. It binds the request, the input digest, every decider and the policy revision into one digest of its own, so a receipt that has been edited fails verification rather than reading plausibly.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'request_id',
        'company_id',
        'subject',
        'outcome',
        'deciders',
        'policy_revision',
        'issued_at',
        'content_digest',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        request_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        subject: {
          $ref: '#/$defs/subject',
        },
        outcome: {
          enum: ['granted', 'denied', 'expired', 'revoked', 'cancelled'],
        },
        deciders: {
          type: 'array',
          minItems: 0,
          maxItems: 8,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        issued_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    resumeCheck: {
      description:
        'What a caller must present to act on a grant, and what the mechanism compares it against. Every member is compared; a caller that supplies only the request id is asking the mechanism to trust that nothing changed, which is the failure this record exists to prevent. When the request was bound to a `resource_revision`, the check must name the same revision or the grant refuses with `resource_changed`.',
      type: 'object',
      additionalProperties: false,
      required: ['request_id', 'company_id', 'input_digest', 'policy_revision'],
      properties: {
        request_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        input_digest: {
          $ref: '#/$defs/digest',
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        resource_revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    resumeVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['allowed', 'reason_code'],
      properties: {
        allowed: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'granted',
            'not_found',
            'wrong_company',
            'not_granted',
            'input_changed',
            'resource_changed',
            'policy_changed',
            'expired',
            'revoked',
            'already_consumed',
          ],
        },
        receipt_id: {
          type: ['string', 'null'],
        },
        state: {
          description:
            "The approval request's terminal state at resume time (same requestState vocabulary). Optional and additive: absent on legacy producers; execution-time branching reads state when present and reason_code otherwise.",
          $ref: '#/$defs/requestState',
        },
      },
    },
    approvalSnapshot: {
      description:
        'The projection of the decision trail a caller reads when it acts on a grant. It is derived from the recorded decisions rather than stored separately, so a receipt and its snapshot can never drift: the deciders are the same set, and the content digest binds the set to this request at this instant. `quorum_reached` is the answer to the question the snapshot exists to carry — has this two-step request been answered, or is it still open.',
      type: 'object',
      additionalProperties: false,
      required: ['deciders', 'quorum_reached', 'content_digest'],
      properties: {
        deciders: {
          type: 'array',
          minItems: 0,
          maxItems: 8,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        quorum_reached: {
          type: 'boolean',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
        granted_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    bulkDecision: {
      description:
        "One decision call over several requests, all of which must sit under the same policy the decider is eligible for. Bulk exists because a queue of identical two-step requests should not require a round trip per row, but it is narrower than deciding individually: every request id is checked, and one that is unknown, already settled, outside the caller's policy or outside the policy's admitted kinds is a refusal for the whole call rather than a skip.",
      type: 'object',
      additionalProperties: false,
      required: ['request_ids', 'verdict'],
      properties: {
        request_ids: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        verdict: {
          enum: ['grant', 'deny'],
        },
        comment: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
        delegated_by: {
          $ref: '#/$defs/id',
        },
      },
    },
    bulkVerdict: {
      description:
        'The answer to a bulk decision: the ids that were actually acted on, the state they reached, and whether the call applied at all. `applied` is false when the call was refused outright, in which case `state` is the state the requests were already in and `reason_code` says why.',
      type: 'object',
      additionalProperties: false,
      required: ['request_ids', 'state', 'applied'],
      properties: {
        request_ids: {
          type: 'array',
          items: {
            $ref: '#/$defs/id',
          },
        },
        state: {
          $ref: '#/$defs/requestState',
        },
        applied: {
          type: 'boolean',
        },
        reason_code: {
          type: ['string', 'null'],
        },
      },
    },
  },
};

/** Ottili audit trail — query and page — canonical digest sha256:82724a2dcf12feae0abffa177f4510e1d3f8125ed1cdd69d1bbd119a97e2b05b */
export const AUDIT_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/audit/v1',
  title: 'Ottili audit trail — query and page',
  description:
    'The query and response shape of the Platform audit gateway. A query is scoped to exactly one company and asks for an ordered, append-only sequence of real OttiliEvent entries and policy/approval decision entries, paginated with a revision cursor that is bound to the company and the ordering it was issued for. The gateway is a pure read layer: it never writes, and every entry is a reference to data another Platform service already emitted — the event envelope is an OttiliEvent and the decision entry carries the stable decision outcome and policy revision from an approval decision (Blueprint chapters 12, 28 and 63).',
  type: 'object',
  additionalProperties: false,
  properties: {
    schema_version: {
      const: 'ottili.audit/v1',
    },
  },
  $defs: {
    trailQuery: {
      description:
        "A single audit trail query. The company comes from the session scope and is never taken from the body, so a query cannot name another tenant. All filters are additive and applied over the company's ordered trail; `cursor` resumes from the position returned by the previous page and is bound to this company and ordering.",
      type: 'object',
      additionalProperties: false,
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
        },
        resource: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        actor: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        cursor: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 4096,
        },
      },
    },
    trailPage: {
      description:
        'One page of an ordered audit trail. Entries are oldest-first by the time the underlying fact occurred, with a deterministic tie-breaker so a page boundary is stable while new entries are appended. `next_cursor` is null only when the page is the last; it is the opaque position to pass back as `cursor`, and it is meaningless across a different company or ordering.',
      type: 'object',
      additionalProperties: false,
      required: ['entries', 'next_cursor'],
      properties: {
        entries: {
          type: 'array',
          maxItems: 200,
          items: {
            $ref: '#/$defs/trailEntry',
          },
        },
        next_cursor: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 4096,
        },
      },
    },
    trailEntry: {
      description:
        'One position in the ordered audit trail. `kind` discriminates an event entry from a policy/approval decision entry; exactly one of `event` and `decision` is present for a valid entry. `position_key` is the stable, append-only ordering key the page cursor resumes from, and the TS binding composes the referenced OttiliEvent and approval-decision shapes here rather than re-declaring them, so that this contract never becomes a second authority for either.',
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'position_key', 'occurred_at'],
      properties: {
        kind: {
          enum: ['event', 'decision'],
        },
        position_key: {
          type: 'string',
          minLength: 24,
          maxLength: 256,
        },
        occurred_at: {
          type: 'string',
          format: 'date-time',
        },
        event: {
          description:
            'The real OttiliEvent envelope the events spine admitted. Shape and authority live in the event contract; the type binding refers to it by name.',
          type: ['object', 'null'],
        },
        decision: {
          description:
            'A policy/approval decision entry: a reference to an approval decision plus the request subject and requester it was made against. Shape and authority live in the approvals contract; the type binding refers to it by name and adds the resource context an auditor filters on.',
          type: ['object', 'null'],
        },
      },
    },
    decision: {
      description:
        "The decision-shaped half of a trail entry. It composes the approval-decision fields (decision_id, decider_id, verdict, and the policy_revision the decision was made under) with the request context an auditor needs to filter by resource reference or actor: the request id, the subject it asked about, and the requester. These fields are read-only over the approval service's own rows.",
      type: 'object',
      additionalProperties: false,
      required: [
        'decision_id',
        'request_id',
        'decider_id',
        'verdict',
        'decided_at',
        'policy_revision',
        'subject',
        'requested_by',
      ],
      properties: {
        decision_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        request_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        decider_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        verdict: {
          enum: ['grant', 'deny'],
        },
        decided_at: {
          type: 'string',
          format: 'date-time',
        },
        policy_revision: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        step_up_challenge_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        comment: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
        subject: {
          type: 'object',
          additionalProperties: false,
          required: ['kind', 'reference'],
          properties: {
            kind: {
              type: 'string',
              minLength: 1,
              maxLength: 64,
            },
            reference: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
            product_id: {
              type: ['string', 'null'],
              maxLength: 32,
            },
          },
        },
        requested_by: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
      },
    },
  },
  required: ['schema_version'],
};

/** Ottili session generation, token family, step-up and workload identity — canonical digest sha256:5b0e32bbeb74f2c03dbd26ed45f7474b9c4ffe1718e19f1c1da6a4b21dd6e607 */
export const AUTH_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/auth/v2',
  title: 'Ottili session generation, token family, step-up and workload identity',
  description:
    'Blueprint chapter 26 and workstream C. The session is generation-bound: every refresh states the generation it started from, and the server only rotates when that generation is still current. Sign-out, revocation, credential reset and account switch all advance the generation, so an in-flight refresh that resolves afterwards presents a stale generation and is denied — it cannot revive `signed_out`, `revoked` or a newer generation. `F/packages/foundation/auth/src/session-machine.ts` had no such binding: its `REFRESH_SUCCEEDED` and `AUTHENTICATED` transitions carried no guard at all and set `authenticated` from every state, revoked and signed-out included. Terminal states here are absorbing. Invalid expiry data is a terminal reason, never an ignored field: the same legacy file returned `false` from `isExpired` when the timestamp did not parse, which fails open.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'session'],
  properties: {
    schema_version: {
      const: 'ottili.auth/v2',
    },
    session: {
      $ref: '#/$defs/sessionState',
    },
  },
  $defs: {
    canonicalId: {
      description: "Canonical Ottili identifier, identical to the identity contract's grammar.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    generation: {
      description:
        'Monotone session generation. Starts at 1 and only ever increases. Every credential that can produce a new session states the generation it was issued against; the server compares before it rotates.',
      type: 'integer',
      minimum: 1,
    },
    assuranceLevel: {
      description:
        '0 unauthenticated, 1 password or federated sign-in, 2 second factor, 3 hardware-bound step-up.',
      type: 'integer',
      minimum: 0,
      maximum: 3,
    },
    audience: {
      description:
        'Token audience. Chapter 26 keeps interactive users, service accounts and Bimbos in separate audiences so an interactive token can never be replayed as a service identity.',
      enum: [
        'ottili.interactive',
        'ottili.service',
        'ottili.bimbo',
        'ottili.system',
        'ottili.public',
      ],
    },
    sessionStatus: {
      description:
        '`expired`, `revoked` and `signed_out` are absorbing: no event returns a session to `active`. Re-authentication mints a new session with a new family, it does not resurrect the old one.',
      enum: [
        'pending_authorization',
        'active',
        'reauthentication_required',
        'expired',
        'revoked',
        'signed_out',
      ],
    },
    terminalReason: {
      enum: [
        'signed_out',
        'revoked_by_subject',
        'revoked_by_operator',
        'refresh_replay_detected',
        'credential_reset',
        'absolute_lifetime_exceeded',
        'idle_timeout_exceeded',
        'membership_removed',
        'expiry_unreadable',
        'account_switched',
      ],
    },
    reasonCode: {
      description:
        'The closed refusal vocabulary of the auth domain. A refusal that does not fit one of these codes is a contract change, not a free-text message.',
      enum: [
        'ok',
        'session_unknown',
        'session_terminal',
        'session_generation_stale',
        'refresh_token_unknown',
        'refresh_token_expired',
        'refresh_token_already_rotated',
        'refresh_family_revoked',
        'absolute_lifetime_exceeded',
        'idle_timeout_exceeded',
        'expiry_unreadable',
        'assurance_insufficient',
        'membership_inactive',
        'credential_reset_required',
        'step_up_required',
        'step_up_binding_mismatch',
        'step_up_replayed',
        'step_up_expired',
        'step_up_unsatisfied',
        'audience_mismatch',
        'scope_not_granted',
        'service_lifetime_exceeded',
        'service_domain_mismatch',
        'company_binding_violated',
        'operator_context_required',
        'consent_required',
        'device_unrecognised',
        'pkce_state_mismatch',
        'pkce_method_unsupported',
        'pkce_verifier_mismatch',
        'return_target_not_allowlisted',
        'rate_limited',
      ],
    },
    sessionState: {
      description:
        'The server-side session record. `company_id` is the company the session is currently scoped to; it is server-derived from membership and is never taken from a client header. `scope_epoch` advances on every company switch so in-flight company-scoped work, streams, caches and queue messages can be recognised as stale (chapter 27).',
      type: 'object',
      additionalProperties: false,
      required: [
        'session_id',
        'family_id',
        'subject_id',
        'audience',
        'company_id',
        'generation',
        'scope_epoch',
        'status',
        'assurance_level',
        'issued_at',
        'expires_at',
        'absolute_expires_at',
        'idle_expires_at',
        'terminal_at',
        'terminal_reason',
      ],
      properties: {
        session_id: {
          $ref: '#/$defs/canonicalId',
        },
        family_id: {
          $ref: '#/$defs/canonicalId',
        },
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        audience: {
          $ref: '#/$defs/audience',
        },
        company_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        generation: {
          $ref: '#/$defs/generation',
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        status: {
          $ref: '#/$defs/sessionStatus',
        },
        assurance_level: {
          $ref: '#/$defs/assuranceLevel',
        },
        issued_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        absolute_expires_at: {
          type: 'string',
          format: 'date-time',
        },
        idle_expires_at: {
          type: 'string',
          format: 'date-time',
        },
        terminal_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        terminal_reason: {
          type: ['string', 'null'],
          enum: [
            'signed_out',
            'revoked_by_subject',
            'revoked_by_operator',
            'refresh_replay_detected',
            'credential_reset',
            'absolute_lifetime_exceeded',
            'idle_timeout_exceeded',
            'membership_removed',
            'expiry_unreadable',
            'account_switched',
            null,
          ],
        },
      },
    },
    refreshPresentation: {
      description:
        "What a refresh attempt presents. The generation is part of the credential, not derived from the server's current state: that is what makes a stale refresh detectable instead of merely late.",
      type: 'object',
      additionalProperties: false,
      required: ['family_id', 'token_id', 'presented_generation', 'presented_at'],
      properties: {
        family_id: {
          $ref: '#/$defs/canonicalId',
        },
        token_id: {
          $ref: '#/$defs/canonicalId',
        },
        presented_generation: {
          $ref: '#/$defs/generation',
        },
        presented_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    refreshDecision: {
      type: 'object',
      additionalProperties: false,
      required: ['decision', 'reason_code', 'next_generation', 'family_revoked'],
      properties: {
        decision: {
          enum: ['rotate', 'deny'],
        },
        reason_code: {
          $ref: '#/$defs/reasonCode',
        },
        next_generation: {
          type: ['integer', 'null'],
          minimum: 1,
        },
        family_revoked: {
          description:
            'True when the refusal also destroyed the token family. Presenting an already-rotated token is the signature of a stolen credential, so the family dies with the attempt.',
          type: 'boolean',
        },
      },
    },
    cookieBinding: {
      description:
        "The refresh cookie's binding. There is deliberately no `domain` member: a cookie scoped to a registrable domain is not expressible in this contract, so no configuration mistake can produce one. `secure` and `http_only` are constants because the alternative is not a configuration choice. The name prefix carries the browser-enforced half of the rule — `__Host-` when the path is `/` (which forbids a Domain attribute outright), `__Secure-` when a narrower path is used. `host` must be the exact host that serves the auth surface — a registrable-domain cookie would make one session authority for every subdomain, which chapter 26 forbids and which `F/packages/foundation/auth/src/sign-in-url.ts` documented as the v1 behaviour together with an access token in a readable cookie.",
      type: 'object',
      additionalProperties: false,
      required: ['name', 'host', 'path', 'same_site', 'secure', 'http_only', 'max_age_seconds'],
      properties: {
        name: {
          type: 'string',
          pattern: '^__(Host|Secure)-[A-Za-z0-9_-]{1,60}$',
        },
        host: {
          type: 'string',
          pattern: '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
        },
        path: {
          type: 'string',
          pattern: '^/[A-Za-z0-9._~/-]*$',
        },
        same_site: {
          enum: ['Strict', 'Lax'],
        },
        secure: {
          const: true,
        },
        http_only: {
          const: true,
        },
        max_age_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 2592000,
        },
      },
    },
    authorizationRequest: {
      description:
        'The PKCE authorization request. `S256` is the only accepted method: `plain` offers no protection and accepting it would make the strongest client no stronger than the weakest.',
      type: 'object',
      additionalProperties: false,
      required: [
        'client_id',
        'redirect_uri',
        'scope',
        'state',
        'code_challenge',
        'code_challenge_method',
        'return_to',
      ],
      properties: {
        client_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        redirect_uri: {
          type: 'string',
          minLength: 1,
          maxLength: 2048,
        },
        scope: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)*$',
          },
        },
        state: {
          type: 'string',
          minLength: 16,
          maxLength: 256,
        },
        code_challenge: {
          type: 'string',
          minLength: 43,
          maxLength: 128,
        },
        code_challenge_method: {
          const: 'S256',
        },
        prompt: {
          type: ['string', 'null'],
          enum: ['none', 'login', 'consent', 'select_account', null],
        },
        max_age_seconds: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        return_to: {
          description:
            'A relative, allowlisted path on the product origin. Absolute URLs are refused: the v1 helper resolved the path against a caller-supplied origin and echoed it back, which is an open redirect at the sign-in surface.',
          type: ['string', 'null'],
          maxLength: 2048,
        },
      },
    },
    authorizationCallback: {
      description:
        "The raw callback parameters. State is verified before any other field is read — including `error`. The v1 helper read `error` first and returned a provider error without ever comparing state, so an attacker-supplied callback could steer the client's error path.",
      type: 'object',
      additionalProperties: false,
      required: ['state', 'code', 'error', 'error_description'],
      properties: {
        state: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        code: {
          type: ['string', 'null'],
          maxLength: 2048,
        },
        error: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        error_description: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    stepUpChallenge: {
      description:
        'A paused mutation. `binding_digest` covers the operation, its exact input, the policy revision that demanded the challenge and the actor and company it was demanded for. Resuming recomputes the digest from what is presented; a changed input therefore cannot ride an old challenge.',
      type: 'object',
      additionalProperties: false,
      required: [
        'challenge_id',
        'company_id',
        'actor_id',
        'operation_id',
        'input_digest',
        'policy_revision',
        'binding_digest',
        'required_assurance',
        'status',
        'issued_at',
        'expires_at',
      ],
      properties: {
        challenge_id: {
          $ref: '#/$defs/canonicalId',
        },
        company_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        actor_id: {
          $ref: '#/$defs/canonicalId',
        },
        operation_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        input_digest: {
          $ref: '#/$defs/digest',
        },
        policy_revision: {
          type: 'string',
          pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
        },
        binding_digest: {
          $ref: '#/$defs/digest',
        },
        required_assurance: {
          $ref: '#/$defs/assuranceLevel',
        },
        status: {
          enum: ['pending', 'satisfied', 'resumed', 'expired', 'failed'],
        },
        issued_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    stepUpResumeRequest: {
      type: 'object',
      additionalProperties: false,
      required: ['challenge_id', 'operation_id', 'input_digest', 'policy_revision'],
      properties: {
        challenge_id: {
          $ref: '#/$defs/canonicalId',
        },
        operation_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        input_digest: {
          $ref: '#/$defs/digest',
        },
        policy_revision: {
          type: 'string',
          pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
        },
      },
    },
    workloadIdentity: {
      description:
        'A registered non-interactive workload. `domain` is the single policy namespace this workload may be authorized in; a service cannot assert an authorization that belongs to another domain, however many scopes it holds.',
      type: 'object',
      additionalProperties: false,
      required: [
        'workload_id',
        'owner',
        'domain',
        'audience',
        'allowed_scopes',
        'max_token_lifetime_seconds',
        'company_binding',
      ],
      properties: {
        workload_id: {
          $ref: '#/$defs/canonicalId',
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)+$',
        },
        domain: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        audience: {
          enum: ['ottili.service', 'ottili.system', 'ottili.bimbo'],
        },
        allowed_scopes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        max_token_lifetime_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 3600,
        },
        company_binding: {
          description:
            '`inherited` means the token must carry the company of the actor chain that started the work; `fixed` binds one company at registration; `none` is reserved for genuinely company-less platform maintenance and never grants company-scoped access.',
          enum: ['inherited', 'fixed', 'none'],
        },
      },
    },
    serviceTokenGrant: {
      description:
        'A minted workload token. Background work keeps the company and the actor/delegation chain that started it (chapter 63), so an audit can always name the human behind a job.',
      type: 'object',
      additionalProperties: false,
      required: [
        'token_id',
        'workload_id',
        'domain',
        'audience',
        'company_id',
        'scopes',
        'actor_chain_digest',
        'originating_actor_id',
        'issued_at',
        'expires_at',
      ],
      properties: {
        token_id: {
          $ref: '#/$defs/canonicalId',
        },
        workload_id: {
          $ref: '#/$defs/canonicalId',
        },
        domain: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        audience: {
          enum: ['ottili.service', 'ottili.system', 'ottili.bimbo'],
        },
        company_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        scopes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        actor_chain_digest: {
          $ref: '#/$defs/digest',
        },
        originating_actor_id: {
          $ref: '#/$defs/canonicalId',
        },
        issued_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    credentialResetRequest: {
      description:
        "Password change, recovery completion and forced reset all land here. Completing one advances the generation of every session in the subject's account, which is why a reset cannot be outrun by a refresh already in flight.",
      type: 'object',
      additionalProperties: false,
      required: ['subject_id', 'kind', 'requested_at', 'assurance_level'],
      properties: {
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        kind: {
          enum: ['password_change', 'recovery_completion', 'operator_forced_reset'],
        },
        requested_at: {
          type: 'string',
          format: 'date-time',
        },
        assurance_level: {
          $ref: '#/$defs/assuranceLevel',
        },
      },
    },
    deviceConsentGrant: {
      description:
        'A device- and scope-bound consent record. Consent is per company: a grant made in one company never authorises the same scopes in another.',
      type: 'object',
      additionalProperties: false,
      required: [
        'consent_id',
        'subject_id',
        'company_id',
        'client_id',
        'device_digest',
        'scopes',
        'granted_at',
        'expires_at',
        'revoked_at',
      ],
      properties: {
        consent_id: {
          $ref: '#/$defs/canonicalId',
        },
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        client_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        device_digest: {
          $ref: '#/$defs/digest',
        },
        scopes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)*$',
          },
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        revoked_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
  },
};

/** Ottili billing — the commercial ledger, credits, rated usage and the entitlement saga — canonical digest sha256:3bbebf0d027a273e27ade75d10bee750c0e8437cf5954b27a70121e7f0e20b7b */
export const BILLING_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/billing/v2',
  title: 'Ottili billing — the commercial ledger, credits, rated usage and the entitlement saga',
  description:
    "Blueprint chapters 29, 39 and 63. This promotes `contract://platform/billing/v2` from the name the payment-processing port deliberately left free to a canonical schema for the commercial half. The split it encodes is the point. `services/usage` ingests the AI gateway's raw provider metering exactly once, resolves the price version and credit policy that apply, and writes a rated line; it never moves money. `services/billing` reads a rated line and decides credit or charge, owns the credit ledger, the charge and refund records and the financial reconciliation, and calls the payment-processing port for anything that leaves the platform. Two ledgers over one fact is the failure the boundary exists to prevent, so there is no amount member on a usage event and no quantity member on a credit entry. Money is integer minor units and unit prices are integer micros of a minor unit: a floating-point rate loses a cent per thousand lines and the RFC 8785 canonicaliser this system digests with refuses non-integers anyway. A refund is a new record naming its parent, never an edit of the charge — a charge that becomes a refund by having its row rewritten destroys the record an auditor needs most.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'charge'],
  properties: {
    schema_version: {
      const: 'ottili.billing/v2',
    },
    charge: {
      $ref: '#/$defs/charge',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    slug: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,47}$',
    },
    currency: {
      type: 'string',
      pattern: '^[A-Z]{3}$',
    },
    minorAmount: {
      type: 'integer',
      minimum: 0,
      maximum: 999999999999,
    },
    money: {
      type: 'object',
      additionalProperties: false,
      required: ['amount_minor', 'currency'],
      properties: {
        amount_minor: {
          $ref: '#/$defs/minorAmount',
        },
        currency: {
          $ref: '#/$defs/currency',
        },
      },
    },
    metric: {
      description:
        'What is being counted. A closed vocabulary rather than free text: `ai_input_tokens` and `ai.input.tokens` billed as two metrics is a reconciliation nobody can close.',
      type: 'string',
      pattern: '^[a-z][a-z0-9_]{2,63}$',
    },
    rate: {
      description:
        'One priced metric. `unit_price_micros` is millionths of a minor unit, so a tenth of a cent per thousand tokens is exact rather than approximately exact. `included_units` is the free allowance inside a period and is applied before any credit.',
      type: 'object',
      additionalProperties: false,
      required: ['metric', 'unit', 'unit_price_micros', 'included_units'],
      properties: {
        metric: {
          $ref: '#/$defs/metric',
        },
        unit: {
          enum: ['token', 'request', 'second', 'gibibyte_hour', 'item'],
        },
        unit_price_micros: {
          type: 'integer',
          minimum: 0,
          maximum: 1000000000000,
        },
        included_units: {
          type: 'integer',
          minimum: 0,
        },
      },
    },
    priceVersion: {
      description:
        'A price book with a validity window. Versions never change once effective; a price change is a new version, so a line rated last month can still be explained by the version it names.',
      type: 'object',
      additionalProperties: false,
      required: [
        'price_version_id',
        'currency',
        'rates',
        'effective_from',
        'state',
        'owner',
        'revision',
      ],
      properties: {
        price_version_id: {
          $ref: '#/$defs/id',
        },
        currency: {
          $ref: '#/$defs/currency',
        },
        rates: {
          type: 'array',
          minItems: 1,
          maxItems: 128,
          items: {
            $ref: '#/$defs/rate',
          },
        },
        effective_from: {
          $ref: '#/$defs/timestamp',
        },
        effective_to: {
          type: ['string', 'null'],
        },
        state: {
          enum: ['draft', 'active', 'superseded'],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    usageEvent: {
      description:
        "One raw metering fact, ingested exactly once. `source_event_id` is the emitting authority's own identifier and the idempotency key, so a replayed AI-gateway callback produces no second event. There is deliberately no amount here: pricing a fact at ingest time would make the ingest a second ledger.",
      type: 'object',
      additionalProperties: false,
      required: [
        'usage_event_id',
        'company_id',
        'product_id',
        'source',
        'source_event_id',
        'metric',
        'quantity',
        'occurred_at',
        'content_digest',
      ],
      properties: {
        usage_event_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        product_id: {
          $ref: '#/$defs/ownerId',
        },
        source: {
          enum: ['ai_gateway', 'files', 'flows', 'cloud', 'search', 'sandbox'],
        },
        source_event_id: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        metric: {
          $ref: '#/$defs/metric',
        },
        quantity: {
          type: 'integer',
          minimum: 0,
          maximum: 999999999999,
        },
        region: {
          type: ['string', 'null'],
          maxLength: 32,
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    ratedUsage: {
      description:
        'One priced line, produced by `services/usage` and consumed by `services/billing`. It names the price version and the credit policy that applied but applies neither: the decision to draw on a credit is a monetary act and belongs to the ledger that owns the balance.',
      type: 'object',
      additionalProperties: false,
      required: [
        'rated_id',
        'company_id',
        'usage_event_id',
        'price_version_id',
        'metric',
        'quantity',
        'billable_quantity',
        'amount',
        'credit_policy_id',
        'rated_at',
        'content_digest',
      ],
      properties: {
        rated_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        usage_event_id: {
          $ref: '#/$defs/id',
        },
        price_version_id: {
          $ref: '#/$defs/id',
        },
        metric: {
          $ref: '#/$defs/metric',
        },
        quantity: {
          type: 'integer',
          minimum: 0,
        },
        billable_quantity: {
          description:
            'Quantity after the included allowance. Kept beside the raw quantity so a customer asking why a line is zero gets an answer rather than an absence.',
          type: 'integer',
          minimum: 0,
        },
        amount: {
          $ref: '#/$defs/money',
        },
        credit_policy_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        rated_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    usageAggregate: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'period_start',
        'period_end',
        'metric',
        'quantity',
        'billable_quantity',
        'amount',
        'line_count',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/id',
        },
        period_start: {
          $ref: '#/$defs/timestamp',
        },
        period_end: {
          $ref: '#/$defs/timestamp',
        },
        metric: {
          $ref: '#/$defs/metric',
        },
        quantity: {
          type: 'integer',
          minimum: 0,
        },
        billable_quantity: {
          type: 'integer',
          minimum: 0,
        },
        amount: {
          $ref: '#/$defs/money',
        },
        line_count: {
          type: 'integer',
          minimum: 0,
        },
      },
    },
    meteringReconciliationEntry: {
      description:
        'One comparison between what the metering source recorded and what was ingested and rated. `missing_ingest` is the direction that loses revenue and `duplicate_rating` the direction that overcharges; both are separate outcomes so neither can be summed into a count of differences.',
      type: 'object',
      additionalProperties: false,
      required: [
        'entry_id',
        'company_id',
        'source',
        'source_event_id',
        'period_start',
        'period_end',
        'outcome',
        'compared_at',
      ],
      properties: {
        entry_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        source: {
          enum: ['ai_gateway', 'files', 'flows', 'cloud', 'search', 'sandbox'],
        },
        source_event_id: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        period_start: {
          $ref: '#/$defs/timestamp',
        },
        period_end: {
          $ref: '#/$defs/timestamp',
        },
        outcome: {
          enum: [
            'matched',
            'missing_ingest',
            'missing_rating',
            'duplicate_rating',
            'quantity_mismatch',
            'unpriced_metric',
          ],
        },
        source_quantity: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        rated_quantity: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        compared_at: {
          $ref: '#/$defs/timestamp',
        },
        resolved_at: {
          type: ['string', 'null'],
        },
      },
    },
    creditGrant: {
      description:
        'Prepaid or promotional value with an expiry. `remaining` is maintained by the ledger and never written directly; a grant whose remaining balance can be set by a caller is a balance nobody can reconcile.',
      type: 'object',
      additionalProperties: false,
      required: [
        'grant_id',
        'company_id',
        'amount',
        'remaining',
        'reason',
        'state',
        'granted_by',
        'granted_at',
        'revision',
      ],
      properties: {
        grant_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        amount: {
          $ref: '#/$defs/money',
        },
        remaining: {
          $ref: '#/$defs/money',
        },
        reason: {
          enum: ['purchase', 'promotion', 'goodwill', 'migration', 'refund'],
        },
        state: {
          enum: ['active', 'exhausted', 'expired', 'revoked'],
        },
        expires_at: {
          type: ['string', 'null'],
        },
        granted_by: {
          $ref: '#/$defs/id',
        },
        granted_at: {
          $ref: '#/$defs/timestamp',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    creditLedgerEntry: {
      description:
        'Append-only. `balance_after` is stored so a reader can verify the arithmetic rather than recompute it from a window that may have been trimmed, and `reference` names the rated line or charge that caused the movement.',
      type: 'object',
      additionalProperties: false,
      required: [
        'entry_id',
        'company_id',
        'grant_id',
        'direction',
        'amount',
        'balance_after',
        'reference',
        'occurred_at',
        'content_digest',
      ],
      properties: {
        entry_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        grant_id: {
          $ref: '#/$defs/id',
        },
        direction: {
          enum: ['credit', 'debit'],
        },
        amount: {
          $ref: '#/$defs/money',
        },
        balance_after: {
          $ref: '#/$defs/money',
        },
        reference: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    chargeState: {
      description:
        "`unknown` mirrors the payment port's: a charge whose provider call timed out is not failed, and treating it as failed is how a retry becomes a second charge.",
      enum: [
        'draft',
        'pending',
        'settled',
        'failed',
        'unknown',
        'refunded',
        'partially_refunded',
        'void',
      ],
    },
    charge: {
      type: 'object',
      additionalProperties: false,
      required: [
        'charge_id',
        'company_id',
        'amount',
        'credited',
        'state',
        'idempotency_key',
        'body_digest',
        'requested_by',
        'requested_at',
        'revision',
      ],
      properties: {
        charge_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        amount: {
          $ref: '#/$defs/money',
        },
        credited: {
          description:
            'How much of `amount` was met from credit. The remainder is what the payment port was asked for, and keeping the two apart is what lets a fully credited charge exist with no provider call at all.',
          $ref: '#/$defs/money',
        },
        state: {
          $ref: '#/$defs/chargeState',
        },
        payment_request_id: {
          type: ['string', 'null'],
        },
        period_start: {
          type: ['string', 'null'],
        },
        period_end: {
          type: ['string', 'null'],
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        body_digest: {
          $ref: '#/$defs/digest',
        },
        requested_by: {
          $ref: '#/$defs/id',
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
        settled_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    refund: {
      description:
        'A new record naming its parent charge. `requested_by_owner` records which request owner asked — Marketplace and Console are both callers and the receipt has to say which one, because a refund nobody can attribute is a refund nobody can defend.',
      type: 'object',
      additionalProperties: false,
      required: [
        'refund_id',
        'charge_id',
        'company_id',
        'amount',
        'reason_code',
        'state',
        'requested_by',
        'requested_by_owner',
        'idempotency_key',
        'requested_at',
      ],
      properties: {
        refund_id: {
          $ref: '#/$defs/id',
        },
        charge_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        amount: {
          $ref: '#/$defs/money',
        },
        reason_code: {
          enum: [
            'customer_request',
            'service_credit',
            'duplicate_charge',
            'marketplace_uninstall',
            'billing_error',
            'chargeback',
          ],
        },
        state: {
          enum: ['requested', 'submitted', 'settled', 'failed', 'unknown'],
        },
        payment_request_id: {
          type: ['string', 'null'],
        },
        requested_by: {
          $ref: '#/$defs/id',
        },
        requested_by_owner: {
          $ref: '#/$defs/ownerId',
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
        settled_at: {
          type: ['string', 'null'],
        },
      },
    },
    refundReceipt: {
      description:
        'What a request owner is handed back, bound by digest. Marketplace does not read the billing tables to find out whether an uninstall was refunded; it reads this, and it can verify it has not been edited.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'refund_id',
        'charge_id',
        'company_id',
        'amount',
        'outcome',
        'requested_by_owner',
        'occurred_at',
        'content_digest',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        refund_id: {
          $ref: '#/$defs/id',
        },
        charge_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        amount: {
          $ref: '#/$defs/money',
        },
        outcome: {
          enum: ['settled', 'failed', 'unknown'],
        },
        requested_by_owner: {
          $ref: '#/$defs/ownerId',
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    sagaStep: {
      description:
        'One step of the entitlement saga: money moved, entitlement granted, and each with its compensation. A saga that granted an entitlement for a charge that later failed must revoke it, and a step whose compensation is only in prose is a step nobody runs.',
      type: 'object',
      additionalProperties: false,
      required: ['step_id', 'saga_id', 'company_id', 'step', 'state', 'attempt', 'occurred_at'],
      properties: {
        step_id: {
          $ref: '#/$defs/id',
        },
        saga_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        step: {
          enum: [
            'reserve_credit',
            'charge',
            'grant_entitlement',
            'release_credit',
            'refund',
            'revoke_entitlement',
          ],
        },
        state: {
          enum: ['pending', 'applied', 'compensated', 'failed', 'unknown'],
        },
        compensates_step_id: {
          type: ['string', 'null'],
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        attempt: {
          type: 'integer',
          minimum: 1,
          maximum: 16,
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    billingVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['accepted', 'reason_code'],
      properties: {
        accepted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'accepted',
            'replayed',
            'idempotency_conflict',
            'wrong_company',
            'no_price_version',
            'price_version_not_effective',
            'unpriced_metric',
            'duplicate_source_event',
            'quantity_invalid',
            'currency_mismatch',
            'insufficient_credit',
            'charge_not_settled',
            'over_refund',
            'already_refunded',
            'entitlement_not_granted',
          ],
        },
        record_id: {
          type: ['string', 'null'],
        },
      },
    },
  },
};

/** Ottili binding — how a company's entity type binds to a provider (blueprint §13.2) — canonical digest sha256:074928fe793ed24f8c431f210d2423686b998ea8791d52b908588231ed7c8574 */
export const BINDING_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/binding/v2',
  title: "Ottili binding — how a company's entity type binds to a provider (blueprint §13.2)",
  description:
    'Blueprint chapter 13.2. A binding exists per company and per entity type and answers one question before any action runs: does Ottili lead (native), does an external system lead and Ottili keep a readable projection (mirror), is there no copy at all and the provider is queried live (federated), or is a migration in progress moving a mirror into native through cutover phases (migration)? The system of record and the conflict policy are decided per field group, not per entity, so a product can have its master data in an ERP and its texts in Ottili at once. Silent overwrite is forbidden: a conflict resolves as the declared policy says or becomes a manual exception. The structural property is that no credential can appear anywhere — `connection_id` points at a `platform.integrations` connection, which holds only `ottili-secret://` references owned by `platform.security`. This schema also carries `externalRef`, the mirror marker blueprint §13.3 requires on every record that mirrors or links to an external object; a record that mirrors an external object without one is a record that cannot detect divergence.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'binding'],
  properties: {
    schema_version: {
      const: 'ottili.binding/v2',
    },
    binding: {
      $ref: '#/$defs/binding',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    companyId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    entityType: {
      description:
        'The canonical entity this binding governs — organization, contact, product, stock, order, invoice, mail, calendar, … — lower snake_case, no namespace: the entity vocabulary is Platform-wide and a product that spelled its own would be a binding nothing could route.',
      type: 'string',
      pattern: '^[a-z][a-z0-9_]{1,47}$',
    },
    providerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,47}$',
    },
    connectionId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    bindingMode: {
      description:
        'native: Ottili core/app leads. mirror: external system leads; Ottili keeps a readable projection. federated: no copy, live query on demand. migration: a mirror moving to native through cutover phases.',
      enum: ['native', 'mirror', 'federated', 'migration'],
    },
    systemOfRecordSide: {
      enum: ['ottili', 'provider'],
    },
    conflictPolicy: {
      description:
        'Per field group: provider wins, Ottili wins, newest timestamp wins, or manual — manual creates an inbox exception carrying both versions. There is no silent overwrite.',
      enum: ['provider', 'ottili', 'newest', 'manual'],
    },
    fieldGroupMap: {
      description:
        'Field group → side or policy. Keys are field groups (snake_case); the map is open so a domain can name its own groups, and closed in value so a typo cannot become a third authority.',
      type: 'object',
      additionalProperties: {
        $ref: '#/$defs/systemOfRecordSide',
      },
    },
    conflictPolicyMap: {
      type: 'object',
      additionalProperties: {
        $ref: '#/$defs/conflictPolicy',
      },
    },
    maturity: {
      description:
        'Connector maturity for this entity (§13.5): 0 read only, 1 read + write, 2 + delta/webhooks, 3 + reconciliation/compensation. A capability the maturity does not cover degrades to `unsupported_by_provider` from preflight, never to an error that pretends the provider refused. An enum rather than an integer bound so the TypeScript binding is the literal union 0 | 1 | 2 | 3 the blueprint declares, not `number`.',
      type: 'integer',
      enum: [0, 1, 2, 3],
    },
    cutoverPhase: {
      description:
        'Migration cutover (§13.9): import → parallel → freeze → switched, in that order, each step evidenced. A phase skip is refused; a rollback path exists until switched.',
      enum: ['import', 'parallel', 'freeze', 'switched'],
    },
    cutover: {
      type: 'object',
      additionalProperties: false,
      required: ['phase', 'plan_ref'],
      properties: {
        phase: {
          $ref: '#/$defs/cutoverPhase',
        },
        plan_ref: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
      },
    },
    bindingStatus: {
      description:
        'degraded is a fact about the provider, written by the engine when a provider is unreachable — never a fabricated success state, and never left stale: recovery returns it to active.',
      enum: ['active', 'degraded', 'paused', 'error'],
    },
    binding: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'entity_type',
        'mode',
        'provider',
        'system_of_record',
        'conflict_policy',
        'maturity',
        'status',
        'revision',
        'created_at',
        'updated_at',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/companyId',
        },
        entity_type: {
          $ref: '#/$defs/entityType',
        },
        mode: {
          $ref: '#/$defs/bindingMode',
        },
        provider: {
          description:
            'The provider that leads, or `ottili` for a native binding. A mirror, federated or migration binding must name a registered provider — pointing a binding at an unregistered provider is how a route ends up calling a host nobody allowlisted.',
          $ref: '#/$defs/providerId',
        },
        connection_id: {
          description:
            'The connection a bound write path uses. Absent (null) is legal for native and for a federated binding that authenticates per call; present, it must name a live connection of the same company.',
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/connectionId',
            },
          ],
        },
        system_of_record: {
          $ref: '#/$defs/fieldGroupMap',
        },
        conflict_policy: {
          $ref: '#/$defs/conflictPolicyMap',
        },
        maturity: {
          $ref: '#/$defs/maturity',
        },
        cutover: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/cutover',
            },
          ],
          description:
            'Present only for mode `migration`, and only until (and including) `switched`; a non-migration binding carrying one is refused rather than silently ignored.',
        },
        status: {
          $ref: '#/$defs/bindingStatus',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    bindingAuditEntry: {
      description:
        "One append-only step of a binding's history: who changed what, against which policy revision. A fact that can be edited is a story that can be rewritten; a mistake is a new entry.",
      type: 'object',
      additionalProperties: false,
      required: ['entry_id', 'entity_type', 'change', 'occurred_at'],
      properties: {
        entry_id: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        entity_type: {
          $ref: '#/$defs/entityType',
        },
        change: {
          enum: ['created', 'updated', 'cutover', 'degraded', 'recovered', 'revoked'],
        },
        actor_id: {
          oneOf: [
            {
              type: 'null',
            },
            {
              type: 'string',
              maxLength: 128,
            },
          ],
        },
        policy_revision: {
          oneOf: [
            {
              type: 'null',
            },
            {
              type: 'string',
              maxLength: 128,
            },
          ],
        },
        detail: {
          oneOf: [
            {
              type: 'null',
            },
            {
              type: 'string',
              maxLength: 1024,
            },
          ],
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    externalRef: {
      description:
        'Blueprint §13.3: a record that mirrors or links to an external object carries one entry per system — system, id, version (ETag/rev), last_synced_at and hash. `hash` + `version` detect divergence; without them duplicate detection and conflict handling have nothing to compare. Required on the record, not optional in spirit: a mirror without external_refs cannot prove it is still a mirror.',
      type: 'object',
      additionalProperties: false,
      required: ['system', 'id', 'last_synced_at', 'hash'],
      properties: {
        system: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        id: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
        version: {
          oneOf: [
            {
              type: 'null',
            },
            {
              type: 'string',
              maxLength: 256,
            },
          ],
        },
        last_synced_at: {
          $ref: '#/$defs/timestamp',
        },
        hash: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
    externalRefs: {
      type: 'array',
      items: {
        $ref: '#/$defs/externalRef',
      },
    },
  },
};

/** Ottili Cloud runtime — runtime nodes, workload specs, the §27.5 deployment lifecycle, routes and provider errors — canonical digest sha256:673e9a541a3fefeeb9edefeb7fb353985d20cf6624c613e3738b88e7ab1f6684 */
export const CLOUD_RUNTIME_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/cloud-runtime/v1',
  title:
    'Ottili Cloud runtime — runtime nodes, workload specs, the §27.5 deployment lifecycle, routes and provider errors',
  description:
    'Blueprint §27 (Infrastructure, deployment and delivery) and ADR-0028. This contract is additive to `contract://platform/cloud/v2`: it describes the runtime layer the control plane drives — the nodes a provider manages, the workload spec a provider must accept, the persisted deployment lifecycle of §27.5, route attachments at the ingress, and the typed errors a provider may return. Four properties are structural. First, a workload spec names its image by digest only — the same `imageRef` pattern `cloud/v2` uses — so a tag cannot be deployed even by a caller that wants to. Second, an environment variable carries either a literal value or a `secretRef`, and the runtime validator refuses a spec in which a secret-shaped value sits in a literal (the shape, not the value, is what leaks). Third, the lifecycle vocabulary is exactly the §27.5 one: `queued → preparing → migrating → deploying → health_gating → active | failed → rolled_back | intervention_required`; a provider that invents a state outside it is refused at conformance. Fourth, volumes are control-plane-managed named volumes with a mount path — there is no member of this schema that can hold a host path, a Docker socket or a repository mount, so those shapes are unrepresentable rather than merely discouraged.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version'],
  properties: {
    schema_version: {
      const: 'ottili.cloud-runtime/v1',
    },
    node: {
      $ref: '#/$defs/node',
    },
    node_heartbeat: {
      $ref: '#/$defs/nodeHeartbeat',
    },
    workload_spec: {
      $ref: '#/$defs/workloadSpec',
    },
    workload: {
      $ref: '#/$defs/workload',
    },
    lifecycle_transition: {
      $ref: '#/$defs/lifecycleTransition',
    },
    route_attachment: {
      $ref: '#/$defs/routeAttachment',
    },
    provider_error: {
      $ref: '#/$defs/providerError',
    },
    provider_capabilities: {
      $ref: '#/$defs/providerCapabilities',
    },
    metrics_sample: {
      $ref: '#/$defs/metricsSample',
    },
    log_chunk: {
      $ref: '#/$defs/logChunk',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    imageRef: {
      description:
        'An immutable artifact reference. The digest suffix is required by the pattern: a tag can be moved and a deployment that names one cannot say afterwards what it ran.',
      type: 'string',
      pattern: '^[a-z0-9][a-z0-9._/-]{1,199}@sha256:[0-9a-f]{64}$',
    },
    secretRef: {
      description:
        'The only shape a credential may take in a workload spec. A spec member cannot hold a credential value, so a plaintext secret in an environment configuration is unrepresentable rather than merely discouraged.',
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    slug: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,47}$',
    },
    domain: {
      description:
        'A domain name as the Domain Registry issues it (PAT-INF-05). Lowercase, dotted, at least one dot, no wildcard in this contract — a wildcard route is a different object the registry owns.',
      type: 'string',
      pattern:
        '^(?!\\*)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$',
    },
    reasonCode: {
      type: 'string',
      pattern: '^[a-z][a-z0-9_]{1,63}$',
    },
    nodeStatus: {
      description:
        'The node lifecycle a provider tracks. `enrolling` is the one-time-token enrolment in flight; `cordoned` accepts no new workloads; `draining` evicts existing ones; `unreachable` means the heartbeat is stale — the node is not declared gone until an operator or policy decommissions it, because an unreachable node may still be running (the §27.5 `unknown` lesson).',
      enum: ['enrolling', 'ready', 'cordoned', 'draining', 'unreachable', 'decommissioned'],
    },
    zone: {
      description:
        'A network zone per §27.2 (public edge, control, data, worker, agent, management, observability, plus per-tenant runtime zones). Default-deny between zones except declared dependencies.',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,31}$',
    },
    resources: {
      description:
        'Hard resource envelope for one workload. `cpu_millicores` and `memory_bytes` are required because an unbounded workload is a node-level incident waiting to happen; `pids` bounds fork bombs; `storage_bytes` bounds the writable layer.',
      type: 'object',
      additionalProperties: false,
      required: ['cpu_millicores', 'memory_bytes'],
      properties: {
        cpu_millicores: {
          type: 'integer',
          minimum: 1,
          maximum: 1000000,
        },
        memory_bytes: {
          type: 'integer',
          minimum: 16777216,
          maximum: 1099511627776,
        },
        pids: {
          type: 'integer',
          minimum: 1,
          maximum: 65536,
        },
        storage_bytes: {
          type: 'integer',
          minimum: 0,
          maximum: 10995116277760,
        },
      },
    },
    envVar: {
      description:
        'One environment variable. `value` and `secret_ref` are mutually exclusive at runtime (the validator refuses a spec carrying both or neither for a secret-shaped name); a value that matches a credential shape (token-, secret-, password-, key-suffixed names) must come through `secret_ref`, never as a literal.',
      type: 'object',
      additionalProperties: false,
      required: ['name'],
      properties: {
        name: {
          type: 'string',
          pattern: '^[A-Z][A-Z0-9_]{0,127}$',
        },
        value: {
          type: 'string',
          maxLength: 8192,
        },
        secret_ref: {
          $ref: '#/$defs/secretRef',
        },
      },
    },
    volumeMount: {
      description:
        "A control-plane-managed named volume mounted at an absolute path. There is no host path, no socket path and no bind source anywhere in this shape: the volume is created, sized and removed by the control plane, and the name is scoped per workload so two tenants cannot name-collide into each other's data.",
      type: 'object',
      additionalProperties: false,
      required: ['name', 'mount_path'],
      properties: {
        name: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,63}$',
        },
        mount_path: {
          type: 'string',
          pattern: '^/[a-z0-9_./-]{1,254}$',
        },
        size_bytes: {
          type: 'integer',
          minimum: 0,
          maximum: 10995116277760,
        },
        read_only: {
          type: 'boolean',
        },
      },
    },
    portMapping: {
      description:
        "One port a workload listens on. `exposure: ingress` only makes sense behind the Domain Registry + Caddy (PAT-INF-05); `internal` stays inside the workload's network zone.",
      type: 'object',
      additionalProperties: false,
      required: ['name', 'port', 'exposure'],
      properties: {
        name: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        port: {
          type: 'integer',
          minimum: 1,
          maximum: 65535,
        },
        protocol: {
          enum: ['http', 'https', 'tcp'],
        },
        exposure: {
          enum: ['internal', 'ingress'],
        },
      },
    },
    healthJourney: {
      description:
        'One synthetic journey the health gate runs (cloud/v2 `healthJourney` semantics, runtime-shaped). A journey with no `path` is a TCP-only check; `expected_status` defaults to 200 at the validator.',
      type: 'object',
      additionalProperties: false,
      required: ['journey_id'],
      properties: {
        journey_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9._-]{1,127}$',
        },
        path: {
          type: 'string',
          pattern: '^/[a-zA-Z0-9_./?=&%-]{0,511}$',
        },
        expected_status: {
          type: 'integer',
          minimum: 100,
          maximum: 599,
        },
        timeout_ms: {
          type: 'integer',
          minimum: 100,
          maximum: 300000,
        },
        interval_ms: {
          type: 'integer',
          minimum: 100,
          maximum: 3600000,
        },
        success_threshold: {
          type: 'integer',
          minimum: 1,
          maximum: 1000,
        },
        failure_threshold: {
          type: 'integer',
          minimum: 1,
          maximum: 1000,
        },
      },
    },
    healthProbe: {
      description:
        'Liveness and readiness are distinct: a workload may be alive and not ready (still migrating), and the health gate treats them differently. `startup_grace_ms` is the window in which a failing liveness probe does not count yet.',
      type: 'object',
      additionalProperties: false,
      required: ['liveness', 'readiness'],
      properties: {
        liveness: {
          $ref: '#/$defs/healthJourney',
        },
        readiness: {
          $ref: '#/$defs/healthJourney',
        },
        startup_grace_ms: {
          type: 'integer',
          minimum: 0,
          maximum: 3600000,
        },
      },
    },
    restartPolicy: {
      description:
        'What the runtime does when the workload exits. `always` is for long-lived services; `on_failure` for jobs; `none` keeps the exit visible instead of hiding it in a restart loop.',
      type: 'object',
      additionalProperties: false,
      required: ['policy'],
      properties: {
        policy: {
          enum: ['none', 'on_failure', 'always'],
        },
        max_retries: {
          type: 'integer',
          minimum: 0,
          maximum: 100,
        },
        initial_backoff_ms: {
          type: 'integer',
          minimum: 100,
          maximum: 3600000,
        },
        max_backoff_ms: {
          type: 'integer',
          minimum: 100,
          maximum: 86400000,
        },
      },
    },
    workloadSpec: {
      description:
        'The complete description of one workload instance. Required: an image by digest, a resource envelope, and labels carrying `company_id`, `environment` and `release_id` — a workload that cannot say whose it is, for which release, is refused at admission. Everything else has a conservative default decided by the validator (read-only root filesystem, dropped capabilities, no host network), and a spec may only tighten those defaults, never loosen them.',
      type: 'object',
      additionalProperties: false,
      required: ['image', 'resources', 'labels'],
      properties: {
        image: {
          $ref: '#/$defs/imageRef',
        },
        resources: {
          $ref: '#/$defs/resources',
        },
        command: {
          type: 'array',
          items: {
            type: 'string',
            maxLength: 4096,
          },
          maxItems: 64,
        },
        args: {
          type: 'array',
          items: {
            type: 'string',
            maxLength: 4096,
          },
          maxItems: 64,
        },
        env: {
          type: 'array',
          items: {
            $ref: '#/$defs/envVar',
          },
          maxItems: 256,
        },
        volumes: {
          type: 'array',
          items: {
            $ref: '#/$defs/volumeMount',
          },
          maxItems: 32,
        },
        ports: {
          type: 'array',
          items: {
            $ref: '#/$defs/portMapping',
          },
          maxItems: 32,
        },
        health: {
          $ref: '#/$defs/healthProbe',
        },
        journeys: {
          type: 'array',
          items: {
            $ref: '#/$defs/healthJourney',
          },
          maxItems: 16,
        },
        restart_policy: {
          $ref: '#/$defs/restartPolicy',
        },
        network_zone: {
          $ref: '#/$defs/zone',
        },
        replicas: {
          type: 'integer',
          minimum: 1,
          maximum: 256,
        },
        labels: {
          description:
            'A closed label vocabulary, not an open map: `company_id`, `environment` and `release_id` are required so a workload always says whose it is and for which release; the optional members name the workload type, the app, the release version and the controller that owns it. A label value is never a secret (the validator refuses credential-shaped values). Adding a member is additive; a producer may only use members declared here.',
          type: 'object',
          additionalProperties: false,
          required: ['company_id', 'environment', 'release_id'],
          properties: {
            company_id: {
              type: 'string',
              pattern: '^[a-z][a-z0-9]{1,15}_[0-9A-HJKMNPQRSTVWXYZ]{16,32}$',
            },
            environment: {
              type: 'string',
              pattern: '^[a-z][a-z0-9-]{1,47}$',
            },
            release_id: {
              $ref: '#/$defs/id',
            },
            workload_type: {
              type: 'string',
              pattern: '^[a-z][a-z0-9-]{1,63}$',
            },
            app: {
              type: 'string',
              pattern: '^[a-z][a-z0-9-]{1,63}$',
            },
            version: {
              type: 'string',
              maxLength: 128,
            },
            managed_by: {
              type: 'string',
              pattern: '^[a-z][a-z0-9-]{1,63}$',
            },
          },
        },
        node_selector: {
          description:
            'Label constraints a node must satisfy. Placement honours them; a node that satisfies none is a `capacity` finding, never a silent fall-through to another node. An open map: keys are label names, values are label values (bounded length, validated by the runtime, not by the schema validator, which does not check map value types).',
          type: 'object',
          propertyNames: {
            type: 'string',
            pattern: '^[a-z][a-z0-9._-]{0,63}$',
          },
        },
      },
    },
    workloadState: {
      description:
        'The runtime state of one workload instance — distinct from the §27.5 deployment lifecycle above it. A deployment in `health_gating` has workloads in `running` or `healthy`; the two vocabularies never merge.',
      enum: [
        'pending',
        'pulling',
        'created',
        'running',
        'healthy',
        'unhealthy',
        'restarting',
        'stopped',
        'failed',
        'destroyed',
      ],
    },
    workload: {
      description:
        'A workload instance as the control plane persists it. `spec_digest` is the canonical digest of the spec it was created from; re-admitting a different spec under the same workload id is a conflict, never an in-place edit.',
      type: 'object',
      additionalProperties: false,
      required: [
        'workload_id',
        'company_id',
        'environment_id',
        'release_id',
        'state',
        'spec_digest',
        'image',
        'revision',
        'created_at',
        'updated_at',
      ],
      properties: {
        workload_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9A-HJKMNPQRSTVWXYZ]{16,32}$',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        release_id: {
          $ref: '#/$defs/id',
        },
        deployment_id: {
          $ref: '#/$defs/id',
        },
        node_id: {
          $ref: '#/$defs/id',
        },
        state: {
          $ref: '#/$defs/workloadState',
        },
        spec_digest: {
          $ref: '#/$defs/digest',
        },
        image: {
          $ref: '#/$defs/imageRef',
        },
        health: {
          description:
            'Last observed health: `unknown` is a first-class answer — a workload that has not been probed is not healthy.',
          enum: ['unknown', 'healthy', 'unhealthy', 'degraded'],
        },
        exit_reason: {
          $ref: '#/$defs/reasonCode',
        },
        revision: {
          type: 'integer',
          minimum: 1,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    lifecycleState: {
      description:
        'Blueprint §27.5, verbatim: `queued → preparing → migrating → deploying → health_gating → active | failed → rolled_back | intervention_required`. Every transition is recorded with evidence; retries are idempotent. `intervention_required` is the state a deployment lands in when the automatic paths are exhausted and a human must decide — it is not `failed`.',
      enum: [
        'queued',
        'preparing',
        'migrating',
        'deploying',
        'health_gating',
        'active',
        'failed',
        'rolled_back',
        'intervention_required',
      ],
    },
    lifecycleTransition: {
      description:
        'One recorded transition of the §27.5 lifecycle. `evidence_ref` points at the evidence bundle that justifies the transition (deployment plan digest, health verdict, rollback manifest); a transition without evidence is `unknown`-shaped and the reconcile loop refuses to advance on it.',
      type: 'object',
      additionalProperties: false,
      required: ['deployment_id', 'to', 'at'],
      properties: {
        deployment_id: {
          $ref: '#/$defs/id',
        },
        from: {
          $ref: '#/$defs/lifecycleState',
        },
        to: {
          $ref: '#/$defs/lifecycleState',
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
        attempt: {
          type: 'integer',
          minimum: 0,
        },
        evidence_ref: {
          type: 'string',
          maxLength: 512,
        },
        reason_code: {
          $ref: '#/$defs/reasonCode',
        },
      },
    },
    routeStatus: {
      enum: ['pending', 'attached', 'detached', 'failed'],
    },
    routeAttachment: {
      description:
        'One route at the ingress: a domain from the versioned Domain Registry bound to a workload port. Route activation is the last step of a deployment (PAT-INF-05); a route attaches only after the health gate passes, and detaches on teardown or rollback.',
      type: 'object',
      additionalProperties: false,
      required: ['route_id', 'domain', 'workload_id', 'port', 'status'],
      properties: {
        route_id: {
          $ref: '#/$defs/id',
        },
        domain: {
          $ref: '#/$defs/domain',
        },
        workload_id: {
          $ref: '#/$defs/id',
        },
        port: {
          type: 'integer',
          minimum: 1,
          maximum: 65535,
        },
        status: {
          $ref: '#/$defs/routeStatus',
        },
        ingress_digest: {
          $ref: '#/$defs/digest',
        },
        attached_at: {
          $ref: '#/$defs/timestamp',
        },
        drifted: {
          description:
            'True once the drift loop has observed the live ingress differing from the registry-generated config; false again after reconcile.',
          type: 'boolean',
        },
      },
    },
    providerError: {
      description:
        "The typed error vocabulary every provider returns. A provider raises a `RuntimeProviderError` carrying one of these codes; the control plane's reactions (retry, block, page) are keyed on the code, never on the message. `retryable` is the provider's own judgement; the control plane applies its own budget on top.",
      type: 'object',
      additionalProperties: false,
      required: ['code', 'message', 'retryable'],
      properties: {
        code: {
          enum: [
            'node_unreachable',
            'node_not_found',
            'node_cordoned',
            'capacity_exceeded',
            'quota_exceeded',
            'invalid_state',
            'image_pull_failed',
            'image_digest_mismatch',
            'signature_verification_failed',
            'invalid_spec',
            'health_probe_failed',
            'route_attach_failed',
            'route_detach_failed',
            'idempotency_conflict',
            'timeout',
            'cancelled',
            'unauthorized',
            'internal',
          ],
        },
        message: {
          type: 'string',
          maxLength: 2048,
        },
        retryable: {
          type: 'boolean',
        },
        node_id: {
          $ref: '#/$defs/id',
        },
        workload_id: {
          $ref: '#/$defs/id',
        },
        details: {
          description:
            'Flat string context for the error (dimension names, requested vs capacity, …). Never a nested object, never an exception dump, never a secret.',
          type: 'object',
          propertyNames: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]{0,63}$',
          },
        },
      },
    },
    providerCapabilities: {
      description:
        'What a provider says it can do. The conformance suite runs every method listed here; a provider that lists a method and fails it fails conformance, and a provider that omits a method the control plane calls is refused at wire-up — capabilities are a promise, not a suggestion.',
      type: 'object',
      additionalProperties: false,
      required: ['version', 'methods'],
      properties: {
        version: {
          type: 'string',
          pattern: '^v[0-9]+$',
        },
        methods: {
          type: 'array',
          items: {
            enum: [
              'registerNode',
              'heartbeat',
              'prepare',
              'pullImage',
              'createWorkload',
              'start',
              'stop',
              'restart',
              'healthProbe',
              'attachRoute',
              'detachRoute',
              'logs',
              'metrics',
              'destroy',
              'capabilities',
            ],
          },
          maxItems: 32,
        },
        idempotent_methods: {
          type: 'array',
          items: {
            enum: [
              'registerNode',
              'prepare',
              'pullImage',
              'createWorkload',
              'start',
              'stop',
              'restart',
              'attachRoute',
              'detachRoute',
              'destroy',
            ],
          },
          maxItems: 16,
        },
        streaming_methods: {
          type: 'array',
          items: {
            enum: ['logs', 'metrics', 'heartbeat'],
          },
          maxItems: 8,
        },
      },
    },
    node: {
      description:
        "A runtime node a provider manages. `address` comes from configuration or the Domain Registry, never from a fixed host baked into code; `capacity` is the node's own report (heartbeat-refreshed), and placement treats a stale capacity as `unknown`, never as free.",
      type: 'object',
      additionalProperties: false,
      required: [
        'node_id',
        'name',
        'address',
        'status',
        'capacity',
        'capabilities',
        'enrolled_at',
        'revision',
      ],
      properties: {
        node_id: {
          $ref: '#/$defs/id',
        },
        name: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,63}$',
        },
        address: {
          description:
            'How the control plane reaches the node agent: an mTLS endpoint. The pattern refuses a bare hostname or IP without a port and refuses credential material in the address.',
          type: 'string',
          pattern: '^https://[a-z0-9.-]+(:[0-9]{1,5})?(/[a-z0-9._/-]{0,127})?$',
        },
        zone: {
          $ref: '#/$defs/zone',
        },
        status: {
          $ref: '#/$defs/nodeStatus',
        },
        capacity: {
          $ref: '#/$defs/resources',
        },
        allocated: {
          description:
            'What the node currently has committed. The provider keeps this honest; the control plane cross-checks it at admission.',
          type: 'object',
          additionalProperties: false,
          properties: {
            cpu_millicores: {
              type: 'integer',
              minimum: 0,
            },
            memory_bytes: {
              type: 'integer',
              minimum: 0,
            },
            pids: {
              type: 'integer',
              minimum: 0,
            },
            storage_bytes: {
              type: 'integer',
              minimum: 0,
            },
            workloads: {
              type: 'integer',
              minimum: 0,
            },
          },
        },
        capabilities: {
          type: 'array',
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9._-]{1,63}$',
          },
          maxItems: 64,
        },
        agent_version: {
          type: 'string',
          maxLength: 64,
        },
        labels: {
          description:
            "Node labels: an open map of label name to label value. The vocabulary a placement honours is owned by the control plane's configuration, not by this schema.",
          type: 'object',
          propertyNames: {
            type: 'string',
            pattern: '^[a-z][a-z0-9._-]{0,63}$',
          },
        },
        enrolled_at: {
          $ref: '#/$defs/timestamp',
        },
        last_heartbeat: {
          $ref: '#/$defs/timestamp',
        },
        revision: {
          type: 'integer',
          minimum: 1,
        },
      },
    },
    nodeHeartbeat: {
      description:
        "One heartbeat from a node: liveness plus a fresh capacity report. A heartbeat older than the configured staleness window marks the node `unreachable`; the mark is reversible — a heartbeat that arrives again clears it — and an unreachable node's workloads are `unknown`, not gone.",
      type: 'object',
      additionalProperties: false,
      required: ['node_id', 'at'],
      properties: {
        node_id: {
          $ref: '#/$defs/id',
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
        capacity: {
          $ref: '#/$defs/resources',
        },
        state: {
          enum: ['ok', 'degraded', 'draining'],
        },
        agent_version: {
          type: 'string',
          maxLength: 64,
        },
      },
    },
    metricsSample: {
      description:
        "One metrics observation for a workload: a flat set of named values with a timestamp. The metering pipeline (Phase 5) consumes these; a sample never carries a label of unbounded cardinality (company, workload and environment are bounded by the control plane's own vocabulary).",
      type: 'object',
      additionalProperties: false,
      required: ['workload_id', 'at', 'values'],
      properties: {
        workload_id: {
          $ref: '#/$defs/id',
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
        values: {
          description:
            "Metric name to value. An open map: the metering vocabulary is owned by the metering pipeline's configuration, and the schema validator does not check map value types — the producer guarantees numbers.",
          type: 'object',
          propertyNames: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]{0,63}$',
          },
          maxProperties: 64,
        },
      },
    },
    logChunk: {
      description:
        "A bounded chunk of a workload's logs, stream-tagged (`stdout`/`stderr`). Log content is opaque to the control plane except for the secret scrubber; the chunk never carries a credential (the agent scrubs before sending).",
      type: 'object',
      additionalProperties: false,
      required: ['workload_id', 'stream', 'at', 'lines'],
      properties: {
        workload_id: {
          $ref: '#/$defs/id',
        },
        stream: {
          enum: ['stdout', 'stderr'],
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
        lines: {
          type: 'array',
          items: {
            type: 'string',
            maxLength: 8192,
          },
          maxItems: 1000,
        },
      },
    },
  },
};

/** Ottili Cloud control plane — environments, immutable releases, deployment plans, workloads, canary verification, rollback and evidence — canonical digest sha256:49fe64f22281c6d13c77596d443cc97745da31fb86ced0a6b3472580e5859149 */
export const CLOUD_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/cloud/v2',
  title:
    'Ottili Cloud control plane — environments, immutable releases, deployment plans, workloads, canary verification, rollback and evidence',
  description:
    'Blueprint chapters 61-63, 69 and 87. This promotes `contract://platform/cloud/v2` from an owner-hosted surface to a canonical schema. Cloud is a runtime, never a second registry: there is no product, company, permission or release *record* here, only a binding to one the owning registry already issued. Four properties are structural rather than advisory. First, everything a deployment runs is named by digest — an image reference without `@sha256:` does not satisfy `imageRef`, so a mutable tag cannot be deployed even by a caller that wants to. Second, the mount vocabulary is closed and contains the four shapes that must never appear in a target-path workload — repository, Docker socket, host SSH and mutable checkout — precisely so that a gate can find them by name rather than by reading a compose file. Third, `deploymentState` has no edge from any state into `promoted` that does not pass through `verifying`, and `verificationVerdict` cannot be produced from a workflow result: a pipeline that went green is evidence about the pipeline. Fourth, `unknown` is a first-class deployment state — a deploy that timed out may or may not have placed workloads, and recording it as `failed` invites the retry that doubles them.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'deployment'],
  properties: {
    schema_version: {
      const: 'ottili.cloud/v2',
    },
    deployment: {
      $ref: '#/$defs/deployment',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    secretRef: {
      description:
        'The only shape a credential may take anywhere in this contract. There is no member in this schema that can hold a credential value, so a plaintext token in an environment configuration is unrepresentable rather than merely discouraged.',
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    slug: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,47}$',
    },
    region: {
      description:
        'A placement region. `global` is a region like any other and never a wildcard that satisfies a narrower requirement — the AI gateway learned that the hard way and the same rule holds for workload placement.',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,31}$',
    },
    imageRef: {
      description:
        'An immutable artifact reference. The digest suffix is required by the pattern: a tag can be moved and a deployment that names one cannot say afterwards what it ran. This is the single most load-bearing pattern in the contract.',
      type: 'string',
      pattern: '^[a-z0-9][a-z0-9._/-]{1,199}@sha256:[0-9a-f]{64}$',
    },
    environmentKind: {
      enum: ['development', 'test', 'staging', 'production'],
    },
    environment: {
      description:
        "One deployment target. Company-scoped, because a fleet without a tenant key is a fleet in which one customer's workload can be placed against another's quota.",
      type: 'object',
      additionalProperties: false,
      required: [
        'environment_id',
        'company_id',
        'name',
        'kind',
        'region',
        'config_revision_id',
        'state',
        'owner',
        'revision',
      ],
      properties: {
        environment_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        name: {
          $ref: '#/$defs/slug',
        },
        kind: {
          $ref: '#/$defs/environmentKind',
        },
        region: {
          $ref: '#/$defs/region',
        },
        config_revision_id: {
          $ref: '#/$defs/id',
        },
        state: {
          enum: ['provisioning', 'active', 'suspended', 'archived'],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    environmentRevision: {
      description:
        'Declarative environment configuration, versioned. `supersedes` makes the chain explicit so a plan that named revision N is detectably stale once N+1 exists, rather than merely old.',
      type: 'object',
      additionalProperties: false,
      required: [
        'config_revision_id',
        'environment_id',
        'company_id',
        'settings',
        'secret_refs',
        'config_digest',
        'declared_by',
        'declared_at',
      ],
      properties: {
        config_revision_id: {
          $ref: '#/$defs/id',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        settings: {
          description:
            'Non-secret configuration only. Anything sensitive is a reference in `secret_refs`.',
          type: 'object',
          propertyNames: {
            type: 'string',
            pattern: '^[A-Z][A-Z0-9_]{0,63}$',
          },
          additionalProperties: {
            type: 'string',
            maxLength: 2048,
          },
        },
        secret_refs: {
          type: 'array',
          maxItems: 64,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/secretRef',
          },
        },
        config_digest: {
          $ref: '#/$defs/digest',
        },
        declared_by: {
          $ref: '#/$defs/id',
        },
        declared_at: {
          $ref: '#/$defs/timestamp',
        },
        supersedes: {
          type: ['string', 'null'],
        },
      },
    },
    releaseBinding: {
      description:
        'A pointer to a release the registry issued, plus the digests it named. Cloud never authors one: `manifest_digest` and every artifact digest are copied from the signed manifest and re-verified before a deployment starts.',
      type: 'object',
      additionalProperties: false,
      required: [
        'release_id',
        'manifest_digest',
        'signature',
        'artifacts',
        'issued_by',
        'bound_at',
      ],
      properties: {
        release_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        manifest_digest: {
          $ref: '#/$defs/digest',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
        artifacts: {
          type: 'array',
          minItems: 1,
          maxItems: 128,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['artifact_id', 'kind', 'image', 'digest'],
            properties: {
              artifact_id: {
                $ref: '#/$defs/slug',
              },
              kind: {
                enum: ['container', 'package', 'static', 'migration'],
              },
              image: {
                $ref: '#/$defs/imageRef',
              },
              digest: {
                $ref: '#/$defs/digest',
              },
            },
          },
        },
        issued_by: {
          $ref: '#/$defs/ownerId',
        },
        bound_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    mountKind: {
      description:
        'The closed mount vocabulary. The last four exist so the gate can refuse them by name: a repository mount puts source in a running workload, a Docker socket is root on the host, host SSH is lateral movement, and a mutable checkout means nobody can say what production is running. `oc-quarantine` keeps them representable for the legacy sources that still declare them; no target-path workload may carry one.',
      enum: [
        'config',
        'ephemeral',
        'artifact',
        'secret',
        'repository',
        'docker_socket',
        'host_ssh',
        'mutable_checkout',
        'host_path',
      ],
    },
    mount: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'target_path', 'read_only'],
      properties: {
        kind: {
          $ref: '#/$defs/mountKind',
        },
        source: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        target_path: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
        read_only: {
          type: 'boolean',
        },
      },
    },
    workloadSpec: {
      description:
        'One runnable unit. Identity is a workload identity reference and never a static credential; egress is an allowlist and never `*`; placement names one region. A spec with no declared limits is refused rather than defaulted, because an unlimited workload is how one tenant takes a node.',
      type: 'object',
      additionalProperties: false,
      required: [
        'workload_id',
        'company_id',
        'environment_id',
        'name',
        'image',
        'replicas',
        'resources',
        'identity',
        'egress_hosts',
        'region',
        'mounts',
        'credential_ttl_seconds',
      ],
      properties: {
        workload_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        name: {
          $ref: '#/$defs/slug',
        },
        image: {
          $ref: '#/$defs/imageRef',
        },
        replicas: {
          type: 'integer',
          minimum: 0,
          maximum: 512,
        },
        resources: {
          type: 'object',
          additionalProperties: false,
          required: ['cpu_millis', 'memory_mib'],
          properties: {
            cpu_millis: {
              type: 'integer',
              minimum: 1,
              maximum: 128000,
            },
            memory_mib: {
              type: 'integer',
              minimum: 16,
              maximum: 1048576,
            },
            ephemeral_storage_mib: {
              type: ['integer', 'null'],
              minimum: 0,
            },
          },
        },
        identity: {
          type: 'object',
          additionalProperties: false,
          required: ['workload_identity_ref', 'secret_refs'],
          properties: {
            workload_identity_ref: {
              type: 'string',
              pattern: '^ottili-workload://[a-z][a-z0-9-]{1,31}/[a-z][a-z0-9_-]{1,63}$',
            },
            secret_refs: {
              type: 'array',
              maxItems: 32,
              uniqueItems: true,
              items: {
                $ref: '#/$defs/secretRef',
              },
            },
          },
        },
        egress_hosts: {
          type: 'array',
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 253,
          },
        },
        region: {
          $ref: '#/$defs/region',
        },
        mounts: {
          type: 'array',
          maxItems: 32,
          items: {
            $ref: '#/$defs/mount',
          },
        },
        credential_ttl_seconds: {
          description:
            'How long a credential issued to this workload lives. Bounded above by the contract itself: a twelve-hour token on a workload nobody watches is a standing credential with extra steps.',
          type: 'integer',
          minimum: 60,
          maximum: 3600,
        },
        depends_on: {
          type: 'array',
          maxItems: 16,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/slug',
          },
        },
      },
    },
    regionQuota: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'region',
        'max_workloads',
        'max_replicas',
        'max_cpu_millis',
        'max_memory_mib',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/id',
        },
        region: {
          $ref: '#/$defs/region',
        },
        max_workloads: {
          type: 'integer',
          minimum: 0,
          maximum: 4096,
        },
        max_replicas: {
          type: 'integer',
          minimum: 0,
          maximum: 8192,
        },
        max_cpu_millis: {
          type: 'integer',
          minimum: 0,
        },
        max_memory_mib: {
          type: 'integer',
          minimum: 0,
        },
      },
    },
    cohort: {
      description:
        'One canary step. `share_percent` is the traffic share, `min_observations` the number of measurements below which the step cannot conclude anything — a canary that promotes on two requests measured nothing.',
      type: 'object',
      additionalProperties: false,
      required: ['cohort_id', 'share_percent', 'min_observations', 'hold_seconds'],
      properties: {
        cohort_id: {
          $ref: '#/$defs/slug',
        },
        share_percent: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
        },
        min_observations: {
          type: 'integer',
          minimum: 1,
          maximum: 1000000,
        },
        hold_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 86400,
        },
      },
    },
    deploymentPlan: {
      description:
        'What a deployment intends, frozen. `plan_digest` covers the environment revision, the release binding, every workload spec and the cohort ladder, so an approval bound to it lapses the moment any of them changes.',
      type: 'object',
      additionalProperties: false,
      required: [
        'plan_id',
        'company_id',
        'environment_id',
        'config_revision_id',
        'release_id',
        'strategy',
        'workloads',
        'cohorts',
        'requires_approval',
        'plan_digest',
        'created_by',
        'created_at',
        'expires_at',
      ],
      properties: {
        plan_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        config_revision_id: {
          $ref: '#/$defs/id',
        },
        release_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        strategy: {
          enum: ['canary', 'rolling', 'recreate'],
        },
        workloads: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          items: {
            $ref: '#/$defs/workloadSpec',
          },
        },
        cohorts: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/cohort',
          },
        },
        requires_approval: {
          type: 'boolean',
        },
        plan_digest: {
          $ref: '#/$defs/digest',
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    deploymentState: {
      description:
        '`unknown` is not a synonym for failed. A deploy call that timed out may have placed workloads, and marking it failed invites the retry that places them twice; it resolves only by reconciling against the fleet under the same idempotency key. There is no edge into `promoted` that does not pass through `verifying`.',
      enum: [
        'planned',
        'approved',
        'deploying',
        'verifying',
        'promoting',
        'promoted',
        'rolling_back',
        'rolled_back',
        'failed',
        'unknown',
      ],
    },
    deployment: {
      type: 'object',
      additionalProperties: false,
      required: [
        'deployment_id',
        'company_id',
        'environment_id',
        'plan_id',
        'plan_digest',
        'release_id',
        'state',
        'idempotency_key',
        'started_by',
        'started_at',
        'revision',
      ],
      properties: {
        deployment_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        plan_id: {
          $ref: '#/$defs/id',
        },
        plan_digest: {
          $ref: '#/$defs/digest',
        },
        release_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        state: {
          $ref: '#/$defs/deploymentState',
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        approval_receipt_id: {
          type: ['string', 'null'],
        },
        active_cohort_id: {
          type: ['string', 'null'],
        },
        started_by: {
          $ref: '#/$defs/id',
        },
        started_at: {
          $ref: '#/$defs/timestamp',
        },
        finished_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    verificationVerdict: {
      description:
        'Whether a deployment is healthy, and on what evidence. `unknown` when nothing was measured — a component with no measured objective and no executed journey is unknown, not operational. There is no member here through which a build or workflow result could arrive.',
      type: 'object',
      additionalProperties: false,
      required: ['verdict', 'reason_code', 'objectives', 'journeys', 'observations', 'measured_at'],
      properties: {
        verdict: {
          enum: ['healthy', 'unhealthy', 'unknown'],
        },
        reason_code: {
          enum: [
            'objectives_met',
            'objective_breached',
            'journey_failed',
            'dependency_unreachable',
            'insufficient_observations',
            'not_measured',
          ],
        },
        objectives: {
          type: 'array',
          maxItems: 64,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['objective_id', 'attainment_ppm', 'target_ppm', 'met'],
            properties: {
              objective_id: {
                type: 'string',
                minLength: 1,
                maxLength: 128,
              },
              attainment_ppm: {
                description:
                  'Parts per million, an integer. A fraction here would be unrepresentable: the Ottili RFC 8785 subset refuses non-integer numbers, so an attainment of 0.999 could never appear in a digested evidence bundle. 999900 is three nines and 1000000 is perfect.',
                type: 'integer',
                minimum: 0,
                maximum: 1000000,
              },
              target_ppm: {
                type: 'integer',
                minimum: 0,
                maximum: 1000000,
              },
              met: {
                type: 'boolean',
              },
            },
          },
        },
        journeys: {
          type: 'array',
          maxItems: 64,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['journey_id', 'outcome'],
            properties: {
              journey_id: {
                type: 'string',
                minLength: 1,
                maxLength: 128,
              },
              outcome: {
                enum: ['passed', 'failed', 'not_run'],
              },
            },
          },
        },
        observations: {
          type: 'integer',
          minimum: 0,
        },
        measured_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    canaryDecision: {
      description:
        'What to do with the current cohort. `hold` is separate from `continue` because a step that has not gathered `min_observations` has not said anything yet, and treating silence as approval is how a canary becomes a delay.',
      type: 'object',
      additionalProperties: false,
      required: ['decision', 'reason_code', 'cohort_id', 'decided_at'],
      properties: {
        decision: {
          enum: ['continue', 'hold', 'stop', 'rollback'],
        },
        reason_code: {
          enum: [
            'objectives_met',
            'objective_breached',
            'journey_failed',
            'insufficient_observations',
            'emergency_stop',
            'hold_window_open',
            'not_measured',
          ],
        },
        cohort_id: {
          type: ['string', 'null'],
        },
        decided_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    rollbackManifest: {
      description:
        'What a rollback would restore, written before it runs. It names the release and the environment revision to return to and the image digest per workload, so a rollback is checkable after the fact rather than a claim that something was undone.',
      type: 'object',
      additionalProperties: false,
      required: [
        'rollback_id',
        'deployment_id',
        'company_id',
        'environment_id',
        'from_release_id',
        'to_release_id',
        'to_config_revision_id',
        'workloads',
        'reason_code',
        'manifest_digest',
        'created_at',
      ],
      properties: {
        rollback_id: {
          $ref: '#/$defs/id',
        },
        deployment_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        from_release_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        to_release_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        to_config_revision_id: {
          $ref: '#/$defs/id',
        },
        workloads: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['name', 'image', 'replicas'],
            properties: {
              name: {
                $ref: '#/$defs/slug',
              },
              image: {
                $ref: '#/$defs/imageRef',
              },
              replicas: {
                type: 'integer',
                minimum: 0,
                maximum: 512,
              },
            },
          },
        },
        reason_code: {
          enum: [
            'objective_breached',
            'journey_failed',
            'emergency_stop',
            'deploy_failed',
            'operator_requested',
            'verification_unknown',
          ],
        },
        manifest_digest: {
          $ref: '#/$defs/digest',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    deploymentReceipt: {
      description:
        'One durable step outcome. Idempotent on (deployment, step, idempotency key): a retried step re-states its answer instead of adding a second one, which is what lets a recovery run after a crash without inventing history.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'deployment_id',
        'company_id',
        'step',
        'outcome',
        'idempotency_key',
        'occurred_at',
        'content_digest',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        deployment_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        step: {
          enum: ['plan', 'approve', 'deploy', 'verify', 'promote', 'rollback', 'reconcile'],
        },
        outcome: {
          enum: ['succeeded', 'failed', 'unknown', 'refused'],
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        occurred_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    leaseState: {
      description:
        "A managed run's lease over one workload. `unknown` is the honest answer to a release that timed out — the fleet may have torn the workload down after the request left — and it has no edge to `released`: only reconciliation against the fleet resolves it, because reporting a cleanup nobody observed is how a tenant's data stays on a node.",
      enum: [
        'requested',
        'placed',
        'ready',
        'executing',
        'releasing',
        'released',
        'failed',
        'revoked',
        'unknown',
      ],
    },
    workloadLease: {
      description:
        "An ephemeral workload held by one consumer run. `run_ref` is opaque: the platform stores it, scopes by it and never interprets it, so there is no column here into which a mission, a goal, a task or a prompt could be written — chapter 8's boundary made structural rather than promised. `cleanup_state` starts `pending` and reaches `verified` only when the fleet says the workload is gone; a lease can be `released` with an `incomplete` cleanup, and that combination is exactly what an operator needs to see.",
      type: 'object',
      additionalProperties: false,
      required: [
        'lease_id',
        'company_id',
        'environment_id',
        'subject_id',
        'purpose',
        'run_ref',
        'region',
        'state',
        'cleanup_state',
        'expires_at',
        'credential_ttl_seconds',
        'policy_revision',
        'scope_epoch',
        'revision',
        'created_at',
        'updated_at',
      ],
      properties: {
        lease_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        environment_id: {
          $ref: '#/$defs/id',
        },
        workload_id: {
          type: ['string', 'null'],
        },
        subject_id: {
          $ref: '#/$defs/id',
        },
        purpose: {
          description:
            'Why this lease exists. A closed vocabulary, so a lease taken for one purpose cannot be reused for another by a caller that knows the id.',
          enum: ['managed_run'],
        },
        run_ref: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
          description: "The consumer's own identifier for the work this lease serves. Opaque here.",
        },
        region: {
          $ref: '#/$defs/region',
        },
        state: {
          $ref: '#/$defs/leaseState',
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        cleanup_state: {
          enum: ['pending', 'verified', 'incomplete'],
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
        credential_ttl_seconds: {
          type: 'integer',
          minimum: 60,
          maximum: 3600,
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        scope_epoch: {
          type: 'integer',
          minimum: 0,
          description:
            'The company scope epoch this lease was taken under. A company switch moves the epoch; a lease from a previous one is revoked rather than served.',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
        released_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    leaseReceipt: {
      description:
        'One durable answer per (lease, step, idempotency key). A retried release re-states this rather than re-running the teardown, which is what makes recovery after a crash a read.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'lease_id',
        'company_id',
        'step',
        'outcome',
        'idempotency_key',
        'digest',
        'at',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        lease_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        step: {
          enum: ['acquire', 'ready', 'execute', 'release', 'revoke', 'reconcile'],
        },
        outcome: {
          enum: ['succeeded', 'refused', 'failed', 'unknown', 'replayed'],
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        workload_id: {
          type: ['string', 'null'],
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    fleetEvent: {
      description:
        'What the orchestrator reported, as recorded rather than as interpreted. `node_lost` and `secret_unavailable` are their own kinds because both produce a workload that is absent for reasons a replica count cannot express.',
      type: 'object',
      additionalProperties: false,
      required: ['event_id', 'company_id', 'workload_id', 'kind', 'observed_at'],
      properties: {
        event_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        workload_id: {
          $ref: '#/$defs/id',
        },
        kind: {
          enum: [
            'placed',
            'ready',
            'unready',
            'node_lost',
            'evicted',
            'secret_unavailable',
            'image_pull_failed',
            'terminated',
            'quota_exceeded',
          ],
        },
        detail: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        observed_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    statusInput: {
      description:
        'One evidence-backed input to a status claim. The source vocabulary contains SLI, incident, release and journey and nothing else — there is no `ci` member, so a green pipeline has no representation here and therefore cannot move a status page.',
      type: 'object',
      additionalProperties: false,
      required: ['component', 'source', 'state', 'evidence_ref', 'measured_at'],
      properties: {
        component: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        source: {
          enum: ['sli', 'incident', 'release', 'journey'],
        },
        state: {
          enum: ['operational', 'degraded', 'outage', 'maintenance', 'unknown'],
        },
        evidence_ref: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        measured_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    evidenceBundle: {
      description:
        'Everything a deployment can be audited from, bound by one digest: the plan, the release binding, every receipt, the verification verdict and the rollback manifest if one was written.',
      type: 'object',
      additionalProperties: false,
      required: [
        'bundle_id',
        'deployment_id',
        'company_id',
        'entries',
        'bundle_digest',
        'created_at',
      ],
      properties: {
        bundle_id: {
          $ref: '#/$defs/id',
        },
        deployment_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        entries: {
          type: 'array',
          minItems: 1,
          maxItems: 256,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['kind', 'ref', 'digest'],
            properties: {
              kind: {
                enum: [
                  'plan',
                  'release_binding',
                  'receipt',
                  'verification',
                  'rollback_manifest',
                  'fleet_event',
                  'approval',
                ],
              },
              ref: {
                type: 'string',
                minLength: 1,
                maxLength: 256,
              },
              digest: {
                $ref: '#/$defs/digest',
              },
            },
          },
        },
        bundle_digest: {
          $ref: '#/$defs/digest',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
  },
};

/** Ottili Foundation command surface: palette, execution and office consent — canonical digest sha256:1a5fa961f6d3ef8c77b869d705e2451f400ec75cc3f7568ccb9e26d5700ca04d */
export const COMMANDS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-commands/v2',
  title: 'Ottili Foundation command surface: palette, execution and office consent',
  description:
    'GAP-24. The second half of the command surface named in the v2 gap list: a discoverable palette, an execution binding and an office-consent record. Three rules are structural. First, a command is a reference into the owning Action catalogue, never a copy of it: the input schema, side effects, approval policy and idempotency key stay with the catalogue, and Foundation publishes only what the shell needs to render and route. Second, execution is a separate operation from discovery, because discovery must succeed on a degraded link while execution must not: a palette entry whose executor is unreachable degrades to a disabled row rather than a crash. Third, office consent is a record, not a flag: it names the actor, the company, the product, the consent scope, the legal basis and the revision it supersedes, so a withdrawal is a versioned event rather than a silent unset.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'record'],
  properties: {
    schema_version: {
      const: 'ottili.foundation.commands/v2',
    },
    record: {
      $ref: '#/$defs/commandRecord',
    },
  },
  $defs: {
    commandId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    messageKey: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
      maxLength: 200,
    },
    revision: {
      type: 'string',
      pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10,26}$',
    },
    paletteCategory: {
      type: 'string',
      pattern: '^[a-z][a-z0-9_]*$',
      maxLength: 32,
    },
    commandEntry: {
      type: 'object',
      additionalProperties: false,
      required: ['command_id', 'label_key', 'category', 'keywords', 'available'],
      properties: {
        command_id: {
          $ref: '#/$defs/commandId',
        },
        label_key: {
          $ref: '#/$defs/messageKey',
        },
        category: {
          $ref: '#/$defs/paletteCategory',
        },
        keywords: {
          type: 'array',
          maxItems: 16,
          items: {
            type: 'string',
            maxLength: 64,
          },
        },
        available: {
          type: 'boolean',
        },
        requires_step_up: {
          type: 'boolean',
        },
        unavailable_reason: {
          type: ['string', 'null'],
          enum: [
            'permission_missing',
            'entitlement_missing',
            'product_not_granted',
            'dependency_degraded',
            'executor_unreachable',
            null,
          ],
        },
        group_key: {
          $ref: '#/$defs/messageKey',
        },
      },
    },
    commandPalette: {
      type: 'object',
      additionalProperties: false,
      required: ['revision', 'entries'],
      properties: {
        revision: {
          $ref: '#/$defs/revision',
        },
        entries: {
          type: 'array',
          maxItems: 256,
          items: {
            $ref: '#/$defs/commandEntry',
          },
        },
      },
    },
    consentScope: {
      type: 'string',
      pattern: '^[a-z][a-z0-9_]*$',
      maxLength: 48,
    },
    legalBasis: {
      enum: ['contract', 'legitimate_interest', 'consent', 'legal_obligation', 'public_task'],
    },
    officeConsentRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'consent_id',
        'actor_id',
        'company_id',
        'product_id',
        'scope',
        'legal_basis',
        'granted',
        'granted_at',
        'supersedes',
        'revision',
      ],
      properties: {
        consent_id: {
          $ref: '#/$defs/revision',
        },
        actor_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        company_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        product_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        scope: {
          $ref: '#/$defs/consentScope',
        },
        legal_basis: {
          $ref: '#/$defs/legalBasis',
        },
        granted: {
          type: 'boolean',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        supersedes: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    commandRecord: {
      type: 'object',
      additionalProperties: false,
      required: ['palette', 'consents'],
      properties: {
        palette: {
          $ref: '#/$defs/commandPalette',
        },
        consents: {
          type: 'array',
          maxItems: 128,
          items: {
            $ref: '#/$defs/officeConsentRecord',
          },
        },
      },
    },
  },
};

/** Ottili company, membership, role, invitation, delegation and operator context — canonical digest sha256:881a005b7991813e23d2da4f326a92c9c97af05b58c4aa4dc44437408d947505 */
export const COMPANY_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/company/v2',
  title: 'Ottili company, membership, role, invitation, delegation and operator context',
  description:
    'Blueprint chapters 27 and 63. Membership, the selected company and every product grant are server-derived; a client-supplied company id is a hint that must be proved against membership before it becomes scope. Cross-company access is not a role — it is an explicit, time-boxed operator context with a reason, a scope and an audit id. `O/libs/common/permission_helpers.py` did the opposite: `is_company_admin` returned true for a `superadmin` or `platform_admin` global role in *any* company, with no context, no reason and no audit, which is the generic superadmin this contract removes.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'company'],
  properties: {
    schema_version: {
      const: 'ottili.company/v2',
    },
    company: {
      $ref: '#/$defs/companyRecord',
    },
  },
  $defs: {
    canonicalId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    roleName: {
      description:
        'Platform company roles. The v1 aliases `admin` and `member` are not part of the vocabulary; the legacy adapter maps them and refuses anything else rather than defaulting.',
      enum: ['owner', 'company_admin', 'employee', 'viewer'],
    },
    membershipState: {
      enum: ['active', 'invited', 'suspended', 'removed'],
    },
    reasonCode: {
      enum: [
        'ok',
        'company_unknown',
        'company_suspended',
        'company_deleted',
        'membership_unknown',
        'membership_inactive',
        'membership_removed',
        'role_unknown',
        'role_not_assignable',
        'role_escalation_denied',
        'invitation_unknown',
        'invitation_expired',
        'invitation_already_settled',
        'invitation_email_mismatch',
        'delegation_expired',
        'delegation_scope_exceeded',
        'delegation_self_grant',
        'operator_context_unknown',
        'operator_context_expired',
        'operator_scope_exceeded',
        'operator_reason_missing',
        'operator_target_is_home_company',
        'last_owner_cannot_be_removed',
        'company_scope_mismatch',
        'realm_unavailable',
        'realm_health_check_failed',
        'tenant_isolation_denied',
      ],
    },
    companyRecord: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'slug', 'status', 'data_region', 'created_at', 'revision'],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        slug: {
          description:
            'Routing metadata only. Never an authorization input; a rename must not move any authority.',
          type: ['string', 'null'],
          pattern: '^[a-z0-9][a-z0-9-]{1,62}$',
        },
        status: {
          enum: ['active', 'suspended', 'deleted'],
        },
        data_region: {
          type: 'string',
          pattern: '^[a-z]{2}(-[a-z0-9]+)*$',
        },
        created_at: {
          type: 'string',
          format: 'date-time',
        },
        revision: {
          type: 'string',
          pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
        },
        display_name: {
          $ref: '#/$defs/profileDisplayName',
        },
      },
    },
    membershipRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'subject_id',
        'state',
        'roles',
        'joined_at',
        'updated_at',
        'revision',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        state: {
          $ref: '#/$defs/membershipState',
        },
        roles: {
          type: 'array',
          minItems: 0,
          maxItems: 8,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/roleName',
          },
        },
        joined_at: {
          type: 'string',
          format: 'date-time',
        },
        updated_at: {
          type: 'string',
          format: 'date-time',
        },
        revision: {
          type: 'string',
          pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
        },
      },
    },
    roleAssignment: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'subject_id', 'role', 'granted_by', 'granted_at', 'expires_at'],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        role: {
          $ref: '#/$defs/roleName',
        },
        granted_by: {
          $ref: '#/$defs/canonicalId',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    invitation: {
      description:
        '`email_digest` rather than the address: an invitation list is a membership list, and the domain does not need the plaintext to match an acceptance.',
      type: 'object',
      additionalProperties: false,
      required: [
        'invitation_id',
        'company_id',
        'email_digest',
        'role',
        'state',
        'delivery_state',
        'invited_by',
        'issued_at',
        'expires_at',
        'settled_at',
      ],
      properties: {
        invitation_id: {
          $ref: '#/$defs/canonicalId',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        email_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        role: {
          $ref: '#/$defs/roleName',
        },
        state: {
          enum: ['pending', 'accepted', 'revoked', 'expired'],
        },
        delivery_state: {
          description:
            'What became of the hand-off to the notification authority, in the words the invitations table records. `not_applicable` means nobody asked for a hand-off; `failed` means the invitation is valid and redeemable but nobody was told. Without this member the record understates the row the company service returns, and a client that validates a create against it rejects an answer that succeeded.',
          enum: ['not_applicable', 'pending', 'sent', 'delivered', 'failed', 'bounced'],
        },
        invited_by: {
          $ref: '#/$defs/canonicalId',
        },
        issued_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        settled_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    delegationGrant: {
      description:
        "One human acting for another inside one company. The scope is explicit and the window is bounded; an expired link breaks the actor chain rather than degrading it to the delegator's own rights.",
      type: 'object',
      additionalProperties: false,
      required: [
        'delegation_id',
        'company_id',
        'delegator_id',
        'delegate_id',
        'scope',
        'reason_code',
        'granted_at',
        'expires_at',
        'revoked_at',
      ],
      properties: {
        delegation_id: {
          $ref: '#/$defs/canonicalId',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        delegator_id: {
          $ref: '#/$defs/canonicalId',
        },
        delegate_id: {
          $ref: '#/$defs/canonicalId',
        },
        scope: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        reason_code: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        revoked_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    operatorContext: {
      description:
        "The only way a Platform operator reaches another company's data. It names the target company, a reason, an explicit scope, an expiry, a second approver and the audit record every decision taken under it is written to. There is no role that grants this implicitly.",
      type: 'object',
      additionalProperties: false,
      required: [
        'context_id',
        'operator_id',
        'target_company_id',
        'reason_code',
        'justification',
        'scope',
        'approved_by',
        'audit_id',
        'granted_at',
        'expires_at',
        'closed_at',
      ],
      properties: {
        context_id: {
          $ref: '#/$defs/canonicalId',
        },
        operator_id: {
          $ref: '#/$defs/canonicalId',
        },
        target_company_id: {
          $ref: '#/$defs/canonicalId',
        },
        reason_code: {
          enum: [
            'incident_response',
            'customer_support_request',
            'legal_or_regulatory',
            'data_subject_request',
            'migration_verification',
          ],
        },
        justification: {
          type: 'string',
          minLength: 16,
          maxLength: 1024,
        },
        scope: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        approved_by: {
          $ref: '#/$defs/canonicalId',
        },
        audit_id: {
          $ref: '#/$defs/canonicalId',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        closed_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    companySwitch: {
      description:
        'Switching company is a session event, not a client preference. It advances the session generation and the scope epoch, which is what lets in-flight requests, streams, caches and queued jobs be recognised as belonging to the previous scope and dropped (chapter 27).',
      type: 'object',
      additionalProperties: false,
      required: [
        'session_id',
        'from_company_id',
        'to_company_id',
        'generation',
        'scope_epoch',
        'switched_at',
      ],
      properties: {
        session_id: {
          $ref: '#/$defs/canonicalId',
        },
        from_company_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        to_company_id: {
          $ref: '#/$defs/canonicalId',
        },
        generation: {
          type: 'integer',
          minimum: 1,
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        switched_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    scopedWorkTicket: {
      description:
        'A unit of company-scoped work — a request, a stream subscription, a cache entry or a queued job. Carrying the epoch it was created under is what makes cancellation on company switch decidable instead of best-effort.',
      type: 'object',
      additionalProperties: false,
      required: ['ticket_id', 'kind', 'session_id', 'company_id', 'scope_epoch', 'created_at'],
      properties: {
        ticket_id: {
          $ref: '#/$defs/canonicalId',
        },
        kind: {
          enum: ['request', 'stream', 'cache_entry', 'queue_message'],
        },
        session_id: {
          $ref: '#/$defs/canonicalId',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        created_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    countryCode: {
      description: 'ISO 3166-1 alpha-2, upper case.',
      type: 'string',
      pattern: '^[A-Z]{2}$',
    },
    emailAddress: {
      type: ['string', 'null'],
      maxLength: 254,
      pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$',
    },
    profileDisplayName: {
      description:
        'The name people read on every screen. Optional and nullable: a company that has not set one is shown by its slug. Never an authorization input.',
      type: ['string', 'null'],
      minLength: 1,
      maxLength: 120,
    },
    profileLegalName: {
      description: 'The registered name, as on an invoice or a contract.',
      type: ['string', 'null'],
      minLength: 1,
      maxLength: 200,
    },
    profileLegalForm: {
      description: 'The legal form. `other` when none of the listed forms applies.',
      type: ['string', 'null'],
      enum: [
        'gmbh',
        'ug',
        'ag',
        'kg',
        'ohg',
        'gbr',
        'eg',
        'ev',
        'ek',
        'se',
        'freelancer',
        'sole_proprietorship',
        'partnership',
        'llc',
        'corporation',
        'public_body',
        'nonprofit',
        'other',
        null,
      ],
    },
    profileRegistrationNumber: {
      description: 'The commercial register number, e.g. `HRB 123456`.',
      type: ['string', 'null'],
      pattern: '^[A-Za-z0-9][A-Za-z0-9 ./-]{0,39}$',
    },
    profileRegistrationCourt: {
      description: 'The register court or authority, e.g. `Amtsgericht München`.',
      type: ['string', 'null'],
      minLength: 1,
      maxLength: 120,
    },
    profileVatId: {
      description:
        'The VAT identification number, upper case and without spaces. The service checks the country-specific grammar for EU prefixes.',
      type: ['string', 'null'],
      pattern: '^[A-Z]{2}[A-Z0-9+*.]{2,14}$',
    },
    profileAddress: {
      description: 'A postal address. Replaced as a whole on write; `null` clears it.',
      type: ['object', 'null'],
      additionalProperties: false,
      required: ['line1', 'postal_code', 'city', 'country'],
      properties: {
        line1: {
          type: 'string',
          minLength: 1,
          maxLength: 120,
        },
        line2: {
          type: ['string', 'null'],
          maxLength: 120,
        },
        postal_code: {
          type: 'string',
          pattern: '^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$',
        },
        city: {
          type: 'string',
          minLength: 1,
          maxLength: 80,
        },
        region: {
          type: ['string', 'null'],
          maxLength: 80,
        },
        country: {
          $ref: '#/$defs/countryCode',
        },
      },
    },
    profileContact: {
      description:
        "The person to contact about the company account. Personal data: shown to the company's administrators only.",
      type: ['object', 'null'],
      additionalProperties: false,
      properties: {
        name: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 120,
        },
        email: {
          $ref: '#/$defs/emailAddress',
        },
        phone: {
          type: ['string', 'null'],
          pattern: '^\\+?[0-9][0-9 ()./-]{4,30}$',
        },
      },
    },
    profileBillingEmail: {
      $ref: '#/$defs/emailAddress',
    },
    profileWebsite: {
      type: ['string', 'null'],
      maxLength: 200,
      pattern: '^https://[^\\s/$.?#][^\\s]*$',
    },
    profileTimezone: {
      description: "An IANA time zone; the company's default for dates and schedules.",
      type: ['string', 'null'],
      maxLength: 64,
      pattern: '^[A-Za-z_]+(?:/[A-Za-z0-9_+-]+){0,2}$',
    },
    profileLocale: {
      description: "The company's default language.",
      type: ['string', 'null'],
      enum: ['en', 'de', null],
    },
    companyProfileFields: {
      description:
        'The fields of a company profile a company administrator writes. Every field is optional and nullable: a company that has not filled one in is still a valid company, and an existing company is never forced to complete its profile before it can do anything else.',
      type: 'object',
      additionalProperties: false,
      properties: {
        display_name: {
          $ref: '#/$defs/profileDisplayName',
        },
        legal_name: {
          $ref: '#/$defs/profileLegalName',
        },
        legal_form: {
          $ref: '#/$defs/profileLegalForm',
        },
        registration_number: {
          $ref: '#/$defs/profileRegistrationNumber',
        },
        registration_court: {
          $ref: '#/$defs/profileRegistrationCourt',
        },
        vat_id: {
          $ref: '#/$defs/profileVatId',
        },
        address: {
          $ref: '#/$defs/profileAddress',
        },
        contact: {
          $ref: '#/$defs/profileContact',
        },
        billing_email: {
          $ref: '#/$defs/profileBillingEmail',
        },
        website: {
          $ref: '#/$defs/profileWebsite',
        },
        timezone: {
          $ref: '#/$defs/profileTimezone',
        },
        locale: {
          $ref: '#/$defs/profileLocale',
        },
      },
    },
    companyProfile: {
      description:
        "A company's profile: who the company is, where it is and how to reach it. Owned by `platform.company`; products read it and never keep a copy. Data classification: business data, except `contact` (personal data). Retention: the lifetime of the company; erased with it by the deletion saga.",
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'revision',
        'updated_at',
        'updated_by',
        'incomplete',
        'display_name',
        'legal_name',
        'legal_form',
        'registration_number',
        'registration_court',
        'vat_id',
        'address',
        'contact',
        'billing_email',
        'website',
        'timezone',
        'locale',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        display_name: {
          $ref: '#/$defs/profileDisplayName',
        },
        legal_name: {
          $ref: '#/$defs/profileLegalName',
        },
        legal_form: {
          $ref: '#/$defs/profileLegalForm',
        },
        registration_number: {
          $ref: '#/$defs/profileRegistrationNumber',
        },
        registration_court: {
          $ref: '#/$defs/profileRegistrationCourt',
        },
        vat_id: {
          $ref: '#/$defs/profileVatId',
        },
        address: {
          $ref: '#/$defs/profileAddress',
        },
        contact: {
          $ref: '#/$defs/profileContact',
        },
        billing_email: {
          $ref: '#/$defs/profileBillingEmail',
        },
        website: {
          $ref: '#/$defs/profileWebsite',
        },
        timezone: {
          $ref: '#/$defs/profileTimezone',
        },
        locale: {
          $ref: '#/$defs/profileLocale',
        },
        incomplete: {
          description:
            'The fields an invoice needs that this profile does not have yet (legal name, address and, inside the EU, the VAT id). Empty when the profile is complete.',
          type: 'array',
          uniqueItems: true,
          items: {
            enum: ['legal_name', 'address', 'vat_id', 'billing_email'],
          },
        },
        revision: {
          description:
            'The optimistic-concurrency token a writer quotes as `expected_revision`. `null` before the first write.',
          type: ['string', 'null'],
          pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
        },
        updated_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        updated_by: {
          type: ['string', 'null'],
        },
      },
    },
  },
};

/** Ottili compatibility record and diff classification — canonical digest sha256:6797ccc71d62fddc5e4b0f5f22c56af5463cb45ea3592ca12a5956f062e9cb25 */
export const COMPATIBILITY_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/compatibility/v1',
  title: 'Ottili compatibility record and diff classification',
  description:
    'Blueprint chapters 18, 59 and 60. Every release publishes a machine-readable compatibility record; the consumer matrix tests the minimum and maximum supported provider revision, and an undocumented range is incompatible rather than assumed. The `change` vocabulary is the closed classification the compatibility gate produces; `BREAKING` requires a declared major release, and there is no severity below `PATCH` that a diff may fall through to. There is no `PATTERN_WIDENED`: whether one regular expression is a superset of another is not decidable in the general case, so any pattern change is classified as narrowing. Bounds are decidable and therefore carry both directions.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'subject', 'from_version', 'to_version', 'severity', 'changes'],
  properties: {
    schema_version: {
      const: 'ottili.compatibility/v1',
    },
    subject: {
      type: 'object',
      additionalProperties: false,
      required: ['contract_id', 'kind'],
      properties: {
        contract_id: {
          type: 'string',
          pattern:
            '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+$',
        },
        kind: {
          enum: ['schema', 'openapi', 'event', 'action', 'workflow-interface'],
        },
      },
    },
    from_version: {
      $ref: '#/$defs/semver',
    },
    to_version: {
      $ref: '#/$defs/semver',
    },
    severity: {
      enum: ['NONE', 'PATCH', 'MINOR', 'BREAKING'],
    },
    declared_breaking_release: {
      type: ['boolean', 'null'],
    },
    changes: {
      type: 'array',
      items: {
        $ref: '#/$defs/change',
      },
    },
    ranges: {
      type: ['object', 'null'],
      propertyNames: {
        pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
      },
    },
  },
  $defs: {
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    change: {
      type: 'object',
      additionalProperties: false,
      required: ['code', 'severity', 'path', 'detail'],
      properties: {
        code: {
          enum: [
            'REQUIRED_FIELD_REMOVED',
            'REQUIRED_FIELD_ADDED',
            'OPTIONAL_FIELD_REMOVED',
            'OPTIONAL_FIELD_ADDED',
            'FIELD_TYPE_CHANGED',
            'ENUM_VALUE_REMOVED',
            'ENUM_VALUE_ADDED',
            'CONST_CHANGED',
            'PATTERN_NARROWED',
            'BOUND_NARROWED',
            'BOUND_WIDENED',
            'ADDITIONAL_PROPERTIES_CLOSED',
            'ADDITIONAL_PROPERTIES_OPENED',
            'OPERATION_REMOVED',
            'OPERATION_ADDED',
            'OPERATION_PATH_CHANGED',
            'SECURITY_SCHEME_CHANGED',
            'SECURITY_SCHEME_UNDEFINED',
            'COMPANY_SCOPE_WIDENED',
            'IDEMPOTENCY_WEAKENED',
            'REVISION_PRECONDITION_WEAKENED',
            'CURSOR_SEMANTICS_CHANGED',
            'EVENT_TYPE_REMOVED',
            'EVENT_TYPE_ADDED',
            'EVENT_REPLAY_INCOMPATIBLE',
            'ACTION_REMOVED',
            'ACTION_EFFECT_WIDENED',
            'ACTION_RETRY_SAFETY_WEAKENED',
            'WORKFLOW_INPUT_REQUIRED_ADDED',
            'WORKFLOW_INPUT_REMOVED',
            'WORKFLOW_OUTPUT_REMOVED',
            'WORKFLOW_SECRET_ADDED',
          ],
        },
        severity: {
          enum: ['PATCH', 'MINOR', 'BREAKING'],
        },
        path: {
          type: 'string',
          minLength: 1,
          maxLength: 1024,
        },
        detail: {
          type: 'string',
          minLength: 1,
          maxLength: 1024,
        },
      },
    },
  },
};

/** Ottili connector manifest — how a provider's objects map to canonical ones (blueprint §13.5, §13.8) — canonical digest sha256:b9cd97a34d6f2dd2715be231bc714bf187187c3b8f2218bdb32abd1f1e8a0409 */
export const CONNECTOR_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/connector/v1',
  title:
    "Ottili connector manifest — how a provider's objects map to canonical ones (blueprint §13.5, §13.8)",
  description:
    "Blueprint §13.5/§13.8. Every connector ships a manifest; a connector cannot register without a valid one, because a mapping nobody can read is a mapping nobody can contract-test. The manifest is the *domain mapping* half of §13.1 — how this external system's objects and actions map to canonical ones — and deliberately nothing else: it carries no credential, no endpoint host beyond what the provider profile already publishes, and no connection. `capabilities` declares what the connector can do per entity, `maturity` the ladder it has proven (0 read, 1 write, 2 delta/webhooks, 3 reconciliation/compensation), and `operations` maps provider paths or tools to canonical actions so the sync mapper (Wave 3) can write through the Action pipeline rather than beside it. The structural property: no member can hold a secret — the word 'token' appears nowhere, and every id is an identifier, not a value.",
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'connector_id',
    'provider_id',
    'maturity',
    'capabilities',
    'entities',
  ],
  properties: {
    schema_version: {
      const: 'ottili.connector/v1',
    },
    connector_id: {
      description:
        'Stable id of the connector implementation, distinct from provider_id (one provider may ship several connectors over time — REST today, MCP tomorrow).',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,63}$',
    },
    provider_id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,47}$',
    },
    version: {
      description:
        'Semver of the manifest itself. A mapping change that alters what a sync writes is a version bump, so a cursor can refuse to resume across it.',
      type: 'string',
      pattern: '^[0-9]+\\.[0-9]+\\.[0-9]+$',
    },
    connector_kind: {
      enum: ['source', 'publishing', 'bidirectional'],
    },
    maturity: {
      type: 'integer',
      enum: [0, 1, 2, 3],
    },
    capabilities: {
      type: 'object',
      additionalProperties: false,
      required: ['entities', 'operations'],
      properties: {
        entities: {
          description: 'Canonical entity types this connector reads or writes.',
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]{1,47}$',
          },
        },
        operations: {
          type: 'array',
          minItems: 1,
          maxItems: 5,
          uniqueItems: true,
          items: {
            enum: ['list', 'read', 'create', 'update', 'delete'],
          },
        },
        delta: {
          type: 'boolean',
        },
        webhooks: {
          type: 'boolean',
        },
        reconciliation: {
          type: 'boolean',
        },
        compensation: {
          type: 'boolean',
        },
      },
    },
    entities: {
      description:
        'Per canonical entity: which provider object it maps to and how fields correspond. This is the mapping table a developer completes after the OpenAPI importer produces the skeleton.',
      type: 'object',
      minProperties: 1,
      additionalProperties: {
        type: 'object',
        additionalProperties: false,
        required: ['provider_object', 'fields'],
        properties: {
          provider_object: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
          primary_key: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
          fields: {
            type: 'object',
            minProperties: 1,
            additionalProperties: {
              type: 'object',
              additionalProperties: false,
              required: ['provider_field'],
              properties: {
                provider_field: {
                  type: 'string',
                  minLength: 1,
                  maxLength: 256,
                },
                transform: {
                  description:
                    'Named, closed set of transforms — a manifest may declare a mapping function, never arbitrary code.',
                  enum: [
                    'identity',
                    'lowercase',
                    'trim',
                    'epoch_millis_to_iso',
                    'iso_to_epoch_millis',
                  ],
                },
                required: {
                  type: 'boolean',
                },
              },
            },
          },
        },
      },
    },
    operations_map: {
      description:
        'Provider operation (path or tool) → canonical action id, so the sync mapper and the binding router agree on where a write lands.',
      type: 'object',
      additionalProperties: {
        type: 'object',
        additionalProperties: false,
        required: ['action_id'],
        properties: {
          action_id: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$',
          },
          idempotency: {
            enum: ['none', 'key', 'read_before_write'],
          },
        },
      },
    },
    webhooks: {
      type: 'object',
      additionalProperties: false,
      properties: {
        signature: {
          enum: ['hmac_sha256', 'stripe', 'github', 'shopify', 'custom'],
        },
        secret_ref: {
          description:
            'ottili-secret:// reference only — the signing secret lives in the vault, never in the manifest.',
          type: 'string',
          pattern:
            '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
        },
        timestamp_tolerance_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 86400,
        },
      },
    },
    data_classes: {
      type: 'array',
      maxItems: 16,
      uniqueItems: true,
      items: {
        type: 'string',
        enum: ['public', 'internal', 'company_confidential', 'personal', 'special_category'],
      },
    },
  },
};

/** Ottili Developer Platform — accounts, quotas, API keys, OAuth applications and event-webhook subscriptions — canonical digest sha256:18aa3749628970b53dd77a7ee4aac094e476cff439846c14ec208261a139fbe3 */
export const DEVELOPER_PORTAL_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/developer-portal/v2',
  title:
    'Ottili Developer Platform — accounts, quotas, API keys, OAuth applications and event-webhook subscriptions',
  description:
    'Blueprint chapters 17, 19, 35 and 62. This promotes `contract://platform/developer-portal/v2` from an owner-hosted surface to a canonical schema and names the single authority over three facts that were previously spread across four frozen implementations: a developer API key, a developer OAuth application, and an event-webhook subscription with its deliveries. The boundary against `platform.integrations` is exact and runs the other way round: integrations owns *outbound* provider connections, their OAuth callbacks and provider credentials, where the platform is the client; this contract owns *inbound* developer clients, where the platform is the authorization server, plus the webhook deliveries the platform sends about its own events. Two properties are structural. There is no member anywhere in this schema that can hold a key, a client secret or a signing secret: `secret_digest` is a digest, `signing_secret_ref` is an `ottili-secret://` reference, and a caller that tries to store a value has nowhere to put it. And `unknown` is a delivery state with no edge to `dead_letter` — a webhook whose connection dropped after the request left may have been received, and burying it in a dead-letter queue tells an integrator it failed when nobody knows.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'api_key'],
  properties: {
    schema_version: {
      const: 'ottili.developer-platform/v2',
    },
    api_key: {
      $ref: '#/$defs/apiKey',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    secretRef: {
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    scope: {
      description:
        "A permission a developer credential may carry. The grammar is the platform's permission grammar, so a scope is checkable against the policy service rather than being a second vocabulary that drifts from it.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    developerAccount: {
      description:
        'One developer identity inside one company. Company-scoped, because a developer account without a tenant key is an account whose keys can read across tenants.',
      type: 'object',
      additionalProperties: false,
      required: [
        'account_id',
        'company_id',
        'display_name',
        'state',
        'contact_email_digest',
        'created_at',
        'revision',
      ],
      properties: {
        account_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        display_name: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        state: {
          enum: ['active', 'suspended', 'closed'],
        },
        contact_email_digest: {
          description:
            'A digest, not an address. The developer platform needs to know two accounts are the same person and never needs to read the mailbox; `platform.company` owns the address.',
          $ref: '#/$defs/digest',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    developerQuota: {
      type: 'object',
      additionalProperties: false,
      required: [
        'account_id',
        'company_id',
        'window_seconds',
        'max_requests',
        'max_api_keys',
        'max_oauth_clients',
        'max_subscriptions',
      ],
      properties: {
        account_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        window_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 86400,
        },
        max_requests: {
          type: 'integer',
          minimum: 0,
          maximum: 100000000,
        },
        max_api_keys: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
        },
        max_oauth_clients: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
        },
        max_subscriptions: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
        },
      },
    },
    apiKey: {
      description:
        'The record of a key, never the key. `prefix` is the visible half a support ticket can quote and `secret_digest` the half that proves possession; there is no column a value could be written to. Rotation is two live keys with an overlap window rather than an in-place edit, because an in-place rotation is an outage for every caller that had not redeployed yet.',
      type: 'object',
      additionalProperties: false,
      required: [
        'key_id',
        'account_id',
        'company_id',
        'prefix',
        'secret_digest',
        'scopes',
        'state',
        'created_by',
        'created_at',
        'revision',
      ],
      properties: {
        key_id: {
          $ref: '#/$defs/id',
        },
        account_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        prefix: {
          type: 'string',
          pattern: '^ottk_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8}$',
        },
        secret_digest: {
          $ref: '#/$defs/digest',
        },
        scopes: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/scope',
          },
        },
        state: {
          enum: ['active', 'rotating', 'revoked', 'expired'],
        },
        supersedes_key_id: {
          type: ['string', 'null'],
        },
        expires_at: {
          type: ['string', 'null'],
        },
        last_used_at: {
          type: ['string', 'null'],
        },
        revoked_at: {
          type: ['string', 'null'],
        },
        revocation_reason: {
          type: ['string', 'null'],
          enum: [
            null,
            'operator_revoked',
            'developer_revoked',
            'rotation_completed',
            'account_suspended',
            'compromise_suspected',
            'quota_abuse',
          ],
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    oauthClient: {
      description:
        "A developer application registered against the platform's authorization server. A public client has no secret and must use PKCE — both are checked structurally, because a public client with a secret is a secret published in a mobile binary.",
      type: 'object',
      additionalProperties: false,
      required: [
        'client_id',
        'account_id',
        'company_id',
        'display_name',
        'client_type',
        'redirect_uris',
        'grant_types',
        'scopes',
        'pkce_required',
        'state',
        'created_at',
        'revision',
      ],
      properties: {
        client_id: {
          $ref: '#/$defs/id',
        },
        account_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        display_name: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        client_type: {
          enum: ['confidential', 'public'],
        },
        secret_digest: {
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        redirect_uris: {
          type: 'array',
          minItems: 1,
          maxItems: 16,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 8,
            maxLength: 512,
          },
        },
        grant_types: {
          type: 'array',
          minItems: 1,
          maxItems: 4,
          uniqueItems: true,
          items: {
            enum: ['authorization_code', 'refresh_token', 'client_credentials'],
          },
        },
        scopes: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/scope',
          },
        },
        pkce_required: {
          type: 'boolean',
        },
        state: {
          enum: ['active', 'suspended', 'revoked'],
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        revoked_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    webhookSubscription: {
      description:
        'Where a company wants platform events delivered. The signing secret is a reference resolved by `platform.security` at send time, so the developer platform can sign a payload without ever holding the key.',
      type: 'object',
      additionalProperties: false,
      required: [
        'subscription_id',
        'account_id',
        'company_id',
        'endpoint_url',
        'event_types',
        'signing_secret_ref',
        'state',
        'max_attempts',
        'created_at',
        'revision',
      ],
      properties: {
        subscription_id: {
          $ref: '#/$defs/id',
        },
        account_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        endpoint_url: {
          type: 'string',
          minLength: 8,
          maxLength: 512,
        },
        event_types: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        signing_secret_ref: {
          $ref: '#/$defs/secretRef',
        },
        state: {
          enum: ['active', 'paused', 'disabled'],
        },
        max_attempts: {
          type: 'integer',
          minimum: 1,
          maximum: 16,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        disabled_reason: {
          type: ['string', 'null'],
          enum: [
            null,
            'developer_disabled',
            'operator_disabled',
            'repeated_failures',
            'endpoint_unreachable',
            'egress_denied',
            'account_suspended',
          ],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    deliveryState: {
      description:
        "`unknown` has no edge to `failed` or `dead_letter`. A request whose connection dropped after the bytes left may have been received exactly once, and a redelivery on that assumption is the duplicate an integrator's ledger cannot tell from a real second event.",
      enum: ['pending', 'in_flight', 'delivered', 'failed', 'unknown', 'dead_letter'],
    },
    webhookDelivery: {
      type: 'object',
      additionalProperties: false,
      required: [
        'delivery_id',
        'subscription_id',
        'company_id',
        'event_id',
        'event_type',
        'attempt',
        'state',
        'idempotency_key',
        'payload_digest',
        'scheduled_for',
        'content_digest',
      ],
      properties: {
        delivery_id: {
          $ref: '#/$defs/id',
        },
        subscription_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        event_id: {
          $ref: '#/$defs/id',
        },
        event_type: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        attempt: {
          type: 'integer',
          minimum: 1,
          maximum: 16,
        },
        state: {
          $ref: '#/$defs/deliveryState',
        },
        idempotency_key: {
          description:
            'Derived from (subscription, event) and never from the attempt, so every retry carries the key the first attempt carried and a receiver can deduplicate.',
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        payload_digest: {
          $ref: '#/$defs/digest',
        },
        signature: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        response_status: {
          type: ['integer', 'null'],
          minimum: 100,
          maximum: 599,
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        scheduled_for: {
          $ref: '#/$defs/timestamp',
        },
        delivered_at: {
          type: ['string', 'null'],
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    revocation: {
      description:
        'A revocation is its own record, not a state word on the thing revoked. It says who revoked what, when and why, and it survives the subject being deleted — which is exactly the record an incident review needs.',
      type: 'object',
      additionalProperties: false,
      required: [
        'revocation_id',
        'company_id',
        'subject_kind',
        'subject_id',
        'reason_code',
        'revoked_by',
        'revoked_at',
      ],
      properties: {
        revocation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        subject_kind: {
          enum: ['api_key', 'oauth_client', 'webhook_subscription'],
        },
        subject_id: {
          $ref: '#/$defs/id',
        },
        reason_code: {
          enum: [
            'operator_revoked',
            'developer_revoked',
            'rotation_completed',
            'account_suspended',
            'compromise_suspected',
            'quota_abuse',
          ],
        },
        revoked_by: {
          $ref: '#/$defs/id',
        },
        revoked_by_owner: {
          $ref: '#/$defs/ownerId',
        },
        revoked_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    developerVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['accepted', 'reason_code'],
      properties: {
        accepted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'accepted',
            'replayed',
            'wrong_company',
            'unknown_subject',
            'account_suspended',
            'key_revoked',
            'key_expired',
            'scope_missing',
            'quota_exceeded',
            'redirect_uri_invalid',
            'public_client_secret',
            'pkce_required',
            'endpoint_not_https',
            'egress_denied',
            'subscription_disabled',
            'unknown_event_type',
            'secret_value_supplied',
          ],
        },
        record_id: {
          type: ['string', 'null'],
        },
      },
    },
  },
};

/** Ottili Domain Manifest v1 — canonical digest sha256:64a86e603f46aa7b6c15fcc7591adc169c678d0dddb7fde03f129d5228e1dfe9 */
export const DOMAIN_MANIFEST_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/domain-manifest/v1',
  title: 'Ottili Domain Manifest v1',
  description:
    'Blueprint chapter 26 and CURRENT_STATE_EVIDENCE section 10: `auth.ottili.one` is the sole canonical interactive Auth domain, while the frozen O tree still carries `login.ottili.one` in `config/platform_registry/product_registry.yaml` and both in `config/product_truth/domain_routes.yaml`. The Registry is the single authority that resolves that contradiction. A new manifest may never name `login.ottili.one`: the `host` pattern rejects it outright, and the Registry additionally rejects a second claim on `interactive_auth`. A deprecated host may appear only under `redirects_to`, with a window and a removal gate.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'domain_id',
    'host',
    'owner',
    'purpose',
    'environment',
    'tls',
    'integrity',
  ],
  properties: {
    schema_version: {
      const: 'ottili.domain/v1',
    },
    domain_id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    host: {
      description:
        "The DNS host this manifest claims. The negative lookahead is the machine-readable form of the blueprint's removal decision for the legacy interactive auth host.",
      type: 'string',
      pattern:
        '^(?!login\\.ottili\\.one$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    owner: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    purpose: {
      description:
        'Exactly one authority per purpose per environment. `interactive_auth` is singleton platform-wide.',
      enum: [
        'interactive_auth',
        'public_api',
        'internal_api',
        'console',
        'developer_portal',
        'product_surface',
        'public_web',
        'status',
        'docs',
        'trust_center',
      ],
    },
    environment: {
      enum: ['integration', 'staging', 'production'],
    },
    tls: {
      type: 'object',
      additionalProperties: false,
      required: ['min_version', 'hsts'],
      properties: {
        min_version: {
          enum: ['1.2', '1.3'],
        },
        hsts: {
          type: 'boolean',
        },
      },
    },
    redirects_to: {
      type: ['object', 'null'],
      additionalProperties: false,
      required: ['host', 'window_ends_at', 'removal_gate'],
      properties: {
        host: {
          type: 'string',
          pattern: '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
        },
        window_ends_at: {
          type: 'string',
          format: 'date-time',
        },
        removal_gate: {
          type: 'string',
          minLength: 10,
          maxLength: 512,
        },
      },
    },
    integrity: {
      $ref: '#/$defs/integrity',
    },
  },
  $defs: {
    integrity: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'digest', 'signature'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
      },
    },
  },
};

/** Ottili product grants, capability grants, plan limits and entitlement snapshots — canonical digest sha256:9c681af1a1253b45b7aa881f632658e01a0ca5d3b021212737cdd9dd3b672f64 */
export const ENTITLEMENTS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/entitlements/v2',
  title: 'Ottili product grants, capability grants, plan limits and entitlement snapshots',
  description:
    'Blueprint chapter 28. An entitlement says the company has been granted or has purchased a capability; it never says an actor may act. The backend is the authority: a snapshot handed to a client is a read model keyed by `revision`, and a stale or forged snapshot cannot widen anything because the decision is taken again on the server. Product-domain rights stay with their product owners — this contract carries the vocabulary and the grant state, not HQ, LD3 or Rooke semantics.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'snapshot'],
  properties: {
    schema_version: {
      const: 'ottili.entitlements/v2',
    },
    snapshot: {
      $ref: '#/$defs/entitlementSnapshot',
    },
  },
  $defs: {
    subjectId: {
      type: 'string',
      pattern: '^usr_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{20,32}$',
    },
    canonicalId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    productId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    capabilityId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    revisionId: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    grantState: {
      description:
        '`trial` is a grant with an expiry, not a separate permission model. `suspended` keeps the record and withdraws the right, which is what makes a billing lapse reversible without losing history.',
      enum: [
        'granted',
        'trial',
        'expired',
        'suspended',
        'denied',
        'member_granted',
        'member_revoked',
      ],
    },
    grantSource: {
      enum: ['purchase', 'trial', 'operator', 'migration', 'bundled'],
    },
    reasonCode: {
      enum: [
        'granted',
        'product_not_granted',
        'product_expired',
        'product_suspended',
        'capability_not_granted',
        'capability_expired',
        'capability_not_in_product',
        'limit_exceeded',
        'company_unknown',
        'unknown_product',
        'unknown_capability',
        'snapshot_revision_stale',
      ],
    },
    productGrant: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'product_id',
        'state',
        'source',
        'plan_id',
        'granted_at',
        'expires_at',
        'revision',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/productId',
        },
        state: {
          $ref: '#/$defs/grantState',
        },
        source: {
          $ref: '#/$defs/grantSource',
        },
        plan_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        revision: {
          $ref: '#/$defs/revisionId',
        },
      },
    },
    capabilityGrant: {
      description:
        'A capability is always granted *within* a product. A capability grant whose product is not granted is not an entitlement — the evaluation returns `capability_not_in_product` rather than silently allowing it.',
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'product_id',
        'capability_id',
        'state',
        'source',
        'granted_at',
        'expires_at',
        'revision',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/productId',
        },
        capability_id: {
          $ref: '#/$defs/capabilityId',
        },
        state: {
          $ref: '#/$defs/grantState',
        },
        source: {
          $ref: '#/$defs/grantSource',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        revision: {
          $ref: '#/$defs/revisionId',
        },
      },
    },
    planLimit: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'product_id', 'limit_key', 'limit_value', 'period', 'revision'],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/productId',
        },
        limit_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        limit_value: {
          type: 'integer',
          minimum: 0,
        },
        period: {
          enum: ['total', 'daily', 'monthly'],
        },
        revision: {
          $ref: '#/$defs/revisionId',
        },
      },
    },
    memberProductGrant: {
      description:
        'A product right granted to a specific member of a company, as distinct from the company-level productGrant. The member grant is an override on the company grant: it never widens a right the company does not hold, and the decision service re-derives the effective right from both rows on every call (ch.12 — the company grant is the authority, the member grant is the per-actor refinement).',
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'subject_id',
        'product_id',
        'state',
        'source',
        'granted_by',
        'granted_at',
        'revoked_at',
        'revision',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        subject_id: {
          $ref: '#/$defs/subjectId',
        },
        product_id: {
          $ref: '#/$defs/productId',
        },
        state: {
          enum: ['member_granted', 'member_revoked'],
        },
        source: {
          enum: ['operator', 'migration', 'bundled'],
        },
        granted_by: {
          $ref: '#/$defs/subjectId',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        revoked_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        revision: {
          $ref: '#/$defs/revisionId',
        },
      },
    },
    entitlementSnapshot: {
      description:
        "The company's effective entitlements at one revision. Consumers key caches by `revision`; a decision taken against an older revision is refused with `snapshot_revision_stale` rather than honoured.",
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'revision',
        'generated_at',
        'products',
        'member_grants',
        'capabilities',
        'limits',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        revision: {
          $ref: '#/$defs/revisionId',
        },
        generated_at: {
          type: 'string',
          format: 'date-time',
        },
        products: {
          type: 'array',
          maxItems: 128,
          items: {
            $ref: '#/$defs/productGrant',
          },
        },
        member_grants: {
          description:
            'Per-member product overrides for this company. Empty when no member carries a product right beyond the company grant; consumers that do not read this field must not branch on its absence.',
          type: 'array',
          maxItems: 4096,
          items: {
            $ref: '#/$defs/memberProductGrant',
          },
        },
        capabilities: {
          type: 'array',
          maxItems: 512,
          items: {
            $ref: '#/$defs/capabilityGrant',
          },
        },
        limits: {
          type: 'array',
          maxItems: 256,
          items: {
            $ref: '#/$defs/planLimit',
          },
        },
      },
    },
    entitlementDecision: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'product_id',
        'capability_id',
        'entitled',
        'reason_code',
        'revision',
        'decided_at',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/productId',
        },
        capability_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        entitled: {
          type: 'boolean',
        },
        reason_code: {
          $ref: '#/$defs/reasonCode',
        },
        revision: {
          $ref: '#/$defs/revisionId',
        },
        decided_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
  },
};

/** Ottili canonical response envelope — canonical digest sha256:2325e7a8a5de62533f6a0d74572f853598ea024a38de46bdc703be75ed74723b */
export const ENVELOPE_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/envelope/v1',
  title: 'Ottili canonical response envelope',
  description:
    "Blueprint chapter 18. Every 2xx body on an Ottili v2 operation is this envelope. `schema_version` is the wire discriminator: an unknown value is a contract violation, never a best-effort parse. The blueprint's illustrative TypeScript omits it; every other Ottili envelope (bootstrap, product manifest, event) carries one, and the closing gate requires an unknown envelope version to fail closed — see ADR-0006.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'data', 'meta'],
  properties: {
    schema_version: {
      const: 'ottili.envelope/v1',
    },
    data: {
      description:
        "The operation payload. Its shape is owned by the operation's domain contract, not by this envelope.",
      type: ['object', 'array', 'string', 'number', 'boolean', 'null'],
    },
    meta: {
      $ref: '#/$defs/envelopeMeta',
    },
  },
  $defs: {
    envelopeMeta: {
      type: 'object',
      additionalProperties: false,
      required: ['contract_version', 'request_id', 'trace_id'],
      properties: {
        contract_version: {
          description: 'SemVer of the domain contract that produced `data`.',
          type: 'string',
          pattern:
            '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
        },
        contract_id: {
          type: ['string', 'null'],
          pattern:
            '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+$',
        },
        request_id: {
          $ref: '#/$defs/opaqueId',
        },
        trace_id: {
          $ref: '#/$defs/opaqueId',
        },
        revision: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 256,
        },
        next_cursor: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 4096,
        },
        has_more: {
          type: ['boolean', 'null'],
        },
      },
    },
    opaqueId: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
      pattern: '^[A-Za-z0-9._~-]+$',
    },
  },
};

/** Ottili event, outbox, job and audit envelopes — canonical digest sha256:7df78b7b933c5b71d388af7789c09667e71e5aeaaccb939af0032f54cdfdb76f */
export const EVENT_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/event/v1',
  title: 'Ottili event, outbox, job and audit envelopes',
  description:
    "Blueprint chapters 37 and 39. Events are immutable facts emitted through a transactional outbox; consumers are idempotent by `event_id`. Platform owns the envelope, never a product's payload schema — `payload` is referenced through the producing domain's own contract. Events carry no secrets and no unrestricted personal snapshots: `classification` is required so that rule is checkable rather than aspirational. Workstream G extends the frozen envelope with an admission profile, a consumer inbox, a dead-letter record, a recovery receipt and a sealed audit receipt. Every addition to a frozen definition is optional, so no document that validated before this milestone stops validating; strictness lives in `admittedEvent`, which names the authority that enforces it.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'event'],
  properties: {
    schema_version: {
      const: 'ottili.event/v1',
    },
    event: {
      $ref: '#/$defs/event',
    },
  },
  $defs: {
    eventType: {
      description:
        'namespace.entity.verb.vN — the trailing version is part of the type, so a replayed old event never silently binds to a new schema.',
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+\\.v[0-9]+$',
      known: [
        'developer.webhook.subscription.created.v1',
        'developer.webhook.subscription.disabled.v1',
        'developer.webhook.subscription.updated.v1',
        'developer.webhook.subscription.deleted.v1',
        'notifications.intent.published.v1',
        'notifications.delivery.attempted.v1',
        'notifications.delivery.dead_lettered.v1',
        'notifications.delivery.acted.v1',
        'approvals.request.created.v1',
        'approvals.decision.recorded.v1',
        'approvals.bulk.recorded.v1',
        'search.document.indexed.v1',
      ],
      known_description:
        'Canonical event types Platform emits through the transactional outbox (ch.37). This array is additive-only: a new type is appended, never removed or renumbered, so a consumer that pattern-matches against it stays valid. Types not listed here are still admitted if they match the `pattern` above and are registered per company through `platform.events`.',
    },
    classification: {
      enum: [
        'public',
        'operational',
        'business_contact',
        'customer_content',
        'personal_data',
        'special_category',
        'company_confidential',
      ],
    },
    event: {
      type: 'object',
      additionalProperties: false,
      required: [
        'event_id',
        'event_type',
        'occurred_at',
        'recorded_at',
        'producer',
        'company_id',
        'actor',
        'resource',
        'correlation_id',
        'contract_version',
        'classification',
        'payload',
      ],
      properties: {
        event_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        event_type: {
          $ref: '#/$defs/eventType',
        },
        occurred_at: {
          type: 'string',
          format: 'date-time',
        },
        recorded_at: {
          type: 'string',
          format: 'date-time',
        },
        producer: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        product_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        actor: {
          type: 'object',
        },
        resource: {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'id'],
          properties: {
            type: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            id: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
            revision: {
              type: ['string', 'null'],
              maxLength: 256,
            },
          },
        },
        correlation_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        causation_id: {
          type: ['string', 'null'],
          minLength: 8,
          maxLength: 128,
        },
        contract_version: {
          type: 'string',
          pattern: '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?$',
        },
        classification: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/classification',
          },
        },
        payload: {
          type: 'object',
        },
        source_revision: {
          description:
            "The revision of the producing domain's state at `occurred_at`. `resource.revision` names the revision of the *subject*; this names the revision of the *producer*, which is what a point-in-time feature has to join on.",
          type: ['string', 'null'],
          maxLength: 256,
        },
        payload_digest: {
          description:
            'Digest of the RFC 8785 canonical form of `payload`. A consumer that reconstructs the payload from a projection can prove it reconstructed the same bytes; a redaction that changes the payload is therefore visible rather than silent.',
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        retention_class: {
          description:
            'See `#/$defs/retentionClass`. Optional in the envelope so a v1 producer stays valid; required by `#/$defs/admittedEvent`, which is what the Event Gateway actually admits.',
          oneOf: [
            {
              $ref: '#/$defs/retentionClass',
            },
            {
              type: 'null',
            },
          ],
        },
      },
    },
    outboxRecord: {
      description:
        'The transactional outbox row. It is written in the same database transaction as the state change it describes; the dispatcher owns delivery, never the domain.',
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'outbox_id',
        'company_id',
        'event_id',
        'event_type',
        'partition_key',
        'state',
        'attempts',
        'created_at',
        'payload_digest',
      ],
      properties: {
        schema_version: {
          const: 'ottili.outbox-record/v1',
        },
        outbox_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        event_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        event_type: {
          $ref: '#/$defs/eventType',
        },
        partition_key: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        state: {
          enum: ['pending', 'dispatched', 'failed', 'dead_letter'],
        },
        attempts: {
          type: 'integer',
          minimum: 0,
        },
        created_at: {
          type: 'string',
          format: 'date-time',
        },
        dispatched_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        payload_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        last_error_code: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        available_at: {
          description:
            'Earliest time a dispatcher may claim this row. Backoff is a stored timestamp rather than an in-process sleep so a restart does not reset every pending retry to zero.',
          type: ['string', 'null'],
          format: 'date-time',
        },
        dispatch_lease_expires_at: {
          description:
            "When the current dispatcher's claim lapses. A dispatcher that dies mid-flight releases the row by expiry, never by a supervisor guessing it is gone.",
          type: ['string', 'null'],
          format: 'date-time',
        },
        dispatch_fence: {
          description:
            "Monotonic fence token for this row's lease. A write from a dispatcher holding an older fence is refused, which is what makes a stale lease harmless rather than a duplicate dispatch.",
          type: ['integer', 'null'],
          minimum: 0,
        },
      },
    },
    jobRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'job_id',
        'job_type',
        'company_id',
        'state',
        'attempts',
        'max_attempts',
        'enqueued_at',
        'actor_chain',
        'trace_id',
      ],
      properties: {
        schema_version: {
          const: 'ottili.job-record/v1',
        },
        job_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        job_type: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        state: {
          enum: [
            'queued',
            'leased',
            'running',
            'waiting',
            'succeeded',
            'failed',
            'dead_letter',
            'cancelled',
          ],
        },
        attempts: {
          type: 'integer',
          minimum: 0,
        },
        max_attempts: {
          type: 'integer',
          minimum: 1,
        },
        enqueued_at: {
          type: 'string',
          format: 'date-time',
        },
        lease_expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        actor_chain: {
          type: 'object',
        },
        terminal_outcome_code: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        trace_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        product_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        idempotency_key: {
          description:
            "Two enqueues with the same key and the same company are one job. The key is scoped to the company: a key is a caller's word, and a caller in one company must not be able to collide with, or read, a job in another.",
          type: ['string', 'null'],
          minLength: 8,
          maxLength: 255,
        },
        lease_fence: {
          description:
            'Monotonic fence for the current lease. A worker whose lease expired and who then wakes up holds an older fence, and every write it attempts is refused. Without this, `lease_expires_at` alone only narrows the race.',
          type: ['integer', 'null'],
          minimum: 0,
        },
        leased_by: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        deadline_at: {
          description:
            'When the job must be finished regardless of attempts left. A deadline and a lease are different clocks and conflating them is how a job that has run out of time keeps being retried.',
          type: ['string', 'null'],
          format: 'date-time',
        },
        started_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        finished_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        waiting_on: {
          description:
            'Why the job is in `waiting`. A job blocked on an approval and a job blocked on a rate limit are not the same operational situation and must not be one state with one alert.',
          type: ['string', 'null'],
          maxLength: 256,
        },
        progress: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['completed', 'total'],
          properties: {
            completed: {
              type: 'integer',
              minimum: 0,
            },
            total: {
              type: ['integer', 'null'],
              minimum: 0,
            },
            message_key: {
              type: ['string', 'null'],
              pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
            },
          },
        },
        artifacts: {
          description:
            'Evidence links, not payloads. A job that produced a file references it; it does not carry it, because a job row is not a place customer content may come to rest.',
          type: 'array',
          maxItems: 64,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['kind', 'ref'],
            properties: {
              kind: {
                enum: ['file', 'report', 'receipt', 'audit', 'event', 'log'],
              },
              ref: {
                type: 'string',
                minLength: 1,
                maxLength: 512,
              },
              digest: {
                type: ['string', 'null'],
                pattern: '^sha256:[0-9a-f]{64}$',
              },
            },
          },
        },
        cancellation: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['requested_at', 'requested_by', 'reason_code'],
          properties: {
            requested_at: {
              type: 'string',
              format: 'date-time',
            },
            requested_by: {
              type: 'object',
            },
            reason_code: {
              enum: [
                'operator_request',
                'deadline_exceeded',
                'company_deleted',
                'policy_denied',
                'superseded',
              ],
            },
            acknowledged_at: {
              type: ['string', 'null'],
              format: 'date-time',
            },
          },
        },
      },
    },
    auditRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'audit_id',
        'occurred_at',
        'company_id',
        'actor_chain',
        'operation',
        'outcome',
        'policy_revision',
        'classification',
        'trace_id',
      ],
      properties: {
        schema_version: {
          const: 'ottili.audit-record/v1',
        },
        audit_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        occurred_at: {
          type: 'string',
          format: 'date-time',
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        actor_chain: {
          type: 'object',
        },
        operation: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        outcome: {
          enum: ['allow', 'deny', 'challenge', 'approval_required', 'error'],
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        policy_revision: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        resource: {
          type: ['object', 'null'],
        },
        classification: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/classification',
          },
        },
        trace_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        category: {
          description:
            "Which authority produced the record. The vocabulary is closed so a query for 'every deployment decision last quarter' is answerable without a text search.",
          oneOf: [
            {
              enum: [
                'mutation',
                'policy',
                'approval',
                'deployment',
                'extension',
                'legal',
                'rooke_integration',
                'security',
                'retention',
              ],
            },
            {
              type: 'null',
            },
          ],
        },
        correlation_id: {
          type: ['string', 'null'],
          minLength: 8,
          maxLength: 128,
        },
        idempotency_key: {
          type: ['string', 'null'],
          minLength: 8,
          maxLength: 255,
        },
        evidence: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['kind', 'ref'],
            properties: {
              kind: {
                enum: ['event', 'job', 'receipt', 'artifact', 'approval', 'file'],
              },
              ref: {
                type: 'string',
                minLength: 1,
                maxLength: 512,
              },
              digest: {
                type: ['string', 'null'],
                pattern: '^sha256:[0-9a-f]{64}$',
              },
            },
          },
        },
      },
    },
    retentionClass: {
      description:
        "Chapter 79: every stored object maps to a declared retention trigger and deletion mechanism. The class is part of the event, not of a downstream table, because the lifecycle engine must be able to decide an event's fate from the event alone — a YAML promise elsewhere is not a control.",
      enum: [
        'transient',
        'operational_90d',
        'operational_400d',
        'security_2y',
        'financial_10y',
        'legal_hold',
      ],
    },
    admittedEvent: {
      description:
        'What the Event Gateway admits, as opposed to what the envelope permits. Chapter 37 lets a v1 producer omit the three members added after the freeze; the gateway does not, because an event without a payload digest cannot be reconciled and an event without a retention class cannot be deleted. Keeping the two apart is deliberate: widening `event` itself would have been a breaking change to a frozen contract, and quietly accepting an event the profile names as incomplete would have been worse.',
      allOf: [
        {
          $ref: '#/$defs/event',
        },
        {
          type: 'object',
          required: ['source_revision', 'payload_digest', 'retention_class'],
          properties: {
            source_revision: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
            payload_digest: {
              type: 'string',
              pattern: '^sha256:[0-9a-f]{64}$',
            },
            retention_class: {
              $ref: '#/$defs/retentionClass',
            },
          },
        },
      ],
    },
    inboxRecord: {
      description:
        "The consumer side of exactly-once *effect*. Delivery is at-least-once and always will be; the inbox row and the consumer's own state change commit together, so a redelivery finds the row and does nothing. `partition_key` and `sequence` are stored because ordering has to be checkable after the fact, not only asserted at write time.",
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'consumer',
        'company_id',
        'event_id',
        'event_type',
        'partition_key',
        'sequence',
        'state',
        'first_seen_at',
        'attempts',
      ],
      properties: {
        schema_version: {
          const: 'ottili.inbox-record/v1',
        },
        consumer: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        event_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        event_type: {
          $ref: '#/$defs/eventType',
        },
        partition_key: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        sequence: {
          type: 'integer',
          minimum: 1,
        },
        state: {
          description:
            '`skipped_out_of_order` is a state and not an error: a partition that has already applied sequence 9 must refuse 7, and must say so in a way a replay can read.',
          enum: [
            'applied',
            'in_progress',
            'failed',
            'dead_letter',
            'skipped_duplicate',
            'skipped_out_of_order',
          ],
        },
        first_seen_at: {
          type: 'string',
          format: 'date-time',
        },
        applied_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        attempts: {
          type: 'integer',
          minimum: 0,
        },
        last_error_code: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        effect_digest: {
          description:
            'Digest of the effect the consumer recorded. A redelivery that would produce a different effect is a poison event, not a duplicate.',
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        delivery_digest: {
          description:
            'Digest of the event envelope as delivered. A redelivery whose digest differs from the stored one changed under a stable id, which is poison rather than a duplicate — and unlike a comparison of *effects* it is decidable without re-running the consumer, which is the whole point: re-running to find out whether a rerun would differ is not an option.',
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
    deadLetterRecord: {
      description:
        'A terminal delivery failure with an owner. `classification` travels with it because a dead-lettered event is still an event: it does not become exportable by failing.',
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'dead_letter_id',
        'company_id',
        'consumer',
        'event_id',
        'event_type',
        'reason_code',
        'attempts',
        'failed_at',
        'owner',
        'classification',
      ],
      properties: {
        schema_version: {
          const: 'ottili.dead-letter/v1',
        },
        dead_letter_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        consumer: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        event_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        event_type: {
          $ref: '#/$defs/eventType',
        },
        reason_code: {
          enum: [
            'handler_error',
            'poison_payload',
            'schema_unknown',
            'schema_incompatible',
            'effect_conflict',
            'attempts_exhausted',
            'tenant_mismatch',
            'retention_expired',
          ],
        },
        attempts: {
          type: 'integer',
          minimum: 1,
        },
        failed_at: {
          type: 'string',
          format: 'date-time',
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        classification: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/classification',
          },
        },
        last_error_detail: {
          type: ['string', 'null'],
          maxLength: 2048,
        },
      },
    },
    recoveryReceipt: {
      description:
        'Evidence that a replay, a dead-letter drain or a restore actually happened, produced by the operation itself. Chapter 87: a service without restore evidence cannot make a restore promise. The counters are required and must add up — a receipt in which `requested` does not equal the sum of the outcomes is refused, so a partial drain cannot be reported as a complete one.',
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'receipt_id',
        'kind',
        'company_id',
        'started_at',
        'completed_at',
        'requested',
        'succeeded',
        'failed',
        'skipped',
        'operator',
        'evidence_digest',
      ],
      properties: {
        schema_version: {
          const: 'ottili.recovery-receipt/v1',
        },
        receipt_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        kind: {
          enum: [
            'replay',
            'dead_letter_drain',
            'backup_restore',
            'reconciliation',
            'retention_purge',
          ],
        },
        company_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        started_at: {
          type: 'string',
          format: 'date-time',
        },
        completed_at: {
          type: 'string',
          format: 'date-time',
        },
        requested: {
          type: 'integer',
          minimum: 0,
        },
        succeeded: {
          type: 'integer',
          minimum: 0,
        },
        failed: {
          type: 'integer',
          minimum: 0,
        },
        skipped: {
          type: 'integer',
          minimum: 0,
        },
        operator: {
          type: 'object',
        },
        evidence_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        window: {
          type: ['object', 'null'],
          additionalProperties: false,
          properties: {
            from: {
              type: 'string',
              format: 'date-time',
            },
            to: {
              type: 'string',
              format: 'date-time',
            },
          },
          required: ['from', 'to'],
        },
        retention_gap: {
          description:
            'True when the requested window reaches past what retention still holds. A replay that silently returns fewer events than the window contains is the failure this member exists to make undeniable.',
          type: ['boolean', 'null'],
        },
        truncated: {
          description:
            "True when the event budget stopped this run before the work it was asked to do was finished. The same failure `retention_gap` names, on the other axis: the window is intact and the events are all there, but the operator's `max_events` was smaller than the window holds, so `requested` counts what was attempted and not what was asked for. Without this member a truncated run and a complete one carry identical receipts, and an operator replaying a repair reads a clean job while events that were in the window are untouched.",
          type: ['boolean', 'null'],
        },
        deferred: {
          description:
            'How many eligible events this run did not touch because the budget ran out first. Zero whenever `truncated` is false. Counted, not estimated: the number an operator needs in order to decide whether the run is finished.',
          type: ['integer', 'null'],
          minimum: 0,
        },
      },
    },
    auditReceipt: {
      description:
        "An audit record sealed into a per-company hash chain. `content_digest` is the digest of the record's own canonical bytes and `receipt_hash` covers `prev_receipt_hash ‖ content_digest ‖ chain_index`, so recomputing the chain detects an edited record, a removed record and a reordered record separately. The chain is per company and starts at index 0 with a null predecessor; a verifier that accepts any row as a beginning cannot detect truncation, which is exactly how the frozen implementation passed on tampered input.",
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'record',
        'chain_index',
        'prev_receipt_hash',
        'content_digest',
        'receipt_hash',
        'sealed_at',
      ],
      properties: {
        schema_version: {
          const: 'ottili.audit-receipt/v1',
        },
        record: {
          $ref: '#/$defs/auditRecord',
        },
        chain_index: {
          type: 'integer',
          minimum: 0,
        },
        prev_receipt_hash: {
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        content_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        receipt_hash: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        sealed_at: {
          type: 'string',
          format: 'date-time',
        },
        redactions: {
          description:
            'What was removed and why, by JSON pointer. A redaction that leaves no trace destroys the evidence chain it was meant to protect; recording the pointer and the data class keeps the receipt verifiable while the value is gone.',
          type: 'array',
          maxItems: 128,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['pointer', 'data_class', 'mechanism'],
            properties: {
              pointer: {
                type: 'string',
                pattern: '^/',
              },
              data_class: {
                enum: [
                  'secret',
                  'personal_data',
                  'special_category',
                  'customer_content',
                  'company_confidential',
                ],
              },
              mechanism: {
                enum: ['removed', 'masked', 'hashed_reference', 'tokenized'],
              },
              reference: {
                type: ['string', 'null'],
                maxLength: 128,
              },
            },
          },
        },
      },
    },
  },
};

/** Ottili Extension Runtime — publisher keys, contributions, installation lifecycle, consent and isolation — canonical digest sha256:5eca2efd2ad25a71ab58090c364b4b0ec7828f0819a06ac8dcb2d38c7cf49f83 */
export const EXTENSIONS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/extensions/v2',
  title:
    'Ottili Extension Runtime — publisher keys, contributions, installation lifecycle, consent and isolation',
  description:
    "Blueprint chapters 20-23, 33, 55, 62 and 63. This promotes `contract://platform/extensions-package/v2` from an owner-hosted package to a canonical schema and gives `platform.extensions` one authority over the facts a tenant install is made of. It is deliberately not the Marketplace: a listing, its review, its commercial metadata and its refund live in `contract://platform/registry/v2`, and neither state machine can move the other. Three properties are structural rather than enforced by convention. The contribution vocabulary is closed and every member names exactly one owning registry, so an unrecognised contribution has nowhere to be recorded rather than being ignored. There is no member anywhere in this schema that can hold a granted permission the request did not contain: a grant carries the requested set it was cut from, and `grantFindings` refuses the difference. And a publisher key's `state` has no member between `active` and `revoked` that a tenant enablement could be read out of — revocation is a fact about the key, and it dominates every installation that binds to it.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'installation'],
  properties: {
    schema_version: {
      const: 'ottili.extension/v2',
    },
    installation: {
      $ref: '#/$defs/installation',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    publisherId: {
      type: 'string',
      pattern: '^pub_[a-z0-9][a-z0-9_-]{2,62}$',
    },
    appId: {
      type: 'string',
      pattern: '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    permission: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    httpsOrigin: {
      type: 'string',
      pattern: '^https://[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)+$',
    },
    publisherKey: {
      description:
        "A publisher's versioned signing key. Chapter 21: publisher identity binds to a versioned signing key and a revoked key immediately dominates tenant state. `rotating` is an overlap window in which the key still verifies but no longer signs; there is no state in which a key verifies *because* nothing revoked it yet.",
      type: 'object',
      additionalProperties: false,
      required: [
        'key_id',
        'publisher_id',
        'algorithm',
        'public_key',
        'state',
        'not_before',
        'created_at',
      ],
      properties: {
        key_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        algorithm: {
          const: 'ed25519',
        },
        public_key: {
          description:
            'SPKI PEM. A public half only: this schema has no member a private key could be written into.',
          type: 'string',
          pattern: '^-----BEGIN PUBLIC KEY-----',
        },
        state: {
          enum: ['active', 'rotating', 'revoked'],
        },
        not_before: {
          $ref: '#/$defs/timestamp',
        },
        not_after: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        revoked_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        revocation_reason: {
          type: ['string', 'null'],
          enum: [
            'compromise',
            'rotation_completed',
            'publisher_suspended',
            'agreement_terminated',
            'advisory_remediation',
            null,
          ],
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    contributionType: {
      description:
        "Chapter 21's closed contribution vocabulary. Thirteen members, each with exactly one owning registry in `contributionOwner`. A type outside this enum is a validation error rather than an extension point.",
      enum: [
        'route',
        'navigation',
        'command',
        'action',
        'ai_tool',
        'widget',
        'record_section',
        'custom_field',
        'report',
        'flow_node',
        'file_view',
        'data_adapter',
        'webhook',
      ],
    },
    contributionOwner: {
      description:
        'The seven registries chapter 21 names as transaction owners. The mapping from type to owner is total and injective per type; `CONTRIBUTION_OWNERS` in the runtime is generated from nothing else.',
      enum: [
        'foundation_registry',
        'action_registry',
        'product_app_registry',
        'flows_node_registry',
        'files_registry',
        'data_lifecycle_registry',
        'developer_platform_registry',
      ],
    },
    contribution: {
      description:
        "One declared contribution, normalised out of the App manifest's per-type arrays. `handler_key` is what the installing transaction looks up: a contribution whose handler is missing aborts the whole activation, so this record is what makes 'exactly one handler per contribution' checkable before any registry is touched.",
      type: 'object',
      additionalProperties: false,
      required: ['contribution_id', 'type', 'owner', 'handler_key', 'spec_digest'],
      properties: {
        contribution_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*([._-][a-z0-9]+)*$',
          maxLength: 128,
        },
        type: {
          $ref: '#/$defs/contributionType',
        },
        owner: {
          $ref: '#/$defs/contributionOwner',
        },
        handler_key: {
          type: 'string',
          minLength: 1,
          maxLength: 160,
        },
        spec_digest: {
          $ref: '#/$defs/digest',
        },
        required_permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
      },
    },
    installationState: {
      description:
        "Chapter 21's lifecycle, exactly. There is no `rejected` member: a refused review is a decision on the Marketplace review record, and an app version that was refused simply never leaves `human_review`. Putting a rejection here would give the runtime a second opinion about a listing it does not own.",
      enum: [
        'submitted',
        'automated_review',
        'human_review',
        'approved',
        'signed',
        'install_pending',
        'installed_disabled',
        'enable_pending',
        'enabled',
        'update_pending',
        'rollback_pending',
        'suspend_pending',
        'suspended',
        'reinstatement_review',
        'uninstall_pending',
        'data_export_or_retention',
        'uninstalled',
        'emergency_suspended',
      ],
    },
    installation: {
      description:
        'One app, one company, one active revision. `active_revision_id` names the installation revision whose contributions are registered; an update never mutates it, it commits a new one and repoints this field, so a rollback is a repoint rather than an undo.',
      type: 'object',
      additionalProperties: false,
      required: [
        'installation_id',
        'company_id',
        'app_id',
        'app_version',
        'publisher_id',
        'trust_tier',
        'state',
        'manifest_digest',
        'bundle_digest',
        'key_id',
        'revision',
        'created_at',
        'updated_at',
      ],
      properties: {
        installation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        app_id: {
          $ref: '#/$defs/appId',
        },
        app_version: {
          $ref: '#/$defs/semver',
        },
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        trust_tier: {
          enum: ['first_party', 'verified_partner', 'third_party'],
        },
        state: {
          $ref: '#/$defs/installationState',
        },
        manifest_digest: {
          $ref: '#/$defs/digest',
        },
        bundle_digest: {
          $ref: '#/$defs/digest',
        },
        key_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        active_revision_id: {
          type: ['string', 'null'],
        },
        previous_revision_id: {
          type: ['string', 'null'],
        },
        suspension_reason: {
          type: ['string', 'null'],
          enum: [
            'key_revoked',
            'publisher_suspended',
            'bundle_suspended',
            'advisory_deadline_missed',
            'advisory_emergency',
            'operator_emergency',
            'reinstated',
            null,
          ],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    transitionRequest: {
      description:
        'Every lifecycle move carries the same five things chapter 21 requires, and the schema is what makes them non-optional. `expected_revision` is the optimistic lock; `idempotency_key` is what a retry re-states rather than re-runs; `timeout_ms` bounds a step that talks to a registry; `compensation` names what to undo if a later handler fails.',
      type: 'object',
      additionalProperties: false,
      required: [
        'installation_id',
        'to_state',
        'expected_revision',
        'actor',
        'policy',
        'idempotency_key',
        'timeout_ms',
      ],
      properties: {
        installation_id: {
          $ref: '#/$defs/id',
        },
        to_state: {
          $ref: '#/$defs/installationState',
        },
        expected_revision: {
          $ref: '#/$defs/revision',
        },
        actor: {
          $ref: '#/$defs/actor',
        },
        policy: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        timeout_ms: {
          type: 'integer',
          minimum: 1000,
          maximum: 600000,
        },
        compensation: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        consent_id: {
          type: ['string', 'null'],
        },
        reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    actor: {
      description:
        'Who moved the lifecycle. `authority` is the permission or operator context that allowed it, never a role name a UI happened to know.',
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'subject_id', 'authority'],
      properties: {
        kind: {
          enum: ['company_admin', 'publisher', 'reviewer', 'operator', 'system'],
        },
        subject_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        authority: {
          type: 'string',
          minLength: 1,
          maxLength: 160,
        },
        operator_context_id: {
          type: ['string', 'null'],
        },
      },
    },
    transitionReceipt: {
      description:
        'The durable answer to one transition request. A retry under the same idempotency key returns the stored receipt rather than re-running the step, which is what makes recovery after a crash a read instead of a guess.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'installation_id',
        'company_id',
        'from_state',
        'to_state',
        'idempotency_key',
        'outcome',
        'revision_before',
        'revision_after',
        'digest',
        'at',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        installation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        from_state: {
          $ref: '#/$defs/installationState',
        },
        to_state: {
          $ref: '#/$defs/installationState',
        },
        idempotency_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        outcome: {
          enum: ['committed', 'compensated', 'refused', 'timed_out'],
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        revision_before: {
          $ref: '#/$defs/revision',
        },
        revision_after: {
          $ref: '#/$defs/revision',
        },
        contributions_registered: {
          type: 'integer',
          minimum: 0,
        },
        contributions_compensated: {
          type: 'integer',
          minimum: 0,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    permissionGrant: {
      description:
        "What a company admin actually allowed. `requested` is carried alongside `granted` on purpose: a grant that only stored what was granted cannot be checked against the request it was cut from, and 'never broader than the request' is the one property this record exists to make checkable.",
      type: 'object',
      additionalProperties: false,
      required: [
        'grant_id',
        'installation_id',
        'company_id',
        'requested',
        'granted',
        'consent_id',
        'state',
        'granted_at',
      ],
      properties: {
        grant_id: {
          $ref: '#/$defs/id',
        },
        installation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        requested: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
        granted: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
        consent_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        state: {
          enum: ['active', 'superseded', 'revoked'],
        },
        granted_at: {
          $ref: '#/$defs/timestamp',
        },
        revoked_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    consentEvidence: {
      description:
        'Chapter 21 and the legal governance model: consent is transition evidence bound to exact bytes, not a lifecycle state of its own. The digest covers the manifest, the permission set, the disclosure bundle and the policy revision together, so a disclosure edited after the fact no longer matches the consent that was given for it.',
      type: 'object',
      additionalProperties: false,
      required: [
        'consent_id',
        'company_id',
        'app_id',
        'app_version',
        'manifest_digest',
        'permissions_digest',
        'disclosure_digest',
        'policy_revision',
        'actor',
        'accepted_at',
        'digest',
      ],
      properties: {
        consent_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        app_id: {
          $ref: '#/$defs/appId',
        },
        app_version: {
          $ref: '#/$defs/semver',
        },
        manifest_digest: {
          $ref: '#/$defs/digest',
        },
        permissions_digest: {
          $ref: '#/$defs/digest',
        },
        disclosure_digest: {
          $ref: '#/$defs/digest',
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        actor: {
          $ref: '#/$defs/actor',
        },
        accepted_at: {
          $ref: '#/$defs/timestamp',
        },
        digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    scopeChange: {
      description:
        'The classification an update produces. Expansion needs re-consent before the new revision can be enabled; narrowing takes effect immediately, because a permission nobody asked for any more must not survive until the admin next visits a screen.',
      type: 'object',
      additionalProperties: false,
      required: ['expanded', 'narrowed', 'requires_reconsent', 'effective_immediately'],
      properties: {
        expanded: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
        narrowed: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
        requires_reconsent: {
          type: 'boolean',
        },
        effective_immediately: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
      },
    },
    bridgeMessage: {
      description:
        'The `ottili.extension.bridge/v2` envelope. A message is accepted only when the origin, the source window, the protocol, the correlation and the size all match; `bridgeFindings` returns every failure rather than the first, so a publisher debugging a frame is not told one thing at a time.',
      type: 'object',
      additionalProperties: false,
      required: ['protocol', 'kind', 'correlation_id', 'installation_id', 'payload'],
      properties: {
        protocol: {
          const: 'ottili.extension.bridge/v2',
        },
        kind: {
          enum: ['request', 'response', 'event', 'ping'],
        },
        correlation_id: {
          type: 'string',
          pattern: '^[0-9a-f]{32}$',
        },
        installation_id: {
          $ref: '#/$defs/id',
        },
        method: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        payload: {
          type: 'object',
        },
      },
    },
    bridgeSession: {
      description:
        'One live frame. The limits are per session because that is the unit a runaway extension is contained in: a size cap alone lets a frame send small messages forever.',
      type: 'object',
      additionalProperties: false,
      required: [
        'session_id',
        'installation_id',
        'company_id',
        'frame_origin',
        'csp',
        'max_message_bytes',
        'max_messages_per_minute',
        'state',
        'opened_at',
      ],
      properties: {
        session_id: {
          $ref: '#/$defs/id',
        },
        installation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        frame_origin: {
          $ref: '#/$defs/httpsOrigin',
        },
        csp: {
          type: 'string',
          minLength: 32,
          maxLength: 1024,
        },
        max_message_bytes: {
          type: 'integer',
          minimum: 1024,
          maximum: 262144,
        },
        max_messages_per_minute: {
          type: 'integer',
          minimum: 1,
          maximum: 6000,
        },
        state: {
          enum: ['open', 'terminated'],
        },
        termination_reason: {
          type: ['string', 'null'],
          enum: [
            'unresponsive',
            'rate_exceeded',
            'size_exceeded',
            'protocol_violation',
            'installation_disabled',
            'closed_by_host',
            null,
          ],
        },
        opened_at: {
          $ref: '#/$defs/timestamp',
        },
        terminated_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    egressDecision: {
      description:
        "Whether a request from an extension may leave. The allowlist is the manifest's `network.allowed_origins` and nothing else — not a company setting, not a runtime flag — so an egress destination is reviewable before install rather than discoverable afterwards.",
      type: 'object',
      additionalProperties: false,
      required: ['allowed', 'reason_code', 'destination'],
      properties: {
        allowed: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'allowed',
            'origin_not_declared',
            'scheme_not_https',
            'destination_unparseable',
            'installation_not_enabled',
            'managed_runtime_disabled',
          ],
        },
        destination: {
          type: 'string',
          maxLength: 2048,
        },
      },
    },
    retentionReceipt: {
      description:
        'What uninstall actually did with the data. `deferred_to_expiry` is an honest outcome: a manifest that declares `delete_after_30d` has not deleted anything on the day of the uninstall, and a receipt that said `completed` would be a lie with a timestamp on it.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'installation_id',
        'company_id',
        'data_class',
        'policy',
        'outcome',
        'at',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        installation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        data_class: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_]*$',
        },
        policy: {
          enum: ['delete_immediately', 'delete_after_30d', 'delete_after_90d', 'retain_legal_hold'],
        },
        outcome: {
          enum: ['exported', 'deleted', 'deferred_to_expiry', 'held', 'failed'],
        },
        export_digest: {
          type: ['string', 'null'],
        },
        delete_after: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        hold_id: {
          type: ['string', 'null'],
        },
        record_count: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    runtimeProfile: {
      description:
        'Which execution paths this deployment permits. `managed_code` is `false` and stays `false` until a Cloud sandbox and isolation spike with a failure drill says otherwise; `docs/implementation/spikes/sandbox-isolation.v1.json` is that evidence, and the gate refuses a profile that enables managed code without a MEASURED spike behind it.',
      type: 'object',
      additionalProperties: false,
      required: ['cross_origin_iframe', 'https_webhook', 'managed_code', 'evidence'],
      properties: {
        cross_origin_iframe: {
          type: 'boolean',
        },
        https_webhook: {
          type: 'boolean',
        },
        managed_code: {
          type: 'boolean',
        },
        evidence: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    admissionVerdict: {
      description:
        'Whether a manifest and bundle may be admitted at all. The reason codes are ordered by what a caller can do about them, and signature verification comes before every content comparison: a manifest whose signature does not verify is not evidence of its own contents.',
      type: 'object',
      additionalProperties: false,
      required: ['admitted', 'reason_code', 'findings'],
      properties: {
        admitted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'admitted',
            'forged_same_origin_mount',
            'manifest_invalid',
            'unknown_publisher',
            'unknown_key',
            'key_not_yet_valid',
            'key_expired',
            'key_revoked',
            'publisher_suspended',
            'bundle_suspended',
            'signature_invalid',
            'manifest_digest_mismatch',
            'bundle_digest_mismatch',
            'incompatible_platform',
            'contribution_unknown_type',
            'contribution_handler_missing',
            'high_risk_permission_unreviewed',
            'managed_runtime_disabled',
          ],
        },
        findings: {
          type: 'array',
          items: {
            $ref: '#/$defs/finding',
          },
        },
      },
    },
    finding: {
      type: 'object',
      additionalProperties: false,
      required: ['code', 'path', 'detail'],
      properties: {
        code: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        path: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        detail: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
      },
    },
  },
};

/** Ottili files — portability export package (PROPOSED-GAP-31) — canonical digest sha256:7409e7ef00f001011c736646eae98a9fa2e08d487824b35774e314cb684d04cc */
export const FILES_EXPORT_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/files-export/v2',
  title: 'Ottili files — portability export package (PROPOSED-GAP-31)',
  description:
    'Blueprint chapters 30 and 43, workstream H. A privacy case may request an export package: a manifest of file references plus the referenced bytes, delivered as one artefact through a single-use download grant. This schema owns the export record and the manifest shape; the bytes themselves are governed by `contract://platform/files/v2`. Additive to the frozen baseline: every member here is new, and every field the index cannot yet populate is optional.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'export'],
  properties: {
    schema_version: {
      const: 'ottili.files-export/v2',
    },
    export: {
      $ref: '#/$defs/exportRecord',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    exportState: {
      description:
        'An export is a job, not a reply. `requested` is the only state a caller can create; `building` and `ready` are internal; `failed` is terminal and carries a reason a support ticket can quote.',
      enum: ['requested', 'building', 'ready', 'failed', 'expired'],
    },
    exportFileRef: {
      type: 'object',
      additionalProperties: false,
      required: ['file_id', 'version', 'digest', 'byte_size', 'media_type'],
      properties: {
        file_id: {
          $ref: '#/$defs/id',
        },
        version: {
          type: 'integer',
          minimum: 1,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        byte_size: {
          type: 'integer',
          minimum: 0,
          maximum: 5497558138880,
        },
        media_type: {
          type: 'string',
          pattern: '^[a-z][a-z0-9!#$&^_.+-]{0,126}/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$',
        },
        name: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        company_id: {
          $ref: '#/$defs/id',
        },
      },
    },
    exportRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'export_id',
        'case_id',
        'company_id',
        'state',
        'requested_by',
        'requested_at',
        'files',
        'total_byte_size',
        'manifest_digest',
        'grant',
      ],
      properties: {
        export_id: {
          $ref: '#/$defs/id',
        },
        case_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        state: {
          $ref: '#/$defs/exportState',
        },
        requested_by: {
          $ref: '#/$defs/id',
        },
        requested_at: {
          $ref: '$defs/timestamp',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        files: {
          type: 'array',
          minItems: 0,
          maxItems: 10000,
          items: {
            $ref: '#/$defs/exportFileRef',
          },
        },
        total_byte_size: {
          type: 'integer',
          minimum: 0,
        },
        manifest_digest: {
          $ref: '#/$defs/digest',
        },
        failure_reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        grant: {
          type: 'object',
          additionalProperties: false,
          required: ['grant_id', 'file_id', 'version', 'issued_at', 'expires_at', 'single_use'],
          properties: {
            grant_id: {
              $ref: '#/$defs/id',
            },
            file_id: {
              type: 'string',
            },
            version: {
              type: 'integer',
              minimum: 1,
            },
            issued_at: {
              $ref: '$defs/timestamp',
            },
            expires_at: {
              $ref: '$defs/timestamp',
            },
            single_use: {
              type: 'boolean',
            },
          },
        },
      },
    },
  },
};

/** Ottili files — expiring public link (PROPOSED) — canonical digest sha256:723930ac885cd08d7806b09fc5eddce9b25ed60601d071f459a519bce6dabfde */
export const FILES_LINKS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/files-links/v2',
  title: 'Ottili files — expiring public link (PROPOSED)',
  description:
    'Blueprint chapters 30 and 43, workstream H. A portal may hand a file to a third party without a session by issuing a single-use, time-boxed public link. The link is a token the broker mints, never a re-issue of a download grant: a grant redeems bytes through an authenticated session, a link redeems bytes through the token alone. Additive to the frozen baseline: every member here is new.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'link'],
  properties: {
    schema_version: {
      const: 'ottili.files-links/v2',
    },
    link: {
      $ref: '#/$defs/linkRecord',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    linkState: {
      description:
        'A link is a small state machine. `active` is the only state a caller can create; `redeemed` and `expired` are terminal.',
      enum: ['active', 'redeemed', 'expired', 'revoked'],
    },
    linkRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'link_id',
        'file_id',
        'company_id',
        'version',
        'token',
        'state',
        'created_by',
        'created_at',
        'expires_at',
        'single_use',
        'max_redeems',
        'redeem_count',
      ],
      properties: {
        link_id: {
          $ref: '#/$defs/id',
        },
        file_id: {
          type: 'string',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        version: {
          type: 'integer',
          minimum: 1,
        },
        token: {
          type: 'string',
          minLength: 32,
          maxLength: 128,
        },
        state: {
          $ref: '#/$defs/linkState',
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '$defs/timestamp',
        },
        expires_at: {
          $ref: '$defs/timestamp',
        },
        single_use: {
          type: 'boolean',
        },
        max_redeems: {
          type: 'integer',
          minimum: 1,
          maximum: 1000,
        },
        redeem_count: {
          type: 'integer',
          minimum: 0,
        },
        label: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        password_hash: {
          type: ['string', 'null'],
          description: 'bcrypt hash, when the link is access-gated',
        },
        revoked_by: {
          type: ['string', 'null'],
        },
        revoked_at: {
          $ref: ['$defs/timestamp', 'null'],
        },
        product_id: {
          type: ['string', 'null'],
        },
        note: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
  },
};

/** Ottili files — per-company byte quota (PROPOSED) — canonical digest sha256:e2de11d2e0bb9719d9f7dbeb0d5444207a215049fa5c21ac36523e4bde60b8d9 */
export const FILES_QUOTA_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/files-quota/v2',
  title: 'Ottili files — per-company byte quota (PROPOSED)',
  description:
    'Blueprint chapters 30 and 43, workstream H. A company owns a byte budget the files index consults before it reserves an upload. The budget is a ceiling, not a target: an operator may raise it and a tenant may never exceed it, and the reserve step refuses rather than waiting for the store. Additive to the frozen baseline: every member here is new.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'quota'],
  properties: {
    schema_version: {
      const: 'ottili.files-quota/v2',
    },
    quota: {
      $ref: '#/$defs/quotaRecord',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    quotaState: {
      description:
        '`ok` is the only state a reserve step answers with; `hard` is the refusal the caller sees as `quota_exceeded`.',
      enum: ['ok', 'hard'],
    },
    quotaRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'company_id',
        'soft_limit_bytes',
        'hard_limit_bytes',
        'used_bytes',
        'state',
        'updated_at',
      ],
      properties: {
        company_id: {
          $ref: '#/$defs/id',
        },
        soft_limit_bytes: {
          type: 'integer',
          minimum: 0,
        },
        hard_limit_bytes: {
          type: 'integer',
          minimum: 0,
        },
        used_bytes: {
          type: 'integer',
          minimum: 0,
        },
        state: {
          $ref: '#/$defs/quotaState',
        },
        updated_at: {
          $ref: '$defs/timestamp',
        },
        overage_bytes: {
          type: 'integer',
          minimum: 0,
        },
      },
    },
  },
};

/** Ottili files — retention policy, legal hold and WORM storage class (PROPOSED) — canonical digest sha256:e31372e06da4424dd04796bf3f0444bb4b8ea2c0d7e805a02c09ef74f8d3696d */
export const FILES_RETENTION_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/files-retention/v2',
  title: 'Ottili files — retention policy, legal hold and WORM storage class (PROPOSED)',
  description:
    'Blueprint chapters 30, 43 and 7.4 (HQ v2), GoBD archive. A file may carry a retention policy that no mutation may shorten and a legal hold that no mutation may lift while the case is open. This schema owns the policy and hold shapes the files index stores; the bytes themselves are governed by `contract://platform/files/v2` and its `storage_class` WORM directive. Additive to the frozen baseline: every member here is new, and every field the index cannot yet populate is optional.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'retention'],
  properties: {
    schema_version: {
      const: 'ottili.files-retention/v2',
    },
    retention: {
      $ref: '#/$defs/retentionRecord',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    retentionClass: {
      description:
        'A WORM storage class. `worm_legal` is the GoBD archive class: bytes are written once and may not be read-modified or rewritten, and the object may not be deleted before the retention window elapses. `worm_hold` is the same byte guarantee for the period a legal hold is open. `standard` is the default and carries no WORM promise.',
      enum: ['standard', 'worm_legal', 'worm_hold'],
    },
    retentionPolicy: {
      type: 'object',
      additionalProperties: false,
      required: ['retention_class', 'retained_until'],
      properties: {
        retention_class: {
          $ref: '#/$defs/retentionClass',
        },
        retained_until: {
          $ref: '$defs/timestamp',
        },
        legal_basis: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        case_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
      },
    },
    legalHold: {
      type: 'object',
      additionalProperties: false,
      required: ['hold_id', 'company_id', 'file_id', 'case_id', 'placed_by', 'placed_at', 'active'],
      properties: {
        hold_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        file_id: {
          type: 'string',
        },
        case_id: {
          type: ['string', 'null'],
        },
        placed_by: {
          $ref: '#/$defs/id',
        },
        placed_at: {
          $ref: '$defs/timestamp',
        },
        released_by: {
          type: ['string', 'null'],
        },
        released_at: {
          $ref: ['$defs/timestamp', 'null'],
        },
        reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        active: {
          type: 'boolean',
        },
      },
    },
    retentionRecord: {
      type: 'object',
      additionalProperties: false,
      required: ['file_id', 'company_id', 'policy', 'holds', 'effective_retained_until'],
      properties: {
        file_id: {
          type: 'string',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        policy: {
          $ref: '#/$defs/retentionPolicy',
        },
        previous_policy: {
          type: ['$defs/retentionPolicy', 'null'],
        },
        holds: {
          type: 'array',
          items: {
            $ref: '#/$defs/legalHold',
          },
        },
        effective_retained_until: {
          $ref: '$defs/timestamp',
        },
        immutable: {
          type: 'boolean',
        },
      },
    },
  },
};

/** Ottili files SDK — durable byte backend contract (PROPOSED) — canonical digest sha256:90ea19f64f2ed3e0e09e9f8756a7c610c39df5db5e9b94536b176ad15de53dfc */
export const FILES_SDK_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/files-sdk/v2',
  title: 'Ottili files SDK — durable byte backend contract (PROPOSED)',
  description:
    'Blueprint chapters 30 and 43. The files SDK is the single surface the files service and every adapter import to talk to the object store. It is side-effect-free by construction (ch.13): every function takes a root and returns a value or throws a typed error, and nothing here opens a port or a network socket. Additive to the frozen baseline: every member here is new.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'backend'],
  properties: {
    schema_version: {
      const: 'ottili.files-sdk/v2',
    },
    backend: {
      $ref: '#/$defs/backendRecord',
    },
  },
  $defs: {
    storeKind: {
      description:
        'Which backend the deployment serves. `filesystem` is the durable on-disk backend this lane installs; `memory` is the dev escape hatch `--files-memory` that GAP-19 removes from the host path.',
      enum: ['filesystem', 'memory'],
    },
    backendRecord: {
      type: 'object',
      additionalProperties: false,
      required: ['store_kind', 'root', 'persistent', 'supports_worm', 'supports_retention'],
      properties: {
        store_kind: {
          $ref: '#/$defs/storeKind',
        },
        root: {
          type: 'string',
        },
        persistent: {
          type: 'boolean',
        },
        supports_worm: {
          type: 'boolean',
        },
        supports_retention: {
          type: 'boolean',
        },
        store_id: {
          type: ['string', 'null'],
        },
        read_only: {
          type: 'boolean',
        },
      },
    },
  },
};

/** Ottili files — metadata, versions, object lifecycle, upload sessions, scanning, access and retention — canonical digest sha256:23cb8686e14187580955ab0b777b545f3d83b21932fd4b8bd8bdd3205bb118ed */
export const FILES_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/files/v2',
  title:
    'Ottili files — metadata, versions, object lifecycle, upload sessions, scanning, access and retention',
  description:
    "Blueprint chapters 30 and 43. This promotes `contract://platform/files/v2` from an owner-hosted surface to a canonical schema. Four properties are structural rather than conventional. A file's bytes and a file's meaning are separate: this schema owns size, digest, media type, scan state and access, and has no member in which a product could record what the file is *for* — that belongs to the product's own contribution. An object reference is a port address, never a URL: the store is named and the key is opaque, so swapping S3 for a filesystem changes a driver and not a contract. A version is immutable once complete: the digest is part of the identity, so \"the same version with different bytes\" is unrepresentable. And a download is a grant with an expiry, a single subject and a nonce, so a signed URL that leaks is a leak of one use rather than of the file.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'file'],
  properties: {
    schema_version: {
      const: 'ottili.files/v2',
    },
    file: {
      $ref: '#/$defs/fileRecord',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    mediaType: {
      description:
        'The media type the platform *determined*, not the one the client claimed. `initiateUpload` carries a declared type and `completeUpload` carries the sniffed one; a mismatch is a refusal, because a client-supplied content type is the oldest way to get a script served as an image.',
      type: 'string',
      pattern: '^[a-z][a-z0-9!#$&^_.+-]{0,126}/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$',
    },
    objectRef: {
      description:
        'Where the bytes are, as a port address. The store id names a configured driver and the key is opaque to everything above the port — no code outside the store driver may parse it, because a key that is parsed becomes a schema the driver cannot change.',
      type: 'object',
      additionalProperties: false,
      required: ['store_id', 'key', 'byte_size'],
      properties: {
        store_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        key: {
          type: 'string',
          minLength: 1,
          maxLength: 1024,
        },
        byte_size: {
          type: 'integer',
          minimum: 0,
          maximum: 5497558138880,
        },
        storage_class: {
          enum: ['standard', 'infrequent', 'archive'],
        },
      },
    },
    scanState: {
      description:
        'The malware verdict, as a state machine rather than a boolean. `pending` is not `clean`: a file that has not been scanned may not be downloaded, and the difference between "scanned and clean" and "not scanned yet" is the whole control. `failed` means the scanner could not decide, which is also not clean.',
      enum: ['pending', 'scanning', 'clean', 'infected', 'failed', 'skipped'],
    },
    scanResult: {
      type: 'object',
      additionalProperties: false,
      required: ['state', 'scanner', 'scanner_version', 'decided_at'],
      properties: {
        state: {
          $ref: '#/$defs/scanState',
        },
        scanner: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        scanner_version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        decided_at: {
          $ref: '#/$defs/timestamp',
        },
        signature: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    uploadState: {
      description:
        'An upload is a session, not a request. `initiated` reserves an object key and a byte budget; `completed` is the only transition that creates a version, and it is idempotent on the digest. `aborted` and `expired` are terminal and never become `completed`.',
      enum: ['initiated', 'uploading', 'completed', 'aborted', 'expired'],
    },
    uploadSession: {
      type: 'object',
      additionalProperties: false,
      required: [
        'session_id',
        'file_id',
        'company_id',
        'state',
        'declared_media_type',
        'declared_byte_size',
        'object',
        'created_by',
        'created_at',
        'expires_at',
      ],
      properties: {
        session_id: {
          $ref: '#/$defs/id',
        },
        file_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        state: {
          $ref: '#/$defs/uploadState',
        },
        declared_media_type: {
          $ref: '#/$defs/mediaType',
        },
        declared_byte_size: {
          type: 'integer',
          minimum: 0,
          maximum: 5497558138880,
        },
        object: {
          $ref: '#/$defs/objectRef',
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
        completed_version: {
          type: ['string', 'null'],
        },
        abort_reason: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    fileVersion: {
      description:
        'One immutable set of bytes. `version` counts from 1 within a file and never changes meaning: the digest is part of the record, so re-uploading different bytes produces version n+1 rather than a different version n.',
      type: 'object',
      additionalProperties: false,
      required: [
        'version',
        'digest',
        'byte_size',
        'media_type',
        'object',
        'scan',
        'created_by',
        'created_at',
      ],
      properties: {
        version: {
          type: 'integer',
          minimum: 1,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        byte_size: {
          type: 'integer',
          minimum: 0,
          maximum: 5497558138880,
        },
        media_type: {
          $ref: '#/$defs/mediaType',
        },
        object: {
          $ref: '#/$defs/objectRef',
        },
        scan: {
          $ref: '#/$defs/scanResult',
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        quarantined_at: {
          type: ['string', 'null'],
        },
        released_at: {
          type: ['string', 'null'],
        },
      },
    },
    aclSubject: {
      description:
        'Who a grant is for. A grant names a subject *kind* explicitly, so "everyone in the company" cannot be written by leaving the subject empty — an absent subject is a validation error, not a wildcard.',
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'id'],
      properties: {
        kind: {
          enum: ['actor', 'company', 'role', 'product', 'service'],
        },
        id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
      },
    },
    aclGrant: {
      type: 'object',
      additionalProperties: false,
      required: ['subject', 'permissions', 'granted_by', 'granted_at'],
      properties: {
        subject: {
          $ref: '#/$defs/aclSubject',
        },
        permissions: {
          type: 'array',
          minItems: 1,
          maxItems: 6,
          uniqueItems: true,
          items: {
            enum: ['read', 'download', 'write', 'delete', 'share', 'administer'],
          },
        },
        granted_by: {
          $ref: '#/$defs/id',
        },
        granted_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          type: ['string', 'null'],
        },
      },
    },
    relation: {
      description:
        "What the file is attached to, named by the product that attached it. The platform stores the pointer and never interprets it: `subject_type` is an opaque product string, which is exactly the line that keeps HQ's meaning of an invoice PDF out of the files service.",
      type: 'object',
      additionalProperties: false,
      required: ['product_id', 'subject_type', 'subject_id', 'relation', 'created_at'],
      properties: {
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        subject_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        relation: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    previewState: {
      enum: ['none', 'pending', 'ready', 'unsupported', 'failed'],
    },
    preview: {
      type: 'object',
      additionalProperties: false,
      required: ['state'],
      properties: {
        state: {
          $ref: '#/$defs/previewState',
        },
        media_type: {
          type: ['string', 'null'],
        },
        object: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/objectRef',
            },
          ],
        },
        width: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 16384,
        },
        height: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 16384,
        },
        generated_at: {
          type: ['string', 'null'],
        },
      },
    },
    retention: {
      description:
        'How long the file is kept and what stops it being deleted. A legal hold is a separate member from the retention policy on purpose: a hold must survive a policy change, and expressing it as "retention until the year 9999" is how holds get silently lifted by a bulk edit.',
      type: 'object',
      additionalProperties: false,
      required: ['policy', 'legal_hold'],
      properties: {
        policy: {
          type: 'object',
          additionalProperties: false,
          required: ['mode'],
          properties: {
            mode: {
              enum: ['indefinite', 'days_after_creation', 'days_after_last_access'],
            },
            days: {
              type: ['integer', 'null'],
              minimum: 1,
              maximum: 36525,
            },
            delete_at: {
              type: ['string', 'null'],
            },
          },
        },
        legal_hold: {
          type: 'object',
          additionalProperties: false,
          required: ['held'],
          properties: {
            held: {
              type: 'boolean',
            },
            case_id: {
              type: ['string', 'null'],
              maxLength: 128,
            },
            placed_by: {
              type: ['string', 'null'],
            },
            placed_at: {
              type: ['string', 'null'],
            },
            reason: {
              type: ['string', 'null'],
              maxLength: 512,
            },
          },
        },
      },
    },
    fileState: {
      description:
        '`quarantined` is reachable from `available` and back, because a scanner can change its mind when its signatures update. `deleted` is soft and `purged` is not: a purged record keeps its identity and its audit trail and has no object behind it.',
      enum: ['draft', 'available', 'quarantined', 'deleted', 'purged'],
    },
    fileRecord: {
      type: 'object',
      additionalProperties: false,
      required: [
        'file_id',
        'company_id',
        'state',
        'name',
        'current_version',
        'versions',
        'acl',
        'relations',
        'preview',
        'retention',
        'created_by',
        'created_at',
        'updated_at',
        'revision',
      ],
      properties: {
        file_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        state: {
          $ref: '#/$defs/fileState',
        },
        name: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
        current_version: {
          type: ['integer', 'null'],
          minimum: 1,
        },
        versions: {
          type: 'array',
          minItems: 0,
          maxItems: 1000,
          items: {
            $ref: '#/$defs/fileVersion',
          },
        },
        acl: {
          type: 'array',
          minItems: 0,
          maxItems: 256,
          items: {
            $ref: '#/$defs/aclGrant',
          },
        },
        relations: {
          type: 'array',
          minItems: 0,
          maxItems: 256,
          items: {
            $ref: '#/$defs/relation',
          },
        },
        preview: {
          $ref: '#/$defs/preview',
        },
        retention: {
          $ref: '#/$defs/retention',
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
        deleted_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    downloadGrant: {
      description:
        'A signed download, as a record of what was granted rather than a URL. The nonce makes it single-use, the subject binds it to one actor and the version binds it to specific bytes — a grant issued for version 3 does not serve version 4 after an upload. Everything a verifier needs is here; the URL is an encoding of it, not the authority.',
      type: 'object',
      additionalProperties: false,
      required: [
        'grant_id',
        'file_id',
        'company_id',
        'version',
        'subject_id',
        'nonce',
        'issued_at',
        'expires_at',
        'single_use',
        'digest',
      ],
      properties: {
        grant_id: {
          $ref: '#/$defs/id',
        },
        file_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        version: {
          type: 'integer',
          minimum: 1,
        },
        subject_id: {
          $ref: '#/$defs/id',
        },
        nonce: {
          type: 'string',
          pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        issued_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
        single_use: {
          type: 'boolean',
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        redeemed_at: {
          type: ['string', 'null'],
        },
      },
    },
    contribution: {
      description:
        'The product contribution API: how a product declares which of its subjects may carry files, and under which constraints. The platform enforces the constraints and never learns what the subject means.',
      type: 'object',
      additionalProperties: false,
      required: ['product_id', 'subject_type', 'max_versions', 'allowed_media_types', 'owner'],
      properties: {
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        max_versions: {
          type: 'integer',
          minimum: 1,
          maximum: 1000,
        },
        max_byte_size: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 5497558138880,
        },
        allowed_media_types: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 128,
          },
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        retention_default: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/retention',
            },
          ],
        },
      },
    },
  },
};

/** Ottili flows — immutable definitions, typed nodes and ports, run state machine, schedules and compensation — canonical digest sha256:dd3ee09b95fdd8a0b6700fe0cb544d9513fe2a23931243363f716deae3783b75 */
export const FLOWS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/flows/v2',
  title:
    'Ottili flows — immutable definitions, typed nodes and ports, run state machine, schedules and compensation',
  description:
    "Blueprint chapters 37 and 38. This promotes `contract://platform/flows/v2` from an owner-hosted surface to a canonical schema. A definition is immutable once published: editing produces a new version, and a run records the version it started on, so a run's behaviour cannot change under it while it is paused waiting for an approval. Ports are typed and connections are checked against the types, which is what turns a broken flow into a publish-time refusal instead of a runtime crash three nodes in. Credentials appear only as connection references — the wire format has no member a token could be written into, which is the specific defect this replaces. And compensation is declared per node rather than inferred: a step that cannot be undone says so, and the engine refuses to plan a rollback that would silently skip it.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'definition'],
  properties: {
    schema_version: {
      const: 'ottili.flows/v2',
    },
    definition: {
      $ref: '#/$defs/flowDefinition',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    nodeKey: {
      type: 'string',
      pattern: '^[a-z][a-z0-9_-]{0,63}$',
    },
    portName: {
      type: 'string',
      pattern: '^[a-z][a-z0-9_]{0,31}$',
    },
    portType: {
      description:
        'The type vocabulary connections are checked against. `json` is the escape hatch and is deliberately unpleasant to use: connecting a `json` port to a typed one is allowed in one direction only, so a flow cannot lose its typing by accident in the middle.',
      enum: [
        'string',
        'integer',
        'number',
        'boolean',
        'json',
        'file_ref',
        'record_ref',
        'secret_ref',
        'list',
        'void',
      ],
    },
    port: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'type', 'required'],
      properties: {
        name: {
          $ref: '#/$defs/portName',
        },
        type: {
          $ref: '#/$defs/portType',
        },
        item_type: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/portType',
            },
          ],
        },
        required: {
          type: 'boolean',
        },
        title_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
      },
    },
    nodeKind: {
      description:
        'What a node fundamentally does, which is what the engine needs to schedule it. `action` calls the Action mechanism, so a flow node cannot invent a permission model of its own; `approval` suspends the run; `product` is a node a product registered through the node SDK and whose body the platform never reads.',
      enum: [
        'trigger',
        'action',
        'condition',
        'loop',
        'wait',
        'approval',
        'compensation',
        'product',
        'terminal',
      ],
    },
    compensation: {
      description:
        'How a completed node is undone. `none` is a valid, explicit answer: a step that sent an email cannot be un-sent, and saying so is what lets the engine tell an operator that a rollback will be partial instead of pretending it was clean. A `product_handler` compensation needs a target: a `handler_key` for a node the deployment wired in-process, or an `endpoint_path` for a node the Platform reaches over HTTP. Either one alone is a compensation hook with nowhere to go, so a declaration naming neither is refused at registration rather than discovered during a rollback.',
      type: 'object',
      additionalProperties: false,
      required: ['strategy'],
      properties: {
        strategy: {
          enum: ['none', 'action', 'product_handler', 'manual'],
        },
        action_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        handler_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        endpoint_path: {
          description:
            "The path on the product's own base URL that receives the undo call, for a `product_handler` reached over HTTP. A relative path, never an absolute URL: an absolute one would be a second egress target that nothing validated at registration.",
          type: ['string', 'null'],
          maxLength: 256,
        },
        secret_ref: {
          description:
            'Where the HMAC key for the compensation call is held, by reference and never by value. The Platform resolves it through the secret authority; a registration carrying the key itself would put a credential in a row every company can read.',
          type: ['string', 'null'],
          maxLength: 160,
        },
        note_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
      },
    },
    executionTarget: {
      description:
        "Where a registered node's work actually happens. The Platform schedules it and never interprets it, so this is the one member that says which of two very different machines runs the body. `product_endpoint` is a signed HTTPS call to a host the product owns. `worker_queue` is a durable job the product's own worker leases under the Platform's fence @@ the same lease, the same fence and the same retry budget as any other job, so the Platform has exactly one claim protocol rather than a second one invented for flow nodes.",
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: {
          enum: ['product_endpoint', 'worker_queue'],
        },
        url: {
          description:
            "Absolute https URL of the product's handler, for `product_endpoint`. Checked against the deployment's egress allowlist at registration *and* at every call, because an allowlist validated once is a configuration that was true when it was read.",
          type: ['string', 'null'],
          maxLength: 512,
        },
        method: {
          description:
            'The HTTP method the Platform uses. Never a safe method: a node has an effect. `null` on a `worker_queue` target, where no HTTP call happens — the stored target names every member so a read never leaves a consumer inferring which members are meaningful from which are missing.',
          enum: ['POST', 'PUT', null],
        },
        secret_ref: {
          description:
            'The per-product HMAC secret, by reference. Every call is signed with it and the product verifies the signature itself; a body a product trusts because it arrived over TLS alone is a body anybody who can reach the network can produce.',
          type: ['string', 'null'],
          maxLength: 160,
        },
        job_type: {
          description:
            'The registered job type a product worker leases, for `worker_queue`. It names code the product wrote, so it must itself be a registered type rather than a free string a caller supplies.',
          type: ['string', 'null'],
          maxLength: 160,
        },
        queue: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        lease_seconds: {
          type: ['integer', 'null'],
          minimum: 5,
          maximum: 3600,
        },
        max_attempts: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 32,
        },
      },
    },
    retryPolicy: {
      type: 'object',
      additionalProperties: false,
      required: ['max_attempts', 'backoff', 'initial_delay_seconds'],
      properties: {
        max_attempts: {
          type: 'integer',
          minimum: 1,
          maximum: 32,
        },
        backoff: {
          enum: ['none', 'fixed', 'exponential'],
        },
        initial_delay_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 3600,
        },
        max_delay_seconds: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 86400,
        },
        retry_on: {
          type: 'array',
          minItems: 0,
          maxItems: 16,
          uniqueItems: true,
          items: {
            enum: [
              'timeout',
              'dependency_unavailable',
              'dependency_degraded',
              'rate_limited',
              'conflict',
            ],
          },
        },
      },
    },
    nodeDefinition: {
      type: 'object',
      additionalProperties: false,
      required: ['key', 'kind', 'type_id', 'inputs', 'outputs', 'compensation'],
      properties: {
        key: {
          $ref: '#/$defs/nodeKey',
        },
        kind: {
          $ref: '#/$defs/nodeKind',
        },
        type_id: {
          description:
            'Which registered node type this is an instance of. The registration owns the port shape and the permission; the instance owns only its configuration and its wiring.',
          type: 'string',
          pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,4}$',
          maxLength: 128,
        },
        title_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        inputs: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          items: {
            $ref: '#/$defs/port',
          },
        },
        outputs: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          items: {
            $ref: '#/$defs/port',
          },
        },
        config: {
          description:
            'Node configuration, as declared literals only. Every value is a scalar; a credential belongs in `connection_ref` and there is no member here it could be written into instead.',
          type: 'array',
          minItems: 0,
          maxItems: 64,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['name', 'value'],
            properties: {
              name: {
                $ref: '#/$defs/portName',
              },
              value: {
                type: ['boolean', 'integer', 'number', 'string', 'null'],
              },
            },
          },
        },
        connection_ref: {
          description:
            'The integration connection this node uses, by id. Never a credential: the engine resolves the connection through `platform.integrations`, which resolves the secret through `platform.security`, and neither value passes through a flow record.',
          type: ['string', 'null'],
        },
        retry: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/retryPolicy',
            },
          ],
        },
        timeout_seconds: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 86400,
        },
        compensation: {
          $ref: '#/$defs/compensation',
        },
        position: {
          description:
            'The visual editor contract: a position the editor owns and the engine ignores. Kept in the definition so a layout survives an export and re-import rather than being reconstructed by a layout algorithm that moves everything.',
          oneOf: [
            {
              type: 'null',
            },
            {
              type: 'object',
              additionalProperties: false,
              required: ['x', 'y'],
              properties: {
                x: {
                  type: 'integer',
                  minimum: -100000,
                  maximum: 100000,
                },
                y: {
                  type: 'integer',
                  minimum: -100000,
                  maximum: 100000,
                },
              },
            },
          ],
        },
      },
    },
    connection: {
      type: 'object',
      additionalProperties: false,
      required: ['from_node', 'from_port', 'to_node', 'to_port'],
      properties: {
        from_node: {
          $ref: '#/$defs/nodeKey',
        },
        from_port: {
          $ref: '#/$defs/portName',
        },
        to_node: {
          $ref: '#/$defs/nodeKey',
        },
        to_port: {
          $ref: '#/$defs/portName',
        },
        condition_value: {
          type: ['string', 'null'],
          maxLength: 64,
        },
      },
    },
    schedule: {
      description:
        'When a flow starts by itself. `cron` is a five-field expression with an explicit time zone, because a schedule without one drifts twice a year and nobody notices until an invoice run happens at the wrong hour.',
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'enabled'],
      properties: {
        kind: {
          enum: ['manual', 'cron', 'interval', 'event'],
        },
        enabled: {
          type: 'boolean',
        },
        cron: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        timezone: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        interval_seconds: {
          type: ['integer', 'null'],
          minimum: 60,
          maximum: 31536000,
        },
        event_type: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        max_concurrent_runs: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
        },
      },
    },
    flowDefinition: {
      description:
        'One immutable version. `content_digest` covers the nodes, the connections and the schedule; publishing the same content twice yields the same digest and is idempotent.',
      type: 'object',
      additionalProperties: false,
      required: [
        'flow_id',
        'version',
        'company_id',
        'owner',
        'name',
        'state',
        'nodes',
        'connections',
        'schedule',
        'created_by',
        'created_at',
        'content_digest',
        'revision',
      ],
      properties: {
        flow_id: {
          $ref: '#/$defs/id',
        },
        version: {
          type: 'integer',
          minimum: 1,
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        product_id: {
          type: ['string', 'null'],
          maxLength: 32,
        },
        name: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        state: {
          enum: ['draft', 'published', 'archived'],
        },
        nodes: {
          type: 'array',
          minItems: 1,
          maxItems: 512,
          items: {
            $ref: '#/$defs/nodeDefinition',
          },
        },
        connections: {
          type: 'array',
          minItems: 0,
          maxItems: 1024,
          items: {
            $ref: '#/$defs/connection',
          },
        },
        schedule: {
          $ref: '#/$defs/schedule',
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        published_at: {
          type: ['string', 'null'],
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    runState: {
      description:
        'The run state machine. `suspended` is the approval pause and is distinct from `waiting`, which is a timer: an operator looking at a stuck flow needs to know whether it is waiting for a person or for a clock. `compensating` is a first-class state because a rollback can itself fail, and hiding that inside `failed` loses the difference between "it broke" and "it broke and the undo also broke".',
      enum: [
        'pending',
        'running',
        'waiting',
        'suspended',
        'compensating',
        'succeeded',
        'failed',
        'cancelled',
        'timed_out',
      ],
    },
    nodeRunState: {
      enum: [
        'pending',
        'running',
        'succeeded',
        'failed',
        'skipped',
        'compensated',
        'compensation_failed',
        'cancelled',
        'timed_out',
      ],
    },
    nodeRun: {
      type: 'object',
      additionalProperties: false,
      required: ['node_key', 'state', 'attempt', 'started_at'],
      properties: {
        node_key: {
          $ref: '#/$defs/nodeKey',
        },
        state: {
          $ref: '#/$defs/nodeRunState',
        },
        attempt: {
          type: 'integer',
          minimum: 0,
          maximum: 32,
        },
        started_at: {
          $ref: '#/$defs/timestamp',
        },
        finished_at: {
          type: ['string', 'null'],
        },
        output_digest: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/digest',
            },
          ],
        },
        approval_request_id: {
          type: ['string', 'null'],
        },
        action_receipt_id: {
          type: ['string', 'null'],
        },
        reason_code: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        error_detail: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
      },
    },
    flowRun: {
      type: 'object',
      additionalProperties: false,
      required: [
        'run_id',
        'flow_id',
        'flow_version',
        'company_id',
        'state',
        'trigger',
        'started_by',
        'started_at',
        'node_runs',
        'idempotency_key',
        'revision',
      ],
      properties: {
        run_id: {
          $ref: '#/$defs/id',
        },
        flow_id: {
          $ref: '#/$defs/id',
        },
        flow_version: {
          description:
            "Pinned at start. A run that read the current version at each step would change behaviour under an editor's hands, which is exactly what makes a suspended run dangerous.",
          type: 'integer',
          minimum: 1,
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        state: {
          $ref: '#/$defs/runState',
        },
        trigger: {
          enum: ['manual', 'schedule', 'event', 'api', 'replay'],
        },
        started_by: {
          $ref: '#/$defs/id',
        },
        started_at: {
          $ref: '#/$defs/timestamp',
        },
        finished_at: {
          type: ['string', 'null'],
        },
        node_runs: {
          type: 'array',
          minItems: 0,
          maxItems: 4096,
          items: {
            $ref: '#/$defs/nodeRun',
          },
        },
        idempotency_key: {
          description:
            'One key, one run. A retried trigger with the same key returns the existing run rather than starting a second, which is what stops a webhook redelivery from paying an invoice twice.',
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        replay_of: {
          type: ['string', 'null'],
        },
        deadline_at: {
          description: 'The moment the run is ended as timed out, or null when its flow sets none.',
          type: ['string', 'null'],
        },
        cancel_reason: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    nodeTypeRegistration: {
      description:
        "The node SDK's contract: how a product registers a node the platform will schedule but never interpret. The permission is required — a node that runs with the flow owner's ambient authority is how a low-privileged flow author reaches a high-privileged effect. The members outside `required` are optional for a node the deployment wired in-process, which has a handler in this process rather than a target on the network, and mandatory for a node a product publisher registered, whose `execution_target` is the only thing that says who runs it.",
      type: 'object',
      additionalProperties: false,
      required: [
        'type_id',
        'owner',
        'kind',
        'inputs',
        'outputs',
        'policy_action',
        'compensation',
        'revision',
      ],
      properties: {
        type_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        product_id: {
          type: ['string', 'null'],
          maxLength: 32,
        },
        kind: {
          $ref: '#/$defs/nodeKind',
        },
        title_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        inputs: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          items: {
            $ref: '#/$defs/port',
          },
        },
        outputs: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          items: {
            $ref: '#/$defs/port',
          },
        },
        policy_action: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        required_scopes: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
        requires_connection_provider: {
          type: ['string', 'null'],
          maxLength: 48,
        },
        compensation: {
          $ref: '#/$defs/compensation',
        },
        version: {
          description:
            "The publisher's own version of this node type, as semver. Distinct from `revision`, which is the Platform's derived content revision: two publishers may ship the same version, and one publisher changing only its schema changes only the revision.",
          type: ['string', 'null'],
          maxLength: 64,
        },
        input_schema: {
          description:
            "JSON Schema the values arriving on the node's input ports must satisfy, checked before the handler is called. A port list says which wires exist; this says what may travel on them.",
          type: ['object', 'null'],
        },
        output_schema: {
          description:
            "JSON Schema the handler's outputs must satisfy, checked before they reach the next node. Checked here as well as against the declared ports, because a port may be `json`.",
          type: ['object', 'null'],
        },
        timeout_seconds: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 86400,
        },
        retry: {
          description:
            'The default retry policy for every instance of this type. A node instance may narrow it and may never widen it: a type that is safe to retry three times is not thereby safe to retry thirty.',
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/retryPolicy',
            },
          ],
        },
        requires_idempotency: {
          description:
            "Whether the handler applies a side effect and so must dedupe on the step's idempotency key. Required to be `true` for any target reached over the network, because a redelivery across a process boundary is the normal case there rather than the exception.",
          type: ['boolean', 'null'],
        },
        execution_target: {
          description:
            'Where the work runs. `null` means the deployment wired a handler in-process, which is true of every Platform-owned node and false of every product-published one.',
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/executionTarget',
            },
          ],
        },
        entitlement: {
          description:
            'The product a company must hold for this node type to be usable by its runs. Checked at registration and again per node, so a company that loses the product mid-run stops being able to run the node rather than quietly finishing the run it started.',
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['product_id'],
          properties: {
            product_id: {
              type: 'string',
              maxLength: 64,
            },
            entitlement_key: {
              type: ['string', 'null'],
              maxLength: 128,
            },
          },
        },
        node_type_namespace: {
          description:
            "The claimed root of this type's namespace. Held once per product at platform level rather than per company, for the reason `services/policy` claims a permission namespace the same way: a vocabulary scoped by company lets one tenant become a second authority over a name every other tenant's flows also use.",
          type: ['string', 'null'],
          maxLength: 64,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    validationFinding: {
      type: 'object',
      additionalProperties: false,
      required: ['code', 'detail'],
      properties: {
        code: {
          enum: [
            'unknown_node_type',
            'port_missing',
            'port_type_mismatch',
            'required_input_unconnected',
            'unknown_node_reference',
            'cycle_detected',
            'no_trigger',
            'multiple_triggers',
            'credential_in_config',
            'connection_provider_mismatch',
            'compensation_undeclared',
            'schedule_invalid',
            'permission_missing',
          ],
        },
        node_key: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        port_name: {
          type: ['string', 'null'],
          maxLength: 32,
        },
        detail: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
      },
    },
  },
};

/** Ottili Foundation conformance evidence — accessibility, visual, bundle and renderer measurements — canonical digest sha256:7285a9f5c779ea781f49b8df664c79a1d6901bd22903ba0029f19a32b23bc403 */
export const FOUNDATION_CONFORMANCE_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-tests/v2',
  title:
    'Ottili Foundation conformance evidence — accessibility, visual, bundle and renderer measurements',
  description:
    'Blueprint chapters 47-50 and 58. This promotes `contract://platform/foundation-tests/v2` from an owner-hosted surface to a canonical schema so that an accessibility, visual or performance claim is a measurement with an environment attached rather than a sentence in a report. Four rules are structural. First, an accessibility result names the engine, its version and how many rules actually ran: a run over zero rules is not a pass, and the schema makes the count mandatory so the gate can refuse it. Second, a visual baseline binds the environment it was captured in — browser build, viewport, device pixel ratio, colour scheme and font stack — because a screenshot compared across two environments measures the environment. Third, a bundle measurement states whether it came from a production build; a development bundle under budget proves nothing about what ships. Fourth, a renderer spike carries `MEASURED`, `NOT_RUN` or `BLOCKED` with a reason, and an unmeasured platform is never reported as a pass.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'run'],
  properties: {
    schema_version: {
      const: 'ottili.foundation.conformance/v2',
    },
    run: {
      $ref: '#/$defs/conformanceRun',
    },
  },
  $defs: {
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    measurementState: {
      description:
        'The same three-valued vocabulary the transport spike uses. Absence of a measurement is recorded, never omitted, because an omitted platform reads as a platform that passed.',
      enum: ['MEASURED', 'NOT_RUN', 'BLOCKED'],
    },
    browserEnvironment: {
      description:
        'Everything that can move a pixel. Two screenshots are only comparable when every member of this record is equal, and the comparison says so rather than assuming it.',
      type: 'object',
      additionalProperties: false,
      required: [
        'engine',
        'engine_version',
        'platform',
        'viewport_width',
        'viewport_height',
        'device_pixel_ratio',
        'color_scheme',
        'reduced_motion',
        'font_stack_digest',
      ],
      properties: {
        engine: {
          enum: ['chromium', 'firefox', 'webkit'],
        },
        engine_version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        platform: {
          enum: ['linux-x86_64', 'linux-arm64', 'darwin-arm64', 'darwin-x86_64', 'win32-x86_64'],
        },
        viewport_width: {
          type: 'integer',
          minimum: 240,
          maximum: 4096,
        },
        viewport_height: {
          type: 'integer',
          minimum: 320,
          maximum: 4096,
        },
        device_pixel_ratio: {
          type: 'number',
          minimum: 1,
          maximum: 4,
        },
        color_scheme: {
          enum: ['light', 'dark'],
        },
        reduced_motion: {
          type: 'boolean',
        },
        font_stack_digest: {
          description:
            'Digest over the fonts the page is allowed to use. A baseline captured with a different font stack is a different baseline, and this is what makes that detectable instead of mysterious.',
          $ref: '#/$defs/digest',
        },
      },
    },
    axeViolation: {
      type: 'object',
      additionalProperties: false,
      required: ['rule_id', 'impact', 'nodes', 'help'],
      properties: {
        rule_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]*$',
        },
        impact: {
          enum: ['minor', 'moderate', 'serious', 'critical'],
        },
        nodes: {
          type: 'integer',
          minimum: 1,
        },
        help: {
          type: 'string',
          minLength: 3,
          maxLength: 400,
        },
      },
    },
    accessibilityResult: {
      type: 'object',
      additionalProperties: false,
      required: [
        'fixture_id',
        'engine',
        'engine_version',
        'rules_run',
        'violations',
        'incomplete',
        'environment',
      ],
      properties: {
        fixture_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        engine: {
          const: 'axe-core',
        },
        engine_version: {
          type: 'string',
          minLength: 1,
          maxLength: 32,
        },
        rules_run: {
          description:
            'How many rules the engine actually evaluated. Zero is a failure of the harness, not a clean page.',
          type: 'integer',
          minimum: 0,
        },
        violations: {
          type: 'array',
          maxItems: 200,
          items: {
            $ref: '#/$defs/axeViolation',
          },
        },
        incomplete: {
          description:
            'Checks the engine could not decide. Counted rather than discarded: an undecided contrast check on a gradient is not a pass.',
          type: 'integer',
          minimum: 0,
        },
        environment: {
          $ref: '#/$defs/browserEnvironment',
        },
      },
    },
    keyboardStep: {
      type: 'object',
      additionalProperties: false,
      required: ['chord', 'expected_focus', 'actual_focus'],
      properties: {
        chord: {
          type: 'string',
          minLength: 1,
          maxLength: 40,
        },
        expected_focus: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
        },
        actual_focus: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
        },
      },
    },
    keyboardTrace: {
      description:
        'A recorded keyboard journey through one fixture. `restored_to` is separate from the last step because escape must return focus to what opened the surface, and a trace that only recorded the last focused element could not tell a restore from a reset.',
      type: 'object',
      additionalProperties: false,
      required: ['fixture_id', 'steps', 'trapped', 'restored_to'],
      properties: {
        fixture_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        steps: {
          type: 'array',
          minItems: 1,
          maxItems: 200,
          items: {
            $ref: '#/$defs/keyboardStep',
          },
        },
        trapped: {
          type: 'boolean',
        },
        restored_to: {
          type: ['string', 'null'],
          maxLength: 200,
        },
      },
    },
    visualBaseline: {
      type: 'object',
      additionalProperties: false,
      required: ['fixture_id', 'image_digest', 'width', 'height', 'environment', 'approved_at'],
      properties: {
        fixture_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        image_digest: {
          $ref: '#/$defs/digest',
        },
        width: {
          type: 'integer',
          minimum: 1,
        },
        height: {
          type: 'integer',
          minimum: 1,
        },
        environment: {
          $ref: '#/$defs/browserEnvironment',
        },
        approved_at: {
          $ref: '#/$defs/timestamp',
        },
        approved_note: {
          description:
            'Why this baseline is what the product should look like. A baseline accepted with no note is a baseline nobody reviewed.',
          type: 'string',
          minLength: 3,
          maxLength: 400,
        },
      },
    },
    visualComparison: {
      type: 'object',
      additionalProperties: false,
      required: [
        'fixture_id',
        'baseline_digest',
        'candidate_digest',
        'differing_pixels',
        'total_pixels',
        'verdict',
      ],
      properties: {
        fixture_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        baseline_digest: {
          $ref: '#/$defs/digest',
        },
        candidate_digest: {
          $ref: '#/$defs/digest',
        },
        differing_pixels: {
          type: 'integer',
          minimum: 0,
        },
        total_pixels: {
          type: 'integer',
          minimum: 1,
        },
        verdict: {
          description:
            '`identical` is the only passing verdict for a deterministic renderer. `changed` requires a reviewed baseline change; `environment_mismatch` means the two captures are not comparable and no verdict about the code is available.',
          enum: ['identical', 'changed', 'environment_mismatch'],
        },
      },
    },
    bundleMeasurement: {
      type: 'object',
      additionalProperties: false,
      required: [
        'entry',
        'production_build',
        'raw_bytes',
        'gzip_bytes',
        'budget_gzip_bytes',
        'verdict',
      ],
      properties: {
        entry: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
        },
        production_build: {
          type: 'boolean',
        },
        raw_bytes: {
          type: 'integer',
          minimum: 0,
        },
        gzip_bytes: {
          type: 'integer',
          minimum: 0,
        },
        budget_gzip_bytes: {
          type: 'integer',
          minimum: 1,
        },
        verdict: {
          enum: ['within_budget', 'over_budget', 'not_measured'],
        },
      },
    },
    renderBudget: {
      description:
        'A rendering measurement over a large data set. `rows_rendered` next to `rows_total` is what proves virtualisation: a grid that renders all ten thousand rows has not virtualised anything, however fast it was.',
      type: 'object',
      additionalProperties: false,
      required: [
        'fixture_id',
        'rows_total',
        'rows_rendered',
        'first_paint_ms',
        'scroll_frame_p95_ms',
        'budget_ms',
        'verdict',
      ],
      properties: {
        fixture_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        rows_total: {
          type: 'integer',
          minimum: 1,
        },
        rows_rendered: {
          type: 'integer',
          minimum: 0,
        },
        first_paint_ms: {
          type: 'number',
          minimum: 0,
        },
        scroll_frame_p95_ms: {
          type: 'number',
          minimum: 0,
        },
        budget_ms: {
          type: 'number',
          minimum: 1,
        },
        verdict: {
          enum: ['within_budget', 'over_budget', 'not_measured'],
        },
      },
    },
    tuiEnvironment: {
      type: 'object',
      additionalProperties: false,
      required: ['platform', 'kernel', 'terminal', 'columns', 'rows', 'renderer_revision'],
      properties: {
        platform: {
          enum: ['linux-x86_64', 'linux-arm64', 'darwin-arm64', 'darwin-x86_64', 'win32-x86_64'],
        },
        kernel: {
          type: 'string',
          minLength: 1,
          maxLength: 120,
        },
        terminal: {
          type: 'string',
          minLength: 1,
          maxLength: 120,
        },
        columns: {
          type: 'integer',
          minimum: 20,
          maximum: 400,
        },
        rows: {
          type: 'integer',
          minimum: 5,
          maximum: 200,
        },
        renderer_revision: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
      },
    },
    latencyDistribution: {
      type: 'object',
      additionalProperties: false,
      required: ['samples', 'p50_ms', 'p95_ms', 'p99_ms', 'max_ms'],
      properties: {
        samples: {
          type: 'integer',
          minimum: 0,
        },
        p50_ms: {
          type: 'number',
          minimum: 0,
        },
        p95_ms: {
          type: 'number',
          minimum: 0,
        },
        p99_ms: {
          type: 'number',
          minimum: 0,
        },
        max_ms: {
          type: 'number',
          minimum: 0,
        },
      },
    },
    tuiMeasurement: {
      description:
        'One terminal renderer measurement. The raw sample file and the script that reduced it are both digest-bound, so the numbers can be recomputed rather than believed.',
      type: 'object',
      additionalProperties: false,
      required: [
        'measurement_id',
        'state',
        'environment',
        'input_latency',
        'stream_lines',
        'stream_duration_ms',
        'backpressure_drops',
        'cancellation_honoured',
        'resize_correct',
        'unicode_correct',
        'raw_data_digest',
        'analysis_script_digest',
      ],
      properties: {
        measurement_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        state: {
          $ref: '#/$defs/measurementState',
        },
        environment: {
          $ref: '#/$defs/tuiEnvironment',
        },
        input_latency: {
          $ref: '#/$defs/latencyDistribution',
        },
        stream_lines: {
          type: 'integer',
          minimum: 0,
        },
        stream_duration_ms: {
          type: 'number',
          minimum: 0,
        },
        backpressure_drops: {
          description:
            'Lines the renderer dropped rather than buffered without bound. Zero drops with an unbounded buffer is not a better result, it is an unmeasured memory profile — the harness records the buffer ceiling alongside.',
          type: 'integer',
          minimum: 0,
        },
        buffer_ceiling_lines: {
          type: 'integer',
          minimum: 0,
        },
        cancellation_honoured: {
          type: 'boolean',
        },
        resize_correct: {
          type: 'boolean',
        },
        unicode_correct: {
          type: 'boolean',
        },
        raw_data_digest: {
          $ref: '#/$defs/digest',
        },
        analysis_script_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    rendererSpike: {
      type: 'object',
      additionalProperties: false,
      required: ['platform', 'state', 'reason'],
      properties: {
        platform: {
          enum: ['linux-x86_64', 'linux-arm64', 'darwin-arm64', 'darwin-x86_64', 'win32-x86_64'],
        },
        state: {
          $ref: '#/$defs/measurementState',
        },
        reason: {
          type: 'string',
          minLength: 3,
          maxLength: 400,
        },
        measurement_id: {
          type: ['string', 'null'],
          maxLength: 80,
        },
      },
    },
    conformanceRun: {
      type: 'object',
      additionalProperties: false,
      required: [
        'run_id',
        'produced_at',
        'package_version',
        'accessibility',
        'keyboard',
        'visual',
        'bundles',
        'render',
        'renderer_spikes',
      ],
      properties: {
        run_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9._-]*$',
        },
        produced_at: {
          $ref: '#/$defs/timestamp',
        },
        package_version: {
          type: 'string',
          pattern: '^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9a-z.]+)?$',
        },
        accessibility: {
          type: 'array',
          minItems: 1,
          maxItems: 2000,
          items: {
            $ref: '#/$defs/accessibilityResult',
          },
        },
        keyboard: {
          type: 'array',
          minItems: 1,
          maxItems: 500,
          items: {
            $ref: '#/$defs/keyboardTrace',
          },
        },
        visual: {
          type: 'array',
          minItems: 1,
          maxItems: 2000,
          items: {
            $ref: '#/$defs/visualComparison',
          },
        },
        bundles: {
          type: 'array',
          minItems: 1,
          maxItems: 100,
          items: {
            $ref: '#/$defs/bundleMeasurement',
          },
        },
        render: {
          type: 'array',
          minItems: 1,
          maxItems: 100,
          items: {
            $ref: '#/$defs/renderBudget',
          },
        },
        renderer_spikes: {
          type: 'array',
          minItems: 1,
          maxItems: 20,
          items: {
            $ref: '#/$defs/rendererSpike',
          },
        },
        tui_measurements: {
          type: 'array',
          maxItems: 20,
          items: {
            $ref: '#/$defs/tuiMeasurement',
          },
        },
      },
    },
  },
};

/** Ottili Foundation customization draft, preview, publication and rollback — canonical digest sha256:2b12bb2031e06b2953ed12694a0696421fbe69c9ce35551bbda0e9d3c21652b3 */
export const FOUNDATION_CUSTOMIZATION_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-core-customization/v2',
  title: 'Ottili Foundation customization draft, preview, publication and rollback',
  description:
    "Blueprint chapters 22 and 46. This promotes `contract://platform/foundation-core-customization/v2` from an owner-hosted surface to a canonical schema so that a tenant's branding is a reviewable, reversible document rather than a settings row. Four rules are structural. First, an override may only name a re-seedable ramp or an allowlisted layout slot: a customization that could reach a semantic colour role, a component's state list or its actions would be a permission change wearing a brand, and chapter 22 says appearance is never permission. Second, a publication carries the validation verdict that admitted it, and that verdict must be a pass — a published record with a failing or absent accessibility verdict is unrepresentable, so no code path can publish around the floor. Third, every publication names the revision it supersedes, which is what makes rollback a restore of a known state rather than an edit that happens to undo one. Fourth, and separately from all three: the entries a person needs in order to hold the platform to account are named in the contract and may not be taken away by a customization. Chapter 50 permits navigation labels and order and forbids hiding legal and security UI; the four codes `navigation_item_hidden`, `navigation_item_duplicated`, `required_topbar_slot_removed` and `topbar_slot_unknown` are how that prohibition is enforced, and they are blocking like every other finding because a guardrail that the thing it guards may switch off is not a guardrail.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'record'],
  properties: {
    schema_version: {
      const: 'ottili.foundation.customization/v2',
    },
    record: {
      $ref: '#/$defs/customizationRecord',
    },
  },
  $defs: {
    companyId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    actorId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10,26}$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    srgbHex: {
      type: 'string',
      pattern: '^#[0-9a-f]{6}$',
    },
    seedOverride: {
      description:
        'A re-seeded ramp. The ramp must be one the design catalogue marks `reseedable`; the validator that admits a draft checks that, because the schema can only require the shape.',
      type: 'object',
      additionalProperties: false,
      required: ['ramp', 'seed_srgb'],
      properties: {
        ramp: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*$',
        },
        seed_srgb: {
          $ref: '#/$defs/srgbHex',
        },
      },
    },
    layoutOverride: {
      description:
        'An allowlisted layout choice. The slot vocabulary is closed here rather than open with a validator, because an open vocabulary would let a future caller write `component_states` into a layout override and have it stored before anything rejected it. `navigation_order` and `topbar_slots` are the two slots whose value is a selection rather than a setting, and therefore the two a customization could use to take something away. Both are validated as closed sets rather than as preferences: naming fewer entries than the platform published is a removal, and removal is what chapter 50 forbids.',
      type: 'object',
      additionalProperties: false,
      required: ['slot', 'value'],
      properties: {
        slot: {
          enum: [
            'navigation_variant',
            'navigation_order',
            'topbar_slots',
            'home_pattern',
            'density_default',
            'logo_url',
            'wordmark_key',
            'favicon_url',
            'support_url',
            'footer_links',
          ],
        },
        value: {
          type: 'string',
          minLength: 1,
          maxLength: 2048,
        },
      },
    },
    customizationDraft: {
      type: 'object',
      additionalProperties: false,
      required: [
        'draft_id',
        'company_id',
        'base_revision',
        'theme_id',
        'seeds',
        'layout',
        'created_by',
        'created_at',
        'content_digest',
      ],
      properties: {
        draft_id: {
          $ref: '#/$defs/revision',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        base_revision: {
          description:
            'The published revision this draft was started from. A draft whose base is no longer current is a conflict, not a silent overwrite.',
          $ref: '#/$defs/revision',
        },
        theme_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,32}$',
        },
        seeds: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/seedOverride',
          },
        },
        layout: {
          type: 'array',
          maxItems: 16,
          items: {
            $ref: '#/$defs/layoutOverride',
          },
        },
        created_by: {
          $ref: '#/$defs/actorId',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    validationFinding: {
      type: 'object',
      additionalProperties: false,
      required: ['code', 'severity', 'detail'],
      properties: {
        code: {
          enum: [
            'ramp_not_reseedable',
            'ramp_unknown',
            'seed_unparseable',
            'contrast_below_floor',
            'focus_ring_indistinguishable',
            'layout_slot_unknown',
            'layout_value_rejected',
            'navigation_item_introduced',
            'navigation_item_hidden',
            'navigation_item_duplicated',
            'required_topbar_slot_removed',
            'topbar_slot_unknown',
            'base_revision_stale',
            'theme_unknown',
            'url_scheme_rejected',
            'message_key_unknown',
          ],
        },
        severity: {
          description:
            '`blocking` refuses the publication. There is no `warning` that a caller may override: an accessibility floor that a caller can wave through is not a floor.',
          enum: ['blocking'],
        },
        detail: {
          type: 'string',
          minLength: 3,
          maxLength: 400,
        },
        measured_ratio: {
          type: ['number', 'null'],
          minimum: 0,
          maximum: 21,
        },
        required_ratio: {
          type: ['number', 'null'],
          minimum: 1,
          maximum: 21,
        },
      },
    },
    validationVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['draft_digest', 'verdict', 'findings', 'checked_pairs', 'checked_at'],
      properties: {
        draft_digest: {
          $ref: '#/$defs/digest',
        },
        verdict: {
          enum: ['pass', 'fail'],
        },
        findings: {
          type: 'array',
          maxItems: 100,
          items: {
            $ref: '#/$defs/validationFinding',
          },
        },
        checked_pairs: {
          description:
            'How many colour pairs the contrast floor was measured over. A verdict with zero measured pairs is a verdict that measured nothing, and the gate refuses it.',
          type: 'integer',
          minimum: 0,
        },
        checked_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    previewRecord: {
      description:
        'A rendered but unpublished draft. Bound to one company and one actor and given an expiry, because a preview link that outlives its review is an unreviewed publication with extra steps.',
      type: 'object',
      additionalProperties: false,
      required: [
        'preview_id',
        'draft_id',
        'company_id',
        'actor_id',
        'draft_digest',
        'issued_at',
        'expires_at',
      ],
      properties: {
        preview_id: {
          $ref: '#/$defs/revision',
        },
        draft_id: {
          $ref: '#/$defs/revision',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        actor_id: {
          $ref: '#/$defs/actorId',
        },
        draft_digest: {
          $ref: '#/$defs/digest',
        },
        issued_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    publication: {
      type: 'object',
      additionalProperties: false,
      required: [
        'revision',
        'company_id',
        'draft_id',
        'supersedes',
        'validation',
        'published_by',
        'published_at',
        'content_digest',
      ],
      properties: {
        revision: {
          $ref: '#/$defs/revision',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        draft_id: {
          $ref: '#/$defs/revision',
        },
        supersedes: {
          description:
            'The revision this one replaces. `null` only for the first publication a company ever makes.',
          type: ['string', 'null'],
          pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10,26}$',
        },
        validation: {
          $ref: '#/$defs/passingVerdict',
        },
        published_by: {
          $ref: '#/$defs/actorId',
        },
        published_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    passingVerdict: {
      description:
        'A validation verdict narrowed to `pass`. Publication references this profile rather than the open verdict, so a failing verdict cannot be attached to a publication at all.',
      allOf: [
        {
          $ref: '#/$defs/validationVerdict',
        },
        {
          type: 'object',
          required: ['verdict'],
          properties: {
            verdict: {
              const: 'pass',
            },
          },
        },
      ],
    },
    rollback: {
      type: 'object',
      additionalProperties: false,
      required: [
        'rollback_id',
        'company_id',
        'from_revision',
        'to_revision',
        'reason',
        'performed_by',
        'performed_at',
      ],
      properties: {
        rollback_id: {
          $ref: '#/$defs/revision',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        from_revision: {
          $ref: '#/$defs/revision',
        },
        to_revision: {
          description:
            'A revision that was published before. Rollback restores; it never synthesises a state nobody reviewed.',
          $ref: '#/$defs/revision',
        },
        reason: {
          enum: [
            'operator_request',
            'accessibility_regression',
            'brand_error',
            'incident',
            'legal_request',
          ],
        },
        performed_by: {
          $ref: '#/$defs/actorId',
        },
        performed_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    customizationRecord: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'current_revision', 'publications'],
      properties: {
        company_id: {
          $ref: '#/$defs/companyId',
        },
        current_revision: {
          $ref: '#/$defs/revision',
        },
        drafts: {
          type: 'array',
          maxItems: 50,
          items: {
            $ref: '#/$defs/customizationDraft',
          },
        },
        previews: {
          type: 'array',
          maxItems: 50,
          items: {
            $ref: '#/$defs/previewRecord',
          },
        },
        publications: {
          type: 'array',
          minItems: 1,
          maxItems: 200,
          items: {
            $ref: '#/$defs/publication',
          },
        },
        rollbacks: {
          type: 'array',
          maxItems: 200,
          items: {
            $ref: '#/$defs/rollback',
          },
        },
      },
    },
  },
};

/** Ottili signed degraded-navigation snapshot — canonical digest sha256:45c40d6ca4d4aa5ca416b08651c40ed6144b113cd62b57c08d506906dccc4ded */
export const FOUNDATION_DEGRADED_NAVIGATION_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-degraded-navigation/v1',
  title: 'Ottili signed degraded-navigation snapshot',
  description:
    'Blueprint chapter 25. A deliberately different and much narrower contract than the bootstrap read model, because it is the one Foundation artifact that survives on a device after the authority that produced it became unreachable. The payload is an allowlist, not a filter: it can express a product label, a static route, a navigation label key, a help or status link, the last release identifier and a banner message key, and it has no member in which a permission, an entitlement, an action, a token, an actor profile, a preference, a realtime endpoint or any resource data could be placed. `additionalProperties` is false at every level, so a field added by a future server is refused rather than carried. The binding names the actor by hash and the company and product by id, so a snapshot minted for one actor, company or product is arithmetically foreign to any other. `expires_at` is bounded to fifteen minutes after `issued_at` by the verifier, and an expired, foreign, unknown-key, revoked-key or unverifiable snapshot produces the normal unavailable state — never a permissive fallback.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'binding', 'payload', 'signature'],
  properties: {
    schema_version: {
      const: 'ottili.foundation.degraded-navigation/v1',
    },
    binding: {
      $ref: '#/$defs/binding',
    },
    payload: {
      $ref: '#/$defs/payload',
    },
    signature: {
      $ref: '#/$defs/signature',
    },
  },
  $defs: {
    canonicalId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    dottedId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    messageKey: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
      maxLength: 200,
    },
    keyId: {
      description:
        'Names the signing key. Rotation publishes a new id while the previous one stays in the verification set for an overlap window, so a snapshot minted seconds before a rotation still verifies and a snapshot minted with a retired key does not.',
      type: 'string',
      pattern: '^fdn-[0-9]{4}-[0-9]{2}-[a-z0-9]{8}$',
    },
    binding: {
      description:
        'The signed binding. `actor_subject_hash` rather than the subject id: the snapshot sits in device storage, and a stored file that names the person it belongs to is a worse artifact than one that can only be checked against a person you already have. The verifier recomputes the hash from the live session and compares.',
      type: 'object',
      additionalProperties: false,
      required: [
        'actor_subject_hash',
        'company_id',
        'product_id',
        'issued_at',
        'expires_at',
        'key_id',
        'registry_revision',
        'payload_digest',
      ],
      properties: {
        actor_subject_hash: {
          $ref: '#/$defs/digest',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/dottedId',
        },
        issued_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        key_id: {
          $ref: '#/$defs/keyId',
        },
        registry_revision: {
          $ref: '#/$defs/revision',
        },
        payload_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    payload: {
      description:
        'Everything a shell may show while it has no authority to ask. Chapter 25 enumerates the permitted content and this object is that enumeration made structural.',
      type: 'object',
      additionalProperties: false,
      required: ['product_label_key', 'navigation', 'banner_key', 'release_id'],
      properties: {
        product_label_key: {
          $ref: '#/$defs/messageKey',
        },
        product_icon: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        navigation: {
          type: 'array',
          maxItems: 128,
          items: {
            $ref: '#/$defs/degradedNavigationEntry',
          },
        },
        help_url: {
          type: ['string', 'null'],
          pattern: "^https://[A-Za-z0-9._~:/?#@!$&'()*+,;=%-]+$",
          maxLength: 2048,
        },
        status_url: {
          type: ['string', 'null'],
          pattern: "^https://[A-Za-z0-9._~:/?#@!$&'()*+,;=%-]+$",
          maxLength: 2048,
        },
        banner_key: {
          $ref: '#/$defs/messageKey',
        },
        release_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
      },
    },
    degradedNavigationEntry: {
      description:
        'A static route id and a label key. There is no `required_permissions` member on purpose: while the snapshot is active every permission-sensitive route is disabled anyway, and a permission list in an offline artifact is a permission list an attacker can read at leisure.',
      type: 'object',
      additionalProperties: false,
      required: ['id', 'label_key', 'route'],
      properties: {
        id: {
          $ref: '#/$defs/dottedId',
        },
        label_key: {
          $ref: '#/$defs/messageKey',
        },
        route: {
          type: 'string',
          pattern: '^/[A-Za-z0-9._~/-]*$',
          maxLength: 512,
        },
        icon: {
          type: ['string', 'null'],
          maxLength: 64,
        },
      },
    },
    signature: {
      type: 'object',
      additionalProperties: false,
      required: ['algorithm', 'value'],
      properties: {
        algorithm: {
          const: 'hmac-sha256',
        },
        value: {
          type: 'string',
          pattern: '^[A-Za-z0-9_-]{43}$',
        },
      },
    },
    verificationKey: {
      description:
        'One entry of the published verification set. `state` is what makes revocation expressible: a revoked key stays in the set so a snapshot signed with it is rejected for the stated reason instead of failing as an unknown key, which a client cannot distinguish from a rotation it has not yet seen.',
      type: 'object',
      additionalProperties: false,
      required: ['key_id', 'state', 'not_before', 'not_after'],
      properties: {
        key_id: {
          $ref: '#/$defs/keyId',
        },
        state: {
          enum: ['active', 'verify_only', 'revoked'],
        },
        not_before: {
          type: 'string',
          format: 'date-time',
        },
        not_after: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    verificationSet: {
      description:
        "The pinned trust root's published key set, with its own revision so a client can tell a set it has not refreshed from a set that genuinely has not changed.",
      type: 'object',
      additionalProperties: false,
      required: ['schema_version', 'revision', 'keys'],
      properties: {
        schema_version: {
          const: 'ottili.foundation.degraded-keys/v1',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        keys: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          items: {
            $ref: '#/$defs/verificationKey',
          },
        },
      },
    },
  },
};

/** Ottili Foundation message catalogue: keys, locales, fallback and missing-key reporting — canonical digest sha256:a61ddbc205c79f28c9e218fd3cc6ed90c60599cf70f50ca22b12efd55f537266 */
export const FOUNDATION_MESSAGE_CATALOGUE_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-message-catalogue/v1',
  title: 'Ottili Foundation message catalogue: keys, locales, fallback and missing-key reporting',
  description:
    "PROPOSED-GAP-34. The translations surface v2 never shipped. Two rules are structural. First, a catalogue entry is a key plus a map of locale to ICU message; it never carries a rendered string, because a rendered string is product copy and Foundation carries none. Second, the consumer reports missing keys rather than failing closed on a first render: a shell that cannot render a label silently is a shell that teaches the operator their locale is broken, while a shell that renders the key and reports it is a shell that ships translations as they land. Resolution order and pseudo-locale support are declared here so every product agrees on what 'fallback to en' means.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'revision', 'catalogue'],
  properties: {
    schema_version: {
      const: 'ottili.foundation.message-catalogue/v1',
    },
    revision: {
      $ref: '#/$defs/revision',
    },
    generated_at: {
      type: 'string',
      format: 'date-time',
    },
    supported_locales: {
      type: 'array',
      minItems: 1,
      maxItems: 16,
      items: {
        type: 'string',
        minLength: 2,
        maxLength: 8,
      },
    },
    pseudo_locales: {
      type: 'array',
      maxItems: 8,
      items: {
        type: 'string',
        minLength: 2,
        maxLength: 8,
      },
    },
    catalogue: {
      type: 'array',
      maxItems: 4096,
      items: {
        $ref: '#/$defs/catalogueEntry',
      },
    },
  },
  $defs: {
    messageKey: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
      maxLength: 200,
    },
    revision: {
      type: 'string',
      pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10,26}$',
    },
    locale: {
      type: 'string',
      pattern: '^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2}|-[0-9]{3})?$',
    },
    icuMessage: {
      description:
        'ICU MessageFormat 1.6.6. No nested plural/select beyond depth 2; the validator rejects unbalanced braces rather than evaluating them.',
      type: 'string',
      minLength: 1,
      maxLength: 2048,
    },
    catalogueEntry: {
      type: 'object',
      additionalProperties: false,
      required: ['key', 'messages', 'owner'],
      properties: {
        key: {
          $ref: '#/$defs/messageKey',
        },
        messages: {
          type: 'object',
          minProperties: 1,
          maxProperties: 16,
          additionalProperties: {
            $ref: '#/$defs/icuMessage',
          },
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
          maxLength: 64,
        },
        updated_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
  },
};

/** Ottili Foundation design tokens, themes, component and pattern semantics — canonical digest sha256:dca8fbf7ab4f26bf5cdb6b09bfc244f4d7194cd371372869c0b5ac22901ffdf9 */
export const FOUNDATION_SURFACE_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-surface/v2',
  title: 'Ottili Foundation design tokens, themes, component and pattern semantics',
  description:
    'Blueprint chapters 14-15, 19-24 and 40-50. This promotes `contract://platform/foundation-surface/v2` from an owner-hosted surface to a canonical schema, so that the design system is a document a renderer reads rather than a folder of components a renderer imitates. Four rules are structural rather than advisory. First, a semantic colour role resolves to a ramp step, never to a literal: a white-label tenant re-seeds one ramp, and a role that carries its own hex is a role the tenant cannot re-brand. Second, an interactive component declares its role, its accessible name source and its key bindings — a component whose keyboard contract is only in prose is a component whose keyboard contract is untested. Third, the state list is closed and every component that can fail declares which of those states it renders; chapter 36 forbids replacing all errors with a blank screen, and that is enforceable only if there is something specific to render instead. Fourth, a categorical data-visualisation palette must name a non-colour encoding alongside every colour, because colour alone is not a channel every reader has.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'catalogue'],
  properties: {
    schema_version: {
      const: 'ottili.foundation.surface/v2',
    },
    catalogue: {
      $ref: '#/$defs/surfaceCatalogue',
    },
  },
  $defs: {
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    revision: {
      description:
        'Crockford base32 without I, L, O and U, so a revision cannot be misread aloud or retyped into a different one.',
      type: 'string',
      pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10,26}$',
    },
    messageKey: {
      description:
        "A key into the message catalogue. Foundation carries no product copy: a visible string in a component descriptor would be product copy in the design system, which chapter 57 and this prompt's no-go list both forbid.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
    },
    tokenName: {
      description:
        'Dotted, lower case, ending in a leaf. The first segment is the token family, so a stylesheet generator can emit one custom property per token without a second naming table.',
      type: 'string',
      pattern:
        '^(color|space|radius|elevation|motion|focus|zindex|type|dataviz|status)\\.[a-z0-9]+([.-][a-z0-9]+)*$',
    },
    rampName: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*$',
    },
    rampStep: {
      description:
        'A reference into a palette ramp, never a literal colour. This is the white-label seam: re-seeding `brand` re-colours every role that points into it, and a role that carried its own hex would silently survive the re-seed.',
      type: 'string',
      pattern: '^ramp\\.[a-z][a-z0-9]*\\.(0|25|50|100|200|300|400|500|600|700|800|900|950|1000)$',
    },
    srgbHex: {
      type: 'string',
      pattern: '^#[0-9a-f]{6}$',
    },
    paletteRamp: {
      description:
        'One hue as a full set of steps. Steps are literal sRGB because a ramp is where colour actually lives; everything above it is a reference.',
      type: 'object',
      additionalProperties: false,
      required: ['name', 'role', 'steps'],
      properties: {
        name: {
          $ref: '#/$defs/rampName',
        },
        role: {
          description:
            'Why the ramp exists. `brand` and `accent` are re-seedable by a tenant; the rest are not, because re-seeding `danger` to a calm green is a safety change dressed as a brand change.',
          enum: [
            'brand',
            'accent',
            'neutral',
            'success',
            'warning',
            'danger',
            'informative',
            'dataviz',
          ],
        },
        reseedable: {
          type: 'boolean',
        },
        steps: {
          type: 'array',
          minItems: 6,
          maxItems: 14,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['step', 'srgb'],
            properties: {
              step: {
                type: 'integer',
                minimum: 0,
                maximum: 1000,
              },
              srgb: {
                $ref: '#/$defs/srgbHex',
              },
            },
          },
        },
      },
    },
    colorRole: {
      description:
        'A semantic colour with one value per mode. Both modes are required: a role defined only for light is a role that renders as an inherited surprise in dark.',
      type: 'object',
      additionalProperties: false,
      required: ['token', 'light', 'dark', 'purpose'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        light: {
          $ref: '#/$defs/rampStep',
        },
        dark: {
          $ref: '#/$defs/rampStep',
        },
        purpose: {
          enum: ['surface', 'text', 'border', 'fill', 'overlay', 'focus'],
        },
        contrast_pair: {
          description:
            'The role this one must be legible against. Present on every text and border role; the contrast gate measures the pair rather than trusting the palette.',
          type: ['string', 'null'],
        },
        min_contrast: {
          description:
            'WCAG 2.2 minimum for the pair. 4.5 for body text, 3.0 for large text and for non-text boundaries such as focus rings and input borders.',
          type: ['number', 'null'],
          minimum: 1,
          maximum: 21,
        },
      },
    },
    typeRole: {
      type: 'object',
      additionalProperties: false,
      required: ['token', 'size_px', 'line_height_px', 'weight'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        size_px: {
          type: 'number',
          minimum: 10,
          maximum: 72,
        },
        line_height_px: {
          type: 'number',
          minimum: 12,
          maximum: 96,
        },
        weight: {
          type: 'integer',
          minimum: 300,
          maximum: 800,
        },
        tracking_milli_em: {
          description:
            'Letter spacing in thousandths of an em. Integers, because the canonical digest is taken over RFC 8785 JSON and a fractional literal there is a formatting choice pretending to be a value.',
          type: ['integer', 'null'],
          minimum: -100,
          maximum: 200,
        },
      },
    },
    dimensionRole: {
      description:
        'Spacing, radius and any other length. `per_density` carries the compact/comfortable/spacious triple, because density is a layout change and a single number cannot express one.',
      type: 'object',
      additionalProperties: false,
      required: ['token', 'per_density'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        per_density: {
          type: 'object',
          additionalProperties: false,
          required: ['compact', 'comfortable', 'spacious'],
          properties: {
            compact: {
              type: 'number',
              minimum: 0,
              maximum: 256,
            },
            comfortable: {
              type: 'number',
              minimum: 0,
              maximum: 256,
            },
            spacious: {
              type: 'number',
              minimum: 0,
              maximum: 256,
            },
          },
        },
      },
    },
    elevationRole: {
      type: 'object',
      additionalProperties: false,
      required: ['token', 'level', 'shadow_light', 'shadow_dark'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        level: {
          type: 'integer',
          minimum: 0,
          maximum: 5,
        },
        shadow_light: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
        },
        shadow_dark: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
        },
      },
    },
    motionRole: {
      description:
        'A duration and its reduced-motion policy. The policy is required: a motion token with no stated behaviour under `prefers-reduced-motion` is a token that will animate for the person who asked it not to.',
      type: 'object',
      additionalProperties: false,
      required: ['token', 'duration_ms', 'easing', 'reduced_motion'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        duration_ms: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
        },
        easing: {
          enum: ['linear', 'standard', 'decelerate', 'accelerate'],
        },
        reduced_motion: {
          description:
            '`disable` removes the transition entirely; `shorten` clamps it to the instant threshold; `keep` is only legitimate for a non-moving change such as a colour cross-fade, and must state why.',
          enum: ['disable', 'shorten', 'keep'],
        },
        keep_reason: {
          type: ['string', 'null'],
          maxLength: 300,
        },
      },
    },
    focusRole: {
      type: 'object',
      additionalProperties: false,
      required: ['token', 'width_px', 'offset_px', 'style'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        width_px: {
          description:
            'WCAG 2.2 focus appearance wants a perimeter at least two device pixels thick.',
          type: 'number',
          minimum: 2,
          maximum: 6,
        },
        offset_px: {
          type: 'number',
          minimum: 0,
          maximum: 6,
        },
        style: {
          enum: ['solid', 'double'],
        },
      },
    },
    layerRole: {
      type: 'object',
      additionalProperties: false,
      required: ['token', 'index', 'traps_focus'],
      properties: {
        token: {
          $ref: '#/$defs/tokenName',
        },
        index: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
        },
        traps_focus: {
          description:
            'Whether a surface on this layer takes focus captive. Two layers that both trap focus and can be open at once are a keyboard dead end, and the gate refuses that combination rather than documenting it.',
          type: 'boolean',
        },
      },
    },
    datavizSeries: {
      description:
        'One categorical series slot. The non-colour encoding is required: chapter 44 and the visualisation sheet both say colour alone must not carry meaning, and a palette that only lists hues has already broken that rule.',
      type: 'object',
      additionalProperties: false,
      required: ['index', 'color', 'dash_pattern', 'marker'],
      properties: {
        index: {
          type: 'integer',
          minimum: 0,
          maximum: 11,
        },
        color: {
          $ref: '#/$defs/rampStep',
        },
        dash_pattern: {
          enum: ['solid', 'dashed', 'dotted', 'dash-dot', 'long-dash'],
        },
        marker: {
          enum: ['circle', 'square', 'triangle', 'diamond', 'cross', 'plus'],
        },
      },
    },
    statusRole: {
      description:
        'The status vocabulary the record surfaces share. Intent is separate from colour so the terminal renderer, which has no ramps, still reads the same severity.',
      type: 'object',
      additionalProperties: false,
      required: ['status', 'intent', 'label_key'],
      properties: {
        status: {
          enum: [
            'healthy',
            'warning',
            'critical',
            'informative',
            'neutral',
            'disabled',
            'pending',
            'approved',
            'rejected',
            'overdue',
            'draft',
            'paused',
            'running',
            'queued',
            'scheduled',
            'cancelled',
            'succeeded',
            'failed',
          ],
        },
        intent: {
          enum: ['neutral', 'informative', 'success', 'warning', 'danger'],
        },
        label_key: {
          $ref: '#/$defs/messageKey',
        },
      },
    },
    tokenSet: {
      type: 'object',
      additionalProperties: false,
      required: [
        'ramps',
        'colors',
        'type',
        'space',
        'radius',
        'elevation',
        'motion',
        'focus',
        'layers',
        'dataviz',
        'status',
      ],
      properties: {
        ramps: {
          type: 'array',
          minItems: 5,
          maxItems: 24,
          items: {
            $ref: '#/$defs/paletteRamp',
          },
        },
        colors: {
          type: 'array',
          minItems: 12,
          maxItems: 200,
          items: {
            $ref: '#/$defs/colorRole',
          },
        },
        type: {
          type: 'array',
          minItems: 6,
          maxItems: 40,
          items: {
            $ref: '#/$defs/typeRole',
          },
        },
        space: {
          type: 'array',
          minItems: 6,
          maxItems: 40,
          items: {
            $ref: '#/$defs/dimensionRole',
          },
        },
        radius: {
          type: 'array',
          minItems: 4,
          maxItems: 20,
          items: {
            $ref: '#/$defs/dimensionRole',
          },
        },
        elevation: {
          type: 'array',
          minItems: 3,
          maxItems: 12,
          items: {
            $ref: '#/$defs/elevationRole',
          },
        },
        motion: {
          type: 'array',
          minItems: 3,
          maxItems: 24,
          items: {
            $ref: '#/$defs/motionRole',
          },
        },
        focus: {
          type: 'array',
          minItems: 1,
          maxItems: 6,
          items: {
            $ref: '#/$defs/focusRole',
          },
        },
        layers: {
          type: 'array',
          minItems: 4,
          maxItems: 20,
          items: {
            $ref: '#/$defs/layerRole',
          },
        },
        dataviz: {
          type: 'array',
          minItems: 6,
          maxItems: 12,
          items: {
            $ref: '#/$defs/datavizSeries',
          },
        },
        status: {
          type: 'array',
          minItems: 8,
          maxItems: 32,
          items: {
            $ref: '#/$defs/statusRole',
          },
        },
      },
    },
    themeDescriptor: {
      description:
        "A product theme. It names ramp seeds and nothing else — a theme that could redefine a component's states or actions would be a permission boundary wearing a brand, which chapter 22 and `foundation-core/customization` both refuse.",
      type: 'object',
      additionalProperties: false,
      required: ['theme_id', 'title_key', 'seeds', 'supports'],
      properties: {
        theme_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,32}$',
        },
        title_key: {
          $ref: '#/$defs/messageKey',
        },
        seeds: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['ramp', 'seed_srgb'],
            properties: {
              ramp: {
                $ref: '#/$defs/rampName',
              },
              seed_srgb: {
                $ref: '#/$defs/srgbHex',
              },
            },
          },
        },
        supports: {
          type: 'object',
          additionalProperties: false,
          required: ['modes', 'densities', 'contrast'],
          properties: {
            modes: {
              type: 'array',
              minItems: 2,
              maxItems: 2,
              items: {
                enum: ['light', 'dark'],
              },
            },
            densities: {
              type: 'array',
              minItems: 1,
              maxItems: 3,
              items: {
                enum: ['compact', 'comfortable', 'spacious'],
              },
            },
            contrast: {
              type: 'array',
              minItems: 1,
              maxItems: 2,
              items: {
                enum: ['standard', 'high'],
              },
            },
          },
        },
        logo_url: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    keyBinding: {
      description:
        'One key and what it does. `chord` is the physical key with modifiers; `action` is the semantic name both renderers implement, so the terminal is not asked to honour a mouse-shaped contract.',
      type: 'object',
      additionalProperties: false,
      required: ['chord', 'action', 'when'],
      properties: {
        chord: {
          type: 'string',
          pattern:
            '^(Ctrl\\+|Alt\\+|Shift\\+|Meta\\+)*(F[1-9]|F1[0-2]|[A-Za-z0-9]|Enter|Escape|Tab|Space|Home|End|PageUp|PageDown|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Backspace|Delete|Slash|Comma|Period)$',
        },
        action: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_]*$',
        },
        when: {
          description:
            'The condition under which the binding is live. `always` is rare and suspicious: a grid that swallows ArrowDown when focus is inside a cell editor has taken a key it does not own.',
          enum: ['always', 'focus_within', 'focus_on_trigger', 'focus_on_item', 'open', 'editing'],
        },
      },
    },
    componentDescriptor: {
      type: 'object',
      additionalProperties: false,
      required: [
        'component_id',
        'family',
        'renderers',
        'states',
        'accessibility',
        'slots',
        'since',
      ],
      properties: {
        component_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)+$',
        },
        family: {
          enum: [
            'frame',
            'navigation',
            'form',
            'action',
            'data',
            'overlay',
            'feedback',
            'state',
            'flow',
            'stream',
            'visualisation',
            'collaboration',
          ],
        },
        renderers: {
          description:
            'Which renderers implement this component. A DOM-only component is legitimate; claiming terminal support without a terminal implementation is not, and the conformance run compares this list against what each package actually exports.',
          type: 'array',
          minItems: 1,
          maxItems: 2,
          items: {
            enum: ['dom', 'tui'],
          },
        },
        states: {
          description:
            'The subset of the closed state vocabulary this component renders. This enum is the single authority for the state names: `@ottili/foundation-contracts/renderer` derives its `FeatureStateName` from it rather than repeating it, because two lists of states are two lists that drift, and the drift shows up as a state the renderer knows and the catalogue does not. `ready` is always present; a component that fetches must also list `loading` and `failed`.',
          type: 'array',
          minItems: 1,
          maxItems: 17,
          items: {
            enum: [
              'ready',
              'loading',
              'empty',
              'partial',
              'stale',
              'offline',
              'permission_denied',
              'entitlement_locked',
              'approval_pending',
              'rate_limited',
              'maintenance',
              'degraded',
              'contract_mismatch',
              'conflict',
              'read_only',
              'failed',
            ],
          },
        },
        accessibility: {
          type: 'object',
          additionalProperties: false,
          required: ['role', 'name_source', 'interactive', 'keyboard'],
          properties: {
            role: {
              description:
                'The ARIA or native role. `none` is only for a purely presentational wrapper, and such a component may not be interactive.',
              type: 'string',
              pattern: '^[a-z]+( [a-z]+)*$',
            },
            name_source: {
              description:
                'Where the accessible name comes from. `content` means the visible text is the name; `label_key` means the descriptor names a catalogue key; `caller` means the consumer must pass one, and the conformance run asserts the component refuses to render without it.',
              enum: ['content', 'label_key', 'caller', 'none'],
            },
            label_key: {
              type: ['string', 'null'],
              pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
            },
            interactive: {
              type: 'boolean',
            },
            keyboard: {
              type: 'array',
              maxItems: 24,
              items: {
                $ref: '#/$defs/keyBinding',
              },
            },
            focus_management: {
              description:
                '`trap` captures focus until dismissal and must restore it to the trigger; `roving` moves one tabstop across a set; `contained` keeps focus inside without trapping; `none` adds nothing.',
              enum: ['none', 'roving', 'contained', 'trap'],
            },
          },
        },
        slots: {
          type: 'array',
          maxItems: 16,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['name', 'required'],
            properties: {
              name: {
                type: 'string',
                pattern: '^[a-z][a-z0-9_]*$',
              },
              required: {
                type: 'boolean',
              },
              accepts: {
                type: ['string', 'null'],
                maxLength: 120,
              },
            },
          },
        },
        actions: {
          description:
            'Semantic actions the component can emit. Named here so a composition can be assembled from the catalogue without reading a screenshot.',
          type: 'array',
          maxItems: 16,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]*$',
          },
        },
        evidence_images: {
          description:
            "Which supplied image the component's grammar was read from. Empty means the component exists for a reason the images do not show, and the source map must say which.",
          type: 'array',
          maxItems: 12,
          items: {
            type: 'string',
            maxLength: 64,
          },
        },
        since: {
          type: 'string',
          pattern: '^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9a-z.]+)?$',
        },
      },
    },
    patternDescriptor: {
      description:
        'A composition of components with a named intent. Patterns are how a caller assembles a page without pixel coordinates: the pattern says which components, in which order, carrying which states.',
      type: 'object',
      additionalProperties: false,
      required: ['pattern_id', 'title_key', 'components', 'states', 'evidence_images'],
      properties: {
        pattern_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)+$',
        },
        title_key: {
          $ref: '#/$defs/messageKey',
        },
        components: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)+$',
          },
        },
        states: {
          type: 'array',
          minItems: 1,
          maxItems: 16,
          items: {
            type: 'string',
            pattern: '^[a-z_]+$',
          },
        },
        evidence_images: {
          type: 'array',
          maxItems: 12,
          items: {
            type: 'string',
            maxLength: 64,
          },
        },
      },
    },
    surfaceCatalogue: {
      type: 'object',
      additionalProperties: false,
      required: ['owner', 'revision', 'tokens', 'themes', 'components', 'patterns'],
      properties: {
        owner: {
          $ref: '#/$defs/ownerId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        tokens: {
          $ref: '#/$defs/tokenSet',
        },
        themes: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          items: {
            $ref: '#/$defs/themeDescriptor',
          },
        },
        components: {
          type: 'array',
          minItems: 1,
          maxItems: 300,
          items: {
            $ref: '#/$defs/componentDescriptor',
          },
        },
        patterns: {
          type: 'array',
          minItems: 1,
          maxItems: 100,
          items: {
            $ref: '#/$defs/patternDescriptor',
          },
        },
        source_digest: {
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
  },
};

/** Ottili Foundation bootstrap read model, preferences wire format and realtime binding — canonical digest sha256:fe72e259be31f8e617a04c78bf71a1f1ac274e0927ee92033b98472ae68aefa1 */
export const FOUNDATION_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation/v2',
  title: 'Ottili Foundation bootstrap read model, preferences wire format and realtime binding',
  description:
    'Blueprint chapters 25 to 28 and workstreams D1/F. One authenticated, company-scoped read model, aggregated read-only from the Registry, Auth, Company, Policy and Settings authorities. Every field is server-derived: nothing in this shape may be reconstructed from local storage, a query parameter or a client-writable cookie, and no consumer may treat `permissions` or `entitlements` as anything but a rendering hint over a backend decision that is taken again at execution time. The preference block is the explicit wire format. `O@5af72b13:packages/foundation/runtime/src/client.ts` mapped it with `String(wire.locale ?? "en")` and `Number(wire.ui_scale ?? 100)` and returned `(payload as { data: T }).data` without validating anything, so a truncated or wrong 2xx body became a well-formed object carrying invented values; here every member is required and constrained, and a payload that does not satisfy this schema is a contract violation rather than a set of defaults. `revision` keys every cache and every realtime resume, so a consumer holding one revision that receives another knows exactly what it must refetch.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'revision',
    'generated_at',
    'session',
    'actor',
    'company',
    'product',
    'permissions',
    'entitlements',
    'customization',
    'navigation',
    'actions',
    'capabilities',
    'preferences',
    'manifests',
    'services',
    'realtime',
    'search_projections',
    'notification_templates',
  ],
  properties: {
    schema_version: {
      const: 'ottili.foundation.bootstrap/v2',
    },
    revision: {
      $ref: '#/$defs/revision',
    },
    generated_at: {
      type: 'string',
      format: 'date-time',
    },
    session: {
      $ref: '#/$defs/sessionContext',
    },
    actor: {
      $ref: '#/$defs/actorContext',
    },
    company: {
      $ref: '#/$defs/companyContext',
    },
    product: {
      $ref: '#/$defs/productGrantContext',
    },
    permissions: {
      $ref: '#/$defs/permissionSnapshot',
    },
    entitlements: {
      $ref: '#/$defs/entitlementSnapshot',
    },
    customization: {
      $ref: '#/$defs/effectiveCustomization',
    },
    navigation: {
      type: 'array',
      maxItems: 512,
      items: {
        $ref: '#/$defs/navigationItem',
      },
    },
    actions: {
      type: 'array',
      maxItems: 512,
      items: {
        $ref: '#/$defs/actionSummary',
      },
    },
    capabilities: {
      type: 'array',
      maxItems: 128,
      items: {
        $ref: '#/$defs/capabilityAvailability',
      },
    },
    preferences: {
      $ref: '#/$defs/preferenceSnapshot',
    },
    manifests: {
      $ref: '#/$defs/manifestRevisions',
    },
    services: {
      type: 'array',
      maxItems: 64,
      items: {
        $ref: '#/$defs/serviceHealth',
      },
    },
    realtime: {
      $ref: '#/$defs/realtimeBinding',
    },
    search_projections: {
      type: 'array',
      maxItems: 128,
      items: {
        $ref: '#/$defs/searchProjectionRegistration',
      },
    },
    notification_templates: {
      type: 'array',
      maxItems: 512,
      items: {
        $ref: '#/$defs/notificationTemplateSummary',
      },
    },
  },
  $defs: {
    canonicalId: {
      description: "Canonical Ottili identifier, identical to the identity contract's grammar.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      description:
        'An immutable revision identifier. Crockford base32 excludes I, L, O and U, so a revision cannot be mistyped into a different existing one.',
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    dottedId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    messageKey: {
      description:
        'A catalogue key, never a literal. Chapter 57: no visible product string lives outside a message catalogue.',
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
      maxLength: 200,
    },
    relativeRoute: {
      description:
        'A route inside the product, always relative. An absolute URL here would let the read model retarget a consumer at a foreign origin.',
      type: 'string',
      pattern: '^/[A-Za-z0-9._~/-]*$',
      maxLength: 512,
    },
    httpsUrl: {
      type: 'string',
      pattern: "^https://[A-Za-z0-9._~:/?#@!$&'()*+,;=%-]+$",
      maxLength: 2048,
    },
    reasonCode: {
      description:
        'The closed Foundation reason vocabulary. A consumer switches on these; an unknown code is itself a contract violation, which is why the set is an enum rather than a free string.',
      enum: [
        'contract_violation',
        'contract_version_unknown',
        'revision_stale',
        'revision_inconsistent',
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
        'registry_unavailable',
        'policy_unavailable',
        'settings_unavailable',
        'dependency_degraded',
        'rate_limited',
        'snapshot_expired',
        'snapshot_foreign',
        'snapshot_key_unknown',
        'snapshot_key_revoked',
        'snapshot_signature_invalid',
        'snapshot_payload_forbidden',
        'stream_resume_unavailable',
        'stream_retention_gap',
      ],
    },
    sessionContext: {
      description:
        'The session as the client is allowed to see it. There is no token member of any kind: the browser session is a host-scoped http-only cookie the client cannot read, and a read model carrying a bearer token would put one into every cache that ever stored a bootstrap response. `generation` and `scope_epoch` are the two numbers a consumer needs in order to know whether the response it holds is still the one the server would give it now.',
      type: 'object',
      additionalProperties: false,
      required: [
        'session_id',
        'generation',
        'scope_epoch',
        'expires_at',
        'assurance_level',
        'reauthentication_required',
      ],
      properties: {
        session_id: {
          $ref: '#/$defs/canonicalId',
        },
        generation: {
          type: 'integer',
          minimum: 1,
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        assurance_level: {
          type: 'integer',
          minimum: 1,
          maximum: 3,
        },
        reauthentication_required: {
          type: 'boolean',
        },
      },
    },
    actorContext: {
      type: 'object',
      additionalProperties: false,
      required: ['subject_id', 'actor_type', 'display_name'],
      properties: {
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        actor_type: {
          enum: ['user', 'service', 'operator'],
        },
        display_name: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        avatar_url: {
          type: ['string', 'null'],
          maxLength: 2048,
        },
        operator_context_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
      },
    },
    companyContext: {
      description:
        'Chapter 27: the canonical immutable company id is authority and the slug is routing metadata. Both are present because a consumer needs the slug to build a URL, and both are server-derived because a client-supplied company is never trusted.',
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'slug', 'display_name', 'context_revision', 'membership_role'],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        slug: {
          type: 'string',
          pattern: '^[a-z0-9]([a-z0-9-]{0,62})?$',
        },
        display_name: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        context_revision: {
          $ref: '#/$defs/revision',
        },
        membership_role: {
          description:
            "The actor's role in this company, from the canonical company role vocabulary. The same four names `company.v2` uses and `@ottili/identity/roles` ranks — not a Foundation spelling of them. A read model that renamed the roles it reports would be a second role vocabulary, and the first thing that happens to a second vocabulary is that a mapping between the two is written somewhere and gets one case wrong.",
          $ref: '#/$defs/companyRoleName',
        },
      },
    },
    productGrantContext: {
      type: 'object',
      additionalProperties: false,
      required: ['product_id', 'grant_state', 'manifest_revision'],
      properties: {
        product_id: {
          $ref: '#/$defs/dottedId',
        },
        grant_state: {
          enum: ['active', 'locked', 'suspended'],
        },
        manifest_revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    permissionSnapshot: {
      description:
        'A rendering hint with a revision attached, never an authority. Chapter 28: the server decides at execution time and a sensitive action is evaluated again then. The revision is here so a stale snapshot is detectable rather than merely old.',
      type: 'object',
      additionalProperties: false,
      required: ['policy_revision', 'granted'],
      properties: {
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        granted: {
          type: 'array',
          maxItems: 2048,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dottedId',
          },
        },
      },
    },
    entitlementLimit: {
      type: 'object',
      additionalProperties: false,
      required: ['limit_id', 'value'],
      properties: {
        limit_id: {
          $ref: '#/$defs/dottedId',
        },
        value: {
          type: 'integer',
          minimum: 0,
        },
      },
    },
    entitlementSnapshot: {
      type: 'object',
      additionalProperties: false,
      required: ['snapshot_revision', 'products', 'capabilities', 'limits'],
      properties: {
        snapshot_revision: {
          $ref: '#/$defs/revision',
        },
        products: {
          type: 'array',
          maxItems: 256,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dottedId',
          },
        },
        capabilities: {
          type: 'array',
          maxItems: 512,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dottedId',
          },
        },
        limits: {
          type: 'array',
          maxItems: 256,
          items: {
            $ref: '#/$defs/entitlementLimit',
          },
        },
      },
    },
    effectiveCustomization: {
      type: 'object',
      additionalProperties: false,
      required: ['revision', 'theme_id', 'density', 'logo_url'],
      properties: {
        revision: {
          $ref: '#/$defs/revision',
        },
        theme_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        density: {
          enum: ['compact', 'comfortable', 'spacious'],
        },
        logo_url: {
          type: ['string', 'null'],
          maxLength: 2048,
        },
      },
    },
    navigationItem: {
      description:
        'One navigation entry. `route` is relative, and `required_permissions` is present so a consumer can hide what it may not open — hiding is presentation, not authorization, and the backend refuses the route independently.',
      type: 'object',
      additionalProperties: false,
      required: ['id', 'label_key', 'route', 'order', 'required_permissions'],
      properties: {
        id: {
          $ref: '#/$defs/dottedId',
        },
        label_key: {
          $ref: '#/$defs/messageKey',
        },
        route: {
          $ref: '#/$defs/relativeRoute',
        },
        icon: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        order: {
          type: 'integer',
          minimum: 0,
          maximum: 100000,
        },
        required_permissions: {
          type: 'array',
          maxItems: 32,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dottedId',
          },
        },
        required_entitlements: {
          type: ['array', 'null'],
          maxItems: 32,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/dottedId',
          },
        },
        children: {
          type: ['array', 'null'],
          maxItems: 128,
          items: {
            $ref: '#/$defs/navigationItem',
          },
        },
      },
    },
    actionSummary: {
      description:
        'What the shell needs to render an action entry, and nothing more. The input schema, the effects and the approval policy stay in the owning Action catalogue; duplicating them here would make Foundation a second action authority.',
      type: 'object',
      additionalProperties: false,
      required: ['action_id', 'label_key', 'available', 'requires_step_up'],
      properties: {
        action_id: {
          $ref: '#/$defs/dottedId',
        },
        label_key: {
          $ref: '#/$defs/messageKey',
        },
        available: {
          type: 'boolean',
        },
        requires_step_up: {
          type: 'boolean',
        },
        unavailable_reason: {
          type: ['string', 'null'],
          enum: [
            'permission_missing',
            'entitlement_missing',
            'product_not_granted',
            'dependency_degraded',
            null,
          ],
        },
      },
    },
    capabilityAvailability: {
      type: 'object',
      additionalProperties: false,
      required: ['capability_id', 'available'],
      properties: {
        capability_id: {
          $ref: '#/$defs/dottedId',
        },
        available: {
          type: 'boolean',
        },
        degraded_strategy: {
          type: ['string', 'null'],
          enum: ['hide_surface', 'reduce_surface', 'poll', 'fallback_surface', 'read_only', null],
        },
      },
    },
    preferenceSnapshot: {
      description:
        'The preferences wire format, in full. Every member is required: a partial 2xx is a contract violation, not a set of defaults. `ui_scale` is an integer percentage with a real range because the v1 client accepted `Number(undefined)` and produced NaN, and `locale` and `timezone` are pattern-constrained because the v1 client accepted any string the server happened to send.',
      type: 'object',
      additionalProperties: false,
      required: [
        'locale',
        'timezone',
        'currency',
        'theme',
        'density',
        'reduced_motion',
        'high_contrast',
        'ui_scale',
        'screen_reader_optimized',
      ],
      properties: {
        locale: {
          type: 'string',
          pattern: '^[a-z]{2}(-[A-Z]{2})?$',
        },
        timezone: {
          type: 'string',
          pattern: '^[A-Za-z]+(/[A-Za-z0-9_+-]+){1,2}$',
        },
        currency: {
          type: 'string',
          pattern: '^[A-Z]{3}$',
        },
        theme: {
          enum: ['light', 'dark', 'system'],
        },
        density: {
          enum: ['compact', 'comfortable', 'spacious'],
        },
        reduced_motion: {
          type: 'boolean',
        },
        high_contrast: {
          type: 'boolean',
        },
        ui_scale: {
          type: 'integer',
          minimum: 50,
          maximum: 200,
        },
        screen_reader_optimized: {
          type: 'boolean',
        },
      },
    },
    preferencesPatch: {
      description:
        'A preferences write. Every member is optional because a patch names only what changes, but each present member is constrained exactly as the snapshot constrains it, so a write cannot introduce a value a read would then reject. The write belongs to the settings authority; this contract describes the body, not who applies it.',
      type: 'object',
      additionalProperties: false,
      properties: {
        locale: {
          type: 'string',
          pattern: '^[a-z]{2}(-[A-Z]{2})?$',
        },
        timezone: {
          type: 'string',
          pattern: '^[A-Za-z]+(/[A-Za-z0-9_+-]+){1,2}$',
        },
        currency: {
          type: 'string',
          pattern: '^[A-Z]{3}$',
        },
        theme: {
          enum: ['light', 'dark', 'system'],
        },
        density: {
          enum: ['compact', 'comfortable', 'spacious'],
        },
        reduced_motion: {
          type: 'boolean',
        },
        high_contrast: {
          type: 'boolean',
        },
        ui_scale: {
          type: 'integer',
          minimum: 50,
          maximum: 200,
        },
        screen_reader_optimized: {
          type: 'boolean',
        },
      },
    },
    manifestRevisions: {
      description:
        'The revisions of everything the client caches separately. A changed revision is the only sanctioned reason to refetch one of these, which is what removes the client-side timer the v1 shell used.',
      type: 'object',
      additionalProperties: false,
      required: ['navigation', 'commands', 'settings', 'translations', 'customization'],
      properties: {
        navigation: {
          $ref: '#/$defs/revision',
        },
        commands: {
          $ref: '#/$defs/revision',
        },
        settings: {
          $ref: '#/$defs/revision',
        },
        translations: {
          $ref: '#/$defs/revision',
        },
        customization: {
          $ref: '#/$defs/revision',
        },
      },
    },
    serviceHealth: {
      description:
        'Chapter 36: a dependency failing must not take the product with it, so the read model reports which dependencies are degraded and the client renders the affected surface accordingly. A degraded dependency never widens what the actor may do.',
      type: 'object',
      additionalProperties: false,
      required: ['service_id', 'state'],
      properties: {
        service_id: {
          $ref: '#/$defs/dottedId',
        },
        state: {
          enum: ['healthy', 'degraded', 'unavailable'],
        },
        message_key: {
          type: ['string', 'null'],
          maxLength: 200,
        },
      },
    },
    realtimeBinding: {
      description:
        "Where the client resumes the event stream, and under which scope. The endpoint is a relative path: an absolute one would let a read model point a consumer's credentialed stream at another origin. `scope_epoch` binds the stream to the company scope that produced it, so a stream opened before a company switch cannot be resumed after one.",
      type: 'object',
      additionalProperties: false,
      required: ['endpoint', 'company_id', 'product_id', 'scope_epoch', 'retention_seconds'],
      properties: {
        endpoint: {
          $ref: '#/$defs/relativeRoute',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/dottedId',
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        retention_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 86400,
        },
        resume_token: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    streamEvent: {
      description:
        'One realtime frame. `event_id` is the resume cursor and `sequence` makes duplicate and out-of-order delivery decidable at the consumer rather than assumed away. The frame carries a revision and a subject reference, never the record: an event fans out to every subscriber and only a fetch rechecks permission, so a payload carrying the record would hand data to a surface that could not have fetched it.',
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'event_id',
        'sequence',
        'event_type',
        'company_id',
        'product_id',
        'scope_epoch',
        'occurred_at',
        'revision',
      ],
      properties: {
        schema_version: {
          const: 'ottili.foundation.stream-event/v2',
        },
        event_id: {
          type: 'string',
          pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        sequence: {
          type: 'integer',
          minimum: 1,
        },
        event_type: {
          $ref: '#/$defs/dottedId',
        },
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        product_id: {
          $ref: '#/$defs/dottedId',
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        occurred_at: {
          type: 'string',
          format: 'date-time',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        subject_ref: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    streamResumeDecision: {
      description:
        "The server's answer to a resume attempt. `retention_gap` is a distinct outcome from `resumed`, because a stream that reconnects without resuming has a gap of unknown size, and a consumer that treats reconnection as being caught up is asserting something it cannot know.",
      type: 'object',
      additionalProperties: false,
      required: ['outcome', 'scope_epoch', 'next_sequence'],
      properties: {
        outcome: {
          enum: ['resumed', 'retention_gap', 'scope_changed', 'unavailable'],
        },
        scope_epoch: {
          type: 'integer',
          minimum: 1,
        },
        next_sequence: {
          type: 'integer',
          minimum: 1,
        },
        reason: {
          type: ['string', 'null'],
          maxLength: 200,
        },
      },
    },
    companyRoleName: {
      description: "Identical to `company.v2`'s role vocabulary.",
      enum: ['owner', 'company_admin', 'employee', 'viewer'],
    },
    searchProjectionRegistration: {
      description:
        "One search projection a registered product feeds. Derived from the manifest's `search_projections` block by the registry; the search lane owns the `projections` table this summary is read from. A projection is deployment-wide vocabulary, not tenant content, so the summary carries no company_id.",
      type: 'object',
      additionalProperties: false,
      required: [
        'projection',
        'product_id',
        'owner',
        'subject_type',
        'policy_action',
        'subject_id',
        'revision',
      ],
      properties: {
        projection: {
          $ref: '#/$defs/dottedId',
        },
        product_id: {
          $ref: '#/$defs/dottedId',
        },
        owner: {
          $ref: '#/$defs/dottedId',
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        policy_action: {
          $ref: '#/$defs/dottedId',
        },
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    notificationTemplateSummary: {
      description:
        "One notification template a registered product owns. Derived from the manifest's `notification_templates` block by the registry; the notifications lane owns the `templates` table this summary is read from. A template is deployment-wide vocabulary, not tenant content, so the summary carries no company_id.",
      type: 'object',
      additionalProperties: false,
      required: [
        'template_key',
        'owner',
        'product_id',
        'subject_key',
        'body_key',
        'required_parameters',
        'allowed_channels',
        'default_priority',
        'subject_id',
        'revision',
      ],
      properties: {
        template_key: {
          $ref: '#/$defs/messageKey',
        },
        owner: {
          $ref: '#/$defs/dottedId',
        },
        product_id: {
          $ref: '#/$defs/dottedId',
        },
        subject_key: {
          $ref: '#/$defs/messageKey',
        },
        body_key: {
          $ref: '#/$defs/messageKey',
        },
        required_parameters: {
          type: 'array',
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]{0,31}$',
          },
        },
        allowed_channels: {
          type: 'array',
          minItems: 1,
          maxItems: 6,
          uniqueItems: true,
          items: {
            enum: ['inbox', 'email', 'sms', 'push', 'webhook_product', 'chat'],
          },
        },
        default_priority: {
          enum: ['low', 'normal', 'high', 'security'],
        },
        subject_id: {
          $ref: '#/$defs/canonicalId',
        },
        category: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
  },
};

/** Ottili identity, delegation and company context — canonical digest sha256:39f25e4af0120fafc6bbbcc1a9c17e1f56cf89d31e75952b5c3f088411c76bd4 */
export const IDENTITY_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/identity/v1',
  title: 'Ottili identity, delegation and company context',
  description:
    'Blueprint chapters 26–28. Canonical IDs, actor chains, delegation and company scope. `company_id` is the immutable canonical identifier; `company_slug` is routing metadata only and is never an authorization input. Any actor chain has exactly one principal and exactly one effective actor; delegation links are ordered principal-to-effective.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'actor_chain', 'company'],
  properties: {
    schema_version: {
      const: 'ottili.identity/v1',
    },
    actor_chain: {
      $ref: '#/$defs/actorChain',
    },
    company: {
      $ref: '#/$defs/companyContext',
    },
    product: {
      $ref: '#/$defs/productScope',
    },
  },
  $defs: {
    canonicalId: {
      description:
        'Canonical Ottili identifier: a lower-case type prefix, an underscore and a base32-crockford body.',
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    actorType: {
      enum: ['user', 'service_account', 'bimbo', 'system', 'anonymous'],
    },
    actorRef: {
      type: 'object',
      additionalProperties: false,
      required: ['actor_type', 'actor_id', 'audience'],
      properties: {
        actor_type: {
          $ref: '#/$defs/actorType',
        },
        actor_id: {
          $ref: '#/$defs/canonicalId',
        },
        audience: {
          description:
            'Token audience. Blueprint chapter 26: service accounts and Bimbos use separate audiences from interactive users, so an interactive token can never be replayed as a service identity.',
          enum: [
            'ottili.interactive',
            'ottili.service',
            'ottili.bimbo',
            'ottili.system',
            'ottili.public',
          ],
        },
        subject_hash: {
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        display_name_key: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    delegation: {
      type: 'object',
      additionalProperties: false,
      required: ['delegator', 'delegate', 'granted_at', 'expires_at', 'scope', 'reason_code'],
      properties: {
        delegator: {
          $ref: '#/$defs/actorRef',
        },
        delegate: {
          $ref: '#/$defs/actorRef',
        },
        granted_at: {
          type: 'string',
          format: 'date-time',
        },
        expires_at: {
          type: 'string',
          format: 'date-time',
        },
        scope: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        reason_code: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
      },
    },
    actorChain: {
      type: 'object',
      additionalProperties: false,
      required: ['principal', 'effective', 'delegation_chain'],
      properties: {
        principal: {
          $ref: '#/$defs/actorRef',
        },
        effective: {
          $ref: '#/$defs/actorRef',
        },
        delegation_chain: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/delegation',
          },
        },
      },
    },
    companyContext: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'membership_state'],
      properties: {
        company_id: {
          $ref: '#/$defs/canonicalId',
        },
        company_slug: {
          description:
            'Routing metadata only. Never an authorization input; never trusted from a client.',
          type: ['string', 'null'],
          pattern: '^[a-z0-9][a-z0-9-]{1,62}$',
        },
        membership_state: {
          enum: ['active', 'invited', 'suspended', 'removed'],
        },
        roles: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)*$',
          },
        },
      },
    },
    productScope: {
      type: ['object', 'null'],
      additionalProperties: false,
      required: ['product_id', 'grant_state'],
      properties: {
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        grant_state: {
          enum: ['granted', 'trial', 'expired', 'denied'],
        },
        module_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
      },
    },
  },
};

/** Ottili integrations — outbound provider connections, OAuth lifecycle, credential references and provider callbacks — canonical digest sha256:af028f8ac34076d0205f00fbb5e9bc4c05275655921c3b14bc55bc69d7d855e9 */
export const INTEGRATIONS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/integrations/v2',
  title:
    'Ottili integrations — outbound provider connections, OAuth lifecycle, credential references and provider callbacks',
  description:
    'Blueprint chapters 35 and 62. This promotes `contract://platform/integrations/v2` from an owner-hosted surface to a canonical schema, and its boundary is as important as its content. What is here: connections a company makes *to* an external provider, the OAuth authorization and callback that establish them, the credential references those connections hold, and the inbound endpoints a provider calls back on for a connection it owns. What is deliberately absent: developer API keys, developer OAuth applications and event-webhook subscriptions. Those belong to the Developer Platform, and a second definition here would be a second authority over the same fact — this schema has no member in which one could be written. The structural property is that no credential value can appear anywhere: every member that could hold one is an `ottili-secret://` reference owned by `platform.security`, and the schema has no free-form string in a credential position.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'connection'],
  properties: {
    schema_version: {
      const: 'ottili.integrations/v2',
    },
    connection: {
      $ref: '#/$defs/providerConnection',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    secretRef: {
      description:
        "The same grammar `platform/security/v2` defines, restated as a pattern rather than referenced across schemas because a canonical schema may not depend on another canonical schema's internals. `platform.security` remains the authority; this is the shape of the pointer, not a second store.",
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    providerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]{1,47}$',
    },
    httpsUrl: {
      type: 'string',
      pattern: '^https://[a-z0-9.-]+(:[0-9]{1,5})?(/[^\\s]*)?$',
      maxLength: 2048,
    },
    authKind: {
      description:
        'How a connection authenticates outbound. `oauth2_authorization_code` is the only kind with a user-facing consent step; the others are configured once. There is no `none`: an unauthenticated outbound call is an egress rule, not an integration.',
      enum: [
        'oauth2_authorization_code',
        'oauth2_client_credentials',
        'api_key',
        'basic',
        'mtls',
        'signed_request',
        'jwt_bearer_assertion',
        'sigv4',
      ],
    },
    providerProfile: {
      description:
        'The static description of an external provider — its endpoints, the scopes it offers and how it signs callbacks. Registered by the platform, not by a tenant: a tenant that could add a provider could point a connection at any host, which is the egress boundary the allowlist exists to hold.',
      type: 'object',
      additionalProperties: false,
      required: [
        'provider_id',
        'display_name',
        'auth_kind',
        'scopes',
        'egress_hosts',
        'owner',
        'revision',
      ],
      properties: {
        provider_id: {
          $ref: '#/$defs/providerId',
        },
        display_name: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        auth_kind: {
          $ref: '#/$defs/authKind',
        },
        authorization_url: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/httpsUrl',
            },
          ],
        },
        token_url: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/httpsUrl',
            },
          ],
        },
        revocation_url: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/httpsUrl',
            },
          ],
        },
        scopes: {
          type: 'array',
          minItems: 0,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
        egress_hosts: {
          description:
            "Every host this provider is allowed to be contacted on. The egress decision is `platform.security`'s; this is the input to it, and a connection to a host that is not here is refused before a request is built.",
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 253,
          },
        },
        callback_signature: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/callbackSignatureSpec',
            },
          ],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    callbackSignatureSpec: {
      description:
        'How an inbound provider callback proves it came from the provider. There is no `none` and no `optional`: an endpoint that accepts an unsigned callback is an unauthenticated write, and the frozen implementation had exactly that.',
      type: 'object',
      additionalProperties: false,
      required: ['algorithm', 'header', 'signing_secret_ref', 'max_skew_seconds'],
      properties: {
        algorithm: {
          enum: ['hmac_sha256', 'hmac_sha512', 'ed25519', 'rsa_pss_sha256'],
        },
        header: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        timestamp_header: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        signing_secret_ref: {
          $ref: '#/$defs/secretRef',
        },
        max_skew_seconds: {
          type: 'integer',
          minimum: 30,
          maximum: 900,
        },
      },
    },
    connectionState: {
      description:
        '`pending_authorization` holds a connection between the redirect and the callback; it carries no credential. `degraded` is a connection whose last refresh failed but whose grant has not been withdrawn — separate from `revoked`, because the recovery is different.',
      enum: ['pending_authorization', 'active', 'degraded', 'expired', 'revoked', 'disabled'],
    },
    credentialRef: {
      description:
        'What a connection holds instead of a credential. Both the access and refresh positions are references; there is no member here a token could be pasted into.',
      type: 'object',
      additionalProperties: false,
      required: ['access_ref', 'obtained_at'],
      properties: {
        access_ref: {
          $ref: '#/$defs/secretRef',
        },
        refresh_ref: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/secretRef',
            },
          ],
        },
        obtained_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          type: ['string', 'null'],
        },
        rotated_at: {
          type: ['string', 'null'],
        },
        rotation_generation: {
          type: 'integer',
          minimum: 0,
          maximum: 100000,
        },
      },
    },
    providerConnection: {
      type: 'object',
      additionalProperties: false,
      required: [
        'connection_id',
        'company_id',
        'provider_id',
        'state',
        'granted_scopes',
        'created_by',
        'created_at',
        'updated_at',
        'revision',
      ],
      properties: {
        connection_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        provider_id: {
          $ref: '#/$defs/providerId',
        },
        state: {
          $ref: '#/$defs/connectionState',
        },
        display_name: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        external_account_id: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        granted_scopes: {
          type: 'array',
          minItems: 0,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
        credential: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/credentialRef',
            },
          ],
        },
        created_by: {
          $ref: '#/$defs/id',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
        last_used_at: {
          type: ['string', 'null'],
        },
        last_error: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        revoked_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    authorizationRequest: {
      description:
        'The half of the OAuth dance the platform starts. `state` is single-use and bound to the company and the actor; `code_verifier_ref` is a reference because a verifier held in a row is a credential in a database column.',
      type: 'object',
      additionalProperties: false,
      required: [
        'authorization_id',
        'connection_id',
        'company_id',
        'provider_id',
        'state',
        'requested_scopes',
        'redirect_uri',
        'initiated_by',
        'initiated_at',
        'expires_at',
      ],
      properties: {
        authorization_id: {
          $ref: '#/$defs/id',
        },
        connection_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        provider_id: {
          $ref: '#/$defs/providerId',
        },
        state: {
          type: 'string',
          pattern: '^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{24,64}$',
        },
        code_challenge: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        code_verifier_ref: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/secretRef',
            },
          ],
        },
        requested_scopes: {
          type: 'array',
          minItems: 0,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
        redirect_uri: {
          $ref: '#/$defs/httpsUrl',
        },
        initiated_by: {
          $ref: '#/$defs/id',
        },
        initiated_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
        consumed_at: {
          type: ['string', 'null'],
        },
      },
    },
    callbackVerdict: {
      description:
        'The decision an inbound provider callback receives. Every rejection is named, because "invalid callback" in a log is not something an operator can act on and the reasons have different responses.',
      type: 'object',
      additionalProperties: false,
      required: ['accepted', 'reason_code'],
      properties: {
        accepted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'accepted',
            'unknown_provider',
            'unknown_connection',
            'signature_missing',
            'signature_invalid',
            'timestamp_missing',
            'timestamp_skewed',
            'replayed',
            'connection_revoked',
            'wrong_company',
            'payload_too_large',
          ],
        },
        connection_id: {
          type: ['string', 'null'],
        },
        delivery_digest: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/digest',
            },
          ],
        },
      },
    },
    scopeCheck: {
      description:
        "Whether a connection may be used for a particular call. Scope escalation is checked at use time and not only at grant time: a provider that widens a token's scope after the fact does not widen what the platform will do with it.",
      type: 'object',
      additionalProperties: false,
      required: ['connection_id', 'required_scopes'],
      properties: {
        connection_id: {
          $ref: '#/$defs/id',
        },
        required_scopes: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
        purpose: {
          type: ['string', 'null'],
          maxLength: 128,
        },
      },
    },
  },
};

/** Ottili legal — registry, applicability, acceptance, entities, vendors, claims and release gates — canonical digest sha256:aee9e737637f312f2d39abd71873e4c86afdfe586cd891cecc074dfaccf76ce1 */
export const LEGAL_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/legal/v2',
  title:
    'Ottili legal — registry, applicability, acceptance, entities, vendors, claims and release gates',
  description:
    'Blueprint chapters 81 and 82 and the whole of LEGAL_COMPLIANCE_AND_GOVERNANCE.md. The vocabularies here are closed on purpose and are taken from that document rather than invented: an applicability value outside `REQUIRED | LIKELY_REQUIRED | CONDITIONAL | OPTIONAL_BEST_PRACTICE | NOT_CURRENTLY_APPLICABLE | NEEDS_LEGAL_REVIEW` is a legal judgement nobody made, and a document status outside `DRAFT → LEGAL_REVIEW → APPROVED → SCHEDULED → EFFECTIVE → SUPERSEDED/WITHDRAWN` is a state no reviewer agreed to. Two properties are load-bearing. A document version is identified by the digest of its bytes, so a record cannot describe bytes other than the ones archived under it. And `source_verified` travels with the version it was imported as: an import can never turn a `false` into an approval, because approval requires an approval record whose evidence is itself verified, and that record is an input to this system rather than something it can produce.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'document'],
  properties: {
    schema_version: {
      const: 'ottili.legal/v2',
    },
    document: {
      $ref: '#/$defs/legalDocument',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    date: {
      type: 'string',
      pattern: '^[0-9]{4}-[0-9]{2}-[0-9]{2}$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,23}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    locale: {
      type: 'string',
      pattern: '^[a-z]{2}(-[A-Z]{2})?$',
    },
    documentStatus: {
      description:
        "The blueprint's state machine, closed. Nothing reaches `EFFECTIVE` without passing `APPROVED`, and nothing reaches `APPROVED` without an approval record — which this system validates and never mints.",
      enum: [
        'DRAFT',
        'LEGAL_REVIEW',
        'APPROVED',
        'SCHEDULED',
        'EFFECTIVE',
        'SUPERSEDED',
        'WITHDRAWN',
      ],
    },
    auditStatus: {
      description:
        'The inventory status a source actually has, from §2 of the legal appendix. `CURRENT` is a statement about the audit, not about approval: a CURRENT document can still be `DRAFT`.',
      enum: [
        'CURRENT',
        'OUTDATED',
        'PARTIAL',
        'DRAFT',
        'MISSING',
        'DUPLICATE',
        'CONFLICTING',
        'SUPERSEDED',
      ],
    },
    documentType: {
      description:
        'The document kinds §2 of the legal appendix inventories. Closed because each kind has an applicability profile and a canonical route; a product cannot invent a document type and expect the public route generator to know where it goes.',
      enum: [
        'imprint',
        'terms',
        'privacy_policy',
        'dpa',
        'tom',
        'subprocessors',
        'cookies',
        'acceptable_use',
        'api_terms',
        'publisher_agreement',
        'app_end_user_terms',
        'sla',
        'support_policy',
        'security_policy',
        'responsible_disclosure',
        'msa',
        'order_form',
        'nda',
        'beta_terms',
        'professional_services',
        'product_schedule',
        'retention_policy',
        'incident_procedure',
        'oss_notices',
        'data_act_switching',
        'accessibility_information',
        'license',
        'trademark_policy',
      ],
    },
    releaseProfile: {
      description:
        'Blueprint chapter 60. Applicability is per profile because the same product owes different documents at engineering alpha and at enterprise GA.',
      enum: [
        'engineering_alpha',
        'public_apache_package_alpha',
        'private_managed_beta',
        'public_beta_free',
        'paid',
        'enterprise_ga',
      ],
    },
    customerType: {
      description:
        '`unresolved` is a real value and a blocking one. The B2B/B2C decision changes checkout, withdrawal, pricing and accessibility duties, and pretending it is decided is the failure §3 of the legal appendix names as a release blocker.',
      enum: ['visitor', 'b2c', 'b2b', 'mixed', 'unresolved'],
    },
    deploymentMode: {
      enum: ['local', 'managed', 'customer_cloud', 'self_hosted', 'public_web'],
    },
    applicabilityStatus: {
      description:
        '§12 of the legal appendix, closed. `NEEDS_LEGAL_REVIEW` is not a soft `OPTIONAL`: it blocks any profile that requires the regime to be decided.',
      enum: [
        'REQUIRED',
        'LIKELY_REQUIRED',
        'CONDITIONAL',
        'OPTIONAL_BEST_PRACTICE',
        'NOT_CURRENTLY_APPLICABLE',
        'NEEDS_LEGAL_REVIEW',
      ],
    },
    approvalRecord: {
      description:
        'A human decision, recorded. This system validates one and never creates one: there is no field a service can fill in to make itself the approver. `approver_role` is drawn from the roles §15 names as required human approvers, and `engineering` is deliberately absent from that list.',
      type: 'object',
      additionalProperties: false,
      required: ['approval_ref', 'approver_id', 'approver_role', 'approved_at', 'evidence_refs'],
      properties: {
        approval_ref: {
          description:
            'The external record this approval lives in — a signed document, a minuted decision, a ticket. It is a reference precisely because the authority is outside this system.',
          type: 'string',
          minLength: 3,
          maxLength: 256,
        },
        approver_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        approver_role: {
          enum: [
            'authorized_director',
            'company_counsel',
            'privacy_counsel',
            'dpo',
            'commercial_counsel',
            'authorized_business_owner',
            'ai_legal_risk_approver',
            'product_owner',
            'security_lead',
            'legal_product_approver',
            'oss_legal_approver',
            'document_owner',
            'authorized_legal_approver',
          ],
        },
        approved_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        evidence_refs: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 512,
          },
        },
      },
    },
    applicabilityRule: {
      description:
        'What makes a document apply. An empty array on any dimension means *no* value matches, not every value: a document with no declared products applies to nothing. Fail-closed is the only safe default when the consequence of a wrong match is publishing a contract to somebody it does not govern.',
      type: 'object',
      additionalProperties: false,
      required: ['products', 'release_profiles', 'customer_types', 'regions', 'deployment_modes'],
      properties: {
        products: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
          },
        },
        release_profiles: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/releaseProfile',
          },
        },
        plans: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
          },
        },
        customer_types: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/customerType',
          },
        },
        regions: {
          type: 'array',
          maxItems: 64,
          items: {
            type: 'string',
            pattern: '^[A-Z]{2}$|^[a-z-]+$',
          },
        },
        deployment_modes: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/deploymentMode',
          },
        },
        requires_enabled_app: {
          description:
            'Present when the document applies only because an App is installed — the Marketplace disclosure case.',
          type: ['string', 'null'],
          maxLength: 128,
        },
      },
    },
    legalDocument: {
      description:
        'One version of one document in one locale. The identity is (document_id, version, locale) and the *content* identity is the digest; a record whose digest does not match the archived bytes is not a record of those bytes.',
      type: 'object',
      additionalProperties: false,
      required: [
        'record_id',
        'document_id',
        'type',
        'locale',
        'version',
        'digest',
        'byte_length',
        'status',
        'audit_status',
        'source_verified',
        'owner',
        'created_at',
      ],
      properties: {
        record_id: {
          $ref: '#/$defs/id',
        },
        document_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        type: {
          $ref: '#/$defs/documentType',
        },
        locale: {
          $ref: '#/$defs/locale',
        },
        version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        byte_length: {
          type: 'integer',
          minimum: 0,
        },
        status: {
          $ref: '#/$defs/documentStatus',
        },
        audit_status: {
          $ref: '#/$defs/auditStatus',
        },
        source_verified: {
          description:
            'Whether the source this version came from was confirmed against official records. Every inspected `O/config/legal` file says `false` (LEG-003). It travels with the version and no transition can flip it: a verified version is a *new* version with verified evidence.',
          type: 'boolean',
        },
        jurisdiction: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        effective_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        published_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        public_url: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        supersedes_record_id: {
          type: ['string', 'null'],
        },
        withdrawn_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        withdrawal_reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        approval: {
          oneOf: [
            {
              $ref: '#/$defs/approvalRecord',
            },
            {
              type: 'null',
            },
          ],
        },
        applicability: {
          oneOf: [
            {
              $ref: '#/$defs/applicabilityRule',
            },
            {
              type: 'null',
            },
          ],
        },
        source_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    acceptanceChannel: {
      description:
        'How the acceptance was given. Separate values because §9 requires clickwrap and a signed enterprise document to have explicit precedence links rather than being merged into one record.',
      enum: ['web_clickwrap', 'api', 'signed_document', 'order_form', 'console_admin', 'cli'],
    },
    acceptance: {
      description:
        'One acceptance of one exact document version. The digest is stored, not derived: coverage is decided by comparing this digest against the digest that is effective now, so a superseded document invalidates coverage without anybody running an invalidation step.',
      type: 'object',
      additionalProperties: false,
      required: [
        'acceptance_id',
        'actor_id',
        'company_id',
        'record_id',
        'document_id',
        'version',
        'digest',
        'locale',
        'channel',
        'accepted_at',
        'authority_basis',
        'policy_revision',
        'receipt_digest',
      ],
      properties: {
        acceptance_id: {
          $ref: '#/$defs/id',
        },
        actor_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        company_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        record_id: {
          $ref: '#/$defs/id',
        },
        document_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        locale: {
          $ref: '#/$defs/locale',
        },
        channel: {
          $ref: '#/$defs/acceptanceChannel',
        },
        bundle_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        accepted_at: {
          $ref: '#/$defs/timestamp',
        },
        authority_basis: {
          description:
            'What made this actor able to bind this company. `self` is an individual acting for themselves; the others are asserted and policy-checked representation. It never implies authority for a separately signed enterprise document.',
          enum: [
            'self',
            'company_admin_representation',
            'signed_authority',
            'order_form_signatory',
          ],
        },
        policy_revision: {
          type: 'string',
          pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
        },
        ip_evidence_ref: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        receipt_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    legalEntity: {
      description:
        'A corporate fact, with the evidence that establishes it. `UNKNOWN` is representable and blocking: §1 is explicit that it is not permission to infer an entity from branding.',
      type: 'object',
      additionalProperties: false,
      required: ['entity_id', 'role', 'status', 'evidence_refs', 'valid_from'],
      properties: {
        entity_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        legal_name: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        legal_form: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        register_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        vat_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        address: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        role: {
          enum: [
            'contracting',
            'billing',
            'controller',
            'processor',
            'support',
            'licensor',
            'operator',
          ],
        },
        product_scope: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
          },
        },
        status: {
          enum: ['VERIFIED', 'UNKNOWN', 'CONFLICTING', 'PARTIAL', 'MISSING'],
        },
        evidence_refs: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 512,
          },
        },
        valid_from: {
          $ref: '#/$defs/date',
        },
        valid_to: {
          type: ['string', 'null'],
          pattern: '^[0-9]{4}-[0-9]{2}-[0-9]{2}$',
        },
      },
    },
    subprocessor: {
      description:
        'A vendor in the processing chain. `regions` and `transfer_mechanism` are what a public subprocessor list promises; discovery compares real production flows against this set, and a flow that is not a subset is a disclosure that is wrong.',
      type: 'object',
      additionalProperties: false,
      required: ['subprocessor_id', 'entity_name', 'service', 'regions', 'status'],
      properties: {
        subprocessor_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        entity_name: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        service: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        purpose: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        regions: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 2,
            maxLength: 32,
          },
        },
        transfer_mechanism: {
          enum: ['none_required', 'scc', 'adequacy', 'dpf', 'derogation', 'UNKNOWN'],
        },
        dpa_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        tia_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        status: {
          enum: ['APPROVED', 'PENDING_REVIEW', 'REJECTED', 'UNVERIFIED', 'RETIRED'],
        },
        data_classes: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
          },
        },
      },
    },
    complianceClaim: {
      description:
        'A public statement and what backs it. §21: expired or missing evidence automatically suppresses the claim. `CERTIFIED` requires a named external certification record — it can never be inferred from a test count or a code path.',
      type: 'object',
      additionalProperties: false,
      required: ['claim_id', 'text', 'owner', 'evidence_state', 'scope'],
      properties: {
        claim_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        text: {
          type: 'string',
          minLength: 1,
          maxLength: 1024,
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        scope: {
          type: 'object',
          additionalProperties: false,
          required: ['products', 'regions', 'customer_types', 'deployment_modes'],
          properties: {
            products: {
              type: 'array',
              maxItems: 32,
              items: {
                type: 'string',
              },
            },
            regions: {
              type: 'array',
              maxItems: 64,
              items: {
                type: 'string',
              },
            },
            customer_types: {
              type: 'array',
              maxItems: 8,
              items: {
                $ref: '#/$defs/customerType',
              },
            },
            deployment_modes: {
              type: 'array',
              maxItems: 8,
              items: {
                $ref: '#/$defs/deploymentMode',
              },
            },
          },
        },
        evidence_state: {
          enum: ['UNVERIFIED', 'READY_FOR_ASSESSMENT', 'ASSESSED', 'CERTIFIED'],
        },
        evidence_refs: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 512,
          },
        },
        certification_record: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        assessed_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        expires_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    releaseGateId: {
      description:
        "§15's gate architecture, closed. There is no G8 and no per-team variant: a release either satisfies these or names which it does not.",
      enum: ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'],
    },
    gateOutcome: {
      description:
        '`BLOCKED` is distinct from `FAILED`: a gate whose evidence cannot be reached here has not been evaluated, and recording it as failed would suggest somebody looked.',
      enum: ['PASS', 'FAIL', 'BLOCKED', 'NOT_APPLICABLE'],
    },
    gateEvaluation: {
      type: 'object',
      additionalProperties: false,
      required: ['gate', 'release_profile', 'outcome', 'reasons', 'evaluated_at'],
      properties: {
        gate: {
          $ref: '#/$defs/releaseGateId',
        },
        release_profile: {
          $ref: '#/$defs/releaseProfile',
        },
        outcome: {
          $ref: '#/$defs/gateOutcome',
        },
        accountable_owner: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        required_human_approver: {
          type: 'array',
          maxItems: 8,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
          },
        },
        reasons: {
          type: 'array',
          maxItems: 64,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 512,
          },
        },
        open_debt: {
          type: 'array',
          maxItems: 64,
          items: {
            type: 'string',
            pattern: '^LEG-[0-9]{3}$',
          },
        },
        evaluated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    debtRecord: {
      description:
        "§18's register, executable. `MISSING`, `CONFLICTING` and `OUTDATED` cannot be relabelled by adding UI; the only way out is a `resolution_ref` that points at evidence.",
      type: 'object',
      additionalProperties: false,
      required: ['id', 'finding', 'audit_status', 'severity', 'owner', 'gate'],
      properties: {
        id: {
          type: 'string',
          pattern: '^LEG-[0-9]{3}$',
        },
        finding: {
          type: 'string',
          minLength: 1,
          maxLength: 1024,
        },
        evidence_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        audit_status: {
          $ref: '#/$defs/auditStatus',
        },
        severity: {
          enum: ['Critical', 'High', 'Medium', 'Low'],
        },
        products: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
          },
        },
        owner: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        gate: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          items: {
            $ref: '#/$defs/releaseGateId',
          },
        },
        due_gate: {
          type: ['string', 'null'],
        },
        resolution_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    aiCapability: {
      description:
        '§11. A capability is classified against a concrete intended purpose and release mode. Every field here is a question the AI Act asks; a record missing one cannot be released for a profile that requires it, which is enforced rather than reviewed.',
      type: 'object',
      additionalProperties: false,
      required: [
        'capability_id',
        'product',
        'intended_purpose',
        'deployment_modes',
        'ottili_role',
        'autonomy',
        'status',
      ],
      properties: {
        capability_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        product: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        intended_purpose: {
          type: 'string',
          minLength: 8,
          maxLength: 1024,
        },
        deployment_modes: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          items: {
            $ref: '#/$defs/deploymentMode',
          },
        },
        model_source: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        provider: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        ottili_role: {
          description:
            'The AI Act role, decided per purpose. `not_ai` exists because §11 is explicit that a deterministic explanation path is outside the AI-system role and must be recorded as such rather than left ambiguous.',
          enum: [
            'provider',
            'deployer',
            'downstream_provider',
            'provider_and_deployer',
            'not_ai',
            'UNDECIDED',
          ],
        },
        risk_classification: {
          enum: [
            'minimal',
            'limited_risk_transparency',
            'high_risk',
            'prohibited',
            'NEEDS_LEGAL_REVIEW',
          ],
        },
        data_classes: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
          },
        },
        autonomy: {
          enum: ['advisory', 'assisted_action', 'bounded_autonomous'],
        },
        human_oversight: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        evaluation_refs: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
          },
        },
        transparency_notice_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        marking_required: {
          type: 'boolean',
        },
        incident_path_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        status: {
          enum: ['DRAFT', 'ASSESSED', 'APPROVED', 'BLOCKED', 'WITHDRAWN'],
        },
        approval: {
          oneOf: [
            {
              $ref: '#/$defs/approvalRecord',
            },
            {
              type: 'null',
            },
          ],
        },
      },
    },
    ossComponent: {
      description:
        '§13. `selected_license` is a decision, not a scan result: a dual-licensed component has a chosen option and somebody chose it. `unknown`, `custom` and `prohibited` block the artifact they are in.',
      type: 'object',
      additionalProperties: false,
      required: ['name', 'version', 'selected_license', 'scope', 'decision'],
      properties: {
        name: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        selected_license: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        direct: {
          type: 'boolean',
        },
        scope: {
          enum: ['runtime', 'dev', 'bundled', 'server_only'],
        },
        modified: {
          type: 'boolean',
        },
        notice_required: {
          type: 'boolean',
        },
        source_offer_required: {
          type: 'boolean',
        },
        decision: {
          enum: ['allowed', 'allowed_with_notice', 'unknown', 'custom', 'prohibited'],
        },
        reviewer: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        review_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
  },
};

/** Ottili Marketplace — publishers, agreements, listings, review, staged rollout, refunds and advisories — canonical digest sha256:8a219ed392b8e2aa16f5a01be941682ce46caf863a12f2a487b8a2030448b87a */
export const MARKETPLACE_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/marketplace/v2',
  title:
    'Ottili Marketplace — publishers, agreements, listings, review, staged rollout, refunds and advisories',
  description:
    "Blueprint chapters 23, 24 and 82, and the Marketplace column of the legal governance model. This promotes `contract://platform/registry/v2` from an owner-hosted surface to a canonical schema. Marketplace owns discovery, commercial metadata and lifecycle orchestration and executes no app code; the runtime that does is `contract://platform/extensions-package/v2`, and the two states cannot forge each other because neither service can write the other's table. Two boundaries are drawn in the schema rather than in prose. A refund record carries a `billing_receipt_digest` and no amount, no currency and no ledger reference a caller could move: after approval the canonical `services/billing` refund action is what books money, and Marketplace only records the digest of the receipt it got back. And a listing version binds nine legal facts — terms, privacy, subprocessors, permissions, data use, egress, retention, regions and support — by exact document digest, so a listing cannot be published against a document that was edited after review.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'listing_version'],
  properties: {
    schema_version: {
      const: 'ottili.marketplace/v2',
    },
    listing_version: {
      $ref: '#/$defs/listingVersion',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    publisherId: {
      type: 'string',
      pattern: '^pub_[a-z0-9][a-z0-9_-]{2,62}$',
    },
    appId: {
      type: 'string',
      pattern: '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    permission: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    httpsUrl: {
      type: 'string',
      pattern: '^https://',
      maxLength: 2048,
    },
    region: {
      type: 'string',
      pattern: '^[a-z]{2}(-[a-z0-9]+)*$|^global$',
    },
    publisher: {
      description:
        "A distributing party. `trader_status` is present because the DSA classification in the legal model turns on it and 'unknown' is a real answer that must not be silently read as 'not a trader'.",
      type: 'object',
      additionalProperties: false,
      required: [
        'publisher_id',
        'legal_name',
        'state',
        'support_owner',
        'trader_status',
        'created_at',
      ],
      properties: {
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        legal_name: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        state: {
          enum: ['registered', 'verified', 'suspended', 'terminated'],
        },
        support_owner: {
          $ref: '#/$defs/supportOwner',
        },
        trader_status: {
          enum: ['trader', 'non_trader', 'unknown'],
        },
        developer_account_id: {
          type: ['string', 'null'],
        },
        suspended_reason: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    supportOwner: {
      description:
        "Who a customer reaches when the app misbehaves. A contact URL and a stated response target, because 'support: the publisher' is not a support commitment.",
      type: 'object',
      additionalProperties: false,
      required: ['owner', 'contact_url', 'response_target_hours'],
      properties: {
        owner: {
          type: 'string',
          minLength: 1,
          maxLength: 160,
        },
        contact_url: {
          $ref: '#/$defs/httpsUrl',
        },
        response_target_hours: {
          type: 'integer',
          minimum: 1,
          maximum: 720,
        },
      },
    },
    agreementAcceptance: {
      description:
        "A publisher's acceptance of an exact document version. The digest is the authority, not the version string: a new mandatory digest invalidates every submission authority derived from the old one until it is accepted again, which is what `submissionAuthority` computes.",
      type: 'object',
      additionalProperties: false,
      required: [
        'acceptance_id',
        'publisher_id',
        'document_id',
        'document_version',
        'document_digest',
        'actor',
        'authority',
        'policy_revision',
        'accepted_at',
      ],
      properties: {
        acceptance_id: {
          $ref: '#/$defs/id',
        },
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        document_id: {
          enum: ['publisher_agreement', 'developer_terms', 'app_end_user_terms_template'],
        },
        document_version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        document_digest: {
          $ref: '#/$defs/digest',
        },
        actor: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        authority: {
          type: 'string',
          minLength: 1,
          maxLength: 160,
        },
        policy_revision: {
          $ref: '#/$defs/revision',
        },
        accepted_at: {
          $ref: '#/$defs/timestamp',
        },
        superseded_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    listingState: {
      description:
        "The Marketplace record's own lifecycle. It is separate from the installation lifecycle by design: unpublishing a listing stops new installs and changes nothing about an install that already ran.",
      enum: ['draft', 'in_review', 'approved', 'published', 'unpublished', 'removed'],
    },
    listing: {
      type: 'object',
      additionalProperties: false,
      required: ['listing_id', 'app_id', 'publisher_id', 'state', 'created_at', 'revision'],
      properties: {
        listing_id: {
          $ref: '#/$defs/id',
        },
        app_id: {
          $ref: '#/$defs/appId',
        },
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        state: {
          $ref: '#/$defs/listingState',
        },
        published_version: {
          type: ['string', 'null'],
        },
        removed_reason: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    listingVersion: {
      description:
        'One immutable published shape of a listing. Every legal fact is bound by digest and every one of them is required: a listing that could omit its retention statement would be a listing whose disclosure bundle is a matter of which fields somebody remembered to fill in.',
      type: 'object',
      additionalProperties: false,
      required: [
        'listing_version_id',
        'listing_id',
        'app_id',
        'app_version',
        'publisher_id',
        'state',
        'manifest_digest',
        'bundle_digest',
        'disclosure',
        'commercial',
        'compatibility',
        'created_at',
      ],
      properties: {
        listing_version_id: {
          $ref: '#/$defs/id',
        },
        listing_id: {
          $ref: '#/$defs/id',
        },
        app_id: {
          $ref: '#/$defs/appId',
        },
        app_version: {
          $ref: '#/$defs/semver',
        },
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        state: {
          $ref: '#/$defs/listingState',
        },
        manifest_digest: {
          $ref: '#/$defs/digest',
        },
        bundle_digest: {
          $ref: '#/$defs/digest',
        },
        disclosure: {
          $ref: '#/$defs/disclosureBundle',
        },
        commercial: {
          $ref: '#/$defs/commercialMetadata',
        },
        compatibility: {
          $ref: '#/$defs/compatibilityDeclaration',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    disclosureBundle: {
      description:
        'The nine facts chapter 24 requires a listing to link, plus the digest that binds them together. `legal_records` names the Legal Registry records the display is allowed to render; a document that is not a released registry record cannot be shown, which is why the reference is an id and not a URL somebody typed.',
      type: 'object',
      additionalProperties: false,
      required: [
        'terms',
        'privacy',
        'subprocessors',
        'permissions',
        'data_use',
        'egress',
        'retention',
        'regions',
        'support',
        'digest',
      ],
      properties: {
        terms: {
          $ref: '#/$defs/legalDocumentRef',
        },
        privacy: {
          $ref: '#/$defs/legalDocumentRef',
        },
        subprocessors: {
          type: 'array',
          minItems: 0,
          items: {
            $ref: '#/$defs/subprocessor',
          },
        },
        permissions: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/permission',
          },
        },
        data_use: {
          $ref: '#/$defs/dataUse',
        },
        egress: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^https://',
            maxLength: 512,
          },
        },
        retention: {
          enum: ['delete_immediately', 'delete_after_30d', 'delete_after_90d', 'retain_legal_hold'],
        },
        regions: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/region',
          },
        },
        support: {
          $ref: '#/$defs/supportOwner',
        },
        digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    legalDocumentRef: {
      description:
        'A released Legal Registry record, bound by id, version and digest. `registry_record_id` is what the display gate checks: only a released record may be rendered to a company admin.',
      type: 'object',
      additionalProperties: false,
      required: ['registry_record_id', 'version', 'digest', 'url'],
      properties: {
        registry_record_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        url: {
          $ref: '#/$defs/httpsUrl',
        },
      },
    },
    subprocessor: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'purpose', 'region', 'role'],
      properties: {
        name: {
          type: 'string',
          minLength: 1,
          maxLength: 160,
        },
        purpose: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        region: {
          $ref: '#/$defs/region',
        },
        role: {
          enum: ['processor', 'subprocessor', 'independent_controller'],
        },
      },
    },
    dataUse: {
      description:
        'What the publisher does with what it reads. `ai_training` is its own boolean rather than a purpose string because it is a high-risk gate: a manifest that declares it needs manual review evidence and an explicit admin disclosure, and a free-text purpose could not be gated.',
      type: 'object',
      additionalProperties: false,
      required: ['purposes', 'classes', 'reuse', 'ai_training'],
      properties: {
        purposes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 160,
          },
        },
        classes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]*$',
          },
        },
        reuse: {
          enum: ['none', 'aggregated_statistics', 'publisher_product_improvement'],
        },
        ai_training: {
          type: 'boolean',
        },
      },
    },
    commercialMetadata: {
      description:
        "Chapter 24's licence and billing column. Prices are integer minor units, the way `contract://platform/billing/v2` states them; there is no floating-point money anywhere in this system.",
      type: 'object',
      additionalProperties: false,
      required: ['model', 'currency', 'entitlement_key'],
      properties: {
        model: {
          enum: ['free', 'one_time', 'subscription', 'usage_based'],
        },
        currency: {
          type: 'string',
          pattern: '^[A-Z]{3}$',
        },
        price_minor: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        billing_period: {
          type: ['string', 'null'],
          enum: ['month', 'year', null],
        },
        entitlement_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        refund_policy_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
      },
    },
    compatibilityDeclaration: {
      type: 'object',
      additionalProperties: false,
      required: ['platform', 'foundation'],
      properties: {
        platform: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        foundation: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        products: {
          type: ['object', 'null'],
          propertyNames: {
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
          },
        },
        modules: {
          type: ['object', 'null'],
          propertyNames: {
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
          },
        },
      },
    },
    reviewCheck: {
      description:
        'One automated or manual check with its evidence. A manual check with no `evidence` is not a passed check: `reviewVerdict` refuses it, which is what stops a high-risk permission from being waved through by a reviewer clicking approve.',
      type: 'object',
      additionalProperties: false,
      required: ['check_id', 'mode', 'outcome'],
      properties: {
        check_id: {
          type: 'string',
          minLength: 1,
          maxLength: 96,
        },
        mode: {
          enum: ['automated', 'manual'],
        },
        outcome: {
          enum: ['pass', 'fail', 'not_applicable', 'blocked'],
        },
        risk_gate: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        evidence: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
        reviewer: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    reviewRecord: {
      type: 'object',
      additionalProperties: false,
      required: ['review_id', 'listing_version_id', 'stage', 'decision', 'checks', 'opened_at'],
      properties: {
        review_id: {
          $ref: '#/$defs/id',
        },
        listing_version_id: {
          $ref: '#/$defs/id',
        },
        stage: {
          enum: ['automated', 'human'],
        },
        decision: {
          enum: ['pending', 'approved', 'rejected', 'changes_requested'],
        },
        checks: {
          type: 'array',
          items: {
            $ref: '#/$defs/reviewCheck',
          },
        },
        reviewer: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        rationale: {
          type: ['string', 'null'],
          maxLength: 2048,
        },
        opened_at: {
          $ref: '#/$defs/timestamp',
        },
        decided_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    rolloutCohort: {
      description:
        "Staged rollout. A cohort is an explicit company list or a percentage of a stable hash — never 'the next N companies', which is an ordering nobody can reproduce after the fact.",
      type: 'object',
      additionalProperties: false,
      required: ['cohort_id', 'listing_version_id', 'mode', 'state'],
      properties: {
        cohort_id: {
          $ref: '#/$defs/id',
        },
        listing_version_id: {
          $ref: '#/$defs/id',
        },
        mode: {
          enum: ['explicit', 'percentage'],
        },
        company_ids: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        percent: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 100,
        },
        state: {
          enum: ['open', 'paused', 'closed'],
        },
      },
    },
    refundState: {
      description:
        'The refund lifecycle, exactly as the milestone states it. `refund_failed` returns to `refund_processing` because a provider timeout is retryable; it never returns to `refund_approved`, which would let a second approval produce a second refund.',
      enum: [
        'refund_requested',
        'refund_review',
        'refund_approved',
        'refund_rejected',
        'refund_processing',
        'refunded',
        'refund_failed',
      ],
    },
    refundRequest: {
      description:
        "Marketplace's half of a refund. There is no amount and no currency here: after approval the canonical `services/billing` refund action books the money and returns a receipt, and this record holds that receipt's digest. A Marketplace that could state an amount would be a second opinion about a ledger it does not own.",
      type: 'object',
      additionalProperties: false,
      required: [
        'refund_id',
        'company_id',
        'listing_id',
        'listing_version_id',
        'order_id',
        'entitlement_key',
        'reason_code',
        'state',
        'policy_id',
        'requested_by',
        'revision',
        'requested_at',
      ],
      properties: {
        refund_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        listing_id: {
          $ref: '#/$defs/id',
        },
        listing_version_id: {
          $ref: '#/$defs/id',
        },
        order_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        entitlement_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        reason_code: {
          enum: [
            'not_as_described',
            'duplicate_purchase',
            'technical_failure',
            'unauthorized_purchase',
            'publisher_goodwill',
            'regulatory_withdrawal',
          ],
        },
        state: {
          $ref: '#/$defs/refundState',
        },
        policy_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        requested_by: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        reviewed_by: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        rejection_reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        billing_refund_id: {
          type: ['string', 'null'],
        },
        billing_receipt_digest: {
          type: ['string', 'null'],
        },
        failure_reason: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        attempts: {
          type: 'integer',
          minimum: 0,
          maximum: 16,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
        settled_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    advisory: {
      description:
        'A vulnerability record against exact artefacts. `affected_digests` is the binding that matters: naming a version range would leave the question of which bytes were actually installed to whoever reads the notification.',
      type: 'object',
      additionalProperties: false,
      required: [
        'advisory_id',
        'publisher_id',
        'app_id',
        'severity',
        'affected_versions',
        'affected_digests',
        'remediation',
        'deadline_at',
        'suspension_policy',
        'digest',
        'published_at',
      ],
      properties: {
        advisory_id: {
          $ref: '#/$defs/id',
        },
        cve_id: {
          type: ['string', 'null'],
          pattern: '^CVE-[0-9]{4}-[0-9]{4,}$',
        },
        publisher_id: {
          $ref: '#/$defs/publisherId',
        },
        app_id: {
          $ref: '#/$defs/appId',
        },
        severity: {
          enum: ['low', 'medium', 'high', 'critical'],
        },
        affected_versions: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/semver',
          },
        },
        affected_digests: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/digest',
          },
        },
        remediation: {
          type: 'string',
          minLength: 1,
          maxLength: 1024,
        },
        fixed_version: {
          type: ['string', 'null'],
        },
        deadline_at: {
          $ref: '#/$defs/timestamp',
        },
        suspension_policy: {
          enum: ['none', 'disable_on_deadline', 'emergency_suspend_immediately'],
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        published_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    notificationState: {
      description:
        '`unknown` is not a member here: a notification either left or it did not, and the transport reports which. It is a distribution problem, not a money movement, so there is no third answer.',
      enum: ['pending', 'delivered', 'acknowledged', 'escalated', 'dead_letter'],
    },
    advisoryNotification: {
      type: 'object',
      additionalProperties: false,
      required: [
        'notification_id',
        'advisory_id',
        'company_id',
        'installation_id',
        'locale',
        'state',
        'attempts',
        'dedupe_key',
        'created_at',
      ],
      properties: {
        notification_id: {
          $ref: '#/$defs/id',
        },
        advisory_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        installation_id: {
          $ref: '#/$defs/id',
        },
        locale: {
          type: 'string',
          pattern: '^[a-z]{2}(-[A-Z]{2})?$',
        },
        state: {
          $ref: '#/$defs/notificationState',
        },
        attempts: {
          type: 'integer',
          minimum: 0,
          maximum: 16,
        },
        dedupe_key: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        acknowledged_by: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        acknowledged_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        escalated_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        action_taken: {
          type: ['string', 'null'],
          enum: ['updated', 'disabled', 'emergency_suspended', null],
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
  },
};

/** Ottili Messenger — tenant-level messaging Shared Capability — canonical digest sha256:d6de83fd4b41416b42c0802c925e94702fbf61d1f1b939073996197a2a7ac4a7 */
export const MESSENGER_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/messenger/v2',
  title: 'Ottili Messenger — tenant-level messaging Shared Capability',
  description:
    'Conversations (DM/group/channel/entity-bound), messages with threads/quotes/edits/reactions/mentions, read state, realtime SSE with cursor resume, full-text search, agents/bots/webhooks, retention/GDPR/moderation. Messaging is tenant-level: every record carries company_id; origin_surface is a display label and never changes visibility. Attachments reference the Files capability by file_id; no blobs live in messenger.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'conversation'],
  properties: {
    schema_version: {
      const: 'ottili.messenger/v2',
    },
    conversation: {
      $ref: '#/$defs/conversation',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    participantType: {
      enum: ['human', 'agent', 'system', 'guest', 'webhook', 'bot'],
    },
    participant: {
      type: 'object',
      additionalProperties: false,
      required: ['participant_id'],
      properties: {
        participant_id: {
          type: 'string',
        },
        participant_type: {
          $ref: '#/$defs/participantType',
        },
      },
    },
    subjectRef: {
      type: 'object',
      additionalProperties: false,
      required: ['type', 'id'],
      properties: {
        type: {
          type: 'string',
        },
        id: {
          type: 'string',
        },
      },
    },
    conversation: {
      type: 'object',
      additionalProperties: false,
      required: ['conversation_id', 'company_id', 'kind'],
      properties: {
        conversation_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        kind: {
          enum: ['dm', 'group', 'channel', 'entity'],
        },
        visibility: {
          enum: ['public', 'private', 'shared'],
        },
        name: {
          type: ['string', 'null'],
        },
        slug: {
          type: ['string', 'null'],
        },
        topic: {
          type: ['string', 'null'],
        },
        description: {
          type: ['string', 'null'],
        },
        subject_ref: {
          anyOf: [
            {
              $ref: '#/$defs/subjectRef',
            },
            {
              type: 'null',
            },
          ],
        },
        archived_at: {
          anyOf: [
            {
              $ref: '#/$defs/timestamp',
            },
            {
              type: 'null',
            },
          ],
        },
        origin_surface: {
          type: 'string',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    contentBlock: {
      type: 'object',
      required: ['type'],
      additionalProperties: true,
      properties: {
        type: {
          enum: ['text', 'markdown', 'code', 'link', 'mention', 'file', 'voice', 'image', 'system'],
        },
        text: {
          type: 'string',
        },
        file_id: {
          type: 'string',
        },
        url: {
          type: 'string',
        },
      },
    },
    message: {
      type: 'object',
      additionalProperties: false,
      required: ['message_id', 'conversation_id', 'seq', 'author_id', 'kind'],
      properties: {
        message_id: {
          $ref: '#/$defs/id',
        },
        conversation_id: {
          $ref: '#/$defs/id',
        },
        seq: {
          type: 'integer',
          minimum: 1,
        },
        author_id: {
          type: 'string',
        },
        author_type: {
          $ref: '#/$defs/participantType',
        },
        origin_surface: {
          type: 'string',
        },
        kind: {
          enum: ['chat', 'system', 'ephemeral', 'voice'],
        },
        content_blocks: {
          type: 'array',
          items: {
            $ref: '#/$defs/contentBlock',
          },
        },
        plain_text: {
          type: 'string',
        },
        thread_root_id: {
          type: ['string', 'null'],
        },
        quote_message_id: {
          type: ['string', 'null'],
        },
        taint: {
          type: 'object',
          additionalProperties: true,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        edited_at: {
          anyOf: [
            {
              $ref: '#/$defs/timestamp',
            },
            {
              type: 'null',
            },
          ],
        },
        deleted_at: {
          anyOf: [
            {
              $ref: '#/$defs/timestamp',
            },
            {
              type: 'null',
            },
          ],
        },
      },
    },
  },
};

/** Ottili notifications — intents, channels, preferences, dedupe, delivery status and dead letter — canonical digest sha256:b975681ae467f6f5f845fb5e48df39239241d870b711c605f73d85367beb509b */
export const NOTIFICATIONS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/notifications/v2',
  title:
    'Ottili notifications — intents, channels, preferences, dedupe, delivery status and dead letter',
  description:
    "Blueprint chapters 31 and 51. This promotes `contract://platform/notifications/v2` from an owner-hosted surface to a canonical schema. The division is that a product owns *what it wants to say* and the platform owns *whether, where and how often it is said*. An intent therefore carries message keys and typed parameters, never rendered prose: a service that accepted a formatted string would be a service in which one product's copy reaches another product's locale. Deduplication is by a caller-supplied key within a window, so a retried publish is one notification rather than two, and the window is part of the record so an operator can see why a second one was suppressed. Delivery is a state machine with a terminal dead letter: a channel that keeps failing stops being retried and becomes visible, rather than filling a queue forever.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'intent'],
  properties: {
    schema_version: {
      const: 'ottili.notifications/v2',
    },
    intent: {
      $ref: '#/$defs/notificationIntent',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    messageKey: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,5}$',
      maxLength: 160,
    },
    locale: {
      type: 'string',
      pattern: '^[a-z]{2}(-[A-Z]{2})?$',
    },
    localeBinding: {
      description:
        "One locale's rendered subject/body keys for a template. A template carries a base subject_key/body_key and may carry one binding per supported locale; the delivery resolves the recipient's locale and falls back to the base keys when no binding exists. A binding whose locale the deployment does not render is refused at registration with `locale_not_supported` rather than stored and silently ignored.",
      type: 'object',
      additionalProperties: false,
      required: ['subject_key', 'body_key'],
      properties: {
        subject_key: {
          $ref: '#/$defs/messageKey',
        },
        body_key: {
          $ref: '#/$defs/messageKey',
        },
      },
    },
    channel: {
      description:
        'Where a notification can go. `inbox` is the in-product record and is always available; the rest are transports that can fail, be disabled or be unavailable for a given actor.',
      enum: ['inbox', 'email', 'sms', 'push', 'webhook_product', 'chat'],
    },
    priority: {
      description:
        '`security` is separate from `high` because it is the one priority preferences cannot switch off. A person may decline every marketing message; they may not decline being told their password changed.',
      enum: ['low', 'normal', 'high', 'security'],
    },
    parameterValue: {
      type: ['boolean', 'integer', 'number', 'string', 'null'],
    },
    templateParameter: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'value'],
      properties: {
        name: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_]{0,31}$',
        },
        value: {
          $ref: '#/$defs/parameterValue',
        },
        data_class: {
          enum: ['public', 'operational', 'company_confidential', 'personal_data'],
        },
      },
    },
    notificationIntent: {
      description:
        "What a product asked for. It names a template and supplies parameters; the platform decides the locale, the channels and whether it is a duplicate. `dedupe_key` is the product's own idempotency key — the same key inside the window yields the same notification rather than a second one.",
      type: 'object',
      additionalProperties: false,
      required: [
        'intent_id',
        'company_id',
        'product_id',
        'template_key',
        'parameters',
        'recipients',
        'priority',
        'dedupe_key',
        'dedupe_window_seconds',
        'created_at',
      ],
      properties: {
        intent_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        template_key: {
          $ref: '#/$defs/messageKey',
        },
        parameters: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          items: {
            $ref: '#/$defs/templateParameter',
          },
        },
        recipients: {
          type: 'array',
          minItems: 1,
          maxItems: 256,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        priority: {
          $ref: '#/$defs/priority',
        },
        dedupe_key: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        dedupe_window_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 604800,
        },
        subject_reference: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          type: ['string', 'null'],
        },
      },
    },
    template: {
      description:
        "The platform's rendering contract for one intent. Body and subject are message keys resolved per locale, so a template registered by a product cannot smuggle a locale-specific string past the catalogue. `required_parameters` is checked at publish time, which turns a missing placeholder into a refused intent rather than a delivered message containing a brace.",
      type: 'object',
      additionalProperties: false,
      required: [
        'template_key',
        'owner',
        'product_id',
        'subject_key',
        'body_key',
        'required_parameters',
        'allowed_channels',
        'default_priority',
        'revision',
      ],
      properties: {
        template_key: {
          $ref: '#/$defs/messageKey',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        subject_key: {
          $ref: '#/$defs/messageKey',
        },
        body_key: {
          $ref: '#/$defs/messageKey',
        },
        required_parameters: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9_]{0,31}$',
          },
        },
        allowed_channels: {
          type: 'array',
          minItems: 1,
          maxItems: 6,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/channel',
          },
        },
        default_priority: {
          $ref: '#/$defs/priority',
        },
        category: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        bindings: {
          description:
            'Locale bindings, keyed by locale. Optional: a template registered before this field existed still answers, and a delivery whose locale has no binding falls back to the base subject_key/body_key. A binding whose locale the deployment does not render is refused with `locale_not_supported` rather than stored and silently ignored.',
          type: 'object',
          additionalProperties: false,
          patternProperties: {
            '^(de|en)$': {
              $ref: '#/$defs/localeBinding',
            },
          },
        },
      },
    },
    preference: {
      description:
        "One person's answer for one category on one channel. `security` priority ignores this by contract, not by a caller remembering to check.",
      type: 'object',
      additionalProperties: false,
      required: ['actor_id', 'company_id', 'channel', 'category', 'enabled', 'revision'],
      properties: {
        actor_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        channel: {
          $ref: '#/$defs/channel',
        },
        category: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        enabled: {
          type: 'boolean',
        },
        quiet_hours_start: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 23,
        },
        quiet_hours_end: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 23,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    deliveryState: {
      description:
        '`suppressed` is not `failed`: a notification a preference declined was handled correctly and must not be retried. `dead_letter` is terminal and visible — the queue stops, the record stays.',
      enum: ['queued', 'sending', 'delivered', 'failed', 'retrying', 'suppressed', 'dead_letter'],
    },
    deliveryAttempt: {
      type: 'object',
      additionalProperties: false,
      required: ['attempt', 'started_at', 'outcome'],
      properties: {
        attempt: {
          type: 'integer',
          minimum: 1,
          maximum: 32,
        },
        started_at: {
          $ref: '#/$defs/timestamp',
        },
        completed_at: {
          type: ['string', 'null'],
        },
        outcome: {
          enum: ['delivered', 'retryable_error', 'permanent_error', 'timeout'],
        },
        provider_receipt_id: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    delivery: {
      type: 'object',
      additionalProperties: false,
      required: [
        'delivery_id',
        'intent_id',
        'company_id',
        'recipient_id',
        'channel',
        'locale',
        'state',
        'attempts',
        'created_at',
      ],
      properties: {
        delivery_id: {
          $ref: '#/$defs/id',
        },
        intent_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        recipient_id: {
          $ref: '#/$defs/id',
        },
        channel: {
          $ref: '#/$defs/channel',
        },
        locale: {
          $ref: '#/$defs/locale',
        },
        state: {
          $ref: '#/$defs/deliveryState',
        },
        attempts: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          items: {
            $ref: '#/$defs/deliveryAttempt',
          },
        },
        suppressed_reason: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        settled_at: {
          type: ['string', 'null'],
        },
        read_at: {
          type: ['string', 'null'],
        },
      },
    },
    publishVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['accepted', 'reason_code'],
      properties: {
        accepted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'queued',
            'duplicate_suppressed',
            'unknown_template',
            'parameter_missing',
            'channel_not_allowed',
            'no_recipients',
            'wrong_company',
            'expired',
          ],
        },
        intent_id: {
          type: ['string', 'null'],
        },
        duplicate_of: {
          type: ['string', 'null'],
        },
        delivery_ids: {
          type: 'array',
          minItems: 0,
          maxItems: 1024,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
      },
    },
  },
};

/** Ottili telemetry conventions, SLI/SLO catalogue, error budgets, alerts, status and operational readiness — canonical digest sha256:c526ddc0b68f76dc28bb6b809fda16bd562013bac060bd1a2862bfd3b1aceea5 */
export const OBSERVABILITY_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/observability/v2',
  title:
    'Ottili telemetry conventions, SLI/SLO catalogue, error budgets, alerts, status and operational readiness',
  description:
    "Blueprint chapters 39 and 87. This promotes `contract://platform/observability/v2` from an owner-hosted surface to a canonical schema: the objective, its measurement, its owner, its runbook and the evidence behind its status are one document, so a status page cannot claim availability the measurement does not support. Two rules are structural rather than advisory. First, a metric's label set is declared and bounded — chapter 39 forbids high-cardinality company and user labels in shared metrics, and a budget that is only written in prose is not a budget. Second, status derives from measured objectives: `sli_backed` is required and a green CI run is not an input, because a passing pipeline says a build worked, not that a customer journey did.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'catalogue'],
  properties: {
    schema_version: {
      const: 'ottili.observability/v2',
    },
    catalogue: {
      $ref: '#/$defs/objectiveCatalogue',
    },
  },
  $defs: {
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    metricName: {
      description:
        'Prometheus-style name. The suffix carries the type, so a counter cannot be read as a gauge by a dashboard that guesses.',
      type: 'string',
      pattern: '^[a-z][a-z0-9_]*(_total|_seconds|_bytes|_ratio|_info|_count|_age_seconds)$',
    },
    labelName: {
      type: 'string',
      pattern: '^[a-z][a-z0-9_]*$',
    },
    cardinalityClass: {
      description:
        'How many distinct values a label may take. `unbounded` is not a value a shared metric may declare: chapter 39 forbids it outright, and the gate refuses it rather than warning about it. A company or subject identifier belongs in a trace or a log line, where it is indexed once, never in a metric label, where it multiplies every series.',
      enum: ['singleton', 'small_enum', 'bounded_registry', 'per_service', 'per_route'],
    },
    labelBudget: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'cardinality_class', 'max_distinct_values'],
      properties: {
        name: {
          $ref: '#/$defs/labelName',
        },
        cardinality_class: {
          $ref: '#/$defs/cardinalityClass',
        },
        max_distinct_values: {
          type: 'integer',
          minimum: 1,
          maximum: 512,
        },
        note: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    metricConvention: {
      description:
        'One shared metric, its labels and its declared ceiling. `series_ceiling` is the product of the label budgets and is stored rather than computed at read time so a review can see the number that was agreed.',
      type: 'object',
      additionalProperties: false,
      required: ['name', 'kind', 'owner', 'labels', 'series_ceiling', 'data_classes'],
      properties: {
        name: {
          $ref: '#/$defs/metricName',
        },
        kind: {
          enum: ['counter', 'gauge', 'histogram'],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        labels: {
          type: 'array',
          maxItems: 8,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/labelBudget',
          },
        },
        series_ceiling: {
          type: 'integer',
          minimum: 1,
          maximum: 100000,
        },
        data_classes: {
          description:
            "What may appear in this metric's labels. `personal_data` and `secret` are refused by the gate; the enum lists them so the refusal is a rule about a stated value rather than an absence nobody notices.",
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            enum: [
              'public',
              'operational',
              'business_contact',
              'customer_content',
              'personal_data',
              'special_category',
              'company_confidential',
              'secret',
            ],
          },
        },
        help: {
          type: 'string',
          minLength: 8,
          maxLength: 512,
        },
      },
    },
    redactionRule: {
      description:
        'A field that must never reach a log, a trace attribute, a metric label or an event payload in clear. Matching is by key name and by JSON pointer, never by value shape alone: shape matching redacts a correlation id that happens to be forty characters long and misses a six-character password, which is the exact failure the frozen implementation shipped.',
      type: 'object',
      additionalProperties: false,
      required: ['id', 'match', 'applies_to', 'mechanism', 'data_class'],
      properties: {
        id: {
          type: 'string',
          pattern: '^RED-[A-Z0-9-]{2,32}$',
        },
        match: {
          type: 'object',
          additionalProperties: false,
          required: ['kind', 'value'],
          properties: {
            kind: {
              enum: ['key_exact', 'key_substring', 'pointer', 'value_pattern'],
            },
            value: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
          },
        },
        applies_to: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            enum: [
              'log',
              'trace_attribute',
              'metric_label',
              'event_payload',
              'audit_receipt',
              'problem_detail',
            ],
          },
        },
        mechanism: {
          enum: ['removed', 'masked', 'hashed_reference', 'tokenized'],
        },
        data_class: {
          enum: [
            'secret',
            'personal_data',
            'special_category',
            'customer_content',
            'company_confidential',
          ],
        },
      },
    },
    samplingRule: {
      description:
        'Sampling is declared, not discovered. An error and a security event are never sampled away — a one-in-a-thousand trace of a failure is a failure nobody can investigate — so `always` is the only rate those decisions accept and the gate enforces it.',
      type: 'object',
      additionalProperties: false,
      required: ['id', 'signal', 'decision', 'rate'],
      properties: {
        id: {
          type: 'string',
          pattern: '^SMP-[A-Z0-9-]{2,32}$',
        },
        signal: {
          enum: ['trace', 'log', 'metric_exemplar'],
        },
        decision: {
          enum: [
            'success',
            'client_error',
            'server_error',
            'security_event',
            'slow_request',
            'job',
            'stream',
          ],
        },
        rate: {
          description:
            '`always` and `never` are values rather than 1.0 and 0.0 so an intent survives a config edit that would otherwise read as a rounding choice.',
          oneOf: [
            {
              enum: ['always', 'never'],
            },
            {
              type: 'number',
              exclusiveMinimum: 0,
              exclusiveMaximum: 1,
            },
          ],
        },
        parent_respected: {
          type: 'boolean',
        },
      },
    },
    sliKind: {
      enum: ['availability', 'latency', 'correctness', 'freshness', 'throughput', 'coverage'],
    },
    sli: {
      description:
        'How the objective is measured. `good` and `total` are metric expressions rather than a prose description, because an objective whose numerator nobody can point at is a promise, not a measurement.',
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'good', 'total', 'window_seconds'],
      properties: {
        kind: {
          $ref: '#/$defs/sliKind',
        },
        good: {
          type: 'string',
          minLength: 3,
          maxLength: 512,
        },
        total: {
          type: 'string',
          minLength: 3,
          maxLength: 512,
        },
        window_seconds: {
          type: 'integer',
          minimum: 60,
          maximum: 7776000,
        },
        threshold_seconds: {
          type: ['number', 'null'],
          exclusiveMinimum: 0,
        },
      },
    },
    objective: {
      type: 'object',
      additionalProperties: false,
      required: [
        'id',
        'title',
        'owner',
        'on_call',
        'service',
        'journey',
        'sli',
        'target_ratio',
        'error_budget_policy',
        'alerts',
        'runbook',
        'state',
      ],
      properties: {
        id: {
          type: 'string',
          pattern: '^SLO-[A-Z0-9]{2,20}-[A-Z0-9-]{2,48}$',
        },
        title: {
          type: 'string',
          minLength: 8,
          maxLength: 200,
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        on_call: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        service: {
          $ref: '#/$defs/ownerId',
        },
        journey: {
          description:
            'The customer-visible journey this objective is about. Chapter 87: a health probe tests a dependency boundary and is not a substitute for a golden journey, so an objective must name the journey it stands for.',
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        sli: {
          $ref: '#/$defs/sli',
        },
        target_ratio: {
          type: 'number',
          exclusiveMinimum: 0,
          maximum: 1,
        },
        error_budget_policy: {
          type: 'object',
          additionalProperties: false,
          required: ['window_days', 'exhausted_action'],
          properties: {
            window_days: {
              type: 'integer',
              minimum: 1,
              maximum: 90,
            },
            exhausted_action: {
              enum: [
                'freeze_feature_releases',
                'page_owner',
                'open_incident',
                'reduce_load',
                'notify_only',
              ],
            },
          },
        },
        alerts: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/alertRule',
          },
        },
        runbook: {
          description:
            'A repository-relative path. An objective whose runbook is a link into a wiki nobody can read during an outage has no runbook.',
          type: 'string',
          pattern: '^docs/runbooks/[a-z0-9-]+\\.md$',
        },
        state: {
          description:
            '`declared` means the objective exists and nothing scrapes it. That is an honest state and the status projection treats it as unmeasured, never as met.',
          enum: ['declared', 'measured', 'retired'],
        },
        dependencies: {
          type: 'array',
          maxItems: 16,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/ownerId',
          },
        },
      },
    },
    alertRule: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'severity', 'condition', 'for_seconds', 'runbook_anchor'],
      properties: {
        id: {
          type: 'string',
          pattern: '^ALR-[A-Z0-9]{2,20}-[A-Z0-9-]{2,48}$',
        },
        severity: {
          enum: ['page', 'ticket', 'info'],
        },
        condition: {
          type: 'string',
          minLength: 3,
          maxLength: 512,
        },
        for_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 86400,
        },
        runbook_anchor: {
          description:
            "The heading inside the objective's runbook that tells the responder what to do. An alert that pages someone at 03:00 towards a document with no matching section is an alert that will be silenced.",
          type: 'string',
          pattern: '^#[a-z0-9-]{3,64}$',
        },
        burn_rate: {
          type: ['number', 'null'],
          exclusiveMinimum: 0,
        },
      },
    },
    statusRecord: {
      description:
        'The customer-visible status of one component. `sli_backed` false forces `state` to `unknown`: chapter 39 says status derives from measured objectives and release evidence, so a component nobody measures is reported as unmeasured rather than green.',
      type: 'object',
      additionalProperties: false,
      required: ['component', 'state', 'sli_backed', 'computed_at', 'inputs'],
      properties: {
        component: {
          $ref: '#/$defs/ownerId',
        },
        state: {
          enum: [
            'operational',
            'degraded',
            'partial_outage',
            'major_outage',
            'maintenance',
            'unknown',
          ],
        },
        sli_backed: {
          type: 'boolean',
        },
        computed_at: {
          $ref: '#/$defs/timestamp',
        },
        inputs: {
          type: 'array',
          minItems: 0,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['objective_id', 'attainment', 'budget_remaining_ratio'],
            properties: {
              objective_id: {
                type: 'string',
                pattern: '^SLO-[A-Z0-9]{2,20}-[A-Z0-9-]{2,48}$',
              },
              attainment: {
                type: 'number',
                minimum: 0,
                maximum: 1,
              },
              budget_remaining_ratio: {
                type: 'number',
              },
            },
          },
        },
        note_key: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
        },
      },
    },
    incidentReceipt: {
      description:
        "Chapter 87: incident severity, lifecycle and post-incident actions. The receipt binds the objectives the incident consumed budget from, so 'we had an outage' and 'the objective missed' cannot drift apart.",
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'incident_id',
        'severity',
        'opened_at',
        'state',
        'components',
        'objectives',
        'commander',
      ],
      properties: {
        schema_version: {
          const: 'ottili.incident-receipt/v1',
        },
        incident_id: {
          type: 'string',
          pattern: '^INC-[0-9]{4}-[0-9]{4}$',
        },
        severity: {
          enum: ['sev1', 'sev2', 'sev3', 'sev4'],
        },
        opened_at: {
          $ref: '#/$defs/timestamp',
        },
        mitigated_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        closed_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        state: {
          enum: ['open', 'mitigated', 'closed', 'post_incident_pending'],
        },
        components: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/ownerId',
          },
        },
        objectives: {
          type: 'array',
          minItems: 0,
          items: {
            type: 'string',
            pattern: '^SLO-[A-Z0-9]{2,20}-[A-Z0-9-]{2,48}$',
          },
        },
        commander: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        privacy_breach_assessed: {
          description:
            'Chapter 87 requires a privacy/security breach hook. Null means the assessment has not been made, which is different from `false`, and a closed incident with a null assessment is refused.',
          type: ['boolean', 'null'],
        },
        post_incident_actions: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['id', 'owner', 'due_at', 'state'],
            properties: {
              id: {
                type: 'string',
                pattern: '^PIA-[0-9]{4}-[0-9]{4}$',
              },
              owner: {
                $ref: '#/$defs/ownerId',
              },
              due_at: {
                $ref: '#/$defs/timestamp',
              },
              state: {
                enum: ['open', 'done', 'cancelled'],
              },
            },
          },
        },
      },
    },
    drillReceipt: {
      description:
        'Chapter 87: a disaster-recovery objective verified by drill, and a service without restore evidence cannot make a restore promise. `verified_by` names what was checked after the restore — a restore that produced a database nobody queried is not evidence.',
      type: 'object',
      additionalProperties: false,
      required: [
        'schema_version',
        'drill_id',
        'kind',
        'component',
        'executed_at',
        'outcome',
        'objective_seconds',
        'measured_seconds',
        'verified_by',
        'evidence_digest',
      ],
      properties: {
        schema_version: {
          const: 'ottili.drill-receipt/v1',
        },
        drill_id: {
          type: 'string',
          pattern: '^DRL-[A-Z0-9-]{3,32}$',
        },
        kind: {
          enum: [
            'backup_restore',
            'alert_route',
            'runbook_walkthrough',
            'failover',
            'incident_exercise',
          ],
        },
        component: {
          $ref: '#/$defs/ownerId',
        },
        executed_at: {
          $ref: '#/$defs/timestamp',
        },
        outcome: {
          enum: ['pass', 'fail', 'partial', 'not_run', 'blocked'],
        },
        objective_seconds: {
          type: 'integer',
          minimum: 1,
        },
        measured_seconds: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        verified_by: {
          type: 'array',
          minItems: 1,
          maxItems: 16,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 200,
          },
        },
        evidence_digest: {
          $ref: '#/$defs/digest',
        },
        note: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
      },
    },
    readinessRecord: {
      description:
        "Chapter 87's checklist as data. Every field is required because the point of the list is that an unanswered item is visible; an optional 'restore_runbook' would be answered by omission in exactly the services that need it most.",
      type: 'object',
      additionalProperties: false,
      required: [
        'component',
        'owner',
        'on_call',
        'escalation',
        'objectives',
        'dashboards',
        'runbooks',
        'capacity_limits',
        'dependencies',
        'incident_severity_scheme',
        'privacy_breach_hook',
        'status_page_component',
        'customer_communication_owner',
        'dr_objective_seconds',
        'dr_last_drill',
      ],
      properties: {
        component: {
          $ref: '#/$defs/ownerId',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        on_call: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        escalation: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 128,
          },
        },
        objectives: {
          type: 'array',
          minItems: 1,
          items: {
            type: 'string',
            pattern: '^SLO-[A-Z0-9]{2,20}-[A-Z0-9-]{2,48}$',
          },
        },
        dashboards: {
          type: 'array',
          minItems: 0,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 256,
          },
        },
        runbooks: {
          type: 'array',
          minItems: 4,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^docs/runbooks/[a-z0-9-]+\\.md(#[a-z0-9-]+)?$',
          },
        },
        capacity_limits: {
          type: 'array',
          minItems: 1,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['dimension', 'limit', 'unit'],
            properties: {
              dimension: {
                type: 'string',
                minLength: 2,
                maxLength: 64,
              },
              limit: {
                type: 'number',
                exclusiveMinimum: 0,
              },
              unit: {
                type: 'string',
                minLength: 1,
                maxLength: 32,
              },
            },
          },
        },
        dependencies: {
          type: 'array',
          minItems: 0,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/ownerId',
          },
        },
        incident_severity_scheme: {
          description:
            'The severity ladder this domain uses, spelled out. A reference to a policy document elsewhere is a level of indirection nobody follows at 03:00.',
          type: 'string',
          minLength: 3,
          maxLength: 512,
        },
        privacy_breach_hook: {
          description:
            "When and how the data protection officer is brought in. Chapter 87 lists this among the things every production domain must have, and 'we would tell them' is not a hook.",
          type: 'string',
          minLength: 3,
          maxLength: 512,
        },
        status_page_component: {
          $ref: '#/$defs/ownerId',
        },
        customer_communication_owner: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        dr_objective_seconds: {
          type: 'integer',
          minimum: 1,
        },
        dr_last_drill: {
          description:
            'The drill id, or null. Null is the honest answer before the first drill and the status projection refuses to publish a restore promise for a component whose last drill is null.',
          type: ['string', 'null'],
          pattern: '^DRL-[A-Z0-9-]{3,32}$',
        },
      },
    },
    objectiveCatalogue: {
      type: 'object',
      additionalProperties: false,
      required: ['generated_at', 'objectives', 'metrics', 'redactions', 'sampling', 'readiness'],
      properties: {
        generated_at: {
          $ref: '#/$defs/timestamp',
        },
        objectives: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/objective',
          },
        },
        metrics: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/metricConvention',
          },
        },
        redactions: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/redactionRule',
          },
        },
        sampling: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/samplingRule',
          },
        },
        readiness: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/readinessRecord',
          },
        },
      },
    },
  },
};

/** Ottili Operational Intelligence Engine v1 — point-in-time features, signal lifecycle, explanation and override — canonical digest sha256:e2f71ba79a18bfbaeaf790d726fe7062e8413380851eba8b8393edde7e0c39ab */
export const OOIE_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/ooie/v2',
  title:
    'Ottili Operational Intelligence Engine v1 — point-in-time features, signal lifecycle, explanation and override',
  description:
    "Blueprint chapter 38. OOIE is an operational intelligence engine, not a general ML platform, and this schema is written to keep it that way: there is no member in which a model, a training run or a product's business meaning could be stored. Platform owns capture and signal infrastructure; a product owns its domain features and their interpretation, and a feature definition therefore names the product that owns it. Point-in-time correctness is expressed structurally. A feature value carries `as_of` *and* `observed_through`, and a computation may only read events whose `occurred_at` and whose `recorded_at` both fall at or before `as_of` — an event that happened before the cut but was recorded after it is future knowledge, and joining on `occurred_at` alone is the leak that makes a backtest look better than production ever will. Every signal starts in `shadow`: chapter 38 requires the engine to run in shadow before influencing automation, and `activated_at` is refused while `policy_gate` is absent.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'signal'],
  properties: {
    schema_version: {
      const: 'ottili.ooie/v2',
    },
    signal: {
      $ref: '#/$defs/signal',
    },
  },
  $defs: {
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    companyId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    featureId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+){2,}$',
    },
    semver: {
      type: 'string',
      pattern: '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?$',
    },
    featureDefinition: {
      description:
        'What a feature is and who owns its meaning. `owner` must not be a Platform component: chapter 38 puts domain features in the product packages, and a definition owned by `platform.ooie` would be Platform deciding what a business number means. `inputs` lists event types rather than tables, because a feature computed from a projection is a feature computed from something that can be rebuilt differently.',
      type: 'object',
      additionalProperties: false,
      required: [
        'feature_id',
        'version',
        'owner',
        'kind',
        'inputs',
        'window',
        'point_in_time',
        'data_classes',
      ],
      properties: {
        feature_id: {
          $ref: '#/$defs/featureId',
        },
        version: {
          $ref: '#/$defs/semver',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        kind: {
          enum: ['count', 'ratio', 'duration_seconds', 'amount', 'recency_seconds', 'flag'],
        },
        inputs: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+\\.v[0-9]+$',
          },
        },
        window: {
          type: 'object',
          additionalProperties: false,
          required: ['kind', 'seconds'],
          properties: {
            kind: {
              enum: ['trailing', 'calendar', 'since_inception'],
            },
            seconds: {
              type: ['integer', 'null'],
              minimum: 60,
              maximum: 63113904,
            },
          },
        },
        point_in_time: {
          description:
            '`recorded_at_bounded` is the only correct value for a feature that will ever be backtested, and it is spelled out rather than assumed. `occurred_at_only` exists so that a feature which deliberately accepts late-arriving facts has to say so, and so the gate can refuse it as an input to an automated decision.',
          enum: ['recorded_at_bounded', 'occurred_at_only'],
        },
        data_classes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            enum: [
              'public',
              'operational',
              'business_contact',
              'customer_content',
              'personal_data',
              'special_category',
              'company_confidential',
            ],
          },
        },
        description_key: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
        },
      },
    },
    featureValue: {
      description:
        'One computed value, and enough context to recompute it. `observed_through` is the watermark of the event stream at computation time; when it is earlier than `as_of` the value is incomplete and `complete` is false — a value that quietly reports a partial window as a full one is the difference between a model that works and a model that looked like it worked.',
      type: 'object',
      additionalProperties: false,
      required: [
        'feature_id',
        'definition_version',
        'company_id',
        'subject',
        'as_of',
        'observed_through',
        'complete',
        'value',
        'source_revisions',
      ],
      properties: {
        feature_id: {
          $ref: '#/$defs/featureId',
        },
        definition_version: {
          $ref: '#/$defs/semver',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        product_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        subject: {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'id'],
          properties: {
            type: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            id: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
          },
        },
        as_of: {
          $ref: '#/$defs/timestamp',
        },
        observed_through: {
          $ref: '#/$defs/timestamp',
        },
        complete: {
          type: 'boolean',
        },
        value: {
          type: ['number', 'boolean', 'null'],
        },
        event_count: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        source_revisions: {
          description:
            "The producing domains' revisions the value was computed from. Without them a value cannot be reconciled against the state that produced it, and an explanation that cannot be reconciled is a story.",
          type: 'array',
          minItems: 0,
          maxItems: 64,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 256,
          },
        },
      },
    },
    confidence: {
      description:
        'Chapter 38 requires confidence *and* uncertainty. A point estimate with no interval invites a reader to treat 0.61 and 0.60 as different; `sample_size` is required because an interval computed from four observations is not the same claim as one computed from four thousand.',
      type: 'object',
      additionalProperties: false,
      required: ['score', 'interval_low', 'interval_high', 'sample_size', 'method'],
      properties: {
        score: {
          type: 'number',
          minimum: 0,
          maximum: 1,
        },
        interval_low: {
          type: 'number',
          minimum: 0,
          maximum: 1,
        },
        interval_high: {
          type: 'number',
          minimum: 0,
          maximum: 1,
        },
        sample_size: {
          type: 'integer',
          minimum: 0,
        },
        method: {
          enum: ['threshold', 'baseline_deviation', 'rule_ensemble', 'insufficient_data'],
        },
      },
    },
    explanation: {
      description:
        "Why the signal fired, in terms a person can check. `contributions` reference feature values that exist; `baseline` states what the value was compared against, because 'unusually high' with no baseline is not an explanation. Free prose is deliberately absent — a message key resolves through the catalogue, so an explanation is translatable and cannot smuggle in an unreviewed claim.",
      type: 'object',
      additionalProperties: false,
      required: ['summary_key', 'contributions', 'baseline'],
      properties: {
        summary_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
        },
        contributions: {
          type: 'array',
          minItems: 1,
          maxItems: 16,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['feature_id', 'definition_version', 'observed', 'weight'],
            properties: {
              feature_id: {
                $ref: '#/$defs/featureId',
              },
              definition_version: {
                $ref: '#/$defs/semver',
              },
              observed: {
                type: ['number', 'boolean', 'null'],
              },
              weight: {
                type: 'number',
                minimum: -1,
                maximum: 1,
              },
            },
          },
        },
        baseline: {
          type: 'object',
          additionalProperties: false,
          required: ['window_seconds', 'statistic', 'value', 'computed_at'],
          properties: {
            window_seconds: {
              type: 'integer',
              minimum: 60,
            },
            statistic: {
              enum: ['mean', 'median', 'p95', 'prior_period', 'fixed_threshold'],
            },
            value: {
              type: ['number', 'null'],
            },
            computed_at: {
              $ref: '#/$defs/timestamp',
            },
          },
        },
        evidence: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['kind', 'ref'],
            properties: {
              kind: {
                enum: ['event', 'job', 'audit', 'receipt', 'feature_value'],
              },
              ref: {
                type: 'string',
                minLength: 1,
                maxLength: 512,
              },
              digest: {
                type: ['string', 'null'],
                pattern: '^sha256:[0-9a-f]{64}$',
              },
            },
          },
        },
      },
    },
    signalLifecycle: {
      description:
        "Chapter 38's lifecycle. `shadow` is where every signal definition starts and the only state reachable from `candidate`; nothing may move to `active` without a policy gate, and `suppressed` is reversible where `retired` is not.",
      enum: ['candidate', 'shadow', 'active', 'suppressed', 'retired'],
    },
    policyGate: {
      description:
        'What must hold before this signal may cause anything. Chapter 38: no autonomous high-risk action without policy or approval. `autonomous` is permitted only when `risk` is `low`; the combination of `high` and `autonomous` is refused by the gate rather than discouraged in a document.',
      type: 'object',
      additionalProperties: false,
      required: ['action_id', 'risk', 'authorization', 'approval_policy'],
      properties: {
        action_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+){2,}$',
        },
        risk: {
          enum: ['high', 'medium', 'low'],
        },
        authorization: {
          enum: ['autonomous', 'policy_decision', 'human_approval', 'step_up_approval'],
        },
        approval_policy: {
          type: ['string', 'null'],
          minLength: 3,
          maxLength: 128,
        },
      },
    },
    override: {
      description:
        "A person's correction of a signal, and the feedback channel chapter 38 requires. The override records the actor and the reason and never rewrites the signal: a signal that can be edited into agreeing with its reviewer produces a monitoring record that always looks accurate.",
      type: 'object',
      additionalProperties: false,
      required: ['overridden_at', 'actor', 'verdict', 'reason_code'],
      properties: {
        overridden_at: {
          $ref: '#/$defs/timestamp',
        },
        actor: {
          type: 'object',
        },
        verdict: {
          enum: ['confirmed', 'false_positive', 'not_actionable', 'duplicate', 'deferred'],
        },
        reason_code: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        note_key: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$',
        },
      },
    },
    signal: {
      type: 'object',
      additionalProperties: false,
      required: [
        'signal_id',
        'signal_type',
        'definition_version',
        'company_id',
        'subject',
        'raised_at',
        'as_of',
        'lifecycle',
        'confidence',
        'explanation',
        'shadow',
        'severity',
      ],
      properties: {
        signal_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        signal_type: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+){2,}$',
        },
        definition_version: {
          $ref: '#/$defs/semver',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        product_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        subject: {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'id'],
          properties: {
            type: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            id: {
              type: 'string',
              minLength: 1,
              maxLength: 256,
            },
          },
        },
        raised_at: {
          $ref: '#/$defs/timestamp',
        },
        as_of: {
          description:
            'The point in time the signal is a statement about. It is not `raised_at`: a signal computed from a replay is about the moment in the data, not the moment the replay ran.',
          $ref: '#/$defs/timestamp',
        },
        lifecycle: {
          $ref: '#/$defs/signalLifecycle',
        },
        shadow: {
          description:
            'True while the signal may not cause an effect. It is a separate boolean from `lifecycle` on purpose: an `active` signal can be put back into shadow for one company during an incident without retiring the definition for everyone.',
          type: 'boolean',
        },
        severity: {
          enum: ['critical', 'high', 'medium', 'low', 'informational'],
        },
        confidence: {
          $ref: '#/$defs/confidence',
        },
        explanation: {
          $ref: '#/$defs/explanation',
        },
        policy_gate: {
          oneOf: [
            {
              $ref: '#/$defs/policyGate',
            },
            {
              type: 'null',
            },
          ],
        },
        override: {
          oneOf: [
            {
              $ref: '#/$defs/override',
            },
            {
              type: 'null',
            },
          ],
        },
        activated_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        correlation_id: {
          type: ['string', 'null'],
          minLength: 8,
          maxLength: 128,
        },
      },
    },
    shadowComparison: {
      description:
        'The monitoring record chapter 38 requires: what the signal would have done against what actually happened. It is produced only for signals in shadow, and it is the evidence a promotion out of shadow has to cite.',
      type: 'object',
      additionalProperties: false,
      required: [
        'signal_type',
        'definition_version',
        'company_id',
        'window',
        'raised',
        'confirmed',
        'false_positive',
        'unreviewed',
        'computed_at',
      ],
      properties: {
        signal_type: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+){2,}$',
        },
        definition_version: {
          $ref: '#/$defs/semver',
        },
        company_id: {
          $ref: '#/$defs/companyId',
        },
        window: {
          type: 'object',
          additionalProperties: false,
          required: ['from', 'to'],
          properties: {
            from: {
              $ref: '#/$defs/timestamp',
            },
            to: {
              $ref: '#/$defs/timestamp',
            },
          },
        },
        raised: {
          type: 'integer',
          minimum: 0,
        },
        confirmed: {
          type: 'integer',
          minimum: 0,
        },
        false_positive: {
          type: 'integer',
          minimum: 0,
        },
        unreviewed: {
          type: 'integer',
          minimum: 0,
        },
        precision: {
          description:
            'Null when nothing has been reviewed. A precision of 1.0 computed from zero reviews is the number that promotes a broken signal.',
          type: ['number', 'null'],
          minimum: 0,
          maximum: 1,
        },
        computed_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
  },
};

/** Ottili payment processing — the external provider port, idempotent requests, provider receipts, refunds and reconciliation — canonical digest sha256:49d1b85687bd821f96a7f3f67cbb3970bd9300ff241351b9d378e91a8f022995 */
export const PAYMENT_PROCESSING_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/billing-service/v2',
  title:
    'Ottili payment processing — the external provider port, idempotent requests, provider receipts, refunds and reconciliation',
  description:
    "Blueprint chapter 39. This promotes `contract://platform/billing-service/v2` from an owner-hosted surface to a canonical schema for the *processing port only*. The boundary is the point of it. What is here: the provider profile, the credential reference, the idempotent request that leaves the platform, the receipt the provider returned, refunds and the reconciliation of the two. What is deliberately absent, and has no member here: invoices, allocations, credit balances, dunning and every other business record — those are HQ's, and `contract://platform/billing/v2` stays free for the Prompt 15 ledger. Two structural properties. A request carries a caller idempotency key and a body digest, and a second request with the same key and a different digest is refused rather than sent, which is what makes a retried payment one charge. And a provider receipt is immutable and carries the provider's own request id, so reconciliation compares two independently recorded facts instead of trusting one system's memory of both.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'request'],
  properties: {
    schema_version: {
      const: 'ottili.payment-processing/v2',
    },
    request: {
      $ref: '#/$defs/paymentRequest',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    secretRef: {
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    currency: {
      description:
        'ISO 4217, upper case. Three letters and nothing else: a currency field that accepts free text is how a ledger ends up with both `EUR` and `eur` and a reconciliation that silently splits.',
      type: 'string',
      pattern: '^[A-Z]{3}$',
    },
    minorAmount: {
      description:
        'Integer minor units — cents, never a decimal. A float amount is the oldest way to lose a cent per thousand transactions, and the RFC 8785 canonicaliser this system digests with refuses non-integers anyway.',
      type: 'integer',
      minimum: 0,
      maximum: 999999999999,
    },
    money: {
      type: 'object',
      additionalProperties: false,
      required: ['amount_minor', 'currency'],
      properties: {
        amount_minor: {
          $ref: '#/$defs/minorAmount',
        },
        currency: {
          $ref: '#/$defs/currency',
        },
      },
    },
    processorProfile: {
      description:
        'One configured external processor. The credential is a reference resolved by `platform.security`; ONE never sees it, and there is no member here it could be copied into.',
      type: 'object',
      additionalProperties: false,
      required: [
        'processor_id',
        'display_name',
        'credential_ref',
        'supported_currencies',
        'capabilities',
        'egress_hosts',
        'owner',
        'revision',
      ],
      properties: {
        processor_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        display_name: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        credential_ref: {
          $ref: '#/$defs/secretRef',
        },
        supported_currencies: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/currency',
          },
        },
        capabilities: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          uniqueItems: true,
          items: {
            enum: ['authorize', 'capture', 'charge', 'refund', 'void', 'payout', 'verify'],
          },
        },
        egress_hosts: {
          type: 'array',
          minItems: 1,
          maxItems: 16,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 253,
          },
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    requestState: {
      description:
        '`unknown` is a real state and the most important one: a request that timed out may or may not have charged, and recording it as `failed` is how a customer gets charged twice. It resolves only through reconciliation against the provider.',
      enum: [
        'prepared',
        'in_flight',
        'succeeded',
        'failed',
        'unknown',
        'reconciled',
        'refunded',
        'partially_refunded',
      ],
    },
    paymentRequest: {
      type: 'object',
      additionalProperties: false,
      required: [
        'request_id',
        'company_id',
        'processor_id',
        'operation',
        'amount',
        'idempotency_key',
        'body_digest',
        'state',
        'requested_by',
        'requested_at',
        'revision',
      ],
      properties: {
        request_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        processor_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        operation: {
          enum: ['authorize', 'capture', 'charge', 'refund', 'void', 'payout', 'verify'],
        },
        amount: {
          $ref: '#/$defs/money',
        },
        idempotency_key: {
          description:
            'Supplied by the caller and unique per company. The same key with a different `body_digest` is a refusal, not an overwrite — a caller that changed the amount and reused the key has a bug, and sending it would charge the new amount under the old promise.',
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        body_digest: {
          $ref: '#/$defs/digest',
        },
        state: {
          $ref: '#/$defs/requestState',
        },
        business_reference: {
          description:
            'An opaque pointer back to whatever business record caused this. The platform stores it and never interprets it: an invoice number means something to HQ and nothing here.',
          type: ['string', 'null'],
          maxLength: 256,
        },
        parent_request_id: {
          type: ['string', 'null'],
        },
        approval_receipt_id: {
          type: ['string', 'null'],
        },
        requested_by: {
          $ref: '#/$defs/id',
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
        settled_at: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    providerReceipt: {
      description:
        'What the provider said, recorded once and never edited. `provider_request_id` is their identifier for the same event, which is what a reconciliation joins on.',
      type: 'object',
      additionalProperties: false,
      required: [
        'receipt_id',
        'request_id',
        'company_id',
        'processor_id',
        'provider_request_id',
        'outcome',
        'amount',
        'received_at',
        'content_digest',
      ],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        request_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        processor_id: {
          type: 'string',
          minLength: 1,
          maxLength: 32,
        },
        provider_request_id: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        outcome: {
          enum: ['succeeded', 'declined', 'failed', 'pending', 'refunded', 'voided'],
        },
        amount: {
          $ref: '#/$defs/money',
        },
        provider_code: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        provider_message: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        received_at: {
          $ref: '#/$defs/timestamp',
        },
        content_digest: {
          $ref: '#/$defs/digest',
        },
      },
    },
    reconciliationEntry: {
      description:
        'One comparison between what the platform believes and what the provider reports. `missing_locally` is the dangerous direction — the provider charged and the platform does not know — and it is a separate outcome so it cannot be aggregated away with ordinary mismatches.',
      type: 'object',
      additionalProperties: false,
      required: [
        'entry_id',
        'company_id',
        'processor_id',
        'period_start',
        'period_end',
        'outcome',
        'compared_at',
      ],
      properties: {
        entry_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        processor_id: {
          type: 'string',
          minLength: 1,
          maxLength: 32,
        },
        request_id: {
          type: ['string', 'null'],
        },
        provider_request_id: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        period_start: {
          $ref: '#/$defs/timestamp',
        },
        period_end: {
          $ref: '#/$defs/timestamp',
        },
        outcome: {
          enum: [
            'matched',
            'amount_mismatch',
            'state_mismatch',
            'missing_locally',
            'missing_remotely',
            'duplicate_remote',
          ],
        },
        local_amount: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/money',
            },
          ],
        },
        remote_amount: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/money',
            },
          ],
        },
        compared_at: {
          $ref: '#/$defs/timestamp',
        },
        resolved_at: {
          type: ['string', 'null'],
        },
        resolution: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    submitVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['accepted', 'reason_code'],
      properties: {
        accepted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'submitted',
            'replayed',
            'idempotency_conflict',
            'unknown_processor',
            'currency_unsupported',
            'capability_unsupported',
            'egress_denied',
            'approval_required',
            'wrong_company',
            'amount_invalid',
            'in_flight',
            'unresolved',
          ],
        },
        request_id: {
          type: ['string', 'null'],
        },
        receipt_id: {
          type: ['string', 'null'],
        },
      },
    },
  },
};

/** Ottili policy decision, reason codes, obligations and cache key — canonical digest sha256:1508756b8ddbe5f7eb1a387f4ec0e72efe5c8baf5f783dd25848e66b5b282448 */
export const POLICY_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/policy/v2',
  title: 'Ottili policy decision, reason codes, obligations and cache key',
  description:
    'Blueprint chapters 28 and 62. Permissions answer whether an actor may perform an action; entitlements answer whether the company holds the capability; feature flags answer whether a rollout is enabled. They are separate decisions and this contract keeps them separate reason codes. The server is the authority — a frontend state, a UI route or a cached grant never authorises a mutation. Deny is the default: an action with no matching rule is `no_matching_rule`, never an allow. `cacheKeyInput` names every authorization-relevant dimension; the cache key is the canonical digest of exactly that object, so a decision cannot be reused across a dimension it was not decided for.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'decision'],
  properties: {
    schema_version: {
      const: 'ottili.policy/v2',
    },
    decision: {
      $ref: '#/$defs/decisionResponse',
    },
  },
  $defs: {
    canonicalId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    policyRevisionId: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    actionId: {
      description:
        '`<namespace>.<resource>.<verb>`. The namespace root is the owning domain. Platform may only publish rules in its own namespaces; an HQ, LD3 or Rooke right is declared by its product owner and merely uses this vocabulary.',
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+){2,}$',
    },
    actorType: {
      enum: ['user', 'service_account', 'bimbo', 'system', 'anonymous'],
    },
    audience: {
      enum: [
        'ottili.interactive',
        'ottili.service',
        'ottili.bimbo',
        'ottili.system',
        'ottili.public',
      ],
    },
    decisionOutcome: {
      enum: ['allow', 'deny', 'challenge', 'approval_required'],
    },
    reasonCode: {
      description:
        'Closed and stable. `no_matching_rule` is the deny-by-default outcome and is deliberately distinct from `permission_missing`: the first says nothing decided, the second says something decided no.',
      enum: [
        'allowed',
        'no_matching_rule',
        'permission_missing',
        'entitlement_missing',
        'product_not_granted',
        'membership_inactive',
        'company_scope_mismatch',
        'resource_company_mismatch',
        'operator_context_required',
        'operator_context_expired',
        'operator_scope_exceeded',
        'assurance_insufficient',
        'step_up_required',
        'approval_required',
        'delegation_expired',
        'delegation_scope_exceeded',
        'actor_chain_incoherent',
        'service_domain_mismatch',
        'service_scope_missing',
        'audience_mismatch',
        'unknown_action',
        'unknown_resource_type',
        'unknown_policy_revision',
        'namespace_not_owned',
        'rate_limited',
        'anonymous_not_permitted',
      ],
    },
    actorInput: {
      description:
        "The decision's actor. Exactly one principal and one effective actor; the delegation scope is what the chain actually carries, not what the delegate wishes it carried.",
      type: 'object',
      additionalProperties: false,
      required: [
        'principal_id',
        'effective_id',
        'actor_type',
        'audience',
        'delegation_scope',
        'assurance_level',
      ],
      properties: {
        principal_id: {
          $ref: '#/$defs/canonicalId',
        },
        effective_id: {
          $ref: '#/$defs/canonicalId',
        },
        actor_type: {
          $ref: '#/$defs/actorType',
        },
        audience: {
          $ref: '#/$defs/audience',
        },
        delegation_scope: {
          type: 'array',
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        assurance_level: {
          type: 'integer',
          minimum: 0,
          maximum: 3,
        },
      },
    },
    resourceInput: {
      type: 'object',
      additionalProperties: false,
      required: ['resource_type', 'resource_id', 'resource_company_id'],
      properties: {
        resource_type: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        resource_id: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 256,
        },
        resource_company_id: {
          description:
            "The company the resource belongs to. When it differs from the request company the decision is `resource_company_mismatch`, whatever the actor's roles say.",
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
      },
    },
    environmentInput: {
      type: 'object',
      additionalProperties: false,
      required: ['environment', 'device_trust', 'network_class'],
      properties: {
        environment: {
          enum: ['development', 'staging', 'production'],
        },
        device_trust: {
          enum: ['unknown', 'recognised', 'managed'],
        },
        network_class: {
          enum: ['public', 'corporate', 'internal'],
        },
      },
    },
    cacheKeyInput: {
      description:
        'Every dimension a decision may depend on. The cache key is the canonical digest of this object and nothing else, so adding a dimension to the policy engine without adding it here is a contract change that the generation gate catches. `tests` mutate each field in turn and assert the key moves.',
      type: 'object',
      additionalProperties: false,
      required: [
        'policy_revision',
        'action',
        'principal_id',
        'effective_id',
        'actor_type',
        'audience',
        'delegation_scope',
        'assurance_level',
        'company_id',
        'product_id',
        'resource_type',
        'resource_id',
        'resource_company_id',
        'environment',
        'device_trust',
        'network_class',
        'operator_context_id',
        'service_token_id',
        'entitlement_revision',
        'membership_revision',
      ],
      properties: {
        policy_revision: {
          $ref: '#/$defs/policyRevisionId',
        },
        action: {
          $ref: '#/$defs/actionId',
        },
        principal_id: {
          $ref: '#/$defs/canonicalId',
        },
        effective_id: {
          $ref: '#/$defs/canonicalId',
        },
        actor_type: {
          $ref: '#/$defs/actorType',
        },
        audience: {
          $ref: '#/$defs/audience',
        },
        delegation_scope: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'string',
          },
        },
        assurance_level: {
          type: 'integer',
          minimum: 0,
          maximum: 3,
        },
        company_id: {
          type: ['string', 'null'],
        },
        product_id: {
          type: ['string', 'null'],
        },
        resource_type: {
          type: 'string',
        },
        resource_id: {
          type: ['string', 'null'],
        },
        resource_company_id: {
          type: ['string', 'null'],
        },
        environment: {
          enum: ['development', 'staging', 'production'],
        },
        device_trust: {
          enum: ['unknown', 'recognised', 'managed'],
        },
        network_class: {
          enum: ['public', 'corporate', 'internal'],
        },
        operator_context_id: {
          type: ['string', 'null'],
        },
        service_token_id: {
          type: ['string', 'null'],
        },
        entitlement_revision: {
          type: ['string', 'null'],
        },
        membership_revision: {
          type: ['string', 'null'],
        },
      },
    },
    decisionRequest: {
      type: 'object',
      additionalProperties: false,
      required: [
        'decision_id',
        'action',
        'actor',
        'company_id',
        'product_id',
        'resource',
        'environment',
        'operator_context_id',
        'service_token_id',
        'requested_at',
      ],
      properties: {
        decision_id: {
          $ref: '#/$defs/canonicalId',
        },
        action: {
          $ref: '#/$defs/actionId',
        },
        actor: {
          $ref: '#/$defs/actorInput',
        },
        company_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        product_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        resource: {
          $ref: '#/$defs/resourceInput',
        },
        environment: {
          $ref: '#/$defs/environmentInput',
        },
        operator_context_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        service_token_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        requested_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    obligation: {
      description:
        'What the caller must do for an `allow` to remain valid, or must satisfy to convert a `challenge` into one. An obligation the caller does not understand is a denial, not a warning.',
      type: 'object',
      additionalProperties: false,
      required: ['type', 'required_assurance', 'audit_required', 'expires_in_seconds'],
      properties: {
        type: {
          enum: [
            'step_up',
            'approval',
            'audit_record',
            'operator_context',
            'rate_limit',
            'redact_fields',
            'require_budget',
            'four_eyes',
          ],
        },
        required_assurance: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 3,
        },
        audit_required: {
          type: 'boolean',
        },
        expires_in_seconds: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 3600,
        },
        fields: {
          description:
            'redact_fields only: field names the caller must strip before delivery. Unknown or ununderstood obligation => deny the read (fail closed).',
          type: 'array',
          items: {
            type: 'string',
            minLength: 1,
          },
          maxItems: 64,
        },
        amount_minor: {
          description:
            'require_budget only: minor-unit amount the caller must hold as a reservation before executing; integer money only, never float.',
          type: 'integer',
          minimum: 0,
        },
        currency: {
          description: 'require_budget only: ISO-4217 currency of amount_minor.',
          type: 'string',
          minLength: 3,
          maxLength: 3,
        },
      },
    },
    decisionResponse: {
      description:
        '`ttl_seconds` is 0 for anything that must be re-decided at execution time (chapter 28: sensitive actions require fresh evaluation). `cache_key` is present even when the ttl is 0, so a caller that caches anyway is still caching against the full dimension set.',
      type: 'object',
      additionalProperties: false,
      required: [
        'decision_id',
        'decision',
        'reason_code',
        'policy_revision',
        'obligations',
        'ttl_seconds',
        'cache_key',
        'decided_at',
      ],
      properties: {
        decision_id: {
          $ref: '#/$defs/canonicalId',
        },
        decision: {
          $ref: '#/$defs/decisionOutcome',
        },
        reason_code: {
          $ref: '#/$defs/reasonCode',
        },
        policy_revision: {
          $ref: '#/$defs/policyRevisionId',
        },
        obligations: {
          type: 'array',
          maxItems: 8,
          items: {
            $ref: '#/$defs/obligation',
          },
        },
        ttl_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 300,
        },
        cache_key: {
          $ref: '#/$defs/digest',
        },
        decided_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    policyRule: {
      description:
        "One rule of a ruleset. `namespace` must be owned by the ruleset's owner: Platform cannot invent a product right, and a product cannot write a rule in the Platform namespace.",
      type: 'object',
      additionalProperties: false,
      required: [
        'action',
        'effect',
        'required_roles',
        'required_entitlements',
        'required_assurance',
        'allows_operator_context',
        'allows_service_audience',
        'ttl_seconds',
      ],
      properties: {
        action: {
          $ref: '#/$defs/actionId',
        },
        effect: {
          enum: ['allow', 'deny', 'challenge', 'approval_required'],
        },
        required_roles: {
          type: 'array',
          maxItems: 8,
          uniqueItems: true,
          items: {
            enum: ['owner', 'company_admin', 'employee', 'viewer'],
          },
        },
        required_entitlements: {
          type: 'array',
          maxItems: 8,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        required_assurance: {
          type: 'integer',
          minimum: 0,
          maximum: 3,
        },
        allows_operator_context: {
          type: 'boolean',
        },
        allows_service_audience: {
          type: 'boolean',
        },
        ttl_seconds: {
          type: 'integer',
          minimum: 0,
          maximum: 300,
        },
      },
    },
    policyRevision: {
      type: 'object',
      additionalProperties: false,
      required: [
        'revision_id',
        'namespace',
        'owner',
        'ruleset_digest',
        'rule_count',
        'published_at',
        'published_by',
      ],
      properties: {
        revision_id: {
          $ref: '#/$defs/policyRevisionId',
        },
        namespace: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)+$',
        },
        ruleset_digest: {
          $ref: '#/$defs/digest',
        },
        rule_count: {
          type: 'integer',
          minimum: 0,
        },
        published_at: {
          type: 'string',
          format: 'date-time',
        },
        published_by: {
          $ref: '#/$defs/canonicalId',
        },
      },
    },
  },
};

/** Ottili privacy — data-subject cases, consent, retention, legal hold, connector receipts and the breach register — canonical digest sha256:081dcc60141e720eddeb6c5d69342ae8851e5aeb759427a902cb5f2246c60fb7 */
export const PRIVACY_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/privacy/v2',
  title:
    'Ottili privacy — data-subject cases, consent, retention, legal hold, connector receipts and the breach register',
  description:
    'Blueprint chapters 79 and 80 and §10 of LEGAL_COMPLIANCE_AND_GOVERNANCE.md. Three properties are load-bearing. A case type carries its own deadline and its own evidence: collapsing consent withdrawal or an Article 22 objection into deletion loses the deadline that applies to it and the human review it requires. A deletion is answered by *receipts from the stores that hold the data*, one per connector, so "deleted" is a set of acknowledgements rather than a status field somebody set. And a legal hold suspends deletion only inside its declared scope and only while it has an unexpired review date — a hold with no expiry is an indefinite exception nobody revisits, which is how a retention promise quietly stops being true.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'case'],
  properties: {
    schema_version: {
      const: 'ottili.privacy/v2',
    },
    case: {
      $ref: '#/$defs/privacyCase',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,23}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    caseType: {
      description:
        "Every right chapter 80 enumerates, each its own type. `consent_withdrawal` and `automated_decision_objection` are not deletions and do not share deletion's path; `complaint_referral` exists so a supervisory-authority referral is tracked rather than answered as an ordinary request.",
      enum: [
        'access',
        'portability_export',
        'correction',
        'restriction',
        'objection',
        'deletion',
        'consent_withdrawal',
        'automated_decision_objection',
        'complaint_referral',
      ],
    },
    caseState: {
      description:
        '`identity_pending` is separate from `open` because a request whose requester is unverified must not start discovering data. `partially_denied` is a distinct terminal state: an answer that refused part of a request is not a fulfilled one and its reasons are part of the record.',
      enum: [
        'intake',
        'identity_pending',
        'open',
        'discovering',
        'awaiting_approval',
        'fulfilling',
        'fulfilled',
        'partially_denied',
        'denied',
        'withdrawn',
        'expired',
      ],
    },
    identityAssurance: {
      description:
        'How much was established, and with the least data that established it. `elevated` is for the cases where an ordinary session is not enough; asking for a passport scan to answer an access request is itself a processing decision.',
      enum: ['session', 'verified_email', 'elevated', 'administrator_asserted', 'unverified'],
    },
    denialGround: {
      description:
        'A partial or full denial names a ground. Free text alone would let "we could not" and "we are not required to" look the same to an auditor.',
      enum: [
        'not_data_subject',
        'manifestly_unfounded',
        'excessive_repetition',
        'third_party_rights',
        'legal_obligation_to_retain',
        'legal_hold',
        'trade_secret',
        'out_of_scope',
        'identity_not_established',
      ],
    },
    privacyCase: {
      type: 'object',
      additionalProperties: false,
      required: [
        'case_id',
        'type',
        'state',
        'company_id',
        'received_at',
        'due_at',
        'identity_assurance',
        'scope',
      ],
      properties: {
        case_id: {
          $ref: '#/$defs/id',
        },
        type: {
          $ref: '#/$defs/caseType',
        },
        state: {
          $ref: '#/$defs/caseState',
        },
        company_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        subject_ref: {
          description:
            'A pseudonymous reference to the data subject, not their identity. Identity minimisation applies to the case record itself.',
          type: ['string', 'null'],
          maxLength: 256,
        },
        requested_by_actor_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        received_at: {
          $ref: '#/$defs/timestamp',
        },
        due_at: {
          $ref: '#/$defs/timestamp',
        },
        extended_to: {
          description:
            'An extension is an explicit act with a reason. A due date that simply moves is a deadline nobody missed.',
          type: ['string', 'null'],
          format: 'date-time',
        },
        extension_reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        identity_assurance: {
          $ref: '#/$defs/identityAssurance',
        },
        scope: {
          type: 'object',
          additionalProperties: false,
          required: ['products', 'data_classes'],
          properties: {
            products: {
              type: 'array',
              maxItems: 32,
              items: {
                type: 'string',
              },
            },
            data_classes: {
              type: 'array',
              maxItems: 64,
              items: {
                type: 'string',
              },
            },
            from: {
              type: ['string', 'null'],
              format: 'date-time',
            },
            to: {
              type: ['string', 'null'],
              format: 'date-time',
            },
          },
        },
        denials: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['ground', 'detail'],
            properties: {
              ground: {
                $ref: '#/$defs/denialGround',
              },
              detail: {
                type: 'string',
                minLength: 1,
                maxLength: 512,
              },
              scope_ref: {
                type: ['string', 'null'],
                maxLength: 256,
              },
            },
          },
        },
        result_ref: {
          description:
            'Where the answer was delivered. A secure reference, never the payload: an export inside the case record is an export in every backup of the case record.',
          type: ['string', 'null'],
          maxLength: 512,
        },
        result_digest: {
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        closed_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
    connectorReceipt: {
      description:
        "One store's answer for one case. Chapter 79: a YAML promise is not a control, and neither is a status field — the evidence that a system deleted something is that system saying so, with a count and a time.",
      type: 'object',
      additionalProperties: false,
      required: ['receipt_id', 'case_id', 'connector_id', 'kind', 'outcome', 'at'],
      properties: {
        receipt_id: {
          $ref: '#/$defs/id',
        },
        case_id: {
          $ref: '#/$defs/id',
        },
        connector_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        kind: {
          description:
            'The seven classes chapter 79 requires a lifecycle to reach. A connector set missing `backups` or `subprocessor` is a deletion that stops at the edge of what is convenient.',
          enum: [
            'primary_store',
            'files',
            'search',
            'cache',
            'analytics',
            'backup',
            'subprocessor',
          ],
        },
        operation: {
          enum: ['export', 'delete', 'anonymize', 'restrict', 'correct'],
        },
        outcome: {
          enum: ['completed', 'not_applicable', 'deferred_to_expiry', 'held', 'failed'],
        },
        record_count: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        deferred_until: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        hold_id: {
          type: ['string', 'null'],
        },
        detail: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        content_digest: {
          $ref: '#/$defs/digest',
          description:
            'SHA-256 content digest (ch.80 enterprise pattern 6, tamper-evident): the digest of the receipt payload the store actually recorded, so an auditor can tell a re-issued or guessed receipt from the one that was stored.',
        },
        at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    retentionPolicy: {
      description:
        'A versioned rule for one data class. `trigger` names the event that starts the clock, because "90 days" without a starting point is not a retention period.',
      type: 'object',
      additionalProperties: false,
      required: ['policy_id', 'version', 'data_class', 'trigger', 'retain_days', 'owner'],
      properties: {
        policy_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        version: {
          type: 'integer',
          minimum: 1,
        },
        data_class: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        product: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        trigger: {
          enum: [
            'record_created',
            'last_activity',
            'account_deleted',
            'company_deleted',
            'contract_terminated',
            'app_uninstalled',
            'consent_withdrawn',
          ],
        },
        retain_days: {
          type: 'integer',
          minimum: 0,
          maximum: 36500,
        },
        backup_retain_days: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 36500,
        },
        mechanism: {
          enum: ['purge', 'anonymize', 'soft_delete_then_purge'],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        evidence_ref: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    legalHold: {
      description:
        'A bounded suspension of deletion. `expires_at` and `review_at` are both required: a hold with neither is an exception that outlives the reason for it, and the retention promise it suspends stays suspended forever.',
      type: 'object',
      additionalProperties: false,
      required: [
        'hold_id',
        'reason',
        'authority_ref',
        'scope',
        'created_at',
        'expires_at',
        'review_at',
        'status',
      ],
      properties: {
        hold_id: {
          $ref: '#/$defs/id',
        },
        reason: {
          type: 'string',
          minLength: 8,
          maxLength: 512,
        },
        authority_ref: {
          description:
            'Who ordered it, outside this system. A hold this system could author is a hold engineering can place on its own data.',
          type: 'string',
          minLength: 3,
          maxLength: 512,
        },
        scope: {
          type: 'object',
          additionalProperties: false,
          required: ['companies', 'data_classes'],
          properties: {
            companies: {
              type: 'array',
              maxItems: 256,
              items: {
                type: 'string',
              },
            },
            data_classes: {
              type: 'array',
              maxItems: 64,
              items: {
                type: 'string',
              },
            },
            products: {
              type: 'array',
              maxItems: 32,
              items: {
                type: 'string',
              },
            },
            subject_refs: {
              type: 'array',
              maxItems: 256,
              items: {
                type: 'string',
              },
            },
          },
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          $ref: '#/$defs/timestamp',
        },
        review_at: {
          $ref: '#/$defs/timestamp',
        },
        released_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        status: {
          enum: ['active', 'expired', 'released'],
        },
      },
    },
    consentCategory: {
      enum: ['strictly_necessary', 'functional', 'analytics', 'marketing', 'personalisation'],
    },
    consentVendor: {
      description:
        'A runtime vendor and the category that gates it. The scanner compares what actually loaded against this table, so a vendor that is absent here and present at runtime is an undisclosed one rather than an unnoticed one.',
      type: 'object',
      additionalProperties: false,
      required: ['vendor_id', 'category', 'hosts', 'status'],
      properties: {
        vendor_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        display_name: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        category: {
          $ref: '#/$defs/consentCategory',
        },
        hosts: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 256,
          },
        },
        subprocessor_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        status: {
          enum: ['APPROVED', 'PENDING_REVIEW', 'REJECTED'],
        },
      },
    },
    consentRecord: {
      description:
        "One person's choice, per category, bound to the cookie-policy version that described it. A withdrawal is a new record, never an edit: the history is the proof.",
      type: 'object',
      additionalProperties: false,
      required: ['consent_id', 'subject_ref', 'policy_version', 'decisions', 'recorded_at'],
      properties: {
        consent_id: {
          $ref: '#/$defs/id',
        },
        subject_ref: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        company_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        policy_version: {
          type: 'string',
          minLength: 1,
          maxLength: 64,
        },
        policy_digest: {
          type: ['string', 'null'],
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        decisions: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['category', 'granted'],
            properties: {
              category: {
                $ref: '#/$defs/consentCategory',
              },
              granted: {
                type: 'boolean',
              },
            },
          },
        },
        channel: {
          enum: ['banner', 'consent_center', 'api', 'do_not_track_default'],
        },
        supersedes_consent_id: {
          type: ['string', 'null'],
        },
        recorded_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    breachCase: {
      description:
        "§10's workflow, with the clock that matters. `authority_due_at` is 72 hours from awareness where the role decision says the notification duty is Ottili's; a processor's duty is to notify the controller without undue delay and is a different field.",
      type: 'object',
      additionalProperties: false,
      required: [
        'breach_id',
        'detected_at',
        'aware_at',
        'role_decision',
        'state',
        'severity',
        'owner',
      ],
      properties: {
        breach_id: {
          $ref: '#/$defs/id',
        },
        security_incident_ref: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        detected_at: {
          $ref: '#/$defs/timestamp',
        },
        aware_at: {
          $ref: '#/$defs/timestamp',
        },
        role_decision: {
          enum: ['controller', 'processor', 'UNDECIDED'],
        },
        state: {
          enum: [
            'triage',
            'assessing',
            'notifying_controller',
            'notifying_authority',
            'notifying_subjects',
            'remediating',
            'closed',
            'not_a_breach',
          ],
        },
        severity: {
          enum: ['low', 'medium', 'high', 'critical'],
        },
        affected_companies: {
          type: 'array',
          maxItems: 1024,
          items: {
            type: 'string',
          },
        },
        data_classes: {
          type: 'array',
          maxItems: 64,
          items: {
            type: 'string',
          },
        },
        subject_count_estimate: {
          type: ['integer', 'null'],
          minimum: 0,
        },
        authority_due_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        authority_notified_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        controller_notified_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        subjects_notified_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
        notification_decision: {
          description:
            'Whether notification is required, and why. A decision not to notify is a decision and is recorded as one.',
          enum: [
            'required',
            'not_required_low_risk',
            'not_required_not_personal_data',
            'UNDECIDED',
          ],
        },
        decision_rationale: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        closed_at: {
          type: ['string', 'null'],
          format: 'date-time',
        },
      },
    },
  },
};

/** Ottili problem document (RFC 7807 compatible) — canonical digest sha256:0ae051cc9947b6aa733b9da8518247af80beaf882c496ad98a3bed5937eb06e5 */
export const PROBLEM_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/problem/v1',
  title: 'Ottili problem document (RFC 7807 compatible)',
  description:
    'Blueprint chapter 18. `type`, `title`, `status`, `detail` and `instance` are the RFC 7807 members; `code`, `request_id`, `trace_id`, `retryable` and `field_errors` are the Ottili extension members RFC 7807 section 3.2 permits. Every non-2xx response and every locally raised contract violation is this document.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'type',
    'code',
    'title',
    'status',
    'request_id',
    'trace_id',
    'retryable',
  ],
  properties: {
    schema_version: {
      const: 'ottili.problem/v1',
    },
    type: {
      description:
        'Stable problem identifier. `about:blank` is only valid when `status` alone fully describes the problem.',
      type: 'string',
      minLength: 1,
      maxLength: 512,
    },
    code: {
      $ref: '#/$defs/problemCode',
    },
    title: {
      type: 'string',
      minLength: 1,
      maxLength: 256,
    },
    status: {
      type: 'integer',
      minimum: 100,
      maximum: 599,
    },
    detail: {
      type: ['string', 'null'],
      maxLength: 4096,
    },
    instance: {
      type: ['string', 'null'],
      maxLength: 2048,
    },
    request_id: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
    },
    trace_id: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
    },
    retryable: {
      type: 'boolean',
    },
    retry_after_seconds: {
      type: ['integer', 'null'],
      minimum: 0,
    },
    field_errors: {
      type: ['array', 'null'],
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['path', 'code', 'message_key'],
        properties: {
          path: {
            type: 'string',
            minLength: 1,
            maxLength: 512,
          },
          code: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
          message_key: {
            type: 'string',
            minLength: 1,
            maxLength: 256,
          },
        },
      },
    },
  },
  $defs: {
    problemCode: {
      description:
        'The closed Platform error taxonomy. A domain may not invent a top-level code; it narrows through `type` and `field_errors`. ADR-0009 is the normative taxonomy.',
      enum: [
        'contract_violation',
        'unauthenticated',
        'reauthentication_required',
        'step_up_required',
        'permission_denied',
        'entitlement_required',
        'approval_required',
        'company_context_required',
        'company_access_denied',
        'not_found',
        'conflict',
        'revision_mismatch',
        'idempotency_key_required',
        'idempotency_key_reused',
        'validation_failed',
        'unknown_scope',
        'unsupported_contract_version',
        'invalid_cursor',
        'rate_limited',
        'quota_exceeded',
        'dependency_unavailable',
        'dependency_degraded',
        'timeout',
        'maintenance',
        'not_implemented',
        'internal_error',
      ],
    },
  },
};

/** Ottili Product Manifest v2 — canonical digest sha256:ef53f7f1e8e910d9ff8dbbed8ca5a2b6f355d9f5bb60abd63cde9c391153b44c */
export const PRODUCT_MANIFEST_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/product-manifest/v2',
  title: 'Ottili Product Manifest v2',
  description:
    'Blueprint chapter 19. Authored by a product, registered with Platform. It describes a product — never Auth or Console surfaces, which use the Platform Surface Manifest. Manifests are immutable by (product_id, product_version, module_id, module_version, digest).',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'manifest_version',
    'product_family_id',
    'product_id',
    'product_version',
    'module_id',
    'module_version',
    'owner',
    'host',
    'display',
    'routes',
    'data_classes',
    'compatibility',
    'integrity',
  ],
  properties: {
    schema_version: {
      const: 'ottili.product/v2',
    },
    manifest_version: {
      $ref: '#/$defs/semver',
    },
    product_family_id: {
      $ref: '#/$defs/dottedId',
    },
    namespace: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*$',
      description:
        "The vocabulary root this product owns: its search projections, notification templates, search providers and policy actions are named <namespace>.<local>. A manifest that declares none owns the root of its product_id, which is the Platform's deprecation window for manifests written before the field.",
    },
    product_id: {
      $ref: '#/$defs/dottedId',
    },
    product_version: {
      $ref: '#/$defs/semver',
    },
    module_id: {
      $ref: '#/$defs/dottedId',
    },
    module_version: {
      $ref: '#/$defs/semver',
    },
    owner: {
      $ref: '#/$defs/dottedId',
    },
    host: {
      type: 'object',
      additionalProperties: false,
      required: ['surface_id', 'route_base'],
      properties: {
        surface_id: {
          $ref: '#/$defs/dottedId',
        },
        route_base: {
          $ref: '#/$defs/routeBase',
        },
      },
    },
    display: {
      type: 'object',
      additionalProperties: false,
      required: ['name_key', 'accent_token'],
      properties: {
        name_key: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        accent_token: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
      },
    },
    routes: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'path', 'required_permissions'],
        properties: {
          id: {
            $ref: '#/$defs/dottedId',
          },
          path: {
            $ref: '#/$defs/relativeRoute',
          },
          required_permissions: {
            type: 'array',
            uniqueItems: true,
            items: {
              type: 'string',
              pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
            },
          },
        },
      },
    },
    capabilities: {
      type: ['object', 'null'],
    },
    actions: {
      description:
        "The product's Action catalogue (workstream J, chapter 33). `catalog_ref` names the contract the catalogue is published under and stays required, because a product's Actions are provider-owned contract surface and Platform never invents a contract id for them. `definitions` is the projection input: every declaration becomes a versioned, tenant- and product-scoped ActionDefinition in the same transaction that accepts the revision, and an Action a later revision no longer declares is deprecated rather than silently forgotten. A product that declares no `definitions` publishes no Actions through this manifest; the direct definition route exists for exactly that case. Absent `actions` and the product declares no catalogue at all.",
      type: ['object', 'null'],
      additionalProperties: false,
      required: ['catalog_ref'],
      properties: {
        catalog_ref: {
          $ref: '#/$defs/contractRef',
        },
        definitions: {
          type: 'array',
          items: {
            $ref: '#/$defs/productAction',
          },
        },
      },
    },
    data_classes: {
      type: 'array',
      minItems: 1,
      uniqueItems: true,
      items: {
        type: 'string',
        pattern: '^[a-z][a-z0-9_]*$',
      },
    },
    events: {
      type: ['array', 'null'],
      uniqueItems: true,
      items: {
        type: 'string',
        pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+\\.v[0-9]+$',
      },
    },
    legal_profile: {
      type: ['string', 'null'],
      maxLength: 128,
    },
    ai_profile: {
      type: ['string', 'null'],
      maxLength: 128,
    },
    entitlements: {
      description:
        "HQ 29.3 names `entitlements`, `settings` and `health` among a product manifest's minimum metadata, and the three blocks below are the product-manifest half of what `contract://platform/app-manifest/v2` already carries for an App. HQ 29.3 is one sentence and both manifest kinds answer it, so the Platform would otherwise hold two vocabularies for the same three words. Every pattern, enum and shape below is therefore byte-for-byte the one `app-manifest.v2` publishes, repeated here for the reason that schema already states: the two documents are generated separately into the TypeScript and Python contract runtimes and neither validator can resolve a cross-document `$ref`; copying the pattern is the smaller risk than a reference nothing can check. A future single source for both is the contract owner's decision, recorded in `docs/lane-requests/contracts-core-1.md`. This block carries capability *ids* only — what the product needs, and what it hands a company — and nothing that decides their value: whether an id is actually granted stays `contract://platform/entitlements/v2`'s decision, and prices, plans and billing terms stay `contract://platform/marketplace/v2`'s. A product that could express a condition here (`unless`, `when`, a threshold) would be a second policy engine answering the same question as `contract://platform/policy/v2`, so the block has no room for one. Optional, for the same reason `legal_profile` and `capabilities` are: requiring the key would invalidate every manifest signed before the field existed, and a signature over bytes that no longer validate is a worse failure than a submission refused with a reason a publisher can act on.",
      type: 'object',
      additionalProperties: false,
      required: ['requires'],
      properties: {
        requires: {
          description:
            "Capability ids that must be granted in the company before the product may be used. An id nothing knows is refused at submission rather than installed as an entitlement the company never granted, which is the difference between a product discovering a missing entitlement and a company discovering a product that silently degraded. Unlike `provides`, this list is deliberately *not* restricted to the product's own namespace: consuming another domain's capability is what the block is for.",
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/capabilityId',
          },
        },
        provides: {
          description:
            "Capability ids this product itself contributes to a company that uses it. Naming them is what makes the grant reviewable: a capability that appears only at runtime would be a product widening a company's authority without anything to consent to. Every id must sit in this product's own namespace, because `actions` are namespaced `<product_id>.<name>` by this contract and a manifest that hands out a capability in another product's namespace is squatting it in the one vocabulary it cannot version its way out of.",
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/capabilityId',
          },
        },
      },
    },
    settings: {
      description:
        "HQ 29.3 names `settings` among a product manifest's minimum metadata, and chapter 34 makes Settings a Platform-owned surface rather than a product's private store — cross-product workflows call actions and events (chapter 22), never another product's configuration. Both halves below are therefore written in `contract://platform/settings/v2`'s *own* vocabulary, the same `key`, `value_type`, `writable_scopes`, `default_value` and `data_class` the settings service already understands, so a declaration here is the same record a company would write through the settings surface rather than a second kind of configuration that needs a second implementation. `writable_scopes` may only name scopes `contract://platform/settings/v2` actually has, for the same reason and in the same words as the App manifest. Optional for the same reason `entitlements` is.",
      type: 'object',
      additionalProperties: false,
      required: ['declarations'],
      properties: {
        declarations: {
          description:
            "The settings this product declares, in the settings service's own declaration shape. A key must be namespaced by the declaring product's own `product_id`, which is what stops two products claiming one key — the collision is then a registration failure at submission rather than whichever product wrote last. The key namespace is the one rule this contract cannot state: it does not know the `product_id` the declaration arrives under, so the registry refuses an unnamespaced key rather than the schema guessing a prefix.",
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['key', 'title', 'value_type', 'default_value', 'data_class'],
            properties: {
              key: {
                $ref: '#/$defs/settingKey',
              },
              title: {
                type: 'string',
                minLength: 1,
                maxLength: 160,
              },
              description: {
                type: ['string', 'null'],
                maxLength: 1024,
              },
              value_type: {
                $ref: '#/$defs/settingValueType',
              },
              options: {
                description:
                  'The permitted values of an `enum` setting. Required when `value_type` is `enum` and refused otherwise, because an enumeration nobody can enumerate is a setting a company cannot be shown in a UI.',
                type: ['array', 'null'],
                minItems: 1,
                uniqueItems: true,
                items: {
                  type: ['boolean', 'integer', 'number', 'string'],
                },
              },
              default_value: {
                description:
                  'Always present, even for a `secret_ref`, where it is null. A setting with no default has no answer when nothing has been set, and "undefined" reaching a caller is how a boolean becomes three-valued. A `secret_ref` that arrives with a value here is refused rather than published: a secret written into a manifest is a secret in every log that carries the manifest.',
                type: ['boolean', 'integer', 'number', 'string', 'null'],
              },
              writable_scopes: {
                type: 'array',
                minItems: 1,
                maxItems: 5,
                uniqueItems: true,
                items: {
                  $ref: '#/$defs/settingsScopeKind',
                },
              },
              data_class: {
                $ref: '#/$defs/settingDataClass',
              },
              requires_approval: {
                type: 'boolean',
              },
            },
          },
        },
      },
    },
    health: {
      description:
        "HQ 29.3 names `health` among a product manifest's minimum metadata. It is a probe declaration and nothing else: chapter 39 requires customer-visible status to derive from measured service objectives and release evidence rather than static product metadata, so a manifest may say *where* the host measures and may never state what the answer is. There is deliberately no status, no severity and no `healthy` flag — a product that could assert its own health would make a declaration a second authority over the measurement the host already owns. `additionalProperties: false` is therefore the rule and not a courtesy: a field a publisher invents here (`status`, `healthy`, `degraded`) is a field nobody reads, and the cost of silently ignoring it is a monitoring page that always looks fine. Absent means the host measures nothing beyond the transport it observes anyway.",
      type: 'object',
      additionalProperties: false,
      required: ['probes'],
      properties: {
        probes: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          uniqueItems: true,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['id', 'uri', 'interval_seconds'],
            properties: {
              id: {
                $ref: '#/$defs/declarationId',
              },
              uri: {
                description:
                  'Where the host measures, absolute and `https://`. A URI carrying credentials (`https://user:token@host/…`) is refused at submission rather than at measurement, when the finding costs a company its monitoring instead of a publisher their submission.',
                type: 'string',
                pattern: '^https://[^@\\s]+$',
              },
              interval_seconds: {
                type: 'integer',
                minimum: 60,
                maximum: 86400,
              },
              timeout_seconds: {
                type: 'integer',
                minimum: 1,
                maximum: 60,
              },
            },
          },
        },
      },
    },
    compatibility: {
      type: 'object',
      additionalProperties: false,
      required: ['foundation'],
      properties: {
        foundation: {
          $ref: '#/$defs/range',
        },
        contracts: {
          type: ['object', 'null'],
          propertyNames: {
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
          },
        },
      },
    },
    search_projections: {
      type: ['array', 'null'],
      uniqueItems: true,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['projection', 'subject_type', 'policy_action'],
        properties: {
          projection: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
            description:
              "One search projection this product feeds. The id is `<product_id>.<local>`, so two products cannot claim the same projection and the search lane's `projections` table has one row per id. Absent means the product declares no projection.",
          },
          subject_type: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
          policy_action: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
            description:
              'The permission the post-query check asks `platform.decide` about for every hit under this projection.',
          },
        },
      },
    },
    notification_templates: {
      type: ['array', 'null'],
      uniqueItems: true,
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'template_key',
          'subject_key',
          'body_key',
          'required_parameters',
          'allowed_channels',
          'default_priority',
        ],
        properties: {
          template_key: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
            description:
              '<product_id>.<local_key>. The first segment is the product namespace, so a template key is the vocabulary of exactly one product and `publish()` refuses an intent whose product_id disagrees with the row.',
          },
          subject_key: {
            type: 'string',
            minLength: 1,
            maxLength: 256,
          },
          body_key: {
            type: 'string',
            minLength: 1,
            maxLength: 256,
          },
          required_parameters: {
            type: 'array',
            maxItems: 32,
            uniqueItems: true,
            items: {
              type: 'string',
              pattern: '^[a-z][a-z0-9_]{0,31}$',
            },
          },
          allowed_channels: {
            type: 'array',
            minItems: 1,
            maxItems: 6,
            uniqueItems: true,
            items: {
              enum: ['inbox', 'email', 'sms', 'push', 'webhook_product', 'chat'],
            },
          },
          default_priority: {
            enum: ['low', 'normal', 'high', 'security'],
          },
          category: {
            type: ['string', 'null'],
            maxLength: 64,
          },
        },
      },
    },
    search_providers: {
      description:
        'Capability 8 of lane p1-registration: which surface serves this product\'s search. The registry derives the entries (`searchProviderEntry` in `services/registry/src/search-notify-declarations.mjs`); the Foundation reads them from the live manifest at read time rather than from a second store, so there is exactly one authority for "who serves product X\'s search". A product that does not declare one reads as an empty list, which a shell renders as the platform default. Optional, for the same reason `search_projections` is: requiring the key would invalidate every manifest signed before the field existed.',
      type: ['array', 'null'],
      uniqueItems: true,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['provider_id', 'endpoint'],
        properties: {
          provider_id: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
            description:
              'The id of the surface this product feeds. `<product_id>.<local>`, so two products cannot claim the same provider and the derivation refuses a namespace this manifest does not own.',
          },
          endpoint: {
            type: 'string',
            minLength: 1,
            maxLength: 512,
            description:
              'Where the host asks this provider. Absolute; the derivation refuses an empty string at submission rather than at query time.',
          },
          projection_kinds: {
            type: 'array',
            maxItems: 16,
            uniqueItems: true,
            items: {
              enum: [
                'product',
                'variant',
                'warehouse',
                'customer',
                'order',
                'invoice',
                'report',
                'custom',
              ],
            },
            description:
              'Which projection kinds this provider serves. Closed to the same vocabulary `search_projections` uses, so a provider cannot advertise a kind the search lane does not admit.',
          },
        },
      },
    },
    integrity: {
      $ref: '#/$defs/integrity',
    },
  },
  $defs: {
    dottedId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    range: {
      type: 'string',
      minLength: 1,
      maxLength: 128,
    },
    routeBase: {
      description: 'Absolute, no trailing slash except the bare root, no wildcards, no query.',
      type: 'string',
      pattern: '^/(?:[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*)?$',
    },
    relativeRoute: {
      type: 'string',
      pattern: '^/(?:[a-z0-9:{}][a-z0-9:{}._-]*(?:/[a-z0-9:{}][a-z0-9:{}._-]*)*)?$',
    },
    contractRef: {
      type: 'string',
      pattern:
        '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+$',
    },
    contractRefFragment: {
      description:
        "A registered contract schema, optionally naming one subschema inside it. The same rule as `contractRef` with the fragment Platform needs to point at one definition inside a product's contract rather than the whole document.",
      type: 'string',
      pattern:
        '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+(#[A-Za-z][A-Za-z0-9_]*)?$',
    },
    actionDataClass: {
      enum: [
        'public',
        'operational',
        'business_contact',
        'customer_content',
        'personal_data',
        'special_category',
        'company_confidential',
        'secret',
      ],
    },
    capabilityId: {
      description:
        "Byte-for-byte the `capabilityId` pattern of `contract://platform/entitlements/v2`, which is also the pattern `app-manifest.v2` repeats. Repeated here for the third time on purpose rather than `$ref`-ed across documents, because the schemas are generated separately into the TypeScript and Python contract runtimes and a cross-document reference is not something either validator can resolve; copying the pattern is the smaller risk than a reference nothing can check. A future single source for all three is the contract owner's decision, recorded in `docs/lane-requests/contracts-core-1.md`.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
    },
    settingKey: {
      description:
        'Byte-for-byte the `settingKey` pattern of `contract://platform/settings/v2`, for the same reason as `capabilityId`. Namespaced by owner so two products cannot claim one key.',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,5}$',
      maxLength: 160,
    },
    settingsScopeKind: {
      description:
        'Byte-for-byte the `scopeKind` enum of `contract://platform/settings/v2`, which is also what `app-manifest.v2` repeats. It has five members and no `app` and no `installation`, and that absence is the contract as it stands rather than an oversight here: a product that needs a scope the settings service cannot store is refused at submission with a named reason, instead of being handed a scope that silently loses its value.',
      enum: ['device', 'user', 'product', 'company', 'platform'],
    },
    settingValueType: {
      description: 'Byte-for-byte the `valueType` enum of `contract://platform/settings/v2`.',
      enum: [
        'boolean',
        'integer',
        'number',
        'string',
        'enum',
        'duration_seconds',
        'secret_ref',
        'json',
      ],
    },
    settingDataClass: {
      description:
        'Byte-for-byte the `data_class` enum of `contract://platform/settings/v2`. Chapter 17 requires a declared data classification, and a setting nobody classified is a setting nobody knows how long to keep.',
      enum: ['public', 'operational', 'company_confidential', 'personal_data', 'secret'],
    },
    declarationId: {
      description:
        "The name a declaration carries inside this manifest. Not dotted: a dot would blur where the product id ends and the declaration begins, which is the ambiguity that lets one product squat another's namespace. `actions.name` above uses an underscore for the same reason.",
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(_[a-z0-9]+)*$',
      maxLength: 64,
    },
    actionDataDestination: {
      enum: ['none', 'ottili_internal', 'customer_tenant', 'third_party', 'public_internet'],
    },
    actionEffects: {
      description:
        "The declared effects, in `contract://platform/action/v1`'s own vocabulary rather than this manifest's. It is spelled out here because it is the one block the projection must never infer: Platform cannot know what a product's Action will read, write or reach, and an Action that declares less than it does fails closed at execution with an effect-escalation security event.",
      type: 'object',
      additionalProperties: false,
      required: ['mutation', 'externality', 'reversibility', 'reads', 'writes', 'destinations'],
      properties: {
        mutation: {
          enum: ['none', 'create', 'update', 'delete', 'mixed'],
        },
        externality: {
          enum: ['none', 'ottili', 'third_party', 'public'],
        },
        reversibility: {
          enum: ['reversible', 'compensatable', 'irreversible'],
        },
        reads: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/actionDataClass',
          },
        },
        writes: {
          type: 'array',
          uniqueItems: true,
          items: {
            $ref: '#/$defs/actionDataClass',
          },
        },
        destinations: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/actionDataDestination',
          },
        },
      },
    },
    actionApproval: {
      description:
        'Declares that this Action needs an approval before it may execute. The projection carries it into the ActionDefinition unchanged, and a preflight of a definition that declares one answers `approval_required` — an Action that declared an approval cannot quietly start running without it.',
      type: 'object',
      additionalProperties: false,
      required: ['policy', 'expires_in_seconds'],
      properties: {
        policy: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        expires_in_seconds: {
          type: 'integer',
          minimum: 60,
          maximum: 2592000,
        },
      },
    },
    actionDeprecation: {
      description:
        'Retires this version at publication. A definition that arrives already deprecated is still accepted, still signed and still in the history — the history is the evidence — but it is excluded from the catalogue, so no client is offered a plan for an Action nobody serves.',
      type: 'object',
      additionalProperties: false,
      required: ['status', 'message_key'],
      properties: {
        status: {
          enum: ['deprecated', 'withdrawn'],
        },
        message_key: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        sunset_at: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 64,
        },
      },
    },
    productAction: {
      description:
        "One Action this product exposes, written in the product's own vocabulary. The projection namespaces it: the ActionDefinition id is `<product_id>.<name>`, so two products that both declare `send_invoice` cannot collide and a consumer never has to guess whose Action an id names. The declaration is carried into the ActionDefinition rather than interpreted, with exactly two derivations, both stated here because a projection that invents anything else is a second authority: the definition's `owner` is this manifest's `owner`, and its `retry_safety` follows `idempotency` (anything other than `none` is `idempotency_key_required`, because a retry that carries no key is not safe).",
      type: 'object',
      additionalProperties: false,
      required: [
        'name',
        'version',
        'input_schema',
        'output_schema',
        'effect_summary_schema',
        'effects',
        'idempotency',
        'required_permission',
      ],
      properties: {
        name: {
          description:
            "The Action's name inside the product's namespace. Not dotted: a dot here would blur where the product id ends and the Action begins, which is precisely the ambiguity that lets one product squat another's namespace.",
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(_[a-z0-9]+)*$',
          minLength: 1,
          maxLength: 64,
        },
        version: {
          $ref: '#/$defs/semver',
        },
        title_key: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 256,
        },
        description_key: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 256,
        },
        input_schema: {
          $ref: '#/$defs/contractRefFragment',
        },
        output_schema: {
          $ref: '#/$defs/contractRefFragment',
        },
        effect_summary_schema: {
          $ref: '#/$defs/contractRefFragment',
        },
        risk_class: {
          description:
            'How dangerous running this Action is, as the product assesses it; absent means `moderate`. Platform does not compute it: only the product knows whether its Action moves money, touches a person or reaches the public. It is disclosed in the catalogue so a consumer — Rooke included — can rank and gate without executing anything.',
          type: 'string',
          enum: ['low', 'moderate', 'high', 'critical'],
        },
        required_permission: {
          description:
            "The one permission the Action's execution is authorized against. The projection publishes it as the definition's sole `required_permissions` entry, so the Action cannot be invoked by a caller who holds some other permission of the same product.",
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        required_entitlements: {
          type: 'array',
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
          },
        },
        approval: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/actionApproval',
            },
          ],
        },
        idempotency: {
          enum: ['required', 'supported', 'none'],
        },
        supports_dry_run: {
          description:
            'Whether this Action can be asked what it would do without doing it. Absent means `false`: an Action that cannot dry-run must not be told it can, because a consumer that plans against a dry run that does not exist is planning against a promise nobody kept.',
          type: 'boolean',
        },
        timeout_seconds: {
          description:
            "How long one execution may take before the plan's execution is abandoned. Absent means 30 seconds — a stated default rather than an open-ended one, because a consumer preflighting a long Action needs a bound to show.",
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 86400,
        },
        cancellation: {
          description:
            'How the Action stops when it is asked to. Absent means `cooperative`: the handler observes cancellation and finishes its current step. An Action that cannot be stopped says `unsupported` rather than inheriting a promise it will not keep.',
          enum: ['cooperative', 'transactional', 'unsupported'],
        },
        effects: {
          $ref: '#/$defs/actionEffects',
        },
        deprecation: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/actionDeprecation',
            },
          ],
        },
      },
    },
    integrity: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'digest', 'signature'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
      },
    },
  },
};

/** Ottili Registry projection — canonical digest sha256:b22c0fe4a15bf26c6c08ed6e06f9196e12c502efed18687f916e145b82d96add */
export const PROJECTION_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/projection/v1',
  title: 'Ottili Registry projection',
  description:
    'Blueprint chapters 60 and 61: version, changelog, status, product and API views are *derived*, never authored. Each projection names the exact release record and registry revision it was generated from, so a displayed version that disagrees with the Release Manifest is a detectable defect rather than an opinion. CURRENT_STATE_EVIDENCE section 10 measured five disagreeing version truths in v1; this schema exists to make that impossible to reproduce.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'projection',
    'generated_at',
    'source_release_id',
    'source_revision_id',
    'source_chain_digest',
    'entries',
    'integrity',
  ],
  properties: {
    schema_version: {
      const: 'ottili.registry-projection/v1',
    },
    projection: {
      enum: ['version', 'changelog', 'status', 'product', 'api'],
    },
    generated_at: {
      type: 'string',
      format: 'date-time',
    },
    source_release_id: {
      type: 'string',
      pattern: '^[a-z0-9][a-z0-9.-]{2,127}$',
    },
    source_revision_id: {
      type: 'string',
      pattern: '^rev_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    source_chain_digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    audience: {
      enum: [
        'engineering_alpha',
        'public_apache_package_alpha',
        'private_managed_beta',
        'public_beta_free',
        'paid_enterprise_ga',
      ],
    },
    published: {
      description:
        'False until an explicit publication gate opens. A projection is generated long before it may be shown to anyone.',
      type: 'boolean',
    },
    entries: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['key', 'value'],
        properties: {
          key: {
            type: 'string',
            minLength: 1,
            maxLength: 256,
          },
          value: {
            type: 'string',
            minLength: 0,
            maxLength: 4096,
          },
          detail: {
            type: ['string', 'null'],
            maxLength: 4096,
          },
        },
      },
    },
    integrity: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'digest'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
  },
};

/** Ottili Registry mutation audit entry — canonical digest sha256:45e7a88b384cd4ab0fb3bcceea02050907bd9d2b573df93bc1193fd1a327fd26 */
export const REGISTRY_AUDIT_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/registry-audit/v1',
  title: 'Ottili Registry mutation audit entry',
  description:
    'Workstream B: registry mutations are audited. Rejections are recorded as deliberately as acceptances — a rejected duplicate route claim or a contradicted auth domain is exactly the evidence an operator needs, and a registry that only logs its successes cannot show why a claim was refused.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'audit_id',
    'occurred_at',
    'actor',
    'operation',
    'record_kind',
    'record_id',
    'expected_revision_id',
    'outcome',
    'reason_code',
  ],
  properties: {
    schema_version: {
      const: 'ottili.registry-audit/v1',
    },
    audit_id: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
    },
    occurred_at: {
      type: 'string',
      format: 'date-time',
    },
    actor: {
      type: 'object',
    },
    operation: {
      enum: ['create', 'update', 'deprecate', 'revoke'],
    },
    record_kind: {
      enum: [
        'product',
        'platform_surface',
        'app',
        'domain',
        'route',
        'capability_range',
        'release',
      ],
    },
    record_id: {
      type: 'string',
      minLength: 1,
      maxLength: 256,
    },
    expected_revision_id: {
      type: ['string', 'null'],
      pattern: '^rev_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    resulting_revision_id: {
      type: ['string', 'null'],
      pattern: '^rev_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    outcome: {
      enum: ['accepted', 'rejected'],
    },
    reason_code: {
      description:
        'Why this submission ended the way it did. `accepted` is the only success; every other value is a refusal the publisher must be able to name and fix, which is why this enum is closed and why a refusal the registry can raise has to be here. A registry that writes an entry whose reason_code is not in this list publishes a document that violates its own contract, so adding a refusal to the registry and adding its code here are one change, not two. The list grows by addition only: a code is never withdrawn while a stored audit entry may still carry it.',
      enum: [
        'accepted',
        'schema_invalid',
        'integrity_mismatch',
        'signature_invalid',
        'unknown_key',
        'revision_conflict',
        'record_revoked',
        'route_collision',
        'domain_collision',
        'auth_domain_contradiction',
        'retired_auth_domain',
        'unowned_operation',
        'owner_mismatch',
        'release_digest_mismatch',
        'immutable_identity_changed',
        'publisher_signature_missing',
        'publisher_signature_invalid',
        'publisher_key_algorithm_unsupported',
        'publisher_key_unknown',
        'publisher_key_revoked',
        'publisher_key_expired',
        'publisher_key_not_yet_valid',
        'publisher_key_company_mismatch',
        'publisher_key_environment_refused',
        'projection_refused',
        'permission_undeclared',
        'legal_profile_unknown',
        'compatibility_unsatisfiable',
        'environment_rollout_unknown',
        'route_id_collision',
        'action_namespace_not_owned',
        'action_version_ambiguous',
        'entitlement_self_granted',
        'entitlement_namespace_foreign',
        'setting_key_not_namespaced',
        'setting_key_duplicate',
        'setting_default_secret',
        'setting_options_invalid',
        'health_probe_duplicate',
        'health_probe_uri_invalid',
        'revision_store_unavailable',
      ],
    },
    detail: {
      type: ['string', 'null'],
      maxLength: 1024,
    },
  },
};

/** Ottili Registry revision — canonical digest sha256:c4b501f77db289d5c544361b890f168e486abcd1b5be804472a7db2df724bd5c */
export const REGISTRY_REVISION_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/registry-revision/v1',
  title: 'Ottili Registry revision',
  description:
    'Workstream B. Every registry record is written as an immutable, signed revision in a per-record hash chain. `record_digest` covers the record; `chain_digest` covers the previous chain digest, the sequence and the record digest, so editing any historical revision invalidates every later one. Mutations are expected-revision-bound: a writer states the revision it believes is current, and a mismatch is a conflict rather than a lost update.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'revision_id',
    'sequence',
    'record_kind',
    'record_id',
    'previous_revision_id',
    'previous_chain_digest',
    'operation',
    'created_at',
    'created_by',
    'record',
    'record_digest',
    'chain_digest',
    'signature',
  ],
  properties: {
    schema_version: {
      const: 'ottili.registry-revision/v1',
    },
    revision_id: {
      type: 'string',
      pattern: '^rev_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    sequence: {
      type: 'integer',
      minimum: 1,
    },
    record_kind: {
      enum: [
        'product',
        'platform_surface',
        'app',
        'domain',
        'route',
        'capability_range',
        'release',
      ],
    },
    record_id: {
      type: 'string',
      minLength: 1,
      maxLength: 256,
    },
    previous_revision_id: {
      type: ['string', 'null'],
      pattern: '^rev_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    previous_chain_digest: {
      type: ['string', 'null'],
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    operation: {
      enum: ['create', 'update', 'deprecate', 'revoke'],
    },
    created_at: {
      type: 'string',
      format: 'date-time',
    },
    created_by: {
      type: 'object',
      additionalProperties: false,
      required: ['actor_type', 'actor_id', 'audience'],
      properties: {
        actor_type: {
          enum: ['user', 'service_account', 'bimbo', 'system'],
        },
        actor_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        audience: {
          enum: ['ottili.interactive', 'ottili.service', 'ottili.bimbo', 'ottili.system'],
        },
      },
    },
    record: {
      type: 'object',
    },
    record_digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    chain_digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    signature: {
      type: 'object',
      additionalProperties: false,
      required: ['key_id', 'algorithm', 'value'],
      properties: {
        key_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        algorithm: {
          const: 'ed25519',
        },
        value: {
          type: 'string',
          pattern: '^[A-Za-z0-9_-]{86}$',
        },
      },
    },
  },
};

/** Ottili Release Manifest v1 — canonical digest sha256:899878c7240e4390c5fae08a4f9d470363c0a3ff7de6d1a450768ab027b01821 */
export const RELEASE_MANIFEST_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/release-manifest/v1',
  title: 'Ottili Release Manifest v1',
  description:
    'Blueprint chapters 60 and 61. One Release Registry record binds source SHA, versions, contract and schema digests, artifact digests, SBOM, provenance, signature, migration version, audience profile and the rollback manifest. CURRENT_STATE_EVIDENCE section 10 recorded five disagreeing version truths (public changelog 1.0.9, tag 1.0.10, service 1.0.9, app metadata 0.1.0, F workspaces 1.0.13, O Foundation 1.0.10); every public projection is derived from this record and from nothing else.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'release_id',
    'subject',
    'source',
    'versions',
    'contracts',
    'artifacts',
    'sbom',
    'provenance',
    'migration',
    'audience',
    'rollback',
    'integrity',
  ],
  properties: {
    schema_version: {
      const: 'ottili.release/v1',
    },
    release_id: {
      type: 'string',
      pattern: '^[a-z0-9][a-z0-9.-]{2,127}$',
    },
    subject: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'id', 'owner'],
      properties: {
        kind: {
          enum: [
            'product',
            'platform_surface',
            'app',
            'foundation',
            'service',
            'platform_packages',
          ],
        },
        id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
      },
    },
    source: {
      type: 'object',
      additionalProperties: false,
      required: ['repository', 'commit', 'tree_digest'],
      properties: {
        repository: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        commit: {
          type: 'string',
          pattern: '^[0-9a-f]{40}$',
        },
        tree_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
    versions: {
      type: 'object',
      additionalProperties: false,
      required: ['release_version', 'components'],
      properties: {
        release_version: {
          $ref: '#/$defs/semver',
        },
        components: {
          type: 'array',
          minItems: 1,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['name', 'version'],
            properties: {
              name: {
                type: 'string',
                minLength: 1,
                maxLength: 128,
              },
              version: {
                $ref: '#/$defs/semver',
              },
            },
          },
        },
      },
    },
    contracts: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['contract_id', 'version', 'schema_digest'],
        properties: {
          contract_id: {
            type: 'string',
            pattern:
              '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+$',
          },
          version: {
            $ref: '#/$defs/semver',
          },
          schema_digest: {
            type: 'string',
            pattern: '^sha256:[0-9a-f]{64}$',
          },
        },
      },
    },
    artifacts: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'kind', 'digest'],
        properties: {
          name: {
            type: 'string',
            minLength: 1,
            maxLength: 256,
          },
          kind: {
            enum: ['npm_tarball', 'python_wheel', 'container_image', 'static_bundle'],
          },
          digest: {
            type: 'string',
            pattern: '^sha256:[0-9a-f]{64}$',
          },
        },
      },
    },
    sbom: {
      type: 'object',
      additionalProperties: false,
      required: ['format', 'digest', 'component_count'],
      properties: {
        format: {
          enum: ['cyclonedx-1.5-json', 'spdx-2.3-json'],
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        component_count: {
          type: 'integer',
          minimum: 1,
        },
      },
    },
    provenance: {
      type: 'object',
      additionalProperties: false,
      required: ['builder_id', 'build_type', 'invocation_digest', 'materials_digest'],
      properties: {
        builder_id: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        build_type: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
        invocation_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        materials_digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
    migration: {
      type: 'object',
      additionalProperties: false,
      required: ['migration_version', 'forward_only'],
      properties: {
        migration_version: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        forward_only: {
          type: 'boolean',
        },
      },
    },
    audience: {
      description:
        'Blueprint chapter 60 release profiles. The profile decides which gates are mandatory; `engineering_alpha` explicitly never permits a customer-facing claim.',
      type: 'object',
      additionalProperties: false,
      required: ['profile', 'public_claim_allowed'],
      properties: {
        profile: {
          enum: [
            'engineering_alpha',
            'public_apache_package_alpha',
            'private_managed_beta',
            'public_beta_free',
            'paid_enterprise_ga',
          ],
        },
        public_claim_allowed: {
          type: 'boolean',
        },
      },
    },
    health_gate: {
      description:
        "What healthy means for this release, declared by the release. Blueprint chapter 74 criterion 10 pairs an immutable artifact with a health-DRIVEN rollback, and a gate can only be driven by something the release itself names; a gate built on nothing the release says degenerates into a comparison on one HTTP status code. The Platform's own readiness probe is the concrete case: it answers 200 ready while /v2/status answers 200 degraded, because every component that is not ok is marked required: false. A host in that state has six failing components and a green gate. Optional, because a manifest written before this field existed cannot be made invalid by it; required_components then carries minItems 1, so a release that opts into being gated has to say what must be true, and naming nothing stays the defect this block makes expressible rather than the default.",
      type: 'object',
      additionalProperties: false,
      required: ['objective', 'window_seconds', 'min_observations', 'required_components'],
      properties: {
        objective: {
          description:
            'The named reading of health this release is gated on, rather than a status code. all_required_components_ok requires each named component to be ok. all_required_components_healthy additionally refuses a component that is merely degraded, which is the difference between a host whose six failing components are optional and one whose optional component is degraded deliberately. sli_within_objective delegates the judgement to a named indicator and its threshold, and is the only member that is a claim about a number.',
          enum: [
            'all_required_components_ok',
            'all_required_components_healthy',
            'sli_within_objective',
          ],
        },
        sli: {
          description:
            'The indicator behind sli_within_objective, and refused for the other two objectives: a threshold nothing consults is a number an operator believes is being watched. minLength 1 on the name for the same reason required_components has minItems 1 - an empty objective is a gate that measures nothing and reports success.',
          type: 'object',
          additionalProperties: false,
          required: ['name', 'operator', 'threshold'],
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 64,
              pattern: '^[a-z][a-z0-9._-]{0,63}$',
            },
            operator: {
              enum: ['lt', 'lte', 'eq', 'gte', 'gt'],
            },
            threshold: {
              type: 'number',
            },
          },
        },
        window_seconds: {
          description:
            'How long the candidate is observed before it is judged. One sample is not a decision: a process that is healthy at the single moment it is asked has demonstrated nothing, and a gate that reads once is a gate a process about to fail can pass.',
          type: 'integer',
          minimum: 1,
          maximum: 86400,
        },
        min_observations: {
          description:
            'How many independent observations the window must contain. This is what stops a long window from being satisfied by a single sample spread thinly across it.',
          type: 'integer',
          minimum: 1,
          maximum: 10000,
        },
        required_components: {
          description:
            'The components that must be ok for this release to be judged healthy, named as the health surface reports them; /v2/health/ready and /v2/status publish the same component names. minItems 1 is deliberate and is the difference between a gate that can see a degraded host and one that cannot.',
          type: 'array',
          minItems: 1,
          maxItems: 256,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
            pattern: '^[a-z][a-z0-9._-]{0,63}$',
          },
        },
      },
    },
    deployment: {
      description:
        'The environment a release is actually running in, and the closed set of configuration it is allowed to receive. Three measured defects live in this one block and all three have the same shape: a value the operator believed they had set, and the running process did not have. First, a production declaration can be silently overwritten - the host refuses --host=0.0.0.0 and refuses a missing --fixture, but the unit inherits the NODE_ENV of whatever shell invoked it, so a deployment can be declared production and started as something else. environment is the single declaration and promoted_from is the chain that produced it, so a release that reached production without a staging predecessor is visible in the record instead of in a shell history. Second, the variable set is a fixed list written into two lines of a shell script, so every deployment variable outside it is dropped in silence: an exported OTTILI_CORS_ORIGINS is discarded and the gateway falls back to no allowlist, which is contract-correct and not what the operator meant. required_variables turns that list into a declaration, and a name absent from it has no defined value here. Third, a product unit starts from a placeholder DATABASE_URL copied out of .env.example under Restart=always, so an unresolved secret presents as a crash loop every three seconds rather than as a refusal. secret_refs is the only member that can carry a secret and it carries a URI, never a value, and there is deliberately no default: the placeholder in .env.example is a default that already shipped.',
      type: 'object',
      additionalProperties: false,
      required: ['environment', 'required_variables'],
      properties: {
        environment: {
          $ref: '#/$defs/environment',
        },
        promoted_from: {
          description:
            'The environments this release was promoted through, in order. A staging environment that no record names is a shell script somebody runs by hand, and a rollback rehearsed only against production is a rollback rehearsed against customers.',
          type: ['array', 'null'],
          minItems: 1,
          maxItems: 3,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/environment',
          },
        },
        required_variables: {
          description:
            'The closed set of configuration this deployment receives. A name not listed here has no defined value in this release, which is the default-deny that the fixed shell list was reaching for by accident.',
          type: 'array',
          minItems: 1,
          maxItems: 256,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/deploymentVariable',
          },
        },
      },
    },
    rollback: {
      type: 'object',
      additionalProperties: false,
      required: ['strategy', 'target_release_id', 'verified'],
      properties: {
        strategy: {
          enum: ['redeploy_previous_digest', 'forward_fix_only', 'restore_from_backup'],
        },
        target_release_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        verified: {
          type: 'boolean',
        },
        evidence: {
          $ref: '#/$defs/rollbackEvidence',
        },
      },
    },
    integrity: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'digest', 'signature'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
      },
    },
  },
  $defs: {
    semver: {
      type: 'string',
      pattern:
        '^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$',
    },
    environment: {
      description:
        "development|staging|production, repeated verbatim from contract://platform/policy/v2 and contract://platform/rollout/v2 because a canonical schema may not depend on another canonical schema's internals, and a sixth spelling of the same three words would be worse than a copied list. The repository still carries five such lists - cloud/v2 adds test, domain-manifest/v1 and security/v2 spell the first entry integration - and reconciling them is the contract owner's decision, filed rather than decided here.",
      enum: ['development', 'staging', 'production'],
    },
    secretRef: {
      description:
        'How a secret is named: a URI, never a value. The version is part of the reference so a rotation is a new reference rather than the same name meaning something new, which is what makes a rollback to a known secret state possible. platform/security/v2 remains the authority; this is the shape of the pointer, not a second store.',
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    deploymentVariable: {
      description:
        'One declared configuration input of a deployment. secret_refs empty means the deployment supplies the value itself; non-empty means it must be resolved from the secret store before the unit starts, and a reference that does not resolve is a refusal rather than a fallback to the placeholder. There is no default member and no member that can hold a value, so a secret cannot be written into a release record and an unset secret cannot be papered over with one.',
      type: 'object',
      additionalProperties: false,
      required: ['name', 'required', 'secret_refs'],
      properties: {
        name: {
          description:
            "The environment variable name, upper snake case, as the unit's Environment= line spells it.",
          type: 'string',
          minLength: 2,
          maxLength: 64,
          pattern: '^[A-Z][A-Z0-9_]{1,63}$',
        },
        required: {
          description:
            'Whether the deployment refuses to start without this variable. A variable that is not required and has no value is simply absent, which is the one honest reading of an undeclared variable; the difference from today is that the answer is declared here instead of emerging from which two lines of a shell script somebody edited.',
          type: 'boolean',
        },
        secret_refs: {
          description:
            'The secret references this variable is resolved from, in order of preference. minItems 0 is allowed and means not a secret.',
          type: 'array',
          minItems: 0,
          maxItems: 8,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/secretRef',
          },
        },
      },
    },
    rollbackEvidence: {
      description:
        "The receipt for verified. verified true on its own asserts that a rollback happened and was checked, and carries nothing that could be checked - chapter 90's claims success without evidence, in the shape it takes in a release record, and the shape nobody notices because the boolean is true. This is what a reader can verify instead: which release was abandoned, which one took its place, when, what the gate concluded, and the digest of the manifest the claim was computed over, so a receipt cannot be lifted onto a different release. It stays optional and verified stays required, because a manifest written before this field existed cannot be made invalid, and because removing either one is a breaking change to a record that is already signed.",
      type: 'object',
      additionalProperties: false,
      required: [
        'performed_at',
        'from_release_id',
        'to_release_id',
        'gate_outcome',
        'manifest_digest',
      ],
      properties: {
        performed_at: {
          description:
            'When the rollback was performed, RFC 3339 with an offset. A receipt without a time cannot be ordered against the release it describes.',
          type: 'string',
          minLength: 20,
          maxLength: 64,
          pattern:
            '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?(Z|[+-][0-9]{2}:[0-9]{2})$',
        },
        from_release_id: {
          description:
            "The release that was abandoned. Matches this record's own release_id when the rollback undoes the release the record describes, and is a different id when the record is itself the receipt for a rollback that happened after it.",
          type: 'string',
          minLength: 3,
          maxLength: 128,
          pattern: '^[a-z0-9][a-z0-9.-]{2,127}$',
        },
        to_release_id: {
          description:
            'The release that took its place, or null when the strategy is forward_fix_only and nothing was redeployed.',
          type: ['string', 'null'],
          minLength: 3,
          maxLength: 128,
          pattern: '^[a-z0-9][a-z0-9.-]{2,127}$',
        },
        gate_outcome: {
          description:
            'What the health gate concluded, recorded even when it is failed. A rollback that succeeded is the receipt a later release needs most, and a receipt that only exists for the happy path is a receipt that exists exactly when it is not needed.',
          enum: ['passed', 'failed'],
        },
        manifest_digest: {
          description:
            'The integrity.digest of the manifest this claim was computed over, so the receipt is bound to the bytes it describes and cannot be reused against a re-signed release.',
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
      },
    },
  },
};

/** Ottili pagination, cursor, revision, idempotency and request/trace context — canonical digest sha256:db3b2c8cfc3ca7307be92aad908881557abdef4dfe352bd6d5936d44a7c34da5 */
export const REQUEST_CONTEXT_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/request-context/v1',
  title: 'Ottili pagination, cursor, revision, idempotency and request/trace context',
  description:
    'Blueprint chapters 17, 36 and 39. One cursor semantic, one revision semantic and one idempotency semantic for the whole platform — CURRENT_STATE_EVIDENCE records several competing cursor and SemVer implementations; this schema is the single owner. The decoded cursor is bound to the company and to the sort it was issued for, so a cursor cannot be replayed across tenants or across a different ordering.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'request_id', 'trace_id'],
  properties: {
    schema_version: {
      const: 'ottili.request-context/v1',
    },
    request_id: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
    },
    trace_id: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
    },
    span_id: {
      type: ['string', 'null'],
      minLength: 8,
      maxLength: 128,
    },
    correlation_id: {
      type: ['string', 'null'],
      minLength: 8,
      maxLength: 128,
    },
    causation_id: {
      type: ['string', 'null'],
      minLength: 8,
      maxLength: 128,
    },
    idempotency_key: {
      $ref: '#/$defs/idempotencyKeyOrNull',
    },
    if_match: {
      type: ['string', 'null'],
      minLength: 1,
      maxLength: 256,
    },
    company_id: {
      type: ['string', 'null'],
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
  },
  $defs: {
    idempotencyKey: {
      description:
        'Client-supplied replay key. Required on every mutating operation whose action declares `idempotency: required`; a missing key is `idempotency_key_required`, never an accepted retry.',
      type: 'string',
      pattern: '^[A-Za-z0-9][A-Za-z0-9._~-]{15,127}$',
    },
    idempotencyKeyOrNull: {
      type: ['string', 'null'],
      pattern: '^[A-Za-z0-9][A-Za-z0-9._~-]{15,127}$',
    },
    revision: {
      description:
        'Opaque resource revision. Compared byte-wise; never parsed for ordering by a consumer.',
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    pageRequest: {
      type: 'object',
      additionalProperties: false,
      required: ['limit'],
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
        },
        cursor: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 4096,
        },
      },
    },
    cursorPayload: {
      description:
        'The decoded cursor. Encoded form is base64url over the RFC 8785 canonical JSON of this object. `company_id` and `sort` binding make a cursor non-transferable between tenants and orderings.',
      type: 'object',
      additionalProperties: false,
      required: ['v', 'sort', 'last_key', 'issued_at'],
      properties: {
        v: {
          const: 1,
        },
        sort: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        last_key: {
          type: 'string',
          minLength: 1,
          maxLength: 512,
        },
        company_id: {
          type: ['string', 'null'],
          pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
        },
        issued_at: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
    revisionPrecondition: {
      type: 'object',
      additionalProperties: false,
      required: ['mode'],
      properties: {
        mode: {
          enum: ['required', 'supported', 'none'],
        },
        if_match: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 256,
        },
      },
    },
  },
};

/** Ottili rollout — typed feature flags, scoped targeting, staged rollout, kill switch and evaluation — canonical digest sha256:dbae34297bb854a3f5b24d6a732e65479a3f13b5e0eb532bf30fa5eea94c15ab */
export const ROLLOUT_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/settings-service/v2',
  title:
    'Ottili rollout — typed feature flags, scoped targeting, staged rollout, kill switch and evaluation',
  description:
    'Blueprint chapters 36 and 66. This promotes `contract://platform/settings-service/v2` from an owner-hosted surface to a canonical schema for the one rollout authority. `platform.settings` owns it because R0 assigns the frozen `services/feature_flag_service` there; the Redis owner it replaces is adapted, never given a second write path. Three properties matter. A flag is typed and its variants are declared, so a boolean flag cannot start returning a string. Evaluation is a pure function of the flag revision and the evaluation context and returns the revision it used, which is what makes a stale cache detectable rather than merely suspected. And the kill switch is not a rollout stage at 0 percent: it is a separate member that short-circuits before targeting, so turning something off never depends on the correctness of the targeting rules that are misbehaving.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'flag'],
  properties: {
    schema_version: {
      const: 'ottili.rollout/v2',
    },
    flag: {
      $ref: '#/$defs/flagDefinition',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    flagKey: {
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,4}$',
      maxLength: 128,
    },
    flagType: {
      enum: ['boolean', 'string', 'integer', 'json'],
    },
    environment: {
      enum: ['development', 'staging', 'production'],
    },
    variant: {
      description:
        'One possible answer. Declared up front so an evaluation can only return something the flag says it can return, and so a consumer can exhaustively handle the values.',
      type: 'object',
      additionalProperties: false,
      required: ['key', 'value'],
      properties: {
        key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_-]{0,63}$',
        },
        value: {
          type: ['boolean', 'integer', 'number', 'string', 'null'],
        },
        description: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    targetRule: {
      description:
        'One targeting rule, evaluated in order. `company_ids` is an explicit allowlist and `percentage` is a stable hash bucket over the company id — never over a request, because a per-request bucket makes a company flicker between variants on consecutive page loads.',
      type: 'object',
      additionalProperties: false,
      required: ['rule_id', 'variant_key'],
      properties: {
        rule_id: {
          type: 'string',
          pattern: '^[a-z0-9][a-z0-9_-]{0,63}$',
        },
        variant_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_-]{0,63}$',
        },
        company_ids: {
          type: 'array',
          minItems: 0,
          maxItems: 512,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/id',
          },
        },
        product_ids: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 32,
          },
        },
        environments: {
          type: 'array',
          minItems: 0,
          maxItems: 3,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/environment',
          },
        },
        percentage: {
          description:
            '0 to 100, bucketed on the company id and the flag key together. Including the flag key means two flags at 10 percent do not select the same tenth of companies, which is how a staged rollout accidentally becomes a single cohort carrying every experiment.',
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 100,
        },
      },
    },
    killSwitch: {
      description:
        'Off, immediately, regardless of targeting. Carries who threw it and why, because an operator finding a feature disabled needs to know whether that was deliberate before turning it back on.',
      type: 'object',
      additionalProperties: false,
      required: ['engaged'],
      properties: {
        engaged: {
          type: 'boolean',
        },
        variant_key: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        engaged_by: {
          type: ['string', 'null'],
        },
        engaged_at: {
          type: ['string', 'null'],
        },
        reason: {
          type: ['string', 'null'],
          maxLength: 512,
        },
      },
    },
    flagDefinition: {
      type: 'object',
      additionalProperties: false,
      required: [
        'key',
        'owner',
        'flag_type',
        'variants',
        'default_variant_key',
        'rules',
        'kill_switch',
        'state',
        'updated_by',
        'updated_at',
        'revision',
      ],
      properties: {
        key: {
          $ref: '#/$defs/flagKey',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        description: {
          type: ['string', 'null'],
          maxLength: 512,
        },
        flag_type: {
          $ref: '#/$defs/flagType',
        },
        variants: {
          type: 'array',
          minItems: 2,
          maxItems: 16,
          items: {
            $ref: '#/$defs/variant',
          },
        },
        default_variant_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_-]{0,63}$',
        },
        rules: {
          type: 'array',
          minItems: 0,
          maxItems: 64,
          items: {
            $ref: '#/$defs/targetRule',
          },
        },
        kill_switch: {
          $ref: '#/$defs/killSwitch',
        },
        state: {
          enum: ['active', 'archived'],
        },
        expires_at: {
          description:
            'When the flag must be gone. A permanent flag is a branch nobody deletes; requiring an expiry makes the cleanup a scheduled fact rather than an intention.',
          type: ['string', 'null'],
        },
        updated_by: {
          $ref: '#/$defs/id',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    evaluationContext: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'environment'],
      properties: {
        company_id: {
          $ref: '#/$defs/id',
        },
        environment: {
          $ref: '#/$defs/environment',
        },
        product_id: {
          type: ['string', 'null'],
          maxLength: 32,
        },
        actor_id: {
          type: ['string', 'null'],
        },
      },
    },
    evaluation: {
      description:
        'The answer and its provenance. `flag_revision` is what makes a stale cache visible: a consumer holding an older revision than the store can be told so, rather than serving an old variant until a TTL happens to expire.',
      type: 'object',
      additionalProperties: false,
      required: ['key', 'variant_key', 'value', 'reason_code', 'flag_revision', 'evaluated_at'],
      properties: {
        key: {
          $ref: '#/$defs/flagKey',
        },
        variant_key: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_-]{0,63}$',
        },
        value: {
          type: ['boolean', 'integer', 'number', 'string', 'null'],
        },
        reason_code: {
          enum: [
            'kill_switch',
            'rule_match',
            'percentage',
            'default',
            'unknown_flag',
            'archived',
            'expired',
          ],
        },
        matched_rule_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
        flag_revision: {
          $ref: '#/$defs/revision',
        },
        evaluated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    snapshot: {
      description:
        'What an SDK caches, with the store revision it was taken at. A snapshot older than the store is stale by definition, and the SDK compares revisions rather than guessing from a clock.',
      type: 'object',
      additionalProperties: false,
      required: ['store_revision', 'taken_at', 'flags'],
      properties: {
        store_revision: {
          $ref: '#/$defs/revision',
        },
        taken_at: {
          $ref: '#/$defs/timestamp',
        },
        flags: {
          type: 'array',
          minItems: 0,
          maxItems: 4096,
          items: {
            $ref: '#/$defs/flagDefinition',
          },
        },
      },
    },
  },
};

/** Ottili Route Manifest v1 — canonical digest sha256:12e46afccb107a4fab375c46a58fc7340b968277517b03899eda68840474f614 */
export const ROUTE_MANIFEST_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/route-manifest/v1',
  title: 'Ottili Route Manifest v1',
  description:
    "Blueprint chapter 17: 'a route manifest generated from owned service contracts replaces manual registration'. Each entry binds one operation to exactly one owner, one contract and one auth scheme. The Registry rejects two owners claiming the same (domain, method, path) authority, and rejects an operation whose declared auth scheme contradicts the auth truth its domain publishes. This manifest is generated from owner-declared contracts — never hand-maintained beside them, which is exactly the drift CURRENT_STATE_EVIDENCE section 9.3 measured in the old OpenAPI artifact.",
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'domain_id', 'owner', 'operations', 'integrity'],
  properties: {
    schema_version: {
      const: 'ottili.route-manifest/v1',
    },
    domain_id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    owner: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    operations: {
      type: 'array',
      minItems: 1,
      items: {
        $ref: '#/$defs/operation',
      },
    },
    integrity: {
      $ref: '#/$defs/integrity',
    },
  },
  $defs: {
    operation: {
      type: 'object',
      additionalProperties: false,
      required: [
        'operation_id',
        'method',
        'path',
        'owner',
        'contract_id',
        'auth_scheme',
        'company_scope',
        'idempotency',
        'classification',
      ],
      properties: {
        operation_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
        },
        method: {
          enum: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
        },
        path: {
          type: 'string',
          pattern: '^/api/v2/[a-z0-9][a-z0-9-]*(/[A-Za-z0-9{}._-]+)*$',
        },
        owner: {
          type: 'string',
          pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
        },
        contract_id: {
          type: 'string',
          pattern:
            '^contract://[a-z][a-z0-9-]*(\\.[a-z0-9-]+)*/[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*/v[0-9]+$',
        },
        auth_scheme: {
          enum: [
            'session',
            'bearer_jwt',
            'api_key',
            'internal_service',
            'operator_admin',
            'public_anonymous',
          ],
        },
        company_scope: {
          enum: ['company_scoped', 'user_scoped', 'operator_scoped', 'unscoped'],
        },
        idempotency: {
          enum: ['required', 'supported', 'none'],
        },
        revision_precondition: {
          enum: ['required', 'supported', 'none'],
        },
        classification: {
          enum: ['public', 'internal', 'operator'],
        },
        deprecation: {
          type: ['object', 'null'],
          additionalProperties: false,
          required: ['since', 'sunset_at', 'adapter_id', 'removal_gate'],
          properties: {
            since: {
              type: 'string',
              format: 'date-time',
            },
            sunset_at: {
              type: 'string',
              format: 'date-time',
            },
            adapter_id: {
              type: 'string',
              pattern: '^ADP-[A-Z0-9][A-Z0-9-]*$',
            },
            removal_gate: {
              type: 'string',
              minLength: 10,
              maxLength: 512,
            },
          },
        },
      },
    },
    integrity: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'digest', 'signature'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
      },
    },
  },
};

/** Ottili search — company- and ACL-aware documents, queries, authorization and result provenance — canonical digest sha256:e9bd2877d74a00321c3d85f1c51ad0ef07037922ba1dacb06b361b9f297051a7 */
export const SEARCH_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/search/v2',
  title:
    'Ottili search — company- and ACL-aware documents, queries, authorization and result provenance',
  description:
    'Blueprint chapter 32. This promotes `contract://platform/search/v2` from an owner-hosted surface to a canonical schema. Authorization happens twice and both are in the contract: the query carries a pre-filter the index applies, and every hit carries the authorization inputs a post-check re-evaluates against live policy. One pass is not enough — a pre-filter alone serves results whose permission was revoked after indexing, and a post-check alone leaks existence through result counts and latency. A document is a projection owned by a product: the platform indexes `text` and `facets` and has no member in which it could learn what the document means. And every document carries the source revision it was projected from, so a stale or deleted document is detectable rather than silently served.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'document'],
  properties: {
    schema_version: {
      const: 'ottili.search/v2',
    },
    document: {
      $ref: '#/$defs/searchDocument',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    aclTerm: {
      description:
        "One token the index matches a searcher's grants against. Opaque strings on purpose: `role:admin`, `actor:usr_…`, `team:sales` all mean nothing to the index, which only ever asks whether the searcher presented the same token. Interpretation stays with policy.",
      type: 'string',
      minLength: 1,
      maxLength: 128,
      pattern: '^[a-z][a-z0-9_-]*:[A-Za-z0-9_.:-]{1,110}$',
    },
    authorizationInputs: {
      description:
        'Everything the post-query check needs, carried on the document rather than looked up per hit. `policy_action` is what the searcher must be permitted to do to see this; `acl_terms` is the pre-filter; `revoked_at` lets a tombstone be recognised without a second store.',
      type: 'object',
      additionalProperties: false,
      required: ['acl_terms', 'policy_action'],
      properties: {
        acl_terms: {
          type: 'array',
          minItems: 1,
          maxItems: 128,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/aclTerm',
          },
        },
        policy_action: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        resource_id: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        revoked_at: {
          type: ['string', 'null'],
        },
      },
    },
    facetValue: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'value'],
      properties: {
        name: {
          type: 'string',
          pattern: '^[a-z][a-z0-9_]{0,31}$',
        },
        value: {
          type: 'string',
          minLength: 1,
          maxLength: 256,
        },
      },
    },
    searchDocument: {
      type: 'object',
      additionalProperties: false,
      required: [
        'document_id',
        'company_id',
        'product_id',
        'projection',
        'subject_type',
        'subject_id',
        'title',
        'text',
        'facets',
        'authorization',
        'source_revision',
        'indexed_at',
      ],
      properties: {
        document_id: {
          $ref: '#/$defs/id',
        },
        company_id: {
          $ref: '#/$defs/id',
        },
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        projection: {
          description:
            'Which product-owned projection produced this. Registered by the product; the platform stores it so a reindex can be scoped to one projection rather than to a whole tenant.',
          type: 'string',
          pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,3}$',
          maxLength: 128,
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        subject_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        title: {
          type: 'string',
          minLength: 0,
          maxLength: 512,
        },
        text: {
          type: 'string',
          minLength: 0,
          maxLength: 262144,
        },
        facets: {
          type: 'array',
          minItems: 0,
          maxItems: 64,
          items: {
            $ref: '#/$defs/facetValue',
          },
        },
        authorization: {
          $ref: '#/$defs/authorizationInputs',
        },
        source_revision: {
          $ref: '#/$defs/revision',
        },
        indexed_at: {
          $ref: '#/$defs/timestamp',
        },
        deleted_at: {
          type: ['string', 'null'],
        },
      },
    },
    searchProjection: {
      description:
        'The subject vocabulary a product indexes under. Registered by the product at runtime (GAP-05); the platform stores it so a document can be indexed into a projection that exists for this company and so a reindex can be scoped to one projection rather than to a whole tenant. Idempotent on projection name: a second registration with the same name and revision is a no-op, and a changed revision updates the row.',
      type: 'object',
      additionalProperties: false,
      required: ['projection', 'product_id', 'owner', 'subject_type', 'policy_action', 'revision'],
      properties: {
        projection: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,3}$',
          maxLength: 128,
        },
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        policy_action: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        updated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    searchProjectionList: {
      description:
        "The projections a product has registered for the current company. Seeded fixtures are included so a fresh deployment answers the same shape as a populated one; the list is per product and there is no spelling that enumerates every product's vocabulary.",
      type: 'object',
      additionalProperties: false,
      required: ['product_id', 'projections'],
      properties: {
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        projections: {
          type: 'array',
          minItems: 0,
          maxItems: 256,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/searchProjection',
          },
        },
      },
    },
    searchQuery: {
      type: 'object',
      additionalProperties: false,
      required: ['company_id', 'actor_id', 'text', 'acl_terms', 'limit'],
      properties: {
        company_id: {
          $ref: '#/$defs/id',
        },
        actor_id: {
          $ref: '#/$defs/id',
        },
        text: {
          type: 'string',
          minLength: 0,
          maxLength: 1024,
        },
        acl_terms: {
          description:
            "The searcher's own grants, resolved by policy before the query runs. The index intersects rather than interprets; a query that arrived with no terms matches nothing, which is the correct answer for a searcher with no grants.",
          type: 'array',
          minItems: 0,
          maxItems: 256,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/aclTerm',
          },
        },
        product_ids: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 32,
          },
        },
        projections: {
          type: 'array',
          minItems: 0,
          maxItems: 32,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
        facets: {
          type: 'array',
          minItems: 0,
          maxItems: 16,
          items: {
            $ref: '#/$defs/facetValue',
          },
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
        },
        cursor: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    resultProvenance: {
      description:
        "Why this hit is in the answer. `pre_filter_terms` names which of the searcher's grants matched, and `post_check` records the live policy decision — so a support question about why somebody saw a record has an answer that does not require re-running the query.",
      type: 'object',
      additionalProperties: false,
      required: ['projection', 'source_revision', 'indexed_at', 'pre_filter_terms', 'post_check'],
      properties: {
        projection: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        source_revision: {
          $ref: '#/$defs/revision',
        },
        indexed_at: {
          $ref: '#/$defs/timestamp',
        },
        pre_filter_terms: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/aclTerm',
          },
        },
        post_check: {
          enum: ['allowed', 'denied', 'not_evaluated'],
        },
        policy_revision: {
          type: ['string', 'null'],
        },
      },
    },
    searchHit: {
      type: 'object',
      additionalProperties: false,
      required: [
        'document_id',
        'product_id',
        'subject_type',
        'subject_id',
        'title',
        'score',
        'provenance',
      ],
      properties: {
        document_id: {
          $ref: '#/$defs/id',
        },
        product_id: {
          type: 'string',
          minLength: 1,
          maxLength: 32,
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        subject_id: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        title: {
          type: 'string',
          maxLength: 512,
        },
        snippet: {
          type: ['string', 'null'],
          maxLength: 1024,
        },
        score: {
          type: 'number',
          minimum: 0,
        },
        provenance: {
          $ref: '#/$defs/resultProvenance',
        },
      },
    },
    searchResult: {
      description:
        '`dropped_by_post_check` is reported rather than hidden. A count of hits the pre-filter allowed and the live check refused is how a drifting ACL projection is noticed; silently shortening the list makes the drift invisible until somebody complains.',
      type: 'object',
      additionalProperties: false,
      required: [
        'hits',
        'total_matched',
        'dropped_by_post_check',
        'query_revision',
        'evaluated_at',
      ],
      properties: {
        hits: {
          type: 'array',
          minItems: 0,
          maxItems: 200,
          items: {
            $ref: '#/$defs/searchHit',
          },
        },
        total_matched: {
          type: 'integer',
          minimum: 0,
        },
        dropped_by_post_check: {
          type: 'integer',
          minimum: 0,
        },
        dropped_stale: {
          type: 'integer',
          minimum: 0,
        },
        query_revision: {
          $ref: '#/$defs/revision',
        },
        evaluated_at: {
          $ref: '#/$defs/timestamp',
        },
        cursor: {
          type: ['string', 'null'],
          maxLength: 256,
        },
      },
    },
    projectionRegistration: {
      description:
        "How a product declares a projection it will feed. The platform enforces the shape and the tenancy; it never learns the meaning, which is the line that keeps HQ's idea of a customer out of the search service.",
      type: 'object',
      additionalProperties: false,
      required: ['projection', 'product_id', 'owner', 'subject_type', 'policy_action', 'revision'],
      properties: {
        projection: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        product_id: {
          type: 'string',
          pattern: '^[a-z][a-z0-9-]{1,31}$',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        subject_type: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        policy_action: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
  },
};

/** Ottili shared security runtime — secret references, egress policy, trust boundaries, abuse controls, artifact verification and threat models — canonical digest sha256:d3b42ba8befb55a1d7e31c9a5fb0774f0641620a069ac153c8982f94c22476f1 */
export const SECURITY_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/security/v2',
  title:
    'Ottili shared security runtime — secret references, egress policy, trust boundaries, abuse controls, artifact verification and threat models',
  description:
    'Blueprint chapter 62. This promotes `contract://platform/security/v2` from an owner-hosted surface to a canonical schema. It deliberately does not define workload *registration*: `contract://platform/auth/v2` owns `workloadIdentity`, and a second definition here would be a second authority over the same fact. What this schema owns is what happens at a boundary — the attestation a workload presents, the reference by which a secret is named, the decision an outbound request receives and the evidence an artifact carries. Three properties are structural. A secret is never a value: every member that could hold one is a reference, and the schema has no `string` anywhere a plaintext could be put. Egress is allowlisted: a destination that is not listed is denied, and the deny is the default branch rather than a fallback nobody exercises. And a security exception has a scope, an approver and an expiry, so it can suppress a finding without being able to suppress the gate.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'runtime'],
  properties: {
    schema_version: {
      const: 'ottili.security/v2',
    },
    runtime: {
      $ref: '#/$defs/securityRuntime',
    },
  },
  $defs: {
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    companyId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    secretRef: {
      description:
        'How a secret is named everywhere in the system: a URI, never a value. `ottili-secret://<provider>/<scope>/<name>#<version>` — the version is part of the reference so a rotation is a new reference rather than the same name meaning something new, which is what makes a rollback possible and an audit line meaningful.',
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    secretRecord: {
      description:
        'The metadata a secret has. There is no member here in which a plaintext could be stored, and that is the point: a store that can describe a secret without being able to hold it cannot leak one through its own contract.',
      type: 'object',
      additionalProperties: false,
      required: [
        'ref',
        'owner',
        'data_class',
        'rotation',
        'state',
        'created_at',
        'last_accessed_at',
        'consumers',
      ],
      properties: {
        ref: {
          $ref: '#/$defs/secretRef',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        data_class: {
          enum: ['secret'],
        },
        company_id: {
          oneOf: [
            {
              $ref: '#/$defs/companyId',
            },
            {
              type: 'null',
            },
          ],
        },
        rotation: {
          type: 'object',
          additionalProperties: false,
          required: ['interval_days', 'last_rotated_at', 'overlap_seconds', 'state'],
          properties: {
            interval_days: {
              type: 'integer',
              minimum: 1,
              maximum: 730,
            },
            last_rotated_at: {
              oneOf: [
                {
                  $ref: '#/$defs/timestamp',
                },
                {
                  type: 'null',
                },
              ],
            },
            overlap_seconds: {
              description:
                'How long the previous version stays verifiable after a rotation. Zero means every in-flight caller holding the old reference fails at the instant of rotation, so zero is representable and has to be chosen rather than fallen into.',
              type: 'integer',
              minimum: 0,
              maximum: 604800,
            },
            state: {
              enum: ['current', 'rotating', 'overdue', 'pinned'],
            },
          },
        },
        state: {
          description:
            "`revoked` stays in the store. A revoked reference that disappears becomes an unknown reference, and unknown is the wrong answer to 'may I use this' — it invites a retry, where revoked does not.",
          enum: ['active', 'rotating', 'revoked', 'expired'],
        },
        created_at: {
          $ref: '#/$defs/timestamp',
        },
        last_accessed_at: {
          oneOf: [
            {
              $ref: '#/$defs/timestamp',
            },
            {
              type: 'null',
            },
          ],
        },
        consumers: {
          type: 'array',
          minItems: 0,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/ownerId',
          },
        },
      },
    },
    secretAccessReceipt: {
      description:
        'Chapter 62 requires access audit on centralized secret references. The receipt records who resolved which reference and whether it was granted; it records no part of the value, and `outcome` distinguishes a denial from an unknown reference so a probe for existence is visible in the audit trail.',
      type: 'object',
      additionalProperties: false,
      required: ['receipt_id', 'ref', 'workload_id', 'requested_at', 'outcome'],
      properties: {
        receipt_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        ref: {
          $ref: '#/$defs/secretRef',
        },
        workload_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        company_id: {
          oneOf: [
            {
              $ref: '#/$defs/companyId',
            },
            {
              type: 'null',
            },
          ],
        },
        requested_at: {
          $ref: '#/$defs/timestamp',
        },
        outcome: {
          enum: [
            'granted',
            'denied_policy',
            'denied_revoked',
            'denied_expired',
            'unknown_reference',
            'denied_wrong_company',
          ],
        },
        trace_id: {
          type: ['string', 'null'],
          minLength: 8,
          maxLength: 128,
        },
      },
    },
    workloadAttestation: {
      description:
        'What a workload presents at a trust boundary. It refers to a `workloadIdentity` registered in `contract://platform/auth/v2` and adds nothing about who that workload is — only about this presentation. `binding_digest` covers the audience, the company and the not-after, so a token captured for one audience cannot be replayed at another.',
      type: 'object',
      additionalProperties: false,
      required: [
        'workload_id',
        'audience',
        'issued_at',
        'not_after',
        'binding_digest',
        'assurance',
      ],
      properties: {
        workload_id: {
          type: 'string',
          minLength: 8,
          maxLength: 128,
        },
        audience: {
          enum: ['ottili.service', 'ottili.system', 'ottili.bimbo'],
        },
        company_id: {
          oneOf: [
            {
              $ref: '#/$defs/companyId',
            },
            {
              type: 'null',
            },
          ],
        },
        issued_at: {
          $ref: '#/$defs/timestamp',
        },
        not_after: {
          $ref: '#/$defs/timestamp',
        },
        binding_digest: {
          $ref: '#/$defs/digest',
        },
        assurance: {
          enum: ['platform_signed', 'mutual_tls', 'environment_asserted'],
        },
      },
    },
    trustBoundary: {
      description:
        'Chapter 62: input and output schemas at every trust boundary. A boundary names the contract on each side; a boundary that validates input but not output lets a compromised dependency write through this service into the next one, so both are required.',
      type: 'object',
      additionalProperties: false,
      required: [
        'id',
        'from',
        'to',
        'direction',
        'input_contract',
        'output_contract',
        'authentication',
        'data_classes',
      ],
      properties: {
        id: {
          type: 'string',
          pattern: '^TB-[A-Z0-9-]{2,32}$',
        },
        from: {
          type: 'string',
          minLength: 2,
          maxLength: 128,
        },
        to: {
          type: 'string',
          minLength: 2,
          maxLength: 128,
        },
        direction: {
          enum: ['inbound', 'outbound', 'bidirectional'],
        },
        input_contract: {
          type: 'string',
          pattern: '^contract://[a-z][a-z0-9-]*/[a-z][a-z0-9-]*/v[0-9]+$',
        },
        output_contract: {
          type: 'string',
          pattern: '^contract://[a-z][a-z0-9-]*/[a-z][a-z0-9-]*/v[0-9]+$',
        },
        authentication: {
          enum: ['session', 'workload', 'signed_manifest', 'none_public'],
        },
        data_classes: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            enum: [
              'public',
              'operational',
              'business_contact',
              'customer_content',
              'personal_data',
              'special_category',
              'company_confidential',
              'secret',
            ],
          },
        },
      },
    },
    egressRule: {
      description:
        'One allowlisted outbound destination. The host is exact or a single-label wildcard — never a suffix match, because `evilcorp.com` ends with `corp.com` and a suffix allowlist has approved it. Ports are enumerated: a rule that omits them is a rule about a host, and an attacker who controls a path on that host controls which port a redirect reaches.',
      type: 'object',
      additionalProperties: false,
      required: ['id', 'owner', 'host', 'ports', 'schemes', 'purpose', 'data_classes_out'],
      properties: {
        id: {
          type: 'string',
          pattern: '^EGR-[A-Z0-9-]{2,32}$',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        host: {
          type: 'string',
          pattern: '^(\\*\\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
        },
        ports: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          uniqueItems: true,
          items: {
            type: 'integer',
            minimum: 1,
            maximum: 65535,
          },
        },
        schemes: {
          type: 'array',
          minItems: 1,
          maxItems: 2,
          uniqueItems: true,
          items: {
            enum: ['https', 'http'],
          },
        },
        purpose: {
          type: 'string',
          minLength: 8,
          maxLength: 256,
        },
        data_classes_out: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            enum: [
              'public',
              'operational',
              'business_contact',
              'customer_content',
              'personal_data',
              'special_category',
              'company_confidential',
            ],
          },
        },
        max_redirects: {
          type: 'integer',
          minimum: 0,
          maximum: 5,
        },
        expires_at: {
          oneOf: [
            {
              $ref: '#/$defs/timestamp',
            },
            {
              type: 'null',
            },
          ],
        },
      },
    },
    egressDecision: {
      description:
        'What the outbound proxy decided and why. `resolved_addresses` is required on an allow: the decision is made about the addresses the request will actually connect to, not about the name, which is the whole of DNS-rebinding defence. A denial names one reason from a closed set so a caller can tell a policy refusal from a transport failure and stop retrying the first.',
      type: 'object',
      additionalProperties: false,
      required: ['decision', 'reason_code', 'requested_url_digest', 'hop', 'evaluated_at'],
      properties: {
        decision: {
          enum: ['allow', 'deny'],
        },
        reason_code: {
          enum: [
            'allowed',
            'scheme_not_allowed',
            'host_not_allowlisted',
            'port_not_allowlisted',
            'private_address',
            'loopback_address',
            'link_local_address',
            'metadata_endpoint',
            'unspecified_address',
            'unique_local_address',
            'dns_resolution_failed',
            'dns_rebinding_detected',
            'redirect_limit_exceeded',
            'redirect_off_allowlist',
            'credentials_in_url',
            'rule_expired',
            'data_class_not_permitted',
          ],
        },
        requested_url_digest: {
          description:
            'A digest rather than the URL. An outbound URL routinely carries a token in a query string, and a decision log that stores the URL becomes the secret store nobody meant to build.',
          $ref: '#/$defs/digest',
        },
        rule_id: {
          type: ['string', 'null'],
          pattern: '^EGR-[A-Z0-9-]{2,32}$',
        },
        hop: {
          description:
            '0 is the original request; each followed redirect increments it. Every hop is a separate decision.',
          type: 'integer',
          minimum: 0,
          maximum: 5,
        },
        resolved_addresses: {
          type: 'array',
          maxItems: 16,
          items: {
            type: 'string',
            minLength: 2,
            maxLength: 64,
          },
        },
        evaluated_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    abuseControl: {
      description:
        'Chapter 62: abuse and rate limits fail closed for sensitive mutations. `on_backend_unavailable` is required and `allow` is refused by the gate for a sensitive scope — a limiter whose storage is down and which therefore lets everything through is not a limiter.',
      type: 'object',
      additionalProperties: false,
      required: [
        'id',
        'scope',
        'sensitivity',
        'limit',
        'window_seconds',
        'key_dimensions',
        'on_exceeded',
        'on_backend_unavailable',
      ],
      properties: {
        id: {
          type: 'string',
          pattern: '^ABU-[A-Z0-9-]{2,32}$',
        },
        scope: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        sensitivity: {
          enum: ['sensitive_mutation', 'authentication', 'read', 'public'],
        },
        limit: {
          type: 'integer',
          minimum: 1,
        },
        window_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 86400,
        },
        key_dimensions: {
          type: 'array',
          minItems: 1,
          maxItems: 4,
          uniqueItems: true,
          items: {
            enum: ['company', 'subject', 'workload', 'route', 'source_prefix'],
          },
        },
        on_exceeded: {
          enum: ['deny', 'challenge', 'queue'],
        },
        on_backend_unavailable: {
          enum: ['deny', 'allow'],
        },
      },
    },
    artifactVerification: {
      description:
        'Chapter 62: signed packages, manifests, images and provenance. `NOT_SIGNED` is a first-class outcome so a build on a host with no signing key reports the truth instead of a fabricated signature — and so a gate can refuse to promote it.',
      type: 'object',
      additionalProperties: false,
      required: ['artifact', 'digest', 'signature_state', 'provenance_state', 'verified_at'],
      properties: {
        artifact: {
          type: 'string',
          minLength: 3,
          maxLength: 256,
        },
        digest: {
          $ref: '#/$defs/digest',
        },
        signature_state: {
          enum: ['VERIFIED', 'NOT_SIGNED', 'SIGNATURE_INVALID', 'KEY_UNKNOWN', 'KEY_REVOKED'],
        },
        provenance_state: {
          enum: ['VERIFIED', 'ABSENT', 'MISMATCHED'],
        },
        key_id: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        verified_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    threatModel: {
      description:
        'Chapter 62: a threat model and a security owner for every high-risk Action and App permission. Misuse cases and controls are paired — a control with no misuse case is a habit, and a misuse case with no control is a known hole — and every control names the test that proves it, so the registry cannot describe a defence nothing exercises.',
      type: 'object',
      additionalProperties: false,
      required: [
        'id',
        'subject',
        'subject_kind',
        'owner',
        'risk',
        'assets',
        'data_flows',
        'boundaries',
        'misuse_cases',
        'reviewed_at',
      ],
      properties: {
        id: {
          type: 'string',
          pattern: '^THM-[A-Z0-9-]{2,32}$',
        },
        subject: {
          type: 'string',
          minLength: 3,
          maxLength: 200,
        },
        subject_kind: {
          enum: ['service', 'action', 'app_permission', 'extension', 'integration'],
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        risk: {
          enum: ['high', 'medium', 'low'],
        },
        assets: {
          type: 'array',
          minItems: 1,
          maxItems: 32,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 200,
          },
        },
        data_flows: {
          type: 'array',
          minItems: 1,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['from', 'to', 'data_classes'],
            properties: {
              from: {
                type: 'string',
                minLength: 2,
                maxLength: 128,
              },
              to: {
                type: 'string',
                minLength: 2,
                maxLength: 128,
              },
              data_classes: {
                type: 'array',
                minItems: 1,
                uniqueItems: true,
                items: {
                  enum: [
                    'public',
                    'operational',
                    'business_contact',
                    'customer_content',
                    'personal_data',
                    'special_category',
                    'company_confidential',
                    'secret',
                  ],
                },
              },
            },
          },
        },
        boundaries: {
          type: 'array',
          minItems: 1,
          uniqueItems: true,
          items: {
            type: 'string',
            pattern: '^TB-[A-Z0-9-]{2,32}$',
          },
        },
        misuse_cases: {
          type: 'array',
          minItems: 1,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['id', 'description', 'controls'],
            properties: {
              id: {
                type: 'string',
                pattern: '^MIS-[A-Z0-9-]{2,32}$',
              },
              description: {
                type: 'string',
                minLength: 16,
                maxLength: 512,
              },
              controls: {
                type: 'array',
                minItems: 1,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['id', 'kind', 'test'],
                  properties: {
                    id: {
                      type: 'string',
                      pattern: '^CTL-[A-Z0-9-]{2,32}$',
                    },
                    kind: {
                      enum: ['preventive', 'detective', 'corrective'],
                    },
                    test: {
                      description:
                        'A repository-relative test path and the case name inside it. A control whose test does not exist is caught by the gate, which is the only reason this registry is worth keeping.',
                      type: 'string',
                      pattern: '^tests/[a-z0-9/-]+\\.test\\.mjs::[^\\n]{3,160}$',
                    },
                  },
                },
              },
            },
          },
        },
        reviewed_at: {
          $ref: '#/$defs/timestamp',
        },
      },
    },
    securityException: {
      description:
        'Chapter 62 and the delivery contract: an exception has a scope, an approver and an expiry, and it may never make a required gate green. `suppresses` names findings, never gates, and the schema has no member through which a gate id could be written — the restriction is a shape rather than a rule somebody has to remember.',
      type: 'object',
      additionalProperties: false,
      required: [
        'id',
        'finding_ids',
        'scope',
        'justification',
        'approver',
        'granted_at',
        'expires_at',
        'compensating_controls',
      ],
      properties: {
        id: {
          type: 'string',
          pattern: '^SEX-[0-9]{4}-[0-9]{4}$',
        },
        finding_ids: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 3,
            maxLength: 128,
          },
        },
        scope: {
          type: 'object',
          additionalProperties: false,
          required: ['component', 'environments'],
          properties: {
            component: {
              $ref: '#/$defs/ownerId',
            },
            environments: {
              type: 'array',
              minItems: 1,
              uniqueItems: true,
              items: {
                enum: ['integration', 'staging', 'production'],
              },
            },
          },
        },
        justification: {
          type: 'string',
          minLength: 32,
          maxLength: 2048,
        },
        approver: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        granted_at: {
          $ref: '#/$defs/timestamp',
        },
        expires_at: {
          description:
            'Bounded by the schema, not by a convention: an exception that can be written without an end is an exception that will not have one.',
          $ref: '#/$defs/timestamp',
        },
        compensating_controls: {
          type: 'array',
          minItems: 1,
          maxItems: 16,
          items: {
            type: 'string',
            minLength: 8,
            maxLength: 512,
          },
        },
      },
    },
    vulnerabilityFinding: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'source', 'severity', 'component', 'state', 'detected_at'],
      properties: {
        id: {
          type: 'string',
          minLength: 3,
          maxLength: 128,
        },
        source: {
          enum: ['dependency', 'sast', 'secret_scan', 'container', 'iac', 'manual'],
        },
        severity: {
          enum: ['critical', 'high', 'medium', 'low', 'informational'],
        },
        component: {
          $ref: '#/$defs/ownerId',
        },
        state: {
          enum: ['open', 'fixed', 'excepted', 'false_positive'],
        },
        detected_at: {
          $ref: '#/$defs/timestamp',
        },
        exception_id: {
          type: ['string', 'null'],
          pattern: '^SEX-[0-9]{4}-[0-9]{4}$',
        },
      },
    },
    securityRuntime: {
      type: 'object',
      additionalProperties: false,
      required: [
        'generated_at',
        'egress',
        'abuse_controls',
        'trust_boundaries',
        'threat_models',
        'exceptions',
      ],
      properties: {
        generated_at: {
          $ref: '#/$defs/timestamp',
        },
        egress: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/egressRule',
          },
        },
        abuse_controls: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/abuseControl',
          },
        },
        trust_boundaries: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/trustBoundary',
          },
        },
        threat_models: {
          type: 'array',
          minItems: 1,
          items: {
            $ref: '#/$defs/threatModel',
          },
        },
        exceptions: {
          type: 'array',
          minItems: 0,
          items: {
            $ref: '#/$defs/securityException',
          },
        },
      },
    },
  },
};

/** Ottili settings — typed scopes, declarations, revisions, secret references and resolution — canonical digest sha256:4b32f797bee098412692db4a02ecd3240ee1e6081c61f0509b833ca5e3c8cd43 */
export const SETTINGS_V2_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/settings/v2',
  title:
    'Ottili settings — typed scopes, declarations, revisions, secret references and resolution',
  description:
    'Blueprint chapter 34. This promotes `contract://platform/settings/v2` from an owner-hosted surface to a canonical schema. A setting is declared before it can be written: the declaration owns the type, the allowed scopes, the default and whether a value is a secret, and a write of an undeclared key is refused rather than stored as an untyped blob. Scope resolution is total and ordered — device over user over product over company over platform default — and the resolved record names which scope each value came from, because "the setting is on" without knowing who set it is not something an operator can act on. A secret is never a value here: a declaration marked `secret` accepts only an `ottili-secret://` reference, so a plaintext credential cannot pass through settings even if a caller tries.',
  type: 'object',
  additionalProperties: false,
  required: ['schema_version', 'declaration'],
  properties: {
    schema_version: {
      const: 'ottili.settings/v2',
    },
    declaration: {
      $ref: '#/$defs/settingDeclaration',
    },
  },
  $defs: {
    timestamp: {
      type: 'string',
      format: 'date-time',
    },
    digest: {
      type: 'string',
      pattern: '^sha256:[0-9a-f]{64}$',
    },
    id: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$',
    },
    revision: {
      type: 'string',
      pattern: '^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$',
    },
    ownerId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    secretRef: {
      type: 'string',
      pattern:
        '^ottili-secret://[a-z][a-z0-9-]{1,31}/(platform|company|product|environment)/[a-z][a-z0-9_-]{1,63}#v[0-9]+$',
    },
    settingKey: {
      description:
        'Namespaced by owner so two products cannot claim the same key. The namespace is the declaring owner and is checked against it, which is what makes a key collision a registration failure rather than a runtime surprise.',
      type: 'string',
      pattern: '^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9_-]*){1,5}$',
      maxLength: 160,
    },
    scopeKind: {
      description:
        "Ordered from most specific to least. `device` exists because a person's phone and their desktop legitimately disagree about density and notifications, and forcing that into `user` is how a preference set on one machine surprises somebody on another.",
      enum: ['device', 'user', 'product', 'company', 'platform'],
    },
    scope: {
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: {
          $ref: '#/$defs/scopeKind',
        },
        company_id: {
          type: ['string', 'null'],
        },
        actor_id: {
          type: ['string', 'null'],
        },
        product_id: {
          type: ['string', 'null'],
          maxLength: 32,
        },
        device_id: {
          type: ['string', 'null'],
          maxLength: 64,
        },
      },
    },
    valueType: {
      enum: [
        'boolean',
        'integer',
        'number',
        'string',
        'enum',
        'duration_seconds',
        'secret_ref',
        'json',
      ],
    },
    constraints: {
      description:
        "The type's bounds, checked on write. A declaration without bounds for a numeric setting is accepted, but a value outside declared bounds is not — the point is that the check exists in one place rather than in every caller.",
      type: 'object',
      additionalProperties: false,
      properties: {
        minimum: {
          type: ['number', 'null'],
        },
        maximum: {
          type: ['number', 'null'],
        },
        min_length: {
          type: ['integer', 'null'],
          minimum: 0,
          maximum: 65536,
        },
        max_length: {
          type: ['integer', 'null'],
          minimum: 1,
          maximum: 65536,
        },
        pattern: {
          type: ['string', 'null'],
          maxLength: 256,
        },
        enum_values: {
          type: 'array',
          minItems: 0,
          maxItems: 64,
          uniqueItems: true,
          items: {
            type: 'string',
            minLength: 1,
            maxLength: 128,
          },
        },
      },
    },
    settingDeclaration: {
      type: 'object',
      additionalProperties: false,
      required: [
        'key',
        'owner',
        'value_type',
        'writable_scopes',
        'default_value',
        'data_class',
        'revision',
      ],
      properties: {
        key: {
          $ref: '#/$defs/settingKey',
        },
        owner: {
          $ref: '#/$defs/ownerId',
        },
        title_key: {
          type: ['string', 'null'],
          maxLength: 128,
        },
        value_type: {
          $ref: '#/$defs/valueType',
        },
        writable_scopes: {
          type: 'array',
          minItems: 1,
          maxItems: 5,
          uniqueItems: true,
          items: {
            $ref: '#/$defs/scopeKind',
          },
        },
        default_value: {
          description:
            'Always present, even for secrets, where it is null. A setting with no default has no answer when nothing is set, and "undefined" reaching a caller is how a boolean becomes three-valued.',
          type: ['boolean', 'integer', 'number', 'string', 'null'],
        },
        constraints: {
          oneOf: [
            {
              type: 'null',
            },
            {
              $ref: '#/$defs/constraints',
            },
          ],
        },
        data_class: {
          enum: ['public', 'operational', 'company_confidential', 'personal_data', 'secret'],
        },
        policy_action: {
          description:
            "The policy action a writer must be permitted to perform. Absent means the scope's own membership check is sufficient; present means `platform.policy` decides, and settings never decides for itself.",
          type: ['string', 'null'],
          maxLength: 128,
        },
        requires_approval: {
          type: 'boolean',
        },
        revision: {
          $ref: '#/$defs/revision',
        },
      },
    },
    settingValue: {
      description:
        'One stored value at one scope. `revision` is the concurrency token an `If-Match` write must present; a write without it, or with a stale one, is refused rather than merged.',
      type: 'object',
      additionalProperties: false,
      required: ['key', 'scope', 'value', 'set_by', 'set_at', 'revision'],
      properties: {
        key: {
          $ref: '#/$defs/settingKey',
        },
        scope: {
          $ref: '#/$defs/scope',
        },
        value: {
          type: ['boolean', 'integer', 'number', 'string', 'null'],
        },
        set_by: {
          $ref: '#/$defs/id',
        },
        set_at: {
          $ref: '#/$defs/timestamp',
        },
        approval_receipt_id: {
          type: ['string', 'null'],
        },
        revision: {
          $ref: '#/$defs/revision',
        },
        locked: {
          type: 'boolean',
          default: false,
          description:
            'When true at company or platform scope, this value locks the setting: more specific scopes (user, device) cannot override it (PAT-SET-01).',
        },
      },
    },
    resolvedSetting: {
      description:
        'What a caller reads: the effective value and the scope it came from. `source_scope` is required — a resolution that does not say where the value came from cannot be debugged, and every support conversation about settings starts with that question.',
      type: 'object',
      additionalProperties: false,
      required: ['key', 'value', 'source_scope', 'value_type', 'redacted'],
      properties: {
        key: {
          $ref: '#/$defs/settingKey',
        },
        value: {
          type: ['boolean', 'integer', 'number', 'string', 'null'],
        },
        source_scope: {
          $ref: '#/$defs/scopeKind',
        },
        value_type: {
          $ref: '#/$defs/valueType',
        },
        redacted: {
          description:
            'True when the declaration is a secret. The value member then carries the reference, never the secret, and a reader that wants the value must resolve it through `platform.security` with its own authorization.',
          type: 'boolean',
        },
        revision: {
          type: ['string', 'null'],
        },
        locked: {
          type: 'boolean',
          default: false,
          description:
            'True when the effective value comes from a locked higher-scope value and lower scopes were ignored.',
        },
      },
    },
    writeRequest: {
      type: 'object',
      additionalProperties: false,
      required: ['key', 'scope', 'value', 'actor_id'],
      properties: {
        key: {
          $ref: '#/$defs/settingKey',
        },
        scope: {
          $ref: '#/$defs/scope',
        },
        value: {
          type: ['boolean', 'integer', 'number', 'string', 'null'],
        },
        actor_id: {
          $ref: '#/$defs/id',
        },
        if_match: {
          description:
            'The revision the writer believes is current, or null to assert the value is unset. Absent is not the same as null: absent means the writer did not look, and a writer that did not look may not overwrite.',
          type: ['string', 'null'],
        },
        approval_receipt_id: {
          type: ['string', 'null'],
        },
      },
    },
    writeVerdict: {
      type: 'object',
      additionalProperties: false,
      required: ['accepted', 'reason_code'],
      properties: {
        accepted: {
          type: 'boolean',
        },
        reason_code: {
          enum: [
            'written',
            'undeclared_key',
            'scope_not_writable',
            'type_mismatch',
            'constraint_violated',
            'revision_conflict',
            'revision_required',
            'secret_value_rejected',
            'permission_denied',
            'approval_required',
            'wrong_company',
          ],
        },
        revision: {
          type: ['string', 'null'],
        },
        current_revision: {
          type: ['string', 'null'],
        },
      },
    },
  },
};

/** Ottili Foundation shell attach conformance record — canonical digest sha256:fce3d13c7e8162958606ba39f61e81308ae3ef805f7e62733de90b9bd19a0bd2 */
export const SHELL_ATTACH_CONFORMANCE_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/foundation-shell-attach-conformance/v1',
  title: 'Ottili Foundation shell attach conformance record',
  description:
    'Blueprint ch. 17 operation declaration for the shell attach surface, plus the conformance record a fresh consumer emits to prove it wired the boundary and the attach helper rather than reimplementing them. Additive only: this schema is new, it does not remove, narrow or re-type any existing wire shape, so the breaking-change gate stays green. The record is produced by `@ottili/foundation-testing/conformance` and consumed by `scripts/verify-foundation-fresh-consumer.sh`.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'product_id',
    'boundary',
    'attach',
    'idempotency',
    'problem_document',
  ],
  properties: {
    schema_version: {
      const: 'ottili.foundation.shell-attach-conformance/v1',
    },
    product_id: {
      type: 'string',
      minLength: 1,
      description: 'The consumer product this record was emitted for.',
    },
    boundary: {
      type: 'object',
      additionalProperties: false,
      required: ['exported', 'module_id', 'marker'],
      properties: {
        exported: {
          type: 'boolean',
          description:
            'True when `@ottili/foundation-react/boundary` publishes `FoundationBoundary`.',
        },
        module_id: {
          type: 'string',
          const: 'ottili.foundation.react/boundary',
        },
        marker: {
          type: 'string',
          description:
            'The data-ottili-boundary value the rendered root carries when it gates content.',
        },
      },
    },
    attach: {
      type: 'object',
      additionalProperties: false,
      required: ['exported', 'module_id', 'idempotent', 'disposer'],
      properties: {
        exported: {
          type: 'boolean',
          description: 'True when `@ottili/foundation-shell/attach` publishes `attachShell`.',
        },
        module_id: {
          type: 'string',
          const: 'ottili.foundation.shell/attach',
        },
        idempotent: {
          type: 'boolean',
          description: 'True when re-attaching the same root returns the same disposer.',
        },
        disposer: {
          type: 'object',
          additionalProperties: false,
          required: ['safe_to_call_twice'],
          properties: {
            safe_to_call_twice: {
              type: 'boolean',
              description: 'True when calling the disposer after disposal is a no-op.',
            },
          },
        },
      },
    },
    idempotency: {
      type: 'object',
      additionalProperties: false,
      required: ['same_root_same_disposer', 'distinct_roots_distinct_disposers'],
      properties: {
        same_root_same_disposer: {
          type: 'boolean',
        },
        distinct_roots_distinct_disposers: {
          type: 'boolean',
          description: 'Tenant isolation: two roots never share an entry.',
        },
      },
    },
    problem_document: {
      type: 'object',
      additionalProperties: false,
      required: ['invalid_root_throws', 'code'],
      properties: {
        invalid_root_throws: {
          type: 'boolean',
          description: 'True when an invalid root does not throw.',
        },
        code: {
          type: 'string',
          enum: ['SHELL_ATTACH_INVALID_ROOT', 'SHELL_ATTACH_DEGRADED'],
        },
      },
    },
    tenant_isolation: {
      type: 'object',
      additionalProperties: false,
      required: ['registry_keyed_by_root', 'disposer_targets_one_shell'],
      properties: {
        registry_keyed_by_root: {
          type: 'boolean',
        },
        disposer_targets_one_shell: {
          type: 'boolean',
        },
      },
    },
  },
  $defs: {
    problemCode: {
      description:
        'The closed Platform error taxonomy (problem.v1). A domain may not invent a top-level code; it narrows through `type` and `field_errors`.',
      enum: [
        'contract_violation',
        'unauthenticated',
        'reauthentication_required',
        'step_up_required',
        'permission_denied',
        'entitlement_required',
        'approval_required',
        'company_context_required',
        'company_access_denied',
        'not_found',
        'conflict',
        'revision_mismatch',
        'idempotency_key_required',
        'idempotency_key_reused',
        'validation_failed',
        'unknown_scope',
        'unsupported_contract_version',
        'invalid_cursor',
        'rate_limited',
        'quota_exceeded',
        'dependency_unavailable',
        'dependency_degraded',
        'timeout',
        'maintenance',
        'not_implemented',
        'internal_error',
      ],
    },
  },
};

/** Ottili Platform Surface Manifest v1 — canonical digest sha256:724f2b34dde940b9f85b206d5cc8cc2143d4869dbe911629788b613881eb8eb3 */
export const SURFACE_MANIFEST_V1_SCHEMA: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://contracts.ottili.one/platform/surface-manifest/v1',
  title: 'Ottili Platform Surface Manifest v1',
  description:
    'Blueprint chapter 19, second half. Non-installable applications — Auth, Console, Cloud Console, Developer Portal, Foundation Lab — are surfaces, not Products and not tenant-installed Apps. A surface consumes products; it is never granted as a product entitlement (chapter 29).',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema_version',
    'platform_surface_id',
    'owner',
    'host',
    'consumes_products',
    'required_operator_permissions',
    'foundation_range',
    'release_id',
    'integrity',
  ],
  properties: {
    schema_version: {
      const: 'ottili.platform-surface/v1',
    },
    platform_surface_id: {
      $ref: '#/$defs/dottedId',
    },
    owner: {
      $ref: '#/$defs/dottedId',
    },
    host: {
      type: 'object',
      additionalProperties: false,
      required: ['origin', 'route_base'],
      properties: {
        origin: {
          $ref: '#/$defs/httpsOrigin',
        },
        route_base: {
          type: 'string',
          pattern: '^/(?:[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*)?$',
        },
      },
    },
    consumes_products: {
      type: 'array',
      uniqueItems: true,
      items: {
        $ref: '#/$defs/dottedId',
      },
    },
    required_operator_permissions: {
      type: 'array',
      uniqueItems: true,
      items: {
        type: 'string',
        pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9_-]+)+$',
      },
    },
    foundation_range: {
      type: 'string',
      minLength: 1,
      maxLength: 128,
    },
    release_id: {
      type: 'string',
      minLength: 1,
      maxLength: 128,
    },
    integrity: {
      $ref: '#/$defs/integrity',
    },
  },
  $defs: {
    dottedId: {
      type: 'string',
      pattern: '^[a-z][a-z0-9]*(\\.[a-z0-9-]+)*$',
    },
    httpsOrigin: {
      type: 'string',
      pattern: '^https://[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$',
    },
    integrity: {
      type: 'object',
      additionalProperties: false,
      required: ['canonicalization', 'digest', 'signature'],
      properties: {
        canonicalization: {
          const: 'rfc8785-json',
        },
        digest: {
          type: 'string',
          pattern: '^sha256:[0-9a-f]{64}$',
        },
        signature: {
          type: 'object',
          additionalProperties: false,
          required: ['key_id', 'algorithm', 'value'],
          properties: {
            key_id: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
            },
            algorithm: {
              const: 'ed25519',
            },
            value: {
              type: 'string',
              pattern: '^[A-Za-z0-9_-]{86}$',
            },
          },
        },
      },
    },
  },
};

/** Canonical digest of every contract schema, keyed by its `$id`. */
export const CONTRACT_SCHEMA_DIGESTS: Readonly<Record<string, string>> = {
  'https://contracts.ottili.one/platform/action/v1':
    'sha256:7072a1a87f1c91b785d56c0471c0efb302d513d1b3c2d440d6115909db50e38e',
  'https://contracts.ottili.one/platform/ai-gateway/v2':
    'sha256:f45f409c7554fa7caf77f8f432305ce1eaa02b26c381faf2d51efbc0c7b760a9',
  'https://contracts.ottili.one/platform/app-manifest/v2':
    'sha256:317792c665e5268c97470b487990d4a8ace66ce65dc4a52c6eaf5529658df706',
  'https://contracts.ottili.one/platform/approvals/v2':
    'sha256:e88c65e97c6fa8b00534a833d30f2ad30eebc695198a988d0ea8aea7a820b02a',
  'https://contracts.ottili.one/platform/audit/v1':
    'sha256:82724a2dcf12feae0abffa177f4510e1d3f8125ed1cdd69d1bbd119a97e2b05b',
  'https://contracts.ottili.one/platform/auth/v2':
    'sha256:5b0e32bbeb74f2c03dbd26ed45f7474b9c4ffe1718e19f1c1da6a4b21dd6e607',
  'https://contracts.ottili.one/platform/billing/v2':
    'sha256:3bbebf0d027a273e27ade75d10bee750c0e8437cf5954b27a70121e7f0e20b7b',
  'https://contracts.ottili.one/platform/binding/v2':
    'sha256:074928fe793ed24f8c431f210d2423686b998ea8791d52b908588231ed7c8574',
  'https://contracts.ottili.one/platform/cloud-runtime/v1':
    'sha256:673e9a541a3fefeeb9edefeb7fb353985d20cf6624c613e3738b88e7ab1f6684',
  'https://contracts.ottili.one/platform/cloud/v2':
    'sha256:49fe64f22281c6d13c77596d443cc97745da31fb86ced0a6b3472580e5859149',
  'https://contracts.ottili.one/platform/foundation-commands/v2':
    'sha256:1a5fa961f6d3ef8c77b869d705e2451f400ec75cc3f7568ccb9e26d5700ca04d',
  'https://contracts.ottili.one/platform/company/v2':
    'sha256:881a005b7991813e23d2da4f326a92c9c97af05b58c4aa4dc44437408d947505',
  'https://contracts.ottili.one/platform/compatibility/v1':
    'sha256:6797ccc71d62fddc5e4b0f5f22c56af5463cb45ea3592ca12a5956f062e9cb25',
  'https://contracts.ottili.one/platform/connector/v1':
    'sha256:b9cd97a34d6f2dd2715be231bc714bf187187c3b8f2218bdb32abd1f1e8a0409',
  'https://contracts.ottili.one/platform/developer-portal/v2':
    'sha256:18aa3749628970b53dd77a7ee4aac094e476cff439846c14ec208261a139fbe3',
  'https://contracts.ottili.one/platform/domain-manifest/v1':
    'sha256:64a86e603f46aa7b6c15fcc7591adc169c678d0dddb7fde03f129d5228e1dfe9',
  'https://contracts.ottili.one/platform/entitlements/v2':
    'sha256:9c681af1a1253b45b7aa881f632658e01a0ca5d3b021212737cdd9dd3b672f64',
  'https://contracts.ottili.one/platform/envelope/v1':
    'sha256:2325e7a8a5de62533f6a0d74572f853598ea024a38de46bdc703be75ed74723b',
  'https://contracts.ottili.one/platform/event/v1':
    'sha256:7df78b7b933c5b71d388af7789c09667e71e5aeaaccb939af0032f54cdfdb76f',
  'https://contracts.ottili.one/platform/extensions/v2':
    'sha256:5eca2efd2ad25a71ab58090c364b4b0ec7828f0819a06ac8dcb2d38c7cf49f83',
  'https://contracts.ottili.one/platform/files-export/v2':
    'sha256:7409e7ef00f001011c736646eae98a9fa2e08d487824b35774e314cb684d04cc',
  'https://contracts.ottili.one/platform/files-links/v2':
    'sha256:723930ac885cd08d7806b09fc5eddce9b25ed60601d071f459a519bce6dabfde',
  'https://contracts.ottili.one/platform/files-quota/v2':
    'sha256:e2de11d2e0bb9719d9f7dbeb0d5444207a215049fa5c21ac36523e4bde60b8d9',
  'https://contracts.ottili.one/platform/files-retention/v2':
    'sha256:e31372e06da4424dd04796bf3f0444bb4b8ea2c0d7e805a02c09ef74f8d3696d',
  'https://contracts.ottili.one/platform/files-sdk/v2':
    'sha256:90ea19f64f2ed3e0e09e9f8756a7c610c39df5db5e9b94536b176ad15de53dfc',
  'https://contracts.ottili.one/platform/files/v2':
    'sha256:23cb8686e14187580955ab0b777b545f3d83b21932fd4b8bd8bdd3205bb118ed',
  'https://contracts.ottili.one/platform/flows/v2':
    'sha256:dd3ee09b95fdd8a0b6700fe0cb544d9513fe2a23931243363f716deae3783b75',
  'https://contracts.ottili.one/platform/foundation-tests/v2':
    'sha256:7285a9f5c779ea781f49b8df664c79a1d6901bd22903ba0029f19a32b23bc403',
  'https://contracts.ottili.one/platform/foundation-core-customization/v2':
    'sha256:2b12bb2031e06b2953ed12694a0696421fbe69c9ce35551bbda0e9d3c21652b3',
  'https://contracts.ottili.one/platform/foundation-degraded-navigation/v1':
    'sha256:45c40d6ca4d4aa5ca416b08651c40ed6144b113cd62b57c08d506906dccc4ded',
  'https://contracts.ottili.one/platform/foundation-message-catalogue/v1':
    'sha256:a61ddbc205c79f28c9e218fd3cc6ed90c60599cf70f50ca22b12efd55f537266',
  'https://contracts.ottili.one/platform/foundation-surface/v2':
    'sha256:dca8fbf7ab4f26bf5cdb6b09bfc244f4d7194cd371372869c0b5ac22901ffdf9',
  'https://contracts.ottili.one/platform/foundation/v2':
    'sha256:fe72e259be31f8e617a04c78bf71a1f1ac274e0927ee92033b98472ae68aefa1',
  'https://contracts.ottili.one/platform/identity/v1':
    'sha256:39f25e4af0120fafc6bbbcc1a9c17e1f56cf89d31e75952b5c3f088411c76bd4',
  'https://contracts.ottili.one/platform/integrations/v2':
    'sha256:af028f8ac34076d0205f00fbb5e9bc4c05275655921c3b14bc55bc69d7d855e9',
  'https://contracts.ottili.one/platform/legal/v2':
    'sha256:aee9e737637f312f2d39abd71873e4c86afdfe586cd891cecc074dfaccf76ce1',
  'https://contracts.ottili.one/platform/marketplace/v2':
    'sha256:8a219ed392b8e2aa16f5a01be941682ce46caf863a12f2a487b8a2030448b87a',
  'https://contracts.ottili.one/platform/messenger/v2':
    'sha256:d6de83fd4b41416b42c0802c925e94702fbf61d1f1b939073996197a2a7ac4a7',
  'https://contracts.ottili.one/platform/notifications/v2':
    'sha256:b975681ae467f6f5f845fb5e48df39239241d870b711c605f73d85367beb509b',
  'https://contracts.ottili.one/platform/observability/v2':
    'sha256:c526ddc0b68f76dc28bb6b809fda16bd562013bac060bd1a2862bfd3b1aceea5',
  'https://contracts.ottili.one/platform/ooie/v2':
    'sha256:e2f71ba79a18bfbaeaf790d726fe7062e8413380851eba8b8393edde7e0c39ab',
  'https://contracts.ottili.one/platform/billing-service/v2':
    'sha256:49d1b85687bd821f96a7f3f67cbb3970bd9300ff241351b9d378e91a8f022995',
  'https://contracts.ottili.one/platform/policy/v2':
    'sha256:1508756b8ddbe5f7eb1a387f4ec0e72efe5c8baf5f783dd25848e66b5b282448',
  'https://contracts.ottili.one/platform/privacy/v2':
    'sha256:081dcc60141e720eddeb6c5d69342ae8851e5aeb759427a902cb5f2246c60fb7',
  'https://contracts.ottili.one/platform/problem/v1':
    'sha256:0ae051cc9947b6aa733b9da8518247af80beaf882c496ad98a3bed5937eb06e5',
  'https://contracts.ottili.one/platform/product-manifest/v2':
    'sha256:ef53f7f1e8e910d9ff8dbbed8ca5a2b6f355d9f5bb60abd63cde9c391153b44c',
  'https://contracts.ottili.one/platform/projection/v1':
    'sha256:b22c0fe4a15bf26c6c08ed6e06f9196e12c502efed18687f916e145b82d96add',
  'https://contracts.ottili.one/platform/registry-audit/v1':
    'sha256:45e7a88b384cd4ab0fb3bcceea02050907bd9d2b573df93bc1193fd1a327fd26',
  'https://contracts.ottili.one/platform/registry-revision/v1':
    'sha256:c4b501f77db289d5c544361b890f168e486abcd1b5be804472a7db2df724bd5c',
  'https://contracts.ottili.one/platform/release-manifest/v1':
    'sha256:899878c7240e4390c5fae08a4f9d470363c0a3ff7de6d1a450768ab027b01821',
  'https://contracts.ottili.one/platform/request-context/v1':
    'sha256:db3b2c8cfc3ca7307be92aad908881557abdef4dfe352bd6d5936d44a7c34da5',
  'https://contracts.ottili.one/platform/settings-service/v2':
    'sha256:dbae34297bb854a3f5b24d6a732e65479a3f13b5e0eb532bf30fa5eea94c15ab',
  'https://contracts.ottili.one/platform/route-manifest/v1':
    'sha256:12e46afccb107a4fab375c46a58fc7340b968277517b03899eda68840474f614',
  'https://contracts.ottili.one/platform/search/v2':
    'sha256:e9bd2877d74a00321c3d85f1c51ad0ef07037922ba1dacb06b361b9f297051a7',
  'https://contracts.ottili.one/platform/security/v2':
    'sha256:d3b42ba8befb55a1d7e31c9a5fb0774f0641620a069ac153c8982f94c22476f1',
  'https://contracts.ottili.one/platform/settings/v2':
    'sha256:4b32f797bee098412692db4a02ecd3240ee1e6081c61f0509b833ca5e3c8cd43',
  'https://contracts.ottili.one/platform/foundation-shell-attach-conformance/v1':
    'sha256:fce3d13c7e8162958606ba39f61e81308ae3ef805f7e62733de90b9bd19a0bd2',
  'https://contracts.ottili.one/platform/surface-manifest/v1':
    'sha256:724f2b34dde940b9f85b206d5cc8cc2143d4869dbe911629788b613881eb8eb3',
};

/** Every canonical schema, keyed by its `$id`. */
export const CONTRACT_SCHEMAS: Readonly<Record<string, JsonSchema>> = {
  'https://contracts.ottili.one/platform/action/v1': ACTION_V1_SCHEMA,
  'https://contracts.ottili.one/platform/ai-gateway/v2': AI_GATEWAY_V2_SCHEMA,
  'https://contracts.ottili.one/platform/app-manifest/v2': APP_MANIFEST_V2_SCHEMA,
  'https://contracts.ottili.one/platform/approvals/v2': APPROVALS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/audit/v1': AUDIT_V1_SCHEMA,
  'https://contracts.ottili.one/platform/auth/v2': AUTH_V2_SCHEMA,
  'https://contracts.ottili.one/platform/billing/v2': BILLING_V2_SCHEMA,
  'https://contracts.ottili.one/platform/binding/v2': BINDING_V2_SCHEMA,
  'https://contracts.ottili.one/platform/cloud-runtime/v1': CLOUD_RUNTIME_V1_SCHEMA,
  'https://contracts.ottili.one/platform/cloud/v2': CLOUD_V2_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-commands/v2': COMMANDS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/company/v2': COMPANY_V2_SCHEMA,
  'https://contracts.ottili.one/platform/compatibility/v1': COMPATIBILITY_V1_SCHEMA,
  'https://contracts.ottili.one/platform/connector/v1': CONNECTOR_V1_SCHEMA,
  'https://contracts.ottili.one/platform/developer-portal/v2': DEVELOPER_PORTAL_V2_SCHEMA,
  'https://contracts.ottili.one/platform/domain-manifest/v1': DOMAIN_MANIFEST_V1_SCHEMA,
  'https://contracts.ottili.one/platform/entitlements/v2': ENTITLEMENTS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/envelope/v1': ENVELOPE_V1_SCHEMA,
  'https://contracts.ottili.one/platform/event/v1': EVENT_V1_SCHEMA,
  'https://contracts.ottili.one/platform/extensions/v2': EXTENSIONS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/files-export/v2': FILES_EXPORT_V2_SCHEMA,
  'https://contracts.ottili.one/platform/files-links/v2': FILES_LINKS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/files-quota/v2': FILES_QUOTA_V2_SCHEMA,
  'https://contracts.ottili.one/platform/files-retention/v2': FILES_RETENTION_V2_SCHEMA,
  'https://contracts.ottili.one/platform/files-sdk/v2': FILES_SDK_V2_SCHEMA,
  'https://contracts.ottili.one/platform/files/v2': FILES_V2_SCHEMA,
  'https://contracts.ottili.one/platform/flows/v2': FLOWS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-tests/v2': FOUNDATION_CONFORMANCE_V2_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-core-customization/v2':
    FOUNDATION_CUSTOMIZATION_V2_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-degraded-navigation/v1':
    FOUNDATION_DEGRADED_NAVIGATION_V1_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-message-catalogue/v1':
    FOUNDATION_MESSAGE_CATALOGUE_V1_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-surface/v2': FOUNDATION_SURFACE_V2_SCHEMA,
  'https://contracts.ottili.one/platform/foundation/v2': FOUNDATION_V2_SCHEMA,
  'https://contracts.ottili.one/platform/identity/v1': IDENTITY_V1_SCHEMA,
  'https://contracts.ottili.one/platform/integrations/v2': INTEGRATIONS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/legal/v2': LEGAL_V2_SCHEMA,
  'https://contracts.ottili.one/platform/marketplace/v2': MARKETPLACE_V2_SCHEMA,
  'https://contracts.ottili.one/platform/messenger/v2': MESSENGER_V2_SCHEMA,
  'https://contracts.ottili.one/platform/notifications/v2': NOTIFICATIONS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/observability/v2': OBSERVABILITY_V2_SCHEMA,
  'https://contracts.ottili.one/platform/ooie/v2': OOIE_V2_SCHEMA,
  'https://contracts.ottili.one/platform/billing-service/v2': PAYMENT_PROCESSING_V2_SCHEMA,
  'https://contracts.ottili.one/platform/policy/v2': POLICY_V2_SCHEMA,
  'https://contracts.ottili.one/platform/privacy/v2': PRIVACY_V2_SCHEMA,
  'https://contracts.ottili.one/platform/problem/v1': PROBLEM_V1_SCHEMA,
  'https://contracts.ottili.one/platform/product-manifest/v2': PRODUCT_MANIFEST_V2_SCHEMA,
  'https://contracts.ottili.one/platform/projection/v1': PROJECTION_V1_SCHEMA,
  'https://contracts.ottili.one/platform/registry-audit/v1': REGISTRY_AUDIT_V1_SCHEMA,
  'https://contracts.ottili.one/platform/registry-revision/v1': REGISTRY_REVISION_V1_SCHEMA,
  'https://contracts.ottili.one/platform/release-manifest/v1': RELEASE_MANIFEST_V1_SCHEMA,
  'https://contracts.ottili.one/platform/request-context/v1': REQUEST_CONTEXT_V1_SCHEMA,
  'https://contracts.ottili.one/platform/settings-service/v2': ROLLOUT_V2_SCHEMA,
  'https://contracts.ottili.one/platform/route-manifest/v1': ROUTE_MANIFEST_V1_SCHEMA,
  'https://contracts.ottili.one/platform/search/v2': SEARCH_V2_SCHEMA,
  'https://contracts.ottili.one/platform/security/v2': SECURITY_V2_SCHEMA,
  'https://contracts.ottili.one/platform/settings/v2': SETTINGS_V2_SCHEMA,
  'https://contracts.ottili.one/platform/foundation-shell-attach-conformance/v1':
    SHELL_ATTACH_CONFORMANCE_V1_SCHEMA,
  'https://contracts.ottili.one/platform/surface-manifest/v1': SURFACE_MANIFEST_V1_SCHEMA,
};
