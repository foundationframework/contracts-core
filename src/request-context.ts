// @ottili/contracts-core — one cursor, one revision and one idempotency semantic.
//
// CURRENT_STATE_EVIDENCE recorded several competing cursor and SemVer implementations in v1.
// This module is the single owner. A cursor is bound to the company and to the ordering it was
// issued for, so it cannot be replayed across tenants or against a different sort; a mutation
// whose action declares `idempotency: required` cannot proceed without a key.

import { REQUEST_CONTEXT_V1_SCHEMA } from './generated/schemas.js';
import type {
  RequestContext,
  RequestContextCursorPayload,
  RequestContextPageRequest,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalize } from './canonical.js';
import type { JsonValue } from './canonical.js';
import { encodeBase64Url, decodeBase64Url } from './base64url.js';

export type {
  RequestContext,
  RequestContextCursorPayload,
  RequestContextPageRequest,
} from './generated/types.js';

const CURSOR_SCHEMA = subSchema(REQUEST_CONTEXT_V1_SCHEMA, 'cursorPayload');

const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._~-]{15,127}$/;
const REVISION_PATTERN = /^rev:[0-9ABCDEFGHJKMNPQRSTVWXYZ]{8,64}$/;

export type CursorResult =
  | { readonly ok: true; readonly payload: RequestContextCursorPayload }
  | { readonly ok: false; readonly reason: CursorRejection };

export type CursorRejection =
  | 'malformed_encoding'
  | 'malformed_json'
  | 'schema_invalid'
  | 'unsupported_version'
  | 'sort_mismatch'
  | 'company_mismatch';

/** Encode a cursor. The payload is canonicalized first, so the same page yields the same token. */
export function encodeCursor(payload: RequestContextCursorPayload): string {
  const violations = validate(CURSOR_SCHEMA, payload);
  if (violations.length > 0) {
    throw new Error(`refusing to encode an invalid cursor: ${violations[0]?.message}`);
  }
  return encodeBase64Url(new TextEncoder().encode(canonicalize(payload as unknown as JsonValue)));
}

/**
 * Decode and authorize a cursor.
 *
 * Every rejection path returns the same opaque result: a caller must map all of them to
 * `invalid_cursor`, because telling a client *why* its cursor was rejected leaks the ordering
 * and the tenant binding it failed against.
 */
export function decodeCursor(
  token: string,
  expected: { readonly sort: string; readonly company_id?: string | null },
): CursorResult {
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(decodeBase64Url(token));
  } catch {
    return { ok: false, reason: 'malformed_encoding' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'malformed_json' };
  }
  if (typeof parsed !== 'object' || parsed === null) return { ok: false, reason: 'schema_invalid' };
  if ((parsed as Record<string, unknown>)['v'] !== 1) {
    return { ok: false, reason: 'unsupported_version' };
  }
  if (validate(CURSOR_SCHEMA, parsed).length > 0) return { ok: false, reason: 'schema_invalid' };
  const payload = parsed as RequestContextCursorPayload;
  if (payload.sort !== expected.sort) return { ok: false, reason: 'sort_mismatch' };
  const expectedCompany = expected.company_id ?? null;
  if ((payload.company_id ?? null) !== expectedCompany) {
    return { ok: false, reason: 'company_mismatch' };
  }
  return { ok: true, payload };
}

export function isIdempotencyKey(value: unknown): value is string {
  return typeof value === 'string' && IDEMPOTENCY_KEY_PATTERN.test(value);
}

export function isRevision(value: unknown): value is string {
  return typeof value === 'string' && REVISION_PATTERN.test(value);
}

export type MutationPrecondition = 'required' | 'supported' | 'none';

export type PreconditionCheck =
  | { readonly ok: true }
  | { readonly ok: false; readonly code: 'idempotency_key_required' | 'revision_mismatch' };

/**
 * The gate every protected mutation runs before it touches state.
 *
 * `supported` deliberately does not fall back to `required`: a contract that wants the key must
 * say so, and a contract that does not must not silently start rejecting old clients.
 */
export function checkMutationPreconditions(input: {
  readonly idempotency: MutationPrecondition;
  readonly revision_precondition: MutationPrecondition;
  readonly idempotency_key?: string | null;
  readonly if_match?: string | null;
}): PreconditionCheck {
  if (input.idempotency === 'required' && !isIdempotencyKey(input.idempotency_key)) {
    return { ok: false, code: 'idempotency_key_required' };
  }
  if (input.revision_precondition === 'required' && !input.if_match) {
    return { ok: false, code: 'revision_mismatch' };
  }
  return { ok: true };
}

export function validateRequestContext(value: unknown): readonly SchemaViolation[] {
  return validate(REQUEST_CONTEXT_V1_SCHEMA, value);
}

export function normalizePageRequest(
  request: RequestContextPageRequest,
  defaults: { readonly limit: number; readonly maxLimit: number },
): RequestContextPageRequest {
  const limit = Math.min(Math.max(request.limit || defaults.limit, 1), defaults.maxLimit);
  return request.cursor === undefined ? { limit } : { limit, cursor: request.cursor };
}

export function requestContextSchema(): typeof REQUEST_CONTEXT_V1_SCHEMA {
  return REQUEST_CONTEXT_V1_SCHEMA;
}

export type { RequestContext as RequestContextDocument };
