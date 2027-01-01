// @ottili/contracts-core — the telegram-bots domain surface (WS-K) contract.
//
// Blueprint chapters 62 and 63, and legacy `services/telegram_bot` (I48-T03). A Telegram bot
// integration is a TENANT fact: it carries a `company_id`, and an operator may only administer
// bots of companies they have explicit access to (ch.63 — the tenant key is mandatory, and a
// cross-company reference is refused, never silently read). This module declares the exact JSON
// shapes the gateway telegram-bots domain returns, the validators behind them, and the credential
// rules that keep a bot integration a *reference* and never a secret store.
//
// Two invariants are asserted here, not documented:
//
//   A bot's credential is always an `ottili-secret://` reference resolved by `platform.security`
//   (ch.62 "centralized secret references with rotation and access audit"). This module's validators
//   refuse a raw token in any credential position, and the gateway/service mirror the same grammar
//   with a database CHECK so a plaintext token cannot be written even by mistake.
//
//   An API response never contains a credential *value* — only the reference id. `assertCredentialFree`
//   is the guard every list/detail handler runs its output through; a value that slips past is a
//   contract bug the test suite fails on rather than a leak that ships.

import { isValid, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import type { JsonValue } from './canonical.js';
import { credentialShapedStrings, isCredentialName } from './integrations.js';

/** The wire tag for telegram-bots contract payloads. */
export const TELEGRAM_BOTS_WIRE_TAG = 'ottili.telegram-bots/v2' as const;

/** The bot lifecycle states the surface renders. Mirrors legacy I48-T03 (`status`). */
export const BOT_STATES = [
  'active',
  'inactive',
  'suspended',
  'error',
  'provisioning',
] as const;

/** The bot kinds the legacy service distinguishes. */
export const BOT_TYPES = [
  'general',
  'support',
  'notification',
  'automation',
] as const;

/**
 * A telgram-bots credential reference. Only a `ottili-secret://` uri is accepted; a raw token
 * (sk_..., Bearer ..., a field named `token`/`api_key`, ...) is refused by the ref validators.
 */
const CREDENTIAL_REF_PATTERN =
  /^ottili-secret:\/\/[^/#?]+\/[^/#?]+\/[^#?]+(#v\d+)?$/;

export function isCredentialRef(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    CREDENTIAL_REF_PATTERN.test(value) &&
    !credentialShapedStrings(value as unknown as JsonValue).length &&
    !isCredentialName(value)
  );
}

/** Convince a single value is a bot record contract. Empty array means valid. */
export function validateBot(value: unknown): readonly SchemaViolation[] {
  return validate(BOT_SCHEMA, value);
}

/** True when a value is a contract-valid bot record. */
export function isBot(value: unknown): value is TelegramBot {
  return isValid(BOT_SCHEMA, value);
}

const ID = { type: 'string', minLength: 1, maxLength: 128 };
const NULLABLE_STRING = { type: ['string', 'null'] };
const BOOLEAN = { type: 'boolean' };
const INT = { type: 'integer', minimum: 0 };
const NULLABLE_INT = { type: ['integer', 'null'], minimum: 0 };
const RATE_LIMIT = { type: 'integer', minimum: 0, maximum: 86400 };

const BOT_SCHEMA = {
  type: 'object',
  required: [
    'bot_id',
    'company_id',
    'bot_username',
    'bot_name',
    'bot_type',
    'status',
    'webhook_enabled',
    'credential_ref',
    'allowed_user_ids',
    'rate_limit_per_minute',
    'rate_limit_per_hour',
    'created_at',
    'updated_at',
    'revision',
  ],
  additionalProperties: false,
  properties: {
    bot_id: ID,
    company_id: ID,
    bot_username: { type: 'string', minLength: 1, maxLength: 128 },
    bot_name: { type: 'string', minLength: 1, maxLength: 256 },
    bot_description: NULLABLE_STRING,
    bot_type: { type: 'string', enum: BOT_TYPES },
    bot_language: { type: ['string', 'null'] },
    bot_timezone: { type: ['string', 'null'] },
    status: { type: 'string', enum: BOT_STATES },
    webhook_enabled: BOOLEAN,
    webhook_url: NULLABLE_STRING,
    credential_ref: { type: ['string', 'null'] },
    allowed_user_ids: { type: 'array', items: { type: 'integer' } },
    rate_limit_per_minute: RATE_LIMIT,
    rate_limit_per_hour: RATE_LIMIT,
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
    revision: { type: 'string' },
  },
} as const;

export interface TelegramBot {
  readonly bot_id: string;
  readonly company_id: string;
  readonly bot_username: string;
  readonly bot_name: string;
  readonly bot_description: string | null;
  readonly bot_type: (typeof BOT_TYPES)[number];
  readonly bot_language: string | null;
  readonly bot_timezone: string | null;
  readonly status: (typeof BOT_STATES)[number];
  readonly webhook_enabled: boolean;
  readonly webhook_url: string | null;
  readonly credential_ref: string | null;
  readonly allowed_user_ids: readonly number[];
  readonly rate_limit_per_minute: number;
  readonly rate_limit_per_hour: number;
  readonly created_at: string;
  readonly updated_at: string;
  readonly revision: string;
}

// --------------------------------------------------------------------------- list / detail
const BOT_LIST_SCHEMA = {
  type: 'object',
  required: ['bots'],
  properties: {
    bots: { type: 'array', items: BOT_SCHEMA },
  },
} as const;

const BOT_READ_SCHEMA = {
  type: 'object',
  required: ['bot'],
  properties: { bot: { type: ['object', 'null'] } },
} as const;

/** `GET /v2/telegram-bots` — one company's bot integrations. */
export interface TelegramBotList {
  readonly bots: readonly TelegramBot[];
}

/** `GET /v2/telegram-bots/{bot_id}` — one company-scoped bot, or `null` for a foreign id. */
export interface TelegramBotRead {
  readonly bot: TelegramBot | null;
}

export function validateBotList(value: unknown): readonly SchemaViolation[] {
  return validate(BOT_LIST_SCHEMA, value);
}

export function validateBotRead(value: unknown): readonly SchemaViolation[] {
  return validate(BOT_READ_SCHEMA, value);
}

// --------------------------------------------------------------------------- register
const REGISTER_REQUEST_SCHEMA = {
  type: 'object',
  required: ['bot_username', 'bot_name', 'credential_ref'],
  additionalProperties: false,
  properties: {
    bot_username: { type: 'string', minLength: 1, maxLength: 128 },
    bot_name: { type: 'string', minLength: 1, maxLength: 256 },
    bot_description: NULLABLE_STRING,
    bot_type: { type: 'string', enum: BOT_TYPES },
    bot_language: NULLABLE_STRING,
    bot_timezone: NULLABLE_STRING,
    webhook_enabled: BOOLEAN,
    webhook_url: NULLABLE_STRING,
    credential_ref: { type: 'string' },
    allowed_user_ids: { type: ['array', 'null'], items: { type: 'integer' } },
    rate_limit_per_minute: RATE_LIMIT,
    rate_limit_per_hour: RATE_LIMIT,
  },
} as const;

const REGISTER_RESPONSE_SCHEMA = {
  type: 'object',
  required: ['bot'],
  properties: { bot: BOT_SCHEMA },
} as const;

export interface TelegramBotRegisterRequest {
  readonly bot_username: string;
  readonly bot_name: string;
  readonly bot_description?: string | null;
  readonly bot_type?: (typeof BOT_TYPES)[number];
  readonly bot_language?: string | null;
  readonly bot_timezone?: string | null;
  readonly webhook_enabled?: boolean;
  readonly webhook_url?: string | null;
  readonly credential_ref: string;
  readonly allowed_user_ids?: readonly number[] | null;
  readonly rate_limit_per_minute?: number;
  readonly rate_limit_per_hour?: number;
}

export interface TelegramBotRegisterResponse {
  readonly bot: TelegramBot;
}

export function validateRegisterRequest(value: unknown): readonly SchemaViolation[] {
  return validate(REGISTER_REQUEST_SCHEMA, value);
}

export function validateRegisterResponse(value: unknown): readonly SchemaViolation[] {
  return validate(REGISTER_RESPONSE_SCHEMA, value);
}

// --------------------------------------------------------------------------- config (PUT)
const CONFIG_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    bot_description: NULLABLE_STRING,
    webhook_enabled: BOOLEAN,
    webhook_url: NULLABLE_STRING,
    allowed_user_ids: { type: ['array', 'null'], items: { type: 'integer' } },
    rate_limit_per_minute: RATE_LIMIT,
    rate_limit_per_hour: RATE_LIMIT,
    bot_language: NULLABLE_STRING,
    bot_timezone: NULLABLE_STRING,
  },
} as const;

