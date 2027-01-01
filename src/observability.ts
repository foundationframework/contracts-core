// @ottili/contracts-core — telemetry conventions, objectives, status and readiness.
//
// Blueprint chapters 39 and 87. This module holds the predicates that are properties of the
// contract rather than of any collector: which label cardinality classes a shared metric may
// carry, which decisions may never be sampled away, and how a status is derived from measured
// objectives. Nothing here scrapes, stores or alerts.

import { OBSERVABILITY_V2_SCHEMA } from './generated/schemas.js';
import type {
  ObservabilityCardinalityClass,
  ObservabilityMetricConvention,
  ObservabilityObjective,
  ObservabilitySamplingRule,
  ObservabilityStatusRecord,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Observability,
  ObservabilityAlertRule,
  ObservabilityCardinalityClass,
  ObservabilityDrillReceipt,
  ObservabilityIncidentReceipt,
  ObservabilityLabelBudget,
  ObservabilityMetricConvention,
  ObservabilityObjective,
  ObservabilityObjectiveCatalogue,
  ObservabilityReadinessRecord,
  ObservabilityRedactionRule,
  ObservabilitySamplingRule,
  ObservabilitySli,
  ObservabilityStatusRecord,
} from './generated/types.js';

export const OBSERVABILITY_WIRE_TAG = 'ottili.observability/v2' as const;

export const OBJECTIVE_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'objective');
export const METRIC_CONVENTION_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'metricConvention');
export const REDACTION_RULE_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'redactionRule');
export const SAMPLING_RULE_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'samplingRule');
export const STATUS_RECORD_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'statusRecord');
export const INCIDENT_RECEIPT_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'incidentReceipt');
export const DRILL_RECEIPT_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'drillReceipt');
export const READINESS_RECORD_SCHEMA = subSchema(OBSERVABILITY_V2_SCHEMA, 'readinessRecord');

export function validateObservabilityCatalogue(value: unknown): readonly SchemaViolation[] {
  return validate(OBSERVABILITY_V2_SCHEMA, value);
}

/**
 * The largest number of distinct values each cardinality class is allowed to reach.
 *
 * These are ceilings on the *class*, not on any one metric: a metric declares its own
 * `max_distinct_values` and the gate checks it against the class ceiling, so a label declared
 * `small_enum` cannot quietly be given a two-hundred-value budget.
 */
export const CARDINALITY_CEILINGS: Readonly<Record<ObservabilityCardinalityClass, number>> = {
  singleton: 1,
  small_enum: 16,
  bounded_registry: 128,
  per_service: 64,
  per_route: 256,
};

/**
 * Label names that may never appear on a shared metric.
 *
 * Chapter 39 states the rule in prose — no high-cardinality company or user labels — and this
 * is the closed list that makes it checkable. It is a *name* list rather than a heuristic
 * because a heuristic that guesses from a value would pass on an empty test fixture and fail in
 * production, which is the worst possible time to learn that a metric explodes.
 */
export const FORBIDDEN_METRIC_LABELS: readonly string[] = [
  'company_id',
  'company',
  'tenant',
  'tenant_id',
  'subject_id',
  'user_id',
  'user',
  'actor_id',
  'session_id',
  'email',
  'request_id',
  'trace_id',
  'correlation_id',
  'event_id',
  'job_id',
  'url',
  'path',
];

export interface CardinalityViolation {
  readonly metric: string;
  readonly label: string;
  readonly reason: 'forbidden_label' | 'class_ceiling_exceeded' | 'series_ceiling_mismatch';
  readonly detail: string;
}

/**
 * Check one metric's declared label budget.
 *
 * The series ceiling is recomputed rather than trusted: it is the product of the label budgets,
 * and a declaration whose product disagrees with the stored number means somebody added a label
 * and left the ceiling alone. That is the exact edit that turns a bounded metric into an
 * unbounded one, and it is invisible unless the arithmetic is checked.
 */
