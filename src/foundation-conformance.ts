// @ottili/contracts-core — accessibility, visual, bundle and renderer conformance evidence.
//
// Blueprint chapters 47-50 and 58. The predicates here decide whether a measurement means
// anything: whether two screenshots were taken in comparable environments, whether an
// accessibility run actually ran, and how a set of latency samples reduces to the percentiles a
// budget is written in. Producing the measurements is the harness's job; saying what counts is
// this module's.

import { FOUNDATION_CONFORMANCE_V2_SCHEMA } from './generated/schemas.js';
import type {
  FoundationConformanceAccessibilityResult,
  FoundationConformanceBrowserEnvironment,
  FoundationConformanceLatencyDistribution,
  FoundationConformanceVisualComparison,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  FoundationConformance,
  FoundationConformanceAccessibilityResult,
  FoundationConformanceAxeViolation,
  FoundationConformanceBrowserEnvironment,
  FoundationConformanceBundleMeasurement,
  FoundationConformanceConformanceRun,
  FoundationConformanceKeyboardTrace,
  FoundationConformanceLatencyDistribution,
  FoundationConformanceMeasurementState,
  FoundationConformanceRenderBudget,
  FoundationConformanceRendererSpike,
  FoundationConformanceTuiEnvironment,
  FoundationConformanceTuiMeasurement,
  FoundationConformanceVisualBaseline,
  FoundationConformanceVisualComparison,
} from './generated/types.js';

export const FOUNDATION_CONFORMANCE_WIRE_TAG = 'ottili.foundation.conformance/v2' as const;

export const ACCESSIBILITY_RESULT_SCHEMA = subSchema(
  FOUNDATION_CONFORMANCE_V2_SCHEMA,
  'accessibilityResult',
);
export const KEYBOARD_TRACE_SCHEMA = subSchema(FOUNDATION_CONFORMANCE_V2_SCHEMA, 'keyboardTrace');
export const VISUAL_BASELINE_SCHEMA = subSchema(FOUNDATION_CONFORMANCE_V2_SCHEMA, 'visualBaseline');
export const VISUAL_COMPARISON_SCHEMA = subSchema(
  FOUNDATION_CONFORMANCE_V2_SCHEMA,
  'visualComparison',
);
export const BUNDLE_MEASUREMENT_SCHEMA = subSchema(
  FOUNDATION_CONFORMANCE_V2_SCHEMA,
  'bundleMeasurement',
);
export const RENDER_BUDGET_SCHEMA = subSchema(FOUNDATION_CONFORMANCE_V2_SCHEMA, 'renderBudget');
export const TUI_MEASUREMENT_SCHEMA = subSchema(FOUNDATION_CONFORMANCE_V2_SCHEMA, 'tuiMeasurement');
export const RENDERER_SPIKE_SCHEMA = subSchema(FOUNDATION_CONFORMANCE_V2_SCHEMA, 'rendererSpike');

export function validateConformanceRun(value: unknown): readonly SchemaViolation[] {
  return validate(FOUNDATION_CONFORMANCE_V2_SCHEMA, value);
}

/**
 * Whether two captures can be compared at all.
 *
 * Every member of the environment is compared, including the font-stack digest. This is the
 * check that turns "the screenshots differ" into either a real regression or a statement that no
 * verdict is available — and the third verdict matters, because a team that has seen a diff
 * caused by a font update once will start approving diffs it has not read.
 */
export function comparableEnvironments(
  a: FoundationConformanceBrowserEnvironment,
  b: FoundationConformanceBrowserEnvironment,
): boolean {
  return (
    a.engine === b.engine &&
    a.engine_version === b.engine_version &&
    a.platform === b.platform &&
    a.viewport_width === b.viewport_width &&
    a.viewport_height === b.viewport_height &&
    a.device_pixel_ratio === b.device_pixel_ratio &&
    a.color_scheme === b.color_scheme &&
    a.reduced_motion === b.reduced_motion &&
    a.font_stack_digest === b.font_stack_digest
  );
}

