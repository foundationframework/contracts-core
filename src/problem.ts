// @ottili/contracts-core — the Problem document and the closed error taxonomy.
//
// Blueprint chapter 18 and chapter 36. Every failure a consumer can observe is one of these
// codes; a domain narrows through `type` and `field_errors` and never invents a top-level code.
// ADR-0009 is the normative taxonomy and records why each code exists.

import { PROBLEM_V1_SCHEMA } from './generated/schemas.js';
import type { Problem, ProblemProblemCode } from './generated/types.js';
import { jsonPointerFor, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';


export type { Problem, ProblemProblemCode } from './generated/types.js';

export { PROBLEM_V1_SCHEMA };

export const PROBLEM_TYPE_BASE = 'https://problems.ottili.one/' as const;
/** Map a 5xx or 429 answer with no problem document onto the closest Problem code. */
function codeForStatus(status: number): ProblemProblemCode {
  switch (status) {
    case 429:
      return 'rate_limited';
    case 504:
      return 'timeout';
    default:
      return 'dependency_unavailable';
  }
}

/** Parse a Retry-After header into seconds, or null when absent/unparseable. */
function parseRetryAfter(header: string | null): number | null {
  if (header === null) return null;
  const asSeconds = Number(header);
  if (Number.isFinite(asSeconds) && asSeconds >= 0) return asSeconds;
  const date = Date.parse(header);
  if (Number.isNaN(date)) return null;
  // Ceil, never round: a client must wait AT LEAST the seconds the server asked for.
  // `Math.round` was wrong here — it let a 59.99 s reply become 59, and the test that
  // pinned a 60 s Retry-After flaked on a loaded host because the two Date.now() calls
  // were half a second apart. Ceil makes the answer monotonic in the header value.
  return Math.max(0, Math.ceil((date - Date.now()) / 1000));
}

/** A single entry in the closed code list, with its human-readable label key. */
export interface ProblemCodeOption {
  readonly code: ProblemProblemCode;
  readonly labelKey: string;
}

/**
 * Compile-time assertion that a record is exhaustive over the closed vocabulary.
 *
 * `satisfies Record<ProblemProblemCode, number>` alone is silent: it checks at type-check
 * time and says nothing at runtime, and a build that skips the compiler still ships a map
 * with a missing code. This runs the check at module load and throws a descriptive error,
 * so a consumer that forgets a code fails at the first import rather than at the first
 * request. The error names the missing keys, which is the whole point of the check.
 *
 * Use it on every map keyed by `ProblemProblemCode`:
 *   export const V1_PROBLEM_STATUS = { ... } satisfies Record<ProblemProblemCode, number>;
 *   assertExhaustive(V1_PROBLEM_STATUS, 'V1_PROBLEM_STATUS');
 */
export function assertExhaustive<T extends ProblemProblemCode>(
  record: Record<T, unknown>,
  name: string,
): void {
  const defs = PROBLEM_V1_SCHEMA.$defs as { problemCode: { enum: readonly ProblemProblemCode[] } };
  const present = new Set<string>(Object.keys(record));
  const missing: ProblemProblemCode[] = [];
  for (const code of defs.problemCode.enum) {
    if (!present.has(code)) missing.push(code as T);
  }
  if (missing.length > 0) {
    throw new Error(
      `${name} is not exhaustive over the problem-code vocabulary; missing: ${missing.join(', ')}`,
    );
  }
}

/** The set of every code in the closed vocabulary, for iteration at runtime. */
export const PROBLEM_CODES: readonly ProblemProblemCode[] =
  (PROBLEM_V1_SCHEMA.$defs as { problemCode: { enum: readonly ProblemProblemCode[] } }).problemCode.enum;

/**
 * The closed code list with human-readable label keys.
 *
 * Derived from the schema enum so a new code can never be forgotten here: the option list and
 * the vocabulary are the same source of truth, and the label key is `problem.code.<code>`.
 * The keys are message keys, never German text — the i18n catalogue owns the words.
 */
export const PROBLEM_CODE_OPTIONS: readonly ProblemCodeOption[] =
  (PROBLEM_V1_SCHEMA.$defs as { problemCode: { enum: readonly ProblemProblemCode[] } }).problemCode.enum.map((code) => ({
    code,
    labelKey: `problem.code.${code}`,
  }));

/**
 * Whether a failure of this code is worth retrying without operator action.
 */
const RETRYABLE_CODES: ReadonlySet<string> = new Set([
  'dependency_unavailable',
  'dependency_degraded',
  'timeout',
  'rate_limited',
  'maintenance',
]);

/**
 * Whether the value is a Problem whose taxonomy says retrying is worthwhile.
 *
 * Auth denials (401/403) are never retryable — chapter 36 asks for exactly that — and a
 * malformed value is not a Problem at all, so it is not retryable either.
 */
export function isRetryableProblem(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return false;
  const maybe = value as Partial<Problem>;
  if (maybe.code === undefined || maybe.retryable === undefined) return false;
  if (!RETRYABLE_CODES.has(maybe.code)) return false;
  return maybe.retryable === true;
}

/**
 * Turn any fetch Response into a typed Problem.
 *
 * A Problem-shaped JSON body wins: it is validated against the schema and, if valid, returned
 * as-is so the server's own code/detail/field_errors survive. Anything else is judged by its
 * status, the same way the SDK's readErrorBody judges it:
 *
 *   below 400 — a success status with no problem document: `internal_error`.
 *   4xx       — an answer about this request outside the contract: `contract_violation`.
 *   5xx, 429  — the server, or something between it and here, is down or throttling: a
 *               `dependency_unavailable`, or `rate_limited` for a 429, whose detail carries the
 *               answer's text capped at 4 KiB, or the status text when there is none, so a caller
 *               renders "the service did not answer" instead of crashing.
 *
 * Retryability is derived from the code and the Retry-After header is honoured when present.
 */
/**
 * A proxy or a hostile peer can return an arbitrarily large body, and `detail` is the one
 * field a client renders verbatim. Cap it at 4 KiB — the largest a problem document is ever
 * expected to carry — so a 40 MB error page cannot become a memory bomb. The cap is applied
 * after the body has been read and classified, so a valid Problem body is never truncated:
 * only the fallback path, where the body was not a Problem in the first place.
 */
const MAX_DETAIL_BYTES = 4096;

export async function problemFromResponse(
  response: Response,
  requestId: string,
): Promise<Problem> {
  const status = response.status;
  const text = await response.text();
  let body: unknown = undefined;
  if (text.length > 0) {
    try {
      body = JSON.parse(text);
    } catch {
      body = undefined;
    }
  }
  if (body !== undefined && isProblem(body)) {
    return body as Problem;
  }
  // The status decides whose fault it is, as it does in the SDK's readErrorBody. A success status
  // with no problem document is the server's own failure to answer the operation it was asked.
  if (status < 400) {
    return problem({
      code: 'internal_error',
      title: response.statusText || `HTTP ${status}`,
      status,
      request_id: requestId,
      trace_id: requestId,
      detail: `HTTP ${status} without a problem document`,
    });
  }
  // A 4xx answered about this request, outside the contract: the caller can only report it.
  if (status < 500 && status !== 429) {
    return contractViolation(
      body === undefined
        ? [{ path: '$', keyword: 'type', message: 'expected an Ottili problem document' }]
        : validateProblem(body),
      {
        request_id: requestId,
        trace_id: requestId,
        detail: `HTTP ${status} body is not an Ottili problem document`,
      },
    );
  }
  // A 5xx, or a 429: the server, or something between it and here, is down or throttling. The code
  // says whose fault it is; the detail carries the answer's text, capped.
  const code = codeForStatus(status);
  const retryAfter = parseRetryAfter(response.headers.get('Retry-After'));
  const rawDetail = text.length > 0 ? text : response.statusText || `HTTP ${status}`;
  const detail =
    rawDetail.length > MAX_DETAIL_BYTES ? rawDetail.slice(0, MAX_DETAIL_BYTES) : rawDetail;
  return problem({
    code,
    title: response.statusText || `HTTP ${status}`,
    status,
    request_id: requestId,
    trace_id: requestId,
    detail,
    ...(retryAfter === undefined ? {} : { retry_after_seconds: retryAfter }),
  });
}


export interface ProblemInput {
  readonly code: ProblemProblemCode;
  readonly title: string;
  readonly status: number;
  readonly request_id: string;
  readonly trace_id: string;
  readonly detail?: string | null;
  readonly instance?: string | null;
  readonly retry_after_seconds?: number | null;
  readonly field_errors?: Problem['field_errors'];
}

/** Build a contract-valid Problem. `retryable` is derived from the taxonomy, never passed in. */
export function problem(input: ProblemInput): Problem {
  const document: Problem = {
    schema_version: 'ottili.problem/v1',
    type: `${PROBLEM_TYPE_BASE}${input.code}`,
    code: input.code,
    title: input.title,
    status: input.status,
    request_id: input.request_id,
    trace_id: input.trace_id,
    retryable: RETRYABLE_CODES.has(input.code),
    ...(input.detail === undefined ? {} : { detail: input.detail }),
    ...(input.instance === undefined ? {} : { instance: input.instance }),
    ...(input.retry_after_seconds === undefined
      ? {}
      : { retry_after_seconds: input.retry_after_seconds }),
    ...(input.field_errors === undefined ? {} : { field_errors: input.field_errors }),
  };
  return document;
}

/**
 * The single place a schema failure becomes a Problem. A malformed payload is never partially
 * accepted: the violations become `field_errors`, and the caller receives `contract_violation`.
 */
export function contractViolation(
  violations: readonly SchemaViolation[],
  context: { readonly request_id: string; readonly trace_id: string; readonly detail?: string },
): Problem {
  return problem({
    code: 'contract_violation',
    title: 'Response did not satisfy its declared contract',
    status: 502,
    request_id: context.request_id,
    trace_id: context.trace_id,
    detail: context.detail ?? `${violations.length} contract violation(s)`,
    // An RFC 6901 pointer, like every other `field_errors[].path` in the system. A caller reading
    // a contract violation is holding a document that was handed to it, not one it composed, and
    // the one grammar is what lets it index into that document — or at least into the shape the
    // server believed it had.
    field_errors: violations.map((v) => ({
      path: jsonPointerFor(v.path),
      code: v.keyword,
      message_key: `contract.violation.${v.keyword}`,
    })),
  });
}

/** Validate an untrusted value as a Problem document. */
export function validateProblem(value: unknown): readonly SchemaViolation[] {
  return validate(PROBLEM_V1_SCHEMA, value);
}

export function isProblem(value: unknown): value is Problem {
  return validateProblem(value).length === 0;
}
