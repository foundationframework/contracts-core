// @ottili/contracts-core — the typed settings contract surface.
//
// Blueprint chapter 34. Two decisions live here: whether a write is admissible, and what a read
// resolves to. Both are pure, so the service is storage plus these functions rather than a
// second place where the rules are half-implemented.

import { SETTINGS_V2_SCHEMA } from './generated/schemas.js';
import type {
  SettingsResolvedSetting,
  SettingsScopeKind,
  SettingsSettingDeclaration,
  SettingsSettingValue,
  SettingsWriteRequest,
  SettingsWriteVerdict,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Settings,
  SettingsConstraints,
  SettingsResolvedSetting,
  SettingsScope,
  SettingsScopeKind,
  SettingsSettingDeclaration,
  SettingsSettingValue,
  SettingsValueType,
  SettingsWriteRequest,
  SettingsWriteVerdict,
} from './generated/types.js';

export const SETTINGS_WIRE_TAG = 'ottili.settings/v2' as const;

export const SETTING_DECLARATION_SCHEMA = subSchema(SETTINGS_V2_SCHEMA, 'settingDeclaration');
export const SETTING_VALUE_SCHEMA = subSchema(SETTINGS_V2_SCHEMA, 'settingValue');
export const RESOLVED_SETTING_SCHEMA = subSchema(SETTINGS_V2_SCHEMA, 'resolvedSetting');
export const WRITE_REQUEST_SCHEMA = subSchema(SETTINGS_V2_SCHEMA, 'writeRequest');
export const WRITE_VERDICT_SCHEMA = subSchema(SETTINGS_V2_SCHEMA, 'writeVerdict');

export function validateDeclaration(value: unknown): readonly SchemaViolation[] {
  return validate(SETTINGS_V2_SCHEMA, { schema_version: SETTINGS_WIRE_TAG, declaration: value });
}

/**
 * Most specific first. Resolution walks this order and stops at the first value it finds, so a
 * device preference beats a user one and a user one beats the company default.
 */
export const SCOPE_PRECEDENCE: readonly SettingsScopeKind[] = Object.freeze([
  'device',
  'user',
  'product',
  'company',
  'platform',
]);

const SECRET_REF =
  /^ottili-secret:\/\/[a-z][a-z0-9-]{1,31}\/(platform|company|product|environment)\/[a-z][a-z0-9_-]{1,63}#v[0-9]+$/;

/**
 * Whether a value satisfies its declaration.
 *
 * The `secret_ref` type is checked against the reference grammar and nothing else: a declaration
 * marked secret accepts a pointer or it accepts nothing, and there is no branch in which a
 * plaintext string is stored because it "looked like" a credential the caller meant to keep.
 */
export function valueViolation(
  declaration: SettingsSettingDeclaration,
  value: SettingsSettingValue['value'],
): SettingsWriteVerdict['reason_code'] | null {
  if (declaration.value_type === 'secret_ref') {
    return typeof value === 'string' && SECRET_REF.test(value) ? null : 'secret_value_rejected';
  }
  if (value === null) return null;

  const constraints = declaration.constraints ?? null;
  switch (declaration.value_type) {
    case 'boolean':
      if (typeof value !== 'boolean') return 'type_mismatch';
      return null;
    case 'integer':
    case 'duration_seconds':
      if (typeof value !== 'number' || !Number.isInteger(value)) return 'type_mismatch';
      break;
    case 'number':
      if (typeof value !== 'number') return 'type_mismatch';
      break;
    case 'string':
    case 'json':
      if (typeof value !== 'string') return 'type_mismatch';
      break;
    case 'enum': {
      if (typeof value !== 'string') return 'type_mismatch';
      const allowed = constraints?.enum_values ?? [];
      return allowed.includes(value) ? null : 'constraint_violated';
    }
    default:
      return 'type_mismatch';
  }

  if (constraints === null) return null;
  if (typeof value === 'number') {
    if (
      constraints.minimum !== null &&
      constraints.minimum !== undefined &&
      value < constraints.minimum
    ) {
      return 'constraint_violated';
    }
    if (
      constraints.maximum !== null &&
      constraints.maximum !== undefined &&
      value > constraints.maximum
    ) {
      return 'constraint_violated';
    }
  }
  if (typeof value === 'string') {
    if (
      constraints.min_length !== null &&
      constraints.min_length !== undefined &&
      value.length < constraints.min_length
    ) {
      return 'constraint_violated';
    }
    if (
      constraints.max_length !== null &&
      constraints.max_length !== undefined &&
      value.length > constraints.max_length
    ) {
      return 'constraint_violated';
    }
    if (constraints.pattern !== null && constraints.pattern !== undefined) {
      if (!new RegExp(constraints.pattern, 'u').test(value)) return 'constraint_violated';
    }
  }
  return null;
}

