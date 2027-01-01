// p9-foundation-ui-r3-02: contract-first tests for the additive commands + message-catalogue
// schemas. These are additive-only — they assert the new shapes validate and that the
// re-exported helpers behave. They do not touch existing contracts.
import { describe, it, expect } from 'vitest';
import {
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
} from '@ottili/contracts-core/commands';
import {
  FOUNDATION_MESSAGE_CATALOGUE_WIRE_TAG,
  validateMessageCatalogue,
  MESSAGE_LOCALE_RESOLUTION,
  hasLocale,
  missingKeys,
} from '@ottili/contracts-core/message-catalogue';
import type { CommandsCommandEntry, CommandsOfficeConsentRecord } from '@ottili/contracts-core/commands';
import type { FoundationMessageCatalogueCatalogueEntry } from '@ottili/contracts-core/message-catalogue';

describe('p9-foundation-ui-r3-02 contract tests', () => {
  it('wire tags are stable', () => {
    expect(FOUNDATION_COMMANDS_WIRE_TAG).toBe('ottili.foundation.commands/v2');
    expect(FOUNDATION_MESSAGE_CATALOGUE_WIRE_TAG).toBe('ottili.foundation.message-catalogue/v1');
  });

  it('command palette validates a full record', () => {
    const record = {
      schema_version: 'ottili.foundation.commands/v2' as const,
      record: {
        palette: {
          revision: '9GK7Q2M4P0',
          entries: [
            {
              command_id: 'ld3.article.publish',
              label_key: 'commands.ld3.article.publish',
              category: 'editorial',
              keywords: ['publish', 'article'],
              available: true,
              requires_step_up: true,
            },
            {
              command_id: 'ld3.sources.delete',
              label_key: 'commands.ld3.sources.delete',
              category: 'editorial',
              keywords: ['delete'],
              available: false,
              requires_step_up: false,
              unavailable_reason: 'permission_missing',
            },
          ],
        },
        consents: [],
      },
    };
    expect(validateCommandRecord(record)).toEqual([]);
    expect(COMMAND_PALETTE_SCHEMA).toBeDefined();
    expect(COMMAND_ENTRY_SCHEMA).toBeDefined();
    expect(OFFICE_CONSENT_SCHEMA).toBeDefined();
    expect(COMMAND_RECORD_SCHEMA).toBeDefined();
  });

  it('unavailable reasons and legal bases are closed sets', () => {
    expect(COMMAND_UNAVAILABLE_REASONS).toEqual([
      'permission_missing', 'entitlement_missing', 'product_not_granted',
      'dependency_degraded', 'executor_unreachable',
    ]);
    expect(CONSENT_LEGAL_BASIS).toEqual([
      'contract', 'legitimate_interest', 'consent', 'legal_obligation', 'public_task',
    ]);
  });

  it('isCommandEnabled: disabled entries stay visible but not invocable', () => {
    const enabled: CommandsCommandEntry = {
      command_id: 'ld3.article.publish', label_key: 'commands.ld3.article.publish',
      category: 'editorial', keywords: [], available: true, requires_step_up: false,
    };
    const disabled: CommandsCommandEntry = {
      command_id: 'ld3.sources.delete', label_key: 'commands.ld3.sources.delete',
      category: 'editorial', keywords: [], available: false, requires_step_up: false,
    };
    expect(isCommandEnabled(enabled)).toBe(true);
    expect(isCommandEnabled(disabled)).toBe(false);
  });

  it('consent is effective only when granted and not superseded', () => {
    const now = new Date('2026-10-12T09:00:00Z');
    const latest = new Map([['office.export', 'c2']]);
    const effective: CommandsOfficeConsentRecord = {
      consent_id: 'c2', actor_id: 'usr_alice', company_id: 'co_acme',
      product_id: 'one.ld3', scope: 'office.export', legal_basis: 'consent',
      granted: true, granted_at: '2026-10-12T08:00:00Z', supersedes: 'c1', revision: '9GK7Q2M4P0',
    };
    const superseded: CommandsOfficeConsentRecord = { ...effective, consent_id: 'c1', supersedes: null };
    expect(isConsentEffective(effective, now, latest)).toBe(true);
    expect(isConsentEffective(superseded, now, latest)).toBe(false);
  });

  it('message catalogue validates and reports missing keys', () => {
    const catalogue = [
      {
        key: 'commands.ld3.article.publish',
        messages: { en: 'Publish article', de: 'Artikel ver\u00f6ffentlichen' },
        owner: 'one.ld3',
        updated_at: '2026-10-12T09:00:00Z',
      },
      {
        key: 'commands.ld3.sources.delete',
        messages: { en: 'Delete source' },
        owner: 'one.ld3',
        updated_at: '2026-10-12T09:00:00Z',
      },
    ] as FoundationMessageCatalogueCatalogueEntry[];
    expect(
      validateMessageCatalogue({
        schema_version: 'ottili.foundation.message-catalogue/v1',
        revision: '9GK7Q2M4P0',
        generated_at: '2026-10-12T09:00:00Z',
        supported_locales: ['en', 'de'],
        pseudo_locales: ['en-XA'],
        catalogue,
      }),
    ).toEqual([]);
    expect(MESSAGE_LOCALE_RESOLUTION).toEqual(['requested', 'supported', 'pseudo', 'en']);
    expect(hasLocale(catalogue[1]!, 'de')).toBe(false);
    expect(missingKeys(catalogue, 'de')).toEqual(['commands.ld3.sources.delete']);
    expect(missingKeys(catalogue, 'en')).toEqual([]);
  });
});
