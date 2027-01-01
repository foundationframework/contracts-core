// @ottili/contracts-core — the canonical response envelope and its fail-closed parser.
//
// Blueprint chapter 18. This module is the only place an untrusted 2xx body becomes typed
// application data. There is deliberately no "lenient" path: a body that does not satisfy the
// envelope, or whose `data` does not satisfy the operation's declared schema, produces a
// Problem. CURRENT_STATE_EVIDENCE records the v1 behavior this replaces — the runtime cast 2xx
// bodies, so the type system described a contract nobody enforced.

import { ENVELOPE_V1_SCHEMA } from './generated/schemas.js';
import type { Envelope, EnvelopeEnvelopeMeta } from './generated/types.js';
import { validate } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';
import { contractViolation, problem } from './problem.js';
import type { Problem } from './generated/types.js';

export type { Envelope } from './generated/types.js';
export type { EnvelopeEnvelopeMeta as EnvelopeMeta } from './generated/types.js';

export const ENVELOPE_SCHEMA_VERSION = 'ottili.envelope/v1' as const;

export type ParseResult<T> =
  | { readonly ok: true; readonly data: T; readonly meta: EnvelopeEnvelopeMeta }
  | {
      readonly ok: false;
      readonly problem: Problem;
      readonly violations: readonly SchemaViolation[];
    };

export interface ParseContext {
  readonly request_id: string;
  readonly trace_id: string;
}

/**
 * Parse an untrusted body as `ApiEnvelope<T>`.
 *
 * The version check runs before schema validation so an envelope from a future contract
 * produces `unsupported_contract_version` rather than a pile of shape violations — the
 * consumer needs to know it is too old, not that field 14 is missing.
 */
export function parseEnvelope<T>(
  dataSchema: JsonSchema,
  body: unknown,
  context: ParseContext,
): ParseResult<T> {
  const version =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>)['schema_version']
      : undefined;
  if (version !== ENVELOPE_SCHEMA_VERSION) {
    return {
      ok: false,
      violations: [
        {
          path: '$.schema_version',
          keyword: 'const',
          message: `unknown envelope version ${JSON.stringify(version)}`,
        },
      ],
      problem: problem({
        code: 'unsupported_contract_version',
        title: 'Unknown response envelope version',
        status: 502,
        request_id: context.request_id,
        trace_id: context.trace_id,
        detail: `expected ${ENVELOPE_SCHEMA_VERSION}, received ${JSON.stringify(version)}`,
      }),
    };
  }

  const envelopeViolations = validate(ENVELOPE_V1_SCHEMA, body);
  if (envelopeViolations.length > 0) {
    return {
      ok: false,
      violations: envelopeViolations,
      problem: contractViolation(envelopeViolations, context),
    };
  }

  const envelope = body as Envelope;
  const dataViolations = validate(dataSchema, envelope.data).map((v) => ({
    ...v,
    path: v.path.replace(/^\$/, '$.data'),
  }));
  if (dataViolations.length > 0) {
    return {
      ok: false,
      violations: dataViolations,
      problem: contractViolation(dataViolations, context),
    };
  }

  return { ok: true, data: envelope.data as T, meta: envelope.meta };
}

/**
 * Build an envelope on the producing side and validate it before it leaves the process.
 *
 * The egress check is not symmetry for its own sake: a provider that emits an invalid body is
 * the origin of every consumer-side contract violation, and it is the only side that can still
 * turn the mistake into a 5xx instead of corrupt data downstream.
 */
export function buildEnvelope<T>(
  dataSchema: JsonSchema,
  data: T,
  meta: EnvelopeEnvelopeMeta,
):
  | { readonly ok: true; readonly envelope: Envelope }
  | { readonly ok: false; readonly problem: Problem } {
  const envelope: Envelope = {
    schema_version: ENVELOPE_SCHEMA_VERSION,
    data: data as Envelope['data'],
    meta,
  };
  const violations = [
    ...validate(ENVELOPE_V1_SCHEMA, envelope),
    ...validate(dataSchema, data).map((v) => ({ ...v, path: v.path.replace(/^\$/, '$.data') })),
  ];
  if (violations.length > 0) {
    return {
      ok: false,
      problem: contractViolation(violations, {
        request_id: meta.request_id,
        trace_id: meta.trace_id,
        detail: 'the provider produced a body that does not satisfy its own contract',
      }),
    };
  }
  return { ok: true, envelope };
}