/**
 * Whether a write is admissible, before the store is touched.
 *
 * `if_match` absent is refused rather than treated as "no expectation". A writer that did not
 * read cannot know what it is overwriting, and letting it write is how two tabs silently take
 * turns discarding each other's changes.
 */
export function writeVerdict(input: {
  readonly declaration: SettingsSettingDeclaration | null;
  readonly request: SettingsWriteRequest;
  readonly currentRevision: string | null;
  readonly currentExists: boolean;
  readonly permitted: boolean;
  readonly approvalPresent: boolean;
  readonly companyMatches: boolean;
}): SettingsWriteVerdict {
  const deny = (reason: SettingsWriteVerdict['reason_code']): SettingsWriteVerdict =>
    Object.freeze({
      accepted: false,
      reason_code: reason,
      revision: null,
      current_revision: input.currentRevision,
    });

  if (input.declaration === null) return deny('undeclared_key');
  if (!input.companyMatches) return deny('wrong_company');
  if (!input.declaration.writable_scopes.includes(input.request.scope.kind))
    return deny('scope_not_writable');
  if (!input.permitted) return deny('permission_denied');
  if (input.declaration.requires_approval && !input.approvalPresent)
    return deny('approval_required');

  const violation = valueViolation(input.declaration, input.request.value);
  if (violation !== null) return deny(violation);

  if (!('if_match' in input.request)) return deny('revision_required');
  const expected = input.request.if_match ?? null;
  if (expected === null && input.currentExists) return deny('revision_conflict');
  if (expected !== null && expected !== input.currentRevision) return deny('revision_conflict');

  return Object.freeze({
    accepted: true,
    reason_code: 'written',
    revision: null,
    current_revision: input.currentRevision,
  });
}

/**
 * The effective value and where it came from.
 *
 * Always total: a declared key with no value anywhere resolves to its default at `platform`
 * scope. A resolution that could return "nothing" would put the burden of the default on every
 * caller, and callers disagree.
 */
export function resolve(
  declaration: SettingsSettingDeclaration,
  values: readonly SettingsSettingValue[],
): SettingsResolvedSetting {
  // PAT-SET-01 locks: a locked value at company or platform scope is authoritative over every
  // more specific scope (device, user, product). The normal walk is most-specific-first, so a
  // lock must be checked before that walk returns a user value — otherwise "the company locked
  // the autonomy ceiling" would still lose to whatever the user set last. Only company/platform
  // locks count: a user locking their own value against their own device is not a policy act.
  for (const kind of ['company', 'platform'] as const) {
    const lockedValue = values.find(
      (v) => v.scope.kind === kind && v.key === declaration.key && v.locked === true,
    );
    if (lockedValue !== undefined) {
      return Object.freeze({
        key: declaration.key,
        value: lockedValue.value,
        source_scope: kind,
        value_type: declaration.value_type,
        redacted: declaration.value_type === 'secret_ref',
        revision: lockedValue.revision,
        locked: true,
      });
    }
  }
  for (const kind of SCOPE_PRECEDENCE) {
    const found = values.find((v) => v.scope.kind === kind && v.key === declaration.key);
    if (found === undefined) continue;
    return Object.freeze({
      key: declaration.key,
      value: found.value,
      source_scope: kind,
      value_type: declaration.value_type,
      redacted: declaration.value_type === 'secret_ref',
      revision: found.revision,
      locked: found.locked === true,
    });
  }
  return Object.freeze({
    key: declaration.key,
    value: declaration.default_value,
    source_scope: 'platform',
    value_type: declaration.value_type,
    redacted: declaration.value_type === 'secret_ref',
    revision: null,
    locked: false,
  });
}