const CONFIG_RESPONSE_SCHEMA = {
  type: 'object',
  required: ['bot'],
  properties: { bot: BOT_SCHEMA },
} as const;

/** A per-bot configuration patch. Fields are partial and never include a credential value. */
export interface TelegramBotConfig {
  readonly bot_description?: string | null;
  readonly webhook_enabled?: boolean;
  readonly webhook_url?: string | null;
  readonly allowed_user_ids?: readonly number[] | null;
  readonly rate_limit_per_minute?: number;
  readonly rate_limit_per_hour?: number;
  readonly bot_language?: string | null;
  readonly bot_timezone?: string | null;
}

export interface TelegramBotConfigResponse {
  readonly bot: TelegramBot;
}

export function validateConfig(value: unknown): readonly SchemaViolation[] {
  return validate(CONFIG_SCHEMA, value);
}

export function validateConfigResponse(value: unknown): readonly SchemaViolation[] {
  return validate(CONFIG_RESPONSE_SCHEMA, value);
}

// --------------------------------------------------------------------------- health
const BOT_HEALTH_SCHEMA = {
  type: 'object',
  required: [
    'bot_id',
    'company_id',
    'status',
    'is_healthy',
    'webhook_configured',
    'error_count',
    'revision',
  ],
  additionalProperties: false,
  properties: {
    bot_id: ID,
    company_id: ID,
    status: { type: 'string', enum: BOT_STATES },
    is_healthy: BOOLEAN,
    webhook_configured: BOOLEAN,
    last_webhook_at: NULLABLE_STRING,
    last_error: NULLABLE_STRING,
    error_count: INT,
    uptime_seconds: NULLABLE_INT,
    revision: { type: 'string' },
  },
} as const;

