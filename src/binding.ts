// @ottili/contracts-core — the binding contract surface (blueprint §13.2, §13.3).
//
// A binding answers one question before any action runs: for this company and this entity type,
// who leads? Ottili (native), an external system whose projection Ottili keeps (mirror), nobody —
// the provider is queried live (federated), or a migration that is mid-cutover (migration). The
// Action pipeline resolves it at preflight (AR-14) so a caller — UI, Flows, alran, MCP — cannot
// tell the difference between a native and a bound action.
//
// What is not here: any credential. `connection_id` points at a `platform.integrations`
// connection, which itself holds only `ottili-secret://` references owned by `platform.security`.
// And nothing here can express a silent conflict overwrite: `conflict_policy` closes on four
// values, `manual` being the one that refuses to choose and produces an inbox exception instead.
//
// The generated types (`BINDING_V2_SCHEMA` and its `Binding*` companions) are the mechanical
// projection of the canonical schema. This file adds what the generator cannot express for a
// `Record` member — the per-key literal unions the blueprint declares — and the runtime
// validators. The JSON schema remains the validation authority; these types exist so a caller
// reads the same shape the validator enforces.

import { BINDING_V2_SCHEMA } from './generated/schemas.js';
import type {
  BindingBinding,
  BindingBindingAuditEntry,
  BindingBindingMode,
  BindingBindingStatus,
  BindingConflictPolicy,
  BindingCutover,
  BindingCutoverPhase,
  BindingEntityType,
  BindingMaturity,
  BindingSystemOfRecordSide,
} from './generated/types.js';
import { jsonPointerFor, subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  BindingBindingAuditEntry,
  BindingBindingMode,
  BindingBindingStatus,
  BindingConflictPolicy,
  BindingCutover,
  BindingCutoverPhase,
  BindingEntityType,
  BindingMaturity,
  BindingSystemOfRecordSide,
} from './generated/types.js';

export const BINDING_WIRE_TAG = 'ottili.binding/v2' as const;

/**
 * The binding itself — the blueprint §13.2 interface, with the per-key unions the generated
 * `Record<string, unknown>` cannot carry. Structurally the same object the validator checks
 * against `BINDING_V2_SCHEMA`; the narrower member types are additive for the reader, and the
 * validator (not this annotation) is what refuses a bad value at runtime.
 */
export interface Binding {
  company_id: string;
  entity_type: BindingEntityType;
  mode: BindingBindingMode;
  provider: string;
  connection_id?: string | null;
  system_of_record: { readonly [fieldGroup: string]: BindingSystemOfRecordSide };
  conflict_policy: { readonly [fieldGroup: string]: BindingConflictPolicy };
  maturity: BindingMaturity;
  cutover?: BindingCutover | null;
  status: BindingBindingStatus;
  revision: string;
  created_at: string;
  updated_at: string;
}

/**
 * A record that mirrors or links to an external object MUST carry `external_refs[]` —
 * one entry per system, with `hash` and `version` so divergence is detectable
 * (blueprint §13.3). This is the shape the AGENTS.md rule names.
 */
export interface ExternalRef {
  system: string;
  id: string;
  version?: string | null;
  last_synced_at: string;
  hash: string;
}

export const BINDING_SCHEMA = subSchema(BINDING_V2_SCHEMA, 'binding');
export const BINDING_AUDIT_ENTRY_SCHEMA = subSchema(BINDING_V2_SCHEMA, 'bindingAuditEntry');
export const EXTERNAL_REF_SCHEMA = subSchema(BINDING_V2_SCHEMA, 'externalRef');

/** The whole wire envelope — `{ schema_version, binding }` — the registry persists. */
export function validateBindingEnvelope(value: unknown): readonly SchemaViolation[] {
  return validate(BINDING_V2_SCHEMA, value);
}

export function validateBinding(value: unknown): readonly SchemaViolation[] {
  return validate(BINDING_SCHEMA, value);
}

export function validateExternalRef(value: unknown): readonly SchemaViolation[] {
  return validate(EXTERNAL_REF_SCHEMA, value);
}

/** Every violation of `external_refs[]` on a record, at its JSON Pointer path, or none. */
export function validateExternalRefs(value: unknown): readonly SchemaViolation[] {
  if (!Array.isArray(value)) {
    return [{ path: '/external_refs', keyword: 'type', message: 'must be an array' }];
  }
  return value.flatMap((item, index) =>
    validateExternalRef(item).map((violation) => ({
      ...violation,
      // The validator roots each call at `$` in its own grammar; `jsonPointerFor` is the one
      // converter (validate.ts), and splicing a raw `$.hash` under the index would produce a
      // pointer no tool can resolve. Convert first, then re-root under the index.
      path: `/external_refs/${index}${jsonPointerFor(violation.path)}`,
    })),
  );
}

/**
 * The one legal cutover transition: `import → parallel → freeze → switched`, in order.
 *
 * A phase skip is refused by name rather than normalised — a migration that jumped from import
 * to switched would be a migration with no parallel-run evidence and no freeze window, and the
 * whole point of the phases (§13.9) is that each one is proven before the next begins. Moving
 * *backwards* is also refused: rollback before `switched` is a separate, explicit act, not a
 * phase transition this function would silently authorise by returning true.
 */
export function cutoverTransitionIsLegal(
  from: BindingCutoverPhase | null | undefined,
  to: BindingCutoverPhase,
): boolean {
  if (from === null || from === undefined) return to === 'import';
  const order: readonly BindingCutoverPhase[] = ['import', 'parallel', 'freeze', 'switched'];
  return order.indexOf(to) === order.indexOf(from as BindingCutoverPhase) + 1;
}

/** The phase that follows `phase`, or `null` once `switched`. */
export function nextCutoverPhase(
  phase: BindingCutoverPhase,
): BindingCutoverPhase | null {
  const order: readonly BindingCutoverPhase[] = ['import', 'parallel', 'freeze', 'switched'];
  const index = order.indexOf(phase);
  return order[index + 1] ?? null;
}

/** Whether this maturity covers a capability (§13.5). Unknown capabilities are never covered. */
export function maturityCovers(
  maturity: BindingMaturity,
  capability: 'read' | 'write' | 'delta' | 'webhooks' | 'reconciliation' | 'compensation',
): boolean {
  switch (capability) {
    case 'read':
      return maturity >= 0;
    case 'write':
      return maturity >= 1;
    case 'delta':
    case 'webhooks':
      return maturity >= 2;
    case 'reconciliation':
    case 'compensation':
      return maturity >= 3;
    default:
      return false;
  }
}

/** Structural check used by the router: a mode that is not one of the four is not a binding. */
export function isBindingMode(value: unknown): value is BindingBindingMode {
  return value === 'native' || value === 'mirror' || value === 'federated' || value === 'migration';
}

/** Narrowing helper so callers can move between the generated and the precise shape safely. */
export function asBinding(value: BindingBinding): Binding {
  return value as unknown as Binding;
}