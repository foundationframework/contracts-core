// @ottili/contracts-core — the rollout contract surface.
//
// Blueprint chapters 36 and 66. Evaluation is a pure function of a flag definition and a
// context, which is what lets the SDK, the service and the shadow comparison against the frozen
// Redis owner all run the *same* code. A second evaluator would be a second answer, and the
// reconciliation this milestone owes would be comparing two implementations rather than two
// stores.

import { ROLLOUT_V2_SCHEMA } from './generated/schemas.js';
import type {
  RolloutEvaluation,
  RolloutEvaluationContext,
  RolloutFlagDefinition,
  RolloutTargetRule,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { sha256Utf8 } from './sha256.js';

export type {
  Rollout,
  RolloutEnvironment,
  RolloutEvaluation,
  RolloutEvaluationContext,
  RolloutFlagDefinition,
  RolloutFlagType,
  RolloutKillSwitch,
  RolloutSnapshot,
  RolloutTargetRule,
  RolloutVariant,
} from './generated/types.js';

export const ROLLOUT_WIRE_TAG = 'ottili.rollout/v2' as const;

export const FLAG_DEFINITION_SCHEMA = subSchema(ROLLOUT_V2_SCHEMA, 'flagDefinition');
export const EVALUATION_SCHEMA = subSchema(ROLLOUT_V2_SCHEMA, 'evaluation');
export const EVALUATION_CONTEXT_SCHEMA = subSchema(ROLLOUT_V2_SCHEMA, 'evaluationContext');
export const SNAPSHOT_SCHEMA = subSchema(ROLLOUT_V2_SCHEMA, 'snapshot');

export function validateFlag(value: unknown): readonly SchemaViolation[] {
  return validate(ROLLOUT_V2_SCHEMA, { schema_version: ROLLOUT_WIRE_TAG, flag: value });
}

/**
 * The bucket a company falls in for one flag, 0 to 99.
 *
 * The flag key is mixed in so two flags at ten percent do not select the same tenth of
 * companies. Without it every staged rollout lands on the same cohort, and that cohort ends up
 * carrying every experiment in the platform at once.
 */
export function bucketOf(flagKey: string, companyId: string): number {
  const hex = sha256Utf8(`${flagKey}:${companyId}`).slice(0, 8);
  return Number.parseInt(hex, 16) % 100;
}

function ruleMatches(
  rule: RolloutTargetRule,
  flagKey: string,
  context: RolloutEvaluationContext,
): boolean {
  const companies = rule.company_ids ?? [];
  if (companies.length > 0 && !companies.includes(context.company_id)) return false;

  const products = rule.product_ids ?? [];
  if (products.length > 0) {
    if (context.product_id === null || context.product_id === undefined) return false;
    if (!products.includes(context.product_id)) return false;
  }

  const environments = rule.environments ?? [];
  if (environments.length > 0 && !environments.includes(context.environment)) return false;

  const percentage = rule.percentage;
  if (percentage !== null && percentage !== undefined) {
    if (percentage <= 0) return false;
    if (percentage < 100 && bucketOf(flagKey, context.company_id) >= percentage) return false;
  }
  return true;
}

const variantValue = (flag: RolloutFlagDefinition, key: string): RolloutEvaluation['value'] => {
  const found = flag.variants.find((v) => v.key === key);
  return found === undefined ? null : found.value;
};

/**
 * Evaluate one flag.
 *
 * The kill switch is checked before targeting, deliberately. A kill switch implemented as a
 * rule at zero percent depends on the correctness of the same rule engine that is usually why
 * somebody is reaching for the switch, and an operator turning something off during an incident
 * should not have to reason about rule precedence.
 */
export function evaluate(
  flag: RolloutFlagDefinition | null,
  context: RolloutEvaluationContext,
  now: Date,
  /** The key that was asked for, so a batch evaluation can still be correlated when it misses. */
  requestedKey = 'unknown.flag',
): RolloutEvaluation {
  const at = now.toISOString();
  if (flag === null) {
    return Object.freeze({
      key: requestedKey,
      variant_key: 'off',
      value: null,
      reason_code: 'unknown_flag',
      matched_rule_id: null,
      flag_revision: 'rev:00000000',
      evaluated_at: at,
    });
  }

  const answer = (
    variantKey: string,
    reason: RolloutEvaluation['reason_code'],
    ruleId: string | null,
  ): RolloutEvaluation =>
    Object.freeze({
      key: flag.key,
      variant_key: variantKey,
      value: variantValue(flag, variantKey),
      reason_code: reason,
      matched_rule_id: ruleId,
      flag_revision: flag.revision,
      evaluated_at: at,
    });

  if (flag.kill_switch.engaged) {
    return answer(flag.kill_switch.variant_key ?? flag.default_variant_key, 'kill_switch', null);
  }
  if (flag.state === 'archived') return answer(flag.default_variant_key, 'archived', null);
  if (
    flag.expires_at !== null &&
    flag.expires_at !== undefined &&
    Date.parse(flag.expires_at) <= now.getTime()
  ) {
    return answer(flag.default_variant_key, 'expired', null);
  }

  for (const rule of flag.rules) {
    if (!ruleMatches(rule, flag.key, context)) continue;
    const byPercentage =
      rule.percentage !== null && rule.percentage !== undefined && rule.percentage < 100;
    return answer(rule.variant_key, byPercentage ? 'percentage' : 'rule_match', rule.rule_id);
  }
  return answer(flag.default_variant_key, 'default', null);
}

/** Findings that make a flag definition unusable. Checked at write time, not at evaluation. */
export type FlagFinding =
  | 'default_variant_unknown'
  | 'rule_variant_unknown'
  | 'kill_switch_variant_unknown'
  | 'duplicate_variant_key'
  | 'duplicate_rule_id'
  | 'variant_type_mismatch';

export function flagFindings(flag: RolloutFlagDefinition): readonly FlagFinding[] {
  const out: FlagFinding[] = [];
  const keys = flag.variants.map((v) => v.key);
  if (new Set(keys).size !== keys.length) out.push('duplicate_variant_key');
  if (!keys.includes(flag.default_variant_key)) out.push('default_variant_unknown');

  const ruleIds = flag.rules.map((r) => r.rule_id);
  if (new Set(ruleIds).size !== ruleIds.length) out.push('duplicate_rule_id');
  if (flag.rules.some((r) => !keys.includes(r.variant_key))) out.push('rule_variant_unknown');

  const killVariant = flag.kill_switch.variant_key;
  if (killVariant !== null && killVariant !== undefined && !keys.includes(killVariant)) {
    out.push('kill_switch_variant_unknown');
  }

  const expected: Record<string, string> = {
    boolean: 'boolean',
    string: 'string',
    integer: 'number',
    json: 'string',
  };
  const wanted = expected[flag.flag_type];
  if (flag.variants.some((v) => v.value !== null && typeof v.value !== wanted)) {
    out.push('variant_type_mismatch');
  }
  return Object.freeze(out);
}

/**
 * Whether a cached snapshot may still be served.
 *
 * Compared by revision rather than by age. A snapshot that is an hour old and identical to the
 * store is fine; one that is a second old and behind a kill switch is not, and only the revision
 * can tell the two apart.
 */
export function snapshotIsStale(snapshotRevision: string, storeRevision: string): boolean {
  return snapshotRevision !== storeRevision;
}