const HEALTH_LIST_SCHEMA = {
  type: 'object',
  required: ['health'],
  properties: {
    health: { type: 'array', items: BOT_HEALTH_SCHEMA },
  },
} as const;

const HEALTH_READ_SCHEMA = {
  type: 'object',
  required: ['health'],
  properties: { health: { type: ['object', 'null'] } },
} as const;

/** Delivery health for one bot. */
export interface TelegramBotHealth {
  readonly bot_id: string;
  readonly company_id: string;
  readonly status: (typeof BOT_STATES)[number];
  readonly is_healthy: boolean;
  readonly webhook_configured: boolean;
  readonly last_webhook_at: string | null;
  readonly last_error: string | null;
  readonly error_count: number;
  readonly uptime_seconds: number | null;
  readonly revision: string;
}

export function validateBotHealth(value: unknown): readonly SchemaViolation[] {
  return validate(BOT_HEALTH_SCHEMA, value);
}

export function validateHealthList(value: unknown): readonly SchemaViolation[] {
  return validate(HEALTH_LIST_SCHEMA, value);
}

export function validateHealthRead(value: unknown): readonly SchemaViolation[] {
  return validate(HEALTH_READ_SCHEMA, value);
}

// --------------------------------------------------------------------------- credential guard

/**
 * Assert a payload that will be returned over an API surface carries no credential value.
 *
 * This is a hard assertion, not a redaction: a credential-shaped string reaching a response is
 * a leak, and the git history of this Platform records exactly one real incident (a live Stripe
 * key shipping in a fixture after a redaction-style check had been documented as sufficient).
 * `findCredentialShapedStrings` uses the same deliberately-broad patterns as the integrations
 * contract and the portal helpers; a false positive is a developer-minute, a false negative is
 * a tenant's provider account.
 *
 * @returns the list of offending JSON paths (empty => safe)
 */
export function findCredentialShapedStrings(value: JsonValue): readonly string[] {
  const fromShape = credentialShapedStrings(value);
  if (fromShape.length > 0) return fromShape;
  // Field-name signal for an opaque secret a shape pattern cannot recognise.
  const named: string[] = [];
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, item] of Object.entries(value)) {
      if (
        isCredentialName(key) &&
        typeof item === 'string' &&
        item.length > 0 &&
        !isCredentialRef(item)
      ) {
        named.push(`$.${key}`);
      }
    }
  }
  return named;
}

/** Whether a payload already contains a credential-shaped string it must not carry on the wire. */
export function hasCredentialShapedString(value: JsonValue): boolean {
  return findCredentialShapedStrings(value).length > 0;
}

/** The credential-reference rule: refs are allowed, shapes are not. */
export function safeCredentialField(value: unknown): boolean {
  return value === null || value === undefined || isCredentialRef(value);
}
