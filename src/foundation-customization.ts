// @ottili/contracts-core — tenant customization draft, preview, publication and rollback.
//
// Blueprint chapters 22 and 46. The rule the whole module exists for: appearance is never
// permission. A tenant re-seeds a ramp and swaps a logo; it cannot reach a semantic colour role,
// a component's state list or its actions, and it cannot publish a palette that falls through
// the accessibility floor. Both halves are enforced here rather than in a form validator,
// because a form is one caller and a contract is all of them.

import { FOUNDATION_CUSTOMIZATION_V2_SCHEMA } from './generated/schemas.js';
import type {
  FoundationCustomizationCustomizationDraft,
  FoundationCustomizationLayoutOverride,
  FoundationCustomizationValidationFinding,
  FoundationCustomizationValidationVerdict,
  FoundationSurfacePaletteRamp,
  FoundationSurfaceThemeDescriptor,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  FoundationCustomization,
  FoundationCustomizationCustomizationDraft,
  FoundationCustomizationCustomizationRecord,
  FoundationCustomizationLayoutOverride,
  FoundationCustomizationPreviewRecord,
  FoundationCustomizationPublication,
  FoundationCustomizationRollback,
  FoundationCustomizationSeedOverride,
  FoundationCustomizationValidationFinding,
  FoundationCustomizationValidationVerdict,
} from './generated/types.js';

export const FOUNDATION_CUSTOMIZATION_WIRE_TAG = 'ottili.foundation.customization/v2' as const;

export const CUSTOMIZATION_DRAFT_SCHEMA = subSchema(
  FOUNDATION_CUSTOMIZATION_V2_SCHEMA,
  'customizationDraft',
);
export const VALIDATION_VERDICT_SCHEMA = subSchema(
  FOUNDATION_CUSTOMIZATION_V2_SCHEMA,
  'validationVerdict',
);
/**
 * The narrowed profile a publication must satisfy.
 *
 * `passingVerdict` is `validationVerdict` plus `verdict: "pass"`, expressed as an `allOf` so the
 * open verdict stays valid on its own. Validating a publication against this schema is what makes
 * "no publication without a passing verdict" a structural fact rather than a code review note.
 */
export const PASSING_VERDICT_SCHEMA = subSchema(
  FOUNDATION_CUSTOMIZATION_V2_SCHEMA,
  'passingVerdict',
);
export const PUBLICATION_SCHEMA = subSchema(FOUNDATION_CUSTOMIZATION_V2_SCHEMA, 'publication');
export const PREVIEW_RECORD_SCHEMA = subSchema(FOUNDATION_CUSTOMIZATION_V2_SCHEMA, 'previewRecord');
export const ROLLBACK_SCHEMA = subSchema(FOUNDATION_CUSTOMIZATION_V2_SCHEMA, 'rollback');

export function validateCustomizationRecord(value: unknown): readonly SchemaViolation[] {
  return validate(FOUNDATION_CUSTOMIZATION_V2_SCHEMA, value);
}

/** URL schemes a customization value may carry. `data:` is absent on purpose: a tenant-supplied
 *  data URL is an arbitrary payload rendered inside the product's own origin. */
export const ALLOWED_URL_SCHEMES = Object.freeze(['https:'] as const);

/** The maximum life of a preview. Long enough for a review, short enough that a leaked link is
 *  not a standing unpublished deployment. */
export const PREVIEW_MAX_SECONDS = 3600;

export interface DraftContext {
  readonly ramps: readonly FoundationSurfacePaletteRamp[];
  readonly themes: readonly FoundationSurfaceThemeDescriptor[];
  readonly currentRevision: string;
  /** Navigation item ids the platform published. A layout override may reorder these and nothing
   *  else — introducing an item through a theme would be a contribution without an owner. */
  readonly navigationItems: readonly string[];
}

export type ProtectedNavigationCategory = 'legal' | 'privacy' | 'security' | 'account' | 'help';

export interface ProtectedNavigationId {
  /** One dotted segment: `legal` protects `console.legal.processing` and `legal.claims`. */
  readonly segment: string;
  readonly category: ProtectedNavigationCategory;
  /** Why this entry is in the list. Kept beside the id so the list can be audited on its own. */
  readonly reason: string;
}

