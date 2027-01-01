// @ottili/contracts-core — design tokens, themes and component semantics.
//
// Blueprint chapters 14-15, 19-24 and 40-50. This module holds the predicates that are
// properties of the design contract rather than of any renderer: what a colour pair's contrast
// actually is, whether a layer stack can be escaped with a keyboard, whether a motion token
// honours a reduced-motion preference, and whether a categorical palette carries meaning in a
// channel other than hue. Nothing here draws anything.

import { FOUNDATION_SURFACE_V2_SCHEMA } from './generated/schemas.js';
import type {
  FoundationSurfaceColorRole,
  FoundationSurfaceDatavizSeries,
  FoundationSurfaceLayerRole,
  FoundationSurfaceMotionRole,
  FoundationSurfacePaletteRamp,
  FoundationSurfaceTokenSet,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  FoundationSurface,
  FoundationSurfaceColorRole,
  FoundationSurfaceComponentDescriptor,
  FoundationSurfaceDatavizSeries,
  FoundationSurfaceDimensionRole,
  FoundationSurfaceElevationRole,
  FoundationSurfaceFocusRole,
  FoundationSurfaceKeyBinding,
  FoundationSurfaceLayerRole,
  FoundationSurfaceMotionRole,
  FoundationSurfacePaletteRamp,
  FoundationSurfacePatternDescriptor,
  FoundationSurfaceStatusRole,
  FoundationSurfaceSurfaceCatalogue,
  FoundationSurfaceThemeDescriptor,
  FoundationSurfaceTokenSet,
  FoundationSurfaceTypeRole,
} from './generated/types.js';

export const FOUNDATION_SURFACE_WIRE_TAG = 'ottili.foundation.surface/v2' as const;

export const TOKEN_SET_SCHEMA = subSchema(FOUNDATION_SURFACE_V2_SCHEMA, 'tokenSet');
export const THEME_DESCRIPTOR_SCHEMA = subSchema(FOUNDATION_SURFACE_V2_SCHEMA, 'themeDescriptor');
export const COMPONENT_DESCRIPTOR_SCHEMA = subSchema(
  FOUNDATION_SURFACE_V2_SCHEMA,
  'componentDescriptor',
);
export const PATTERN_DESCRIPTOR_SCHEMA = subSchema(
  FOUNDATION_SURFACE_V2_SCHEMA,
  'patternDescriptor',
);
export const PALETTE_RAMP_SCHEMA = subSchema(FOUNDATION_SURFACE_V2_SCHEMA, 'paletteRamp');
export const SURFACE_CATALOGUE_SCHEMA = subSchema(FOUNDATION_SURFACE_V2_SCHEMA, 'surfaceCatalogue');

export function validateSurfaceCatalogue(value: unknown): readonly SchemaViolation[] {
  return validate(FOUNDATION_SURFACE_V2_SCHEMA, value);
}

/**
 * The threshold above which a transition is movement rather than a change of state.
 *
 * WCAG 2.2 success criterion 2.3.3 is about motion from interactions; the practical line the
 * platform draws is that anything a person can perceive as travel must stop when they ask for
 * reduced motion. 120 ms is short enough that a cross-fade at that length reads as an instant
 * substitution rather than an animation.
 */
export const INSTANT_MOTION_MS = 120;

// ------------------------------------------------------------------------------ colour and contrast