export function cardinalityViolations(
  metric: ObservabilityMetricConvention,
): readonly CardinalityViolation[] {
  const out: CardinalityViolation[] = [];
  let product = 1;
  for (const label of metric.labels) {
    if (FORBIDDEN_METRIC_LABELS.includes(label.name)) {
      out.push({
        metric: metric.name,
        label: label.name,
        reason: 'forbidden_label',
        detail: `"${label.name}" is unbounded per tenant or per request and belongs in a trace, not a metric label`,
      });
    }
    const ceiling = CARDINALITY_CEILINGS[label.cardinality_class];
    if (label.max_distinct_values > ceiling) {
      out.push({
        metric: metric.name,
        label: label.name,
        reason: 'class_ceiling_exceeded',
        detail: `${label.max_distinct_values} exceeds the ${label.cardinality_class} ceiling of ${ceiling}`,
      });
    }
    product *= label.max_distinct_values;
  }
  if (product !== metric.series_ceiling) {
    out.push({
      metric: metric.name,
      label: '*',
      reason: 'series_ceiling_mismatch',
      detail: `declared ${metric.series_ceiling}, label budgets multiply to ${product}`,
    });
  }
  return out;
}

/**
 * Decisions that must never be sampled away.
 *
 * A one-in-a-thousand trace of a server error is a trace nobody can investigate, and a sampled
 * security event is a security event that did not happen as far as the evidence is concerned.
 */
const NEVER_SAMPLED: readonly ObservabilitySamplingRule['decision'][] = [
  'server_error',
  'security_event',
];

export function samplingViolations(rules: readonly ObservabilitySamplingRule[]): readonly string[] {
  return rules
    .filter((rule) => NEVER_SAMPLED.includes(rule.decision) && rule.rate !== 'always')
    .map(
      (rule) => `${rule.id}: ${rule.decision} is sampled at ${String(rule.rate)}, must be "always"`,
    );
}

/**
 * The attainment of one objective, and whether its error budget survives.
 *
 * `budget_remaining_ratio` can go negative and deliberately is not clamped: "we are 40% past
 * the budget" and "the budget is gone" call for different conversations, and a clamp at zero
 * erases the difference.
 */
export function errorBudget(
  objective: ObservabilityObjective,
  good: number,
  total: number,
): {
  readonly attainment: number;
  readonly budgetRemainingRatio: number;
  readonly exhausted: boolean;
} {
  if (total <= 0) return { attainment: 1, budgetRemainingRatio: 1, exhausted: false };
  const attainment = good / total;
  const allowedFailure = 1 - objective.target_ratio;
  const observedFailure = 1 - attainment;
  const remaining =
    allowedFailure === 0 ? (observedFailure === 0 ? 1 : -1) : 1 - observedFailure / allowedFailure;
  return { attainment, budgetRemainingRatio: remaining, exhausted: remaining <= 0 };
}

/**
 * Whether a status record is allowed to make the claim it makes.
 *
 * Chapter 39: customer-visible status derives from measured service objectives and release
 * evidence, not static product metadata. Two of these are the whole point of the contract — a
 * component with no measured input may only be `unknown`, and `sli_backed` may not be asserted
 * without inputs. A green CI run is not an input and there is no member here through which one
 * could be supplied.
 */
export function statusViolations(record: ObservabilityStatusRecord): readonly string[] {
  const out: string[] = [];
  if (record.sli_backed && record.inputs.length === 0) {
    out.push(`${record.component}: claims to be SLI-backed with no objective inputs`);
  }
  if (!record.sli_backed && record.state !== 'unknown' && record.state !== 'maintenance') {
    out.push(
      `${record.component}: reports "${record.state}" without a measurement; an unmeasured component is "unknown"`,
    );
  }
  if (record.state === 'operational' && record.inputs.some((i) => i.budget_remaining_ratio <= 0)) {
    out.push(
      `${record.component}: reports operational while an objective's error budget is exhausted`,
    );
  }
  return out;
}