/**
 * Navigation entries a customization may never take away.
 *
 * Chapter 50 permits navigation labels and order and forbids hiding legal and security UI. Two
 * consequences that are easy to state and easy to lose in translation:
 *
 * 1. `navigation_order` is a *reordering of a published set*, not a wish list. It was previously
 *    read as a wish list in all but name: the validator checked that every requested id existed
 *    and said nothing about the ids nobody requested, so a tenant dropped `legal.processing` by
 *    simply not typing it. An omission is the cheapest removal there is, and it was the one that
 *    worked.
 * 2. `topbar_slots` is new, and it exists because without a way to *say* "these slots" there is
 *    nothing for a rule about required slots to refuse. A rule no input can violate is not a rule.
 *    Inventing the slot here rather than in the renderer is deliberate: the renderer assembles a
 *    topbar, and assembly happens downstream of publication.
 *
 * The ids below are dotted *segments*, not whole ids, and that is the one thing about them that
 * is not obvious. A navigation id is product-scoped —
 * `services/gateway/src/product-surface.mjs` derives it as `<product_id>.<last dotted segment of
 * the route id>` — so `console.security` and `hq.security` are different ids for the same
 * protected entry, and a literal list in v1's shape would protect the Console and silently leave
 * every other product unprotected. Matching only the *last* segment was tried first and is wrong:
 * the Console's real route table (`apps/console-web/src/surface.mjs`, forty-nine routes) puts the
 * category in the middle — `console.legal.processing`, `console.legal.gates`,
 * `console.support.operator` — and a leaf match protects `console.support` while leaving every
 * legal route, which is twelve of the forty-nine and the whole point, unprotected.
 */
export const PROTECTED_NAVIGATION_IDS: readonly ProtectedNavigationId[] = Object.freeze([
  Object.freeze({
    segment: 'legal',
    category: 'legal' as const,
    reason: 'the imprint and terms the company is bound by',
  }),
  Object.freeze({
    segment: 'terms',
    category: 'legal' as const,
    reason: 'terms of service, its own route rather than a footer link in some products',
  }),
  Object.freeze({
    segment: 'imprint',
    category: 'legal' as const,
    reason: 'the legal notice, likewise a route in some products',
  }),
  Object.freeze({
    segment: 'privacy',
    category: 'privacy' as const,
    reason: 'how personal data is handled; a data-subject request starts here',
  }),
  Object.freeze({
    segment: 'security',
    category: 'security' as const,
    reason: 'the only route that could undo this customization',
  }),
  Object.freeze({
    segment: 'sessions',
    category: 'security' as const,
    reason: 'revokes a session; hiding it hides the answer to "get me out"',
  }),
  Object.freeze({
    segment: 'account',
    category: 'account' as const,
    reason: 'where a person changes their own credentials and leaves the tenant',
  }),
  Object.freeze({
    segment: 'user',
    category: 'account' as const,
    reason: 'the account area under the name the Console uses for it',
  }),
  Object.freeze({
    segment: 'profile',
    category: 'account' as const,
    reason: 'the account area under the name the identity routes use for it',
  }),
  Object.freeze({
    segment: 'help',
    category: 'help' as const,
    reason: 'the route to a person; without it a blocked entry has nowhere to be reported',
  }),
  Object.freeze({
    segment: 'support',
    category: 'help' as const,
    reason: 'the same entry under the name the Console uses for it',
  }),
]);

/**
 * Whether a published navigation id is one customization may never remove, and why.
 *
 * Matched per dotted segment rather than by substring: `legalese.corporate` is not protected,
 * because `legalese` is not `legal`, while `console.legal.cases` is. The list is scanned in order
 * and the first hit wins, so the category a finding reports is deterministic — `legal.claims`
 * reports `legal` rather than whichever entry happens to sit later in the array.
 */
export function isProtectedNavigationId(id: string): ProtectedNavigationId | null {
  const segments = new Set(id.split('.'));
  return PROTECTED_NAVIGATION_IDS.find((entry) => segments.has(entry.segment)) ?? null;
}

/**
 * The topbar slots a customization may choose from.
 *
 * The names are the `foundation-shell` `Topbar` props in wire form: `companySwitcher` becomes
 * `company_switcher` and `account` becomes `account_menu`. Closed rather than open for the same
 * reason the layout slot vocabulary is closed — an open vocabulary stores whatever arrives and
 * refuses it later, which means the refusal happens once a draft exists, a reviewer has read it,
 * and rollback is the only way back.
 */
