// @ottili/contracts-core — the Foundation command surface.
//
// GAP-24, second half. The palette, the execution binding and the office-consent record are the
// three pieces the v2 gap list named and never shipped. This module owns what is decidable
// from the bytes alone: which palette entries are present, which are disabled and why, which
// consents are granted and which have been withdrawn by supersession. It does not own the
// Action catalogue — a command is a *reference* into it, and duplicating the input schema here
// would make Foundation a second action authority, which chapter 12 forbids.

import { COMMANDS_V2_SCHEMA } from './generated/schemas.js';
import type {
  Commands,
  CommandsCommandEntry,
  CommandsCommandPalette,
  CommandsCommandRecord,
  CommandsOfficeConsentRecord,
} from './generated/types.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  Commands,
  CommandsCommandEntry,
  CommandsCommandPalette,
  CommandsCommandRecord,
  CommandsOfficeConsentRecord,
} from './generated/types.js';

export const FOUNDATION_COMMANDS_WIRE_TAG = 'ottili.foundation.commands/v2' as const;

export const COMMAND_PALETTE_SCHEMA: JsonSchema = subSchema(
  COMMANDS_V2_SCHEMA,
  'commandPalette',
);
export const COMMAND_ENTRY_SCHEMA: JsonSchema = subSchema(
  COMMANDS_V2_SCHEMA,
  'commandEntry',
);
export const OFFICE_CONSENT_SCHEMA: JsonSchema = subSchema(
  COMMANDS_V2_SCHEMA,
  'officeConsentRecord',
);
export const COMMAND_RECORD_SCHEMA: JsonSchema = subSchema(
  COMMANDS_V2_SCHEMA,
  'commandRecord',
);

/** The reasons a palette entry may be disabled, closed. */
export const COMMAND_UNAVAILABLE_REASONS = Object.freeze([
  'permission_missing',
  'entitlement_missing',
  'product_not_granted',
  'dependency_degraded',
  'executor_unreachable',
] as const);

export type CommandUnavailableReason = (typeof COMMAND_UNAVAILABLE_REASONS)[number];

/** Legal bases an office consent may rest on. */
export const CONSENT_LEGAL_BASIS = Object.freeze([
  'contract',
  'legitimate_interest',
  'consent',
  'legal_obligation',
  'public_task',
] as const);

export type ConsentLegalBasis = (typeof CONSENT_LEGAL_BASIS)[number];

export function validateCommandRecord(value: unknown): readonly SchemaViolation[] {
  return validate(COMMANDS_V2_SCHEMA, value);
}

/**
 * Whether a palette entry may be invoked.
 *
 * Discovery and execution are deliberately separate (see the schema description): a disabled
 * entry must still *appear* in the palette, because removing it would be the shell lying about
 * what the product offers. It renders as a disabled row and reports why.
 */
export function isCommandEnabled(entry: CommandsCommandEntry): boolean {
  return entry.available && !entry.requires_step_up;
}

/**
 * Whether a consent record is currently effective.
 *
 * A consent is effective when it is granted, not superseded by a later record for the same
 * scope, and not expired. Withdrawal is a versioned record, never a silent unset, so the
 * history of "did this actor consent" is answerable from the record alone.
 */
export function isConsentEffective(
  record: CommandsOfficeConsentRecord,
  now: Date,
  latestByScope: Map<string, string>,
): boolean {
  if (!record.granted) return false;
  if ((latestByScope.get(record.scope) ?? '') !== record.consent_id) return false;
  if (record.expires_at && Date.parse(record.expires_at) <= now.getTime()) return false;
  return true;
}
