// @ottili/contracts-core — OOIE v1's contract surface.
//
// Blueprint chapter 38. The predicates here are the ones that decide whether a signal may exist
// at all: whether a feature value was computed point-in-time correctly, whether a signal is
// still confined to shadow mode, and whether its policy gate permits it to cause anything.
// Nothing here computes a feature — the engine does that, and a product owns what the number
// means.

import { OOIE_V2_SCHEMA } from './generated/schemas.js';
import type {
  OoieFeatureDefinition,
  OoieFeatureValue,
  OoiePolicyGate,
  OoieShadowComparison,
  OoieSignal,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Ooie,
  OoieConfidence,
  OoieExplanation,
  OoieFeatureDefinition,
  OoieFeatureValue,
  OoieOverride,
  OoiePolicyGate,
  OoieShadowComparison,
  OoieSignal,
  OoieSignalLifecycle,
} from './generated/types.js';

export const OOIE_WIRE_TAG = 'ottili.ooie/v2' as const;

export const FEATURE_DEFINITION_SCHEMA = subSchema(OOIE_V2_SCHEMA, 'featureDefinition');
export const FEATURE_VALUE_SCHEMA = subSchema(OOIE_V2_SCHEMA, 'featureValue');
export const SIGNAL_SCHEMA = subSchema(OOIE_V2_SCHEMA, 'signal');
export const CONFIDENCE_SCHEMA = subSchema(OOIE_V2_SCHEMA, 'confidence');
export const EXPLANATION_SCHEMA = subSchema(OOIE_V2_SCHEMA, 'explanation');
export const SHADOW_COMPARISON_SCHEMA = subSchema(OOIE_V2_SCHEMA, 'shadowComparison');

export function validateSignal(value: unknown): readonly SchemaViolation[] {
  return validate(OOIE_V2_SCHEMA, { schema_version: 'ottili.ooie/v2', signal: value });
}

/**
 * Whether an event may be read by a feature computed as of `asOf`.
 *
 * Both clocks are checked. `occurred_at` is when the fact happened and `recorded_at` is when
 * the system learned it; a decision made at `asOf` could only ever have used facts the system
 * already knew, so an event recorded afterwards is future knowledge however long ago it
 * happened. Joining on `occurred_at` alone is the leak that makes every backtest optimistic,
 * and it is the reason `point_in_time` is a declared property of a definition rather than an
 * implementation detail of whoever wrote the query.
 */
export function eventVisibleAt(
  definition: OoieFeatureDefinition,
  event: { readonly occurred_at: string; readonly recorded_at: string },
  asOf: Date,
): boolean {
  const cut = asOf.getTime();
  if (Date.parse(event.occurred_at) > cut) return false;
  if (definition.point_in_time === 'occurred_at_only') return true;
  return Date.parse(event.recorded_at) <= cut;
}

/**
 * Reasons a computed value must not be used for an automated decision.
 *
 * An incomplete value is the interesting one: a window whose watermark has not caught up
 * produces a number that is *lower* than the truth for every counting feature, so a threshold
 * that fires on "unusually low" fires on nothing but lag.
 */
export function featureValueViolations(
  definition: OoieFeatureDefinition,
  value: OoieFeatureValue,
): readonly string[] {
  const out: string[] = [];
  if (value.feature_id !== definition.feature_id) {
    out.push(`value names ${value.feature_id} but the definition is ${definition.feature_id}`);
  }
  if (value.definition_version !== definition.version) {
    out.push(
      `value was computed under definition ${value.definition_version}, the current definition is ${definition.version}`,
    );
  }
  if (Date.parse(value.observed_through) < Date.parse(value.as_of) && value.complete) {
    out.push(
      `claims completeness while the stream watermark ${value.observed_through} is behind the cut ${value.as_of}`,
    );
  }
  if (Date.parse(value.observed_through) > Date.parse(value.as_of)) {
    out.push(
      `watermark ${value.observed_through} is past the cut ${value.as_of}; the computation could have read future events`,
    );
  }
  return out;
}

/**
 * Whether a signal may cause an effect.
 *
 * Three independent conditions, and all of them have to hold. Chapter 38 is explicit that the
 * engine runs in shadow before influencing automation, and that no high-risk action may run
 * autonomously; a signal with no policy gate at all may never act, because the absence of a
 * gate is not permission.
 */
export function mayAct(signal: OoieSignal): boolean {
  if (signal.shadow) return false;
  if (signal.lifecycle !== 'active') return false;
  const gate = signal.policy_gate;
  if (gate === null || gate === undefined) return false;
  return !(gate.risk === 'high' && gate.authorization === 'autonomous');
}

/** Why a signal may not act, for a caller that has to say so rather than merely stop. */
export type ActRefusal =
  | 'shadow_mode'
  | 'lifecycle_not_active'
  | 'no_policy_gate'
  | 'high_risk_autonomous'
  | null;

export function actRefusal(signal: OoieSignal): ActRefusal {
  if (signal.shadow) return 'shadow_mode';
  if (signal.lifecycle !== 'active') return 'lifecycle_not_active';
  const gate = signal.policy_gate;
  if (gate === null || gate === undefined) return 'no_policy_gate';
  if (gate.risk === 'high' && gate.authorization === 'autonomous') return 'high_risk_autonomous';
  return null;
}

export function policyGateViolations(gate: OoiePolicyGate): readonly string[] {
  const out: string[] = [];
  if (gate.risk === 'high' && gate.authorization === 'autonomous') {
    out.push(`${gate.action_id}: a high-risk action may not be authorized autonomously`);
  }
  if (
    (gate.authorization === 'human_approval' || gate.authorization === 'step_up_approval') &&
    (gate.approval_policy === null || gate.approval_policy === undefined)
  ) {
    out.push(`${gate.action_id}: requires approval but names no approval policy`);
  }
  return out;
}

/**
 * Whether a shadow comparison supports promoting the definition out of shadow.
 *
 * `minimumReviewed` exists because precision computed from nothing is 1.0, and 1.0 is exactly
 * the number that gets a broken signal promoted. A comparison with no reviews returns false
 * and says why, rather than returning a flattering ratio.
 */
export function promotionEvidence(
  comparison: OoieShadowComparison,
  options: { readonly minimumReviewed: number; readonly minimumPrecision: number },
): { readonly sufficient: boolean; readonly reason: string } {
  const reviewed = comparison.confirmed + comparison.false_positive;
  if (reviewed < options.minimumReviewed) {
    return {
      sufficient: false,
      reason: `${reviewed} reviewed outcomes; ${options.minimumReviewed} are required before a precision means anything`,
    };
  }
  const precision = comparison.confirmed / reviewed;
  if (precision < options.minimumPrecision) {
    return {
      sufficient: false,
      reason: `precision ${precision.toFixed(3)} is below the required ${options.minimumPrecision}`,
    };
  }
  return {
    sufficient: true,
    reason: `precision ${precision.toFixed(3)} over ${reviewed} reviewed outcomes`,
  };
}