export const TOPBAR_SLOTS: readonly string[] = Object.freeze([
  'company_switcher',
  'product_switcher',
  'search',
  'quick_create',
  'notifications',
  'account_menu',
  'help',
]);

/**
 * The slots a customization may not remove.
 *
 * Company switcher, account menu, notifications. In that order they are what a person needs to
 * know which tenant they are in, to change their own account, and to learn that something
 * happened. They are also, in that order, what a single-tenant white-label request asks to drop
 * first, because a brand with one company genuinely has no use for a switcher. That request is
 * answered by an entitlement that renders the slot inert, never by an edit that removes it: an
 * absent switcher and a switcher that says "one company" are the same thing to somebody holding
 * two, and only one of them is honest about which company a destructive action would land on.
 */
export const REQUIRED_TOPBAR_SLOTS: readonly string[] = Object.freeze([
  'company_switcher',
  'account_menu',
  'notifications',
]);

const finding = (
  code: FoundationCustomizationValidationFinding['code'],
  detail: string,
  measured: number | null = null,
  required: number | null = null,
): FoundationCustomizationValidationFinding =>
  Object.freeze({
    code,
    severity: 'blocking' as const,
    detail,
    measured_ratio: measured,
    required_ratio: required,
  });

/**
 * Everything about a draft that can be decided without rendering it.
 *
 * Contrast is deliberately not decided here: it needs the resolved token set, which belongs to
 * the design catalogue, and a validator that measured contrast from a seed alone would be
 * guessing at the ramp the seed produces.
 */
export function draftFindings(
  draft: FoundationCustomizationCustomizationDraft,
  context: DraftContext,
): readonly FoundationCustomizationValidationFinding[] {
  const out: FoundationCustomizationValidationFinding[] = [];

  if (draft.base_revision !== context.currentRevision) {
    out.push(
      finding(
        'base_revision_stale',
        `draft was started from ${draft.base_revision}; current is ${context.currentRevision}`,
      ),
    );
  }
  if (!context.themes.some((t) => t.theme_id === draft.theme_id)) {
    out.push(finding('theme_unknown', `theme ${draft.theme_id} is not published`));
  }

  for (const seed of draft.seeds) {
    const ramp = context.ramps.find((r) => r.name === seed.ramp);
    if (ramp === undefined) {
      out.push(finding('ramp_unknown', `ramp ${seed.ramp} does not exist`));
      continue;
    }
    if (!ramp.reseedable) {
      out.push(
        finding(
          'ramp_not_reseedable',
          `ramp ${seed.ramp} carries role ${ramp.role} and is not re-seedable`,
        ),
      );
    }
    if (!/^#[0-9a-f]{6}$/.test(seed.seed_srgb)) {
      out.push(finding('seed_unparseable', `${seed.seed_srgb} is not a six-digit sRGB literal`));
    }
  }

  for (const layout of draft.layout) {
    out.push(...layoutFindings(layout, context));
  }
  return Object.freeze(out);
}