/**
 * The verdict for one fixture.
 *
 * There is no pixel tolerance. A deterministic renderer in a pinned environment produces the
 * same bytes, and a threshold is a place for a real regression to hide: the first sub-threshold
 * diff is accepted, the second builds on it, and the baseline drifts without anyone approving a
 * single change.
 */
export function visualVerdict(
  baseline: {
    readonly image_digest: string;
    readonly environment: FoundationConformanceBrowserEnvironment;
  },
  candidate: {
    readonly image_digest: string;
    readonly environment: FoundationConformanceBrowserEnvironment;
    readonly differing_pixels: number;
  },
): FoundationConformanceVisualComparison['verdict'] {
  if (!comparableEnvironments(baseline.environment, candidate.environment)) {
    return 'environment_mismatch';
  }
  return baseline.image_digest === candidate.image_digest && candidate.differing_pixels === 0
    ? 'identical'
    : 'changed';
}

export type AccessibilityRejection =
  | 'no_rules_ran'
  | 'violations_present'
  | 'incomplete_checks_present';

/**
 * Why an accessibility result is not a pass.
 *
 * `incomplete` is a rejection, not a footnote. axe reports a check as incomplete when it cannot
 * decide — a contrast check over a background image, for instance — and treating undecided as
 * passing is how a product claims WCAG conformance for the parts nobody could measure.
 */
export function accessibilityRejection(
  result: FoundationConformanceAccessibilityResult,
): AccessibilityRejection | null {
  if (result.rules_run === 0) return 'no_rules_ran';
  if (result.violations.length > 0) return 'violations_present';
  if (result.incomplete > 0) return 'incomplete_checks_present';
  return null;
}

/**
 * Nearest-rank percentile over an unsorted sample set.
 *
 * Nearest-rank rather than interpolation: an interpolated p99 over 1,000 samples reports a
 * latency that no key press actually experienced, and the budget is written about key presses.
 */
export function percentile(samples: readonly number[], p: number): number {
  if (samples.length === 0) return 0;
  if (p <= 0) return Math.min(...samples);
  if (p >= 100) return Math.max(...samples);
  const sorted = [...samples].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length);
  const index = Math.min(sorted.length, Math.max(1, rank)) - 1;
  return sorted[index] ?? 0;
}

export function latencyDistribution(
  samples: readonly number[],
): FoundationConformanceLatencyDistribution {
  return Object.freeze({
    samples: samples.length,
    p50_ms: percentile(samples, 50),
    p95_ms: percentile(samples, 95),
    p99_ms: percentile(samples, 99),
    max_ms: samples.length === 0 ? 0 : Math.max(...samples),
  });
}

/**
 * Whether a bundle measurement counts.
 *
 * A development build is `not_measured` rather than `within_budget`, however small it is. The
 * budget is a statement about what ships, and a development bundle is not what ships.
 */
export function bundleVerdict(measurement: {
  readonly production_build: boolean;
  readonly gzip_bytes: number;
  readonly budget_gzip_bytes: number;
}): 'within_budget' | 'over_budget' | 'not_measured' {
  if (!measurement.production_build) return 'not_measured';
  return measurement.gzip_bytes <= measurement.budget_gzip_bytes ? 'within_budget' : 'over_budget';
}

/**
 * Whether a render measurement proves virtualisation.
 *
 * Speed alone does not: a fast grid that mounted ten thousand rows has a memory profile nobody
 * measured and a scroll that will stall on a slower machine. The rendered count must be a small
 * fraction of the total, and `not_measured` is returned rather than a pass when it is not.
 */
export function virtualisationVerdict(
  rowsTotal: number,
  rowsRendered: number,
  maxFraction = 0.1,
): 'virtualised' | 'not_virtualised' {
  if (rowsTotal <= 0) return 'not_virtualised';
  return rowsRendered <= Math.ceil(rowsTotal * maxFraction) ? 'virtualised' : 'not_virtualised';
}
