// @ottili/contracts-core — the canonical, dependency-free Ottili contract source.
//
// Blueprint chapter 18 (workstream A). This package holds the platform-owned schemas, the
// runtime validator that makes them authority instead of documentation, and the canonical
// digest function every signature and release manifest binds to.
//
// It has no dependencies, performs no I/O and opens no sockets. That is a contract in itself:
// `tests/contract/no-side-effects.test.mjs` asserts it, because a contract package that can
// reach the network is a contract package that can be made to lie.

import { CONTRACT_SCHEMAS, CONTRACT_SCHEMA_DIGESTS } from './generated/schemas.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';
import type { JsonSchema } from './validate.js';

export const CONTRACTS_PACKAGE_ID = '@ottili/contracts-core' as const;
export const CONTRACTS_PACKAGE_VERSION = '3.0.0-alpha.1' as const;

/** Contract identifier grammar: `contract://<namespace>/<name>/v<major>`. */
export const CONTRACT_ID_PATTERN =
  /^contract:\/\/[a-z][a-z0-9-]*(\.[a-z0-9-]+)*\/[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)*\/v[0-9]+$/;

export function isContractId(value: unknown): value is string {
  return typeof value === 'string' && CONTRACT_ID_PATTERN.test(value);
}

export interface ContractSchemaDescriptor {
  readonly id: string;
  readonly title: string;
  readonly canonical_digest: string;
}

/** Every platform-owned schema with its canonical digest, sorted by `$id`. */
export function describeContractSchemas(): readonly ContractSchemaDescriptor[] {
  return Object.keys(CONTRACT_SCHEMAS)
    .sort()
    .map((id) => ({
      id,
      title: String((CONTRACT_SCHEMAS[id] as JsonSchema)['title']),
      canonical_digest: CONTRACT_SCHEMA_DIGESTS[id] as string,
    }));
}

/**
 * Recompute every embedded digest from the embedded schema.
 *
 * The generator writes both; this proves at runtime that they still describe each other, so a
 * tampered `dist/` cannot present a familiar digest beside a changed schema.
 */
export function verifySchemaDigests(): readonly string[] {
  const mismatches: string[] = [];
  for (const id of Object.keys(CONTRACT_SCHEMAS).sort()) {
    const actual = canonicalDigest(CONTRACT_SCHEMAS[id] as unknown as JsonValue);
    if (actual !== CONTRACT_SCHEMA_DIGESTS[id]) {
      mismatches.push(`${id}: embedded ${CONTRACT_SCHEMA_DIGESTS[id]} != computed ${actual}`);
    }
  }
  return mismatches;
}

export function schemaById(id: string): JsonSchema | undefined {
  return CONTRACT_SCHEMAS[id];
}

export { CONTRACT_SCHEMAS, CONTRACT_SCHEMA_DIGESTS } from './generated/schemas.js';
export {
  FOUNDATION_COMMANDS_WIRE_TAG,
  COMMAND_PALETTE_SCHEMA,
  COMMAND_ENTRY_SCHEMA,
  OFFICE_CONSENT_SCHEMA,
  COMMAND_RECORD_SCHEMA,
  COMMAND_UNAVAILABLE_REASONS,
  CONSENT_LEGAL_BASIS,
  validateCommandRecord,
  isCommandEnabled,
  isConsentEffective,
} from './commands.js';
export type {
  Commands,
  CommandsCommandEntry,
  CommandsCommandPalette,
  CommandsCommandRecord,
  CommandsOfficeConsentRecord,
} from './commands.js';
export {
  FOUNDATION_MESSAGE_CATALOGUE_WIRE_TAG,
  validateMessageCatalogue,
  MESSAGE_LOCALE_RESOLUTION,
  hasLocale,
  missingKeys,
} from './message-catalogue.js';
/** GAP-24 shell-attach conformance record (r3-03). Additive: a new schema, no existing wire shape touched. */
export {
  SHELL_ATTACH_CONFORMANCE_V1_SCHEMA,
} from './generated/schemas.js';
export type { ShellAttachConformance } from './generated/types.js';

export type {
  FoundationMessageCatalogue,
  FoundationMessageCatalogueCatalogueEntry,
  MessageLocaleResolution,
} from './message-catalogue.js';