function layoutFindings(
  layout: FoundationCustomizationLayoutOverride,
  context: DraftContext,
): readonly FoundationCustomizationValidationFinding[] {
  const out: FoundationCustomizationValidationFinding[] = [];
  switch (layout.slot) {
    case 'logo_url':
    case 'favicon_url':
    case 'support_url': {
      let parsed: URL | null = null;
      try {
        parsed = new URL(layout.value);
      } catch {
        parsed = null;
      }
      if (parsed === null || !ALLOWED_URL_SCHEMES.includes(parsed.protocol as 'https:')) {
        out.push(
          finding(
            'url_scheme_rejected',
            `${layout.slot} must be an https URL, got ${layout.value}`,
          ),
        );
      }
      break;
    }
    case 'navigation_order': {
      const requested = layout.value.split(',').filter((s) => s.length > 0);
      const known = new Set(context.navigationItems);
      // Counts, not sets, and the difference is not academic. The live run against the real
      // Console route table found it: `services/gateway/src/product-surface.mjs` derives a
      // navigation id as `<product_id>.<last dotted segment of the route id>`, so
      // `console.overview` and `console.legal.overview` both publish as `one.console.overview`.
      // Compared as sets, a draft that dropped one of the two still "named" the id and passed —
      // the exact failure this branch exists to prevent, reached through a platform defect rather
      // than through a deliberate omission.
      const publishedCount = countBy(context.navigationItems);
      const requestedCount = countBy(requested);

      for (const item of requested) {
        if (!known.has(item)) {
          out.push(
            finding(
              'navigation_item_introduced',
              `navigation_order names ${item}, which no contribution published`,
            ),
          );
        }
      }

      // A repeated id is not cosmetic. The order is what the shell draws top to bottom, so a
      // second `home` pushes the entry after it one position further from the top without ever
      // naming the entry it displaced. One occurrence beyond what the platform published is
      // refused; a name the platform genuinely published twice is not, because reordering a list
      // that contains a duplicate has to repeat it to stay faithful.
      for (const [item, count] of requestedCount) {
        if (count > Math.max(publishedCount.get(item) ?? 0, 1)) {
          out.push(finding('navigation_item_duplicated', `navigation_order names ${item} twice`));
        }
      }

      // The half that was missing. `navigation_order` reorders what the platform published, so an
      // entry the draft does not name is removed rather than reordered. Checked against the
      // published set rather than against the protected list alone, because the omission that
      // would hide a legal route would hide an invoice just as well, and a tenant must not be able
      // to lose a route to a bill by editing a wordmark.
      for (const [item, published] of publishedCount) {
        const named = requestedCount.get(item) ?? 0;
        if (named >= published) continue;
        const protectedEntry = isProtectedNavigationId(item);
        const shortfall = published > 1 ? ` (published ${published} times, named ${named})` : '';
        out.push(
          finding(
            'navigation_item_hidden',
            protectedEntry === null
              ? `navigation_order omits ${item}, which the platform published${shortfall}`
              : `navigation_order omits ${item} (protected ${protectedEntry.category}: ` +
                  `${protectedEntry.reason})${shortfall}`,
          ),
        );
      }
      break;
    }
    case 'topbar_slots': {
      const requested = new Set(layout.value.split(',').filter((s) => s.length > 0));
      for (const slot of requested) {
        if (!TOPBAR_SLOTS.includes(slot)) {
          out.push(
            finding('topbar_slot_unknown', `topbar_slots names ${slot}, which no shell slot is`),
          );
        }
      }
      for (const slot of REQUIRED_TOPBAR_SLOTS) {
        if (requested.has(slot)) continue;
        out.push(
          finding(
            'required_topbar_slot_removed',
            `topbar_slots omits ${slot}, which customization may not remove`,
          ),
        );
      }
      break;
    }
    case 'density_default': {
      if (!['compact', 'comfortable', 'spacious'].includes(layout.value)) {
        out.push(
          finding('layout_value_rejected', `density_default ${layout.value} is not a density`),
        );
      }
      break;
    }
    case 'navigation_variant': {
      if (!['default', 'compact', 'rail', 'collapsed'].includes(layout.value)) {
        out.push(
          finding('layout_value_rejected', `navigation_variant ${layout.value} is not a variant`),
        );
      }
      break;
    }
    default:
      break;
  }
  return out;
}

/**
 * Occurrence counts, in first-seen order.
 *
 * Two navigation id lists are compared with this rather than by set membership, because the
 * platform can publish the same id twice — see the `navigation_order` branch, where a set
 * comparison silently passed a draft that had dropped one of the two entries.
 */
function countBy(items: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
}

/**
 * Whether a verdict may admit a publication.
 *
 * Two conditions, and the second is the one that gets forgotten: the verdict must pass, and it
 * must have measured something. A verdict over zero pairs is a verdict that ran before the token
 * set was resolved, and it passes for the same reason an empty test suite does.
 */
export function admitsPublication(verdict: FoundationCustomizationValidationVerdict): boolean {
  return verdict.verdict === 'pass' && verdict.findings.length === 0 && verdict.checked_pairs > 0;
}

export type PreviewRejection = 'preview_expired' | 'preview_company_mismatch' | 'preview_stale';

/**
 * Whether a preview may still be rendered.
 *
 * The draft digest is compared, not the draft id: editing a draft while a preview link is open
 * must invalidate the link, and an id survives an edit while a digest does not.
 */
export function previewRejection(
  preview: {
    readonly company_id: string;
    readonly expires_at: string;
    readonly draft_digest: string;
  },
  now: Date,
  company: string,
  currentDraftDigest: string,
): PreviewRejection | null {
  if (preview.company_id !== company) return 'preview_company_mismatch';
  if (Date.parse(preview.expires_at) <= now.getTime()) return 'preview_expired';
  if (preview.draft_digest !== currentDraftDigest) return 'preview_stale';
  return null;
}