/** One sRGB channel, linearised. WCAG 2.x relative luminance, not a perceptual space. */
function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function parseSrgb(hex: string): readonly [number, number, number] | null {
  if (!/^#[0-9a-f]{6}$/.test(hex)) return null;
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

export function relativeLuminance(hex: string): number | null {
  const rgb = parseSrgb(hex);
  if (rgb === null) return null;
  return 0.2126 * linearize(rgb[0]) + 0.7152 * linearize(rgb[1]) + 0.0722 * linearize(rgb[2]);
}

/**
 * WCAG 2.2 contrast ratio, rounded to two decimals.
 *
 * Rounding is deliberate and happens here rather than at the call site: a pair that measures
 * 4.4996 is not 4.5, and a caller that formats the number for a report while comparing the
 * unrounded value would print a passing figure next to a failing verdict.
 */
export function contrastRatio(a: string, b: string): number | null {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la === null || lb === null) return null;
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

// ----------------------------------------------------------------------------- ramp resolution

const RAMP_REF = /^ramp\.([a-z][a-z0-9]*)\.([0-9]{1,4})$/;

export interface RampReference {
  readonly ramp: string;
  readonly step: number;
}

export function parseRampRef(ref: string): RampReference | null {
  const m = RAMP_REF.exec(ref);
  if (m === null) return null;
  const ramp = m[1];
  const step = m[2];
  if (ramp === undefined || step === undefined) return null;
  return { ramp, step: Number.parseInt(step, 10) };
}

/**
 * Resolve a semantic reference to the literal colour behind it.
 *
 * Returns `null` rather than a fallback colour when the ramp or step is missing. A fallback
 * here would turn a broken token graph into a page that renders in the wrong colour and passes,
 * which is exactly the failure the reference indirection exists to prevent.
 */
export function resolveRampStep(
  ramps: readonly FoundationSurfacePaletteRamp[],
  ref: string,
): string | null {
  const parsed = parseRampRef(ref);
  if (parsed === null) return null;
  const ramp = ramps.find((r) => r.name === parsed.ramp);
  if (ramp === undefined) return null;
  const step = ramp.steps.find((s) => s.step === parsed.step);
  return step === undefined ? null : step.srgb;
}

// -------------------------------------------------------------------------------- token findings

export type TokenFindingCode =
  | 'ramp_reference_unresolved'
  | 'contrast_pair_unknown'
  | 'contrast_below_minimum'
  | 'layer_index_duplicated'
  | 'layer_index_not_ascending'
  | 'focus_trap_below_untrapped_layer'
  | 'motion_kept_without_reason'
  | 'motion_kept_above_instant_threshold'
  | 'dataviz_colour_duplicated'
  | 'dataviz_encoding_duplicated'
  | 'dataviz_index_not_dense';

export interface TokenFinding {
  readonly code: TokenFindingCode;
  readonly token: string;
  readonly mode: 'light' | 'dark' | null;
  readonly detail: string;
  readonly measured: number | null;
  readonly required: number | null;
}

const finding = (
  code: TokenFindingCode,
  token: string,
  detail: string,
  mode: 'light' | 'dark' | null = null,
  measured: number | null = null,
  required: number | null = null,
): TokenFinding => Object.freeze({ code, token, mode, detail, measured, required });

/**
 * Measure every declared contrast pair in both modes.
 *
 * The pair is measured, not assumed from the ramp step number. Two ramps can share a step name
 * and differ by four points of luminance, and a palette that looks systematic is exactly where
 * an unreadable pair hides.
 */
export function contrastFindings(tokens: FoundationSurfaceTokenSet): readonly TokenFinding[] {
  const out: TokenFinding[] = [];
  const byToken = new Map<string, FoundationSurfaceColorRole>(
    tokens.colors.map((c) => [c.token, c]),
  );
  for (const role of tokens.colors) {
    for (const mode of ['light', 'dark'] as const) {
      const ref = mode === 'light' ? role.light : role.dark;
      const own = resolveRampStep(tokens.ramps, ref);
      if (own === null) {
        out.push(
          finding('ramp_reference_unresolved', role.token, `${ref} resolves to nothing`, mode),
        );
        continue;
      }
      const pairToken = role.contrast_pair;
      if (pairToken === undefined || pairToken === null) continue;
      const against = byToken.get(pairToken);
      if (against === undefined) {
        out.push(
          finding(
            'contrast_pair_unknown',
            role.token,
            `pairs with unknown role ${pairToken}`,
            mode,
          ),
        );
        continue;
      }
      const againstRef = mode === 'light' ? against.light : against.dark;
      const other = resolveRampStep(tokens.ramps, againstRef);
      if (other === null) {
        out.push(
          finding(
            'ramp_reference_unresolved',
            against.token,
            `${againstRef} resolves to nothing`,
            mode,
          ),
        );
        continue;
      }
      const required = role.min_contrast ?? null;
      if (required === null) continue;
      const measured = contrastRatio(own, other);
      if (measured === null || measured < required) {
        out.push(
          finding(
            'contrast_below_minimum',
            role.token,
            `${role.token} on ${pairToken} measures ${measured ?? 'nothing'}`,
            mode,
            measured,
            required,
          ),
        );
      }
    }
  }
  return Object.freeze(out);
}

/**
 * The layer stack invariant.
 *
 * Indices must be unique and ascending in declaration order, and every focus-trapping layer must
 * sit above every layer that does not trap. A trap rendered beneath an untrapped overlay is a
 * keyboard dead end: the overlay is visible, the trap owns the focus, and no key reaches either.
 */
export function layerFindings(
  layers: readonly FoundationSurfaceLayerRole[],
): readonly TokenFinding[] {
  const out: TokenFinding[] = [];
  const seen = new Map<number, string>();
  let previous = -1;
  for (const layer of layers) {
    const owner = seen.get(layer.index);
    if (owner !== undefined) {
      out.push(
        finding('layer_index_duplicated', layer.token, `shares index ${layer.index} with ${owner}`),
      );
    }
    seen.set(layer.index, layer.token);
    if (layer.index <= previous) {
      out.push(
        finding(
          'layer_index_not_ascending',
          layer.token,
          `index ${layer.index} follows ${previous}`,
        ),
      );
    }
    previous = layer.index;
  }
  const highestUntrapped = layers
    .filter((l) => !l.traps_focus)
    .reduce((max, l) => (l.index > max ? l.index : max), -1);
  for (const layer of layers) {
    if (layer.traps_focus && layer.index < highestUntrapped) {
      out.push(
        finding(
          'focus_trap_below_untrapped_layer',
          layer.token,
          `traps focus at ${layer.index}, beneath an untrapped layer at ${highestUntrapped}`,
        ),
      );
    }
  }
  return Object.freeze(out);
}

/** A motion token may only survive `prefers-reduced-motion` if it is not perceptible travel. */
export function motionFindings(
  motion: readonly FoundationSurfaceMotionRole[],
): readonly TokenFinding[] {
  const out: TokenFinding[] = [];
  for (const role of motion) {
    if (role.reduced_motion !== 'keep') continue;
    const reason = role.keep_reason ?? null;
    if (reason === null || reason.length === 0) {
      out.push(
        finding('motion_kept_without_reason', role.token, 'keeps motion with no stated reason'),
      );
    }
    if (role.duration_ms > INSTANT_MOTION_MS) {
      out.push(
        finding(
          'motion_kept_above_instant_threshold',
          role.token,
          `${role.duration_ms} ms is perceptible travel`,
          null,
          role.duration_ms,
          INSTANT_MOTION_MS,
        ),
      );
    }
  }
  return Object.freeze(out);
}

/**
 * A categorical palette must separate its series twice.
 *
 * Duplicate colours are the obvious failure. Duplicate dash-and-marker pairs are the quiet one:
 * a reader who cannot distinguish the two hues then has nothing left, which is the exact case
 * the second channel exists for.
 */
export function datavizFindings(
  series: readonly FoundationSurfaceDatavizSeries[],
): readonly TokenFinding[] {
  const out: TokenFinding[] = [];
  const colours = new Map<string, number>();
  const encodings = new Map<string, number>();
  series.forEach((s, position) => {
    if (s.index !== position) {
      out.push(
        finding(
          'dataviz_index_not_dense',
          `dataviz.series.${s.index}`,
          `sits at position ${position}`,
        ),
      );
    }
    const priorColour = colours.get(s.color);
    if (priorColour !== undefined) {
      out.push(
        finding(
          'dataviz_colour_duplicated',
          `dataviz.series.${s.index}`,
          `repeats ${s.color} from series ${priorColour}`,
        ),
      );
    }
    colours.set(s.color, s.index);
    const encoding = `${s.dash_pattern}/${s.marker}`;
    const priorEncoding = encodings.get(encoding);
    if (priorEncoding !== undefined) {
      out.push(
        finding(
          'dataviz_encoding_duplicated',
          `dataviz.series.${s.index}`,
          `repeats ${encoding} from series ${priorEncoding}`,
        ),
      );
    }
    encodings.set(encoding, s.index);
  });
  return Object.freeze(out);
}

/** Every token rule, in one call. Order is stable so a report diff is a real change. */
export function tokenFindings(tokens: FoundationSurfaceTokenSet): readonly TokenFinding[] {
  return Object.freeze([
    ...contrastFindings(tokens),
    ...layerFindings(tokens.layers),
    ...motionFindings(tokens.motion),
    ...datavizFindings(tokens.dataviz),
  ]);
}
