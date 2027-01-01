// @ottili/contracts-core — the Foundation message catalogue.
//
// PROPOSED-GAP-34. The translations surface v2 never shipped; this module is what makes it a
// contract rather than a hope. Two rules are structural. First, a catalogue entry is a key plus
// a map of locale to ICU message; it never carries a rendered string, because a rendered string
// is product copy and Foundation carries none. Second, the consumer reports missing keys rather
// than failing closed on first render: a shell that cannot render a label silently is a shell
// that teaches the operator their locale is broken, while a shell that renders the key and
// reports it ships translations as they land.

import { FOUNDATION_MESSAGE_CATALOGUE_V1_SCHEMA } from './generated/schemas.js';
import type {
  FoundationMessageCatalogue,
  FoundationMessageCatalogueCatalogueEntry,
} from './generated/types.js';
import { validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  FoundationMessageCatalogue,
  FoundationMessageCatalogueCatalogueEntry,
} from './generated/types.js';

export const FOUNDATION_MESSAGE_CATALOGUE_WIRE_TAG = 'ottili.foundation.message-catalogue/v1' as const;

export function validateMessageCatalogue(value: unknown): readonly SchemaViolation[] {
  return validate(FOUNDATION_MESSAGE_CATALOGUE_V1_SCHEMA, value);
}

/**
 * The resolution order declared by the catalogue contract.
 *
 * `requested` → `supported` → `pseudo` → `en`. Anything else is not a fallback, it is a
 * different locale, and rendering `fr` when only `de` and `en` ship is the shell inventing a
 * translation rather than surfacing a gap.
 */
export const MESSAGE_LOCALE_RESOLUTION = Object.freeze([
  'requested',
  'supported',
  'pseudo',
  'en',
] as const);

export type MessageLocaleResolution = (typeof MESSAGE_LOCALE_RESOLUTION)[number];

/**
 * Whether a key is present for a locale.
 *
 * Presence is decided on the *entry*, not on the locale map: an entry whose map is missing a
// locale is a translation gap the consumer reports, and an entry that is absent entirely is a
// key nobody has ever shipped.
 */
export function hasLocale(entry: FoundationMessageCatalogueCatalogueEntry, locale: string): boolean {
  return locale in entry.messages;
}

/**
 * Which keys are missing for a locale, in first-seen order.
 *
 * Returns keys, not a boolean, so the missing-key report can be rendered as a list rather
 * than as a single "translations incomplete" banner that teaches the operator nothing.
 */
export function missingKeys(
  catalogue: readonly FoundationMessageCatalogueCatalogueEntry[],
  locale: string,
): readonly string[] {
  return catalogue.filter((entry) => !hasLocale(entry, locale)).map((entry) => entry.key);
}
