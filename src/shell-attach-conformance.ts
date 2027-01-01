// @ottili/contracts-core — the Foundation shell-attach conformance record.
//
// GAP-24, shell-attach half. The boundary and the attach helper are two pieces a fresh consumer
// has to wire by hand, and every product that did so wrote its own version of the same four
// assertions: "did the boundary export a marker", "did attach return a stable disposer", "did
// two roots stay separate", "did the invalid path throw". Each version was right about the code
// it was written against and wrong about the next refactor, which is how a guarantee that is
// not measured stops being a guarantee. This module is the measurement: it takes a probe result
// and produces the typed record the schema validates, so `verify-foundation-fresh-consumer.sh`
// can diff a fresh install against the contract instead of against a human's memory.
//
// It owns nothing about behaviour. It is a validator over a record a probe emits, and the probe
// is the authority on what the packages actually do. A schema change here is a contract change;
// a probe result that stops fitting fails the gate rather than being massaged into fitting.

import { SHELL_ATTACH_CONFORMANCE_V1_SCHEMA } from './generated/schemas.js';
import type { ShellAttachConformance } from './generated/types.js';
import { validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type { ShellAttachConformance };

/** The schema itself, re-exported so a consumer can register it without reaching into generated. */
export const SHELL_ATTACH_CONFORMANCE_SCHEMA = SHELL_ATTACH_CONFORMANCE_V1_SCHEMA;

/**
 * Re-export the schema under its generated name too.
 *
 * `@ottili/foundation-contracts` re-exports this module's vocabulary under Foundation names and
 * reaches for `SHELL_ATTACH_CONFORMANCE_V1_SCHEMA` by name (foundation-contracts/src/index.ts:111).
 * Publishing only the alias here left the fresh-consumer import unresolved: the packed tarball's
 * `shell-attach-conformance.js` did not provide an export by that name, so the packed-artifact
 * proof aborted with `SyntaxError: The requested module ... does not provide an export named
 * 'SHELL_ATTACH_CONFORMANCE_V1_SCHEMA'`. Both names now resolve to the same object: the alias
 * is the friendly one, the generated name is the one the facade re-exports.
 */
export { SHELL_ATTACH_CONFORMANCE_V1_SCHEMA };

/**
 * Validate a probe-emitted record against the shell-attach conformance schema.
 *
 * Returns the violations. An empty array means the record is valid — the caller decides
 * whether that is a pass or a fail, because a conformance record that validates structurally
// and still describes a broken attach is the "control that is drawn, is reachable and is never
// actually usable" failure this module exists to prevent (see consumer-conformance.ts).
 */
export function checkShellAttachConformance(
  value: unknown,
): readonly SchemaViolation[] {
  return validate(SHELL_ATTACH_CONFORMANCE_V1_SCHEMA, value);
}

/**
 * Throw when the record does not validate, for a caller that wants the failure to abort.
 *
 * A conformance record that fails schema validation is a red build; swallowing it into a
// warning is exactly the soft failure this module is here to stop.
 */
export function assertShellAttachConformance(value: unknown): ShellAttachConformance {
  const violations = checkShellAttachConformance(value);
  if (violations.length > 0) {
    const detail = violations
      .map((v) => `${v.path}: ${v.message}`)
      .join('; ');
    throw new Error(`shell-attach conformance record invalid: ${detail}`);
  }
  return value as ShellAttachConformance;
}
