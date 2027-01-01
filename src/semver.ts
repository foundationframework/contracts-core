// @ottili/contracts-core — the one SemVer implementation.
//
// Blueprint chapter 21: "Compatibility uses one shared semver implementation." Before this
// module there were three places that would have needed one — the App manifest's
// `compatibility.platform`, the Marketplace listing's compatibility matrix, and the consumer
// conformance record — and three implementations of range satisfaction is three different
// answers to "does 2.1.0-rc.1 satisfy >=2 <3".
//
// Two decisions are worth stating because they are the ones that differ between implementations:
//
//   Trailing junk is a parse failure, not a prefix match. `1.2.3-` and `1.2.3.4` and `v1.2.3`
//   are all refused. A parser that accepted a prefix would let a publisher ship `1.2.3-` and be
//   compared as `1.2.3`, and the milestone gate requires exactly this to fail closed.
//
//   A prerelease satisfies a range only when the range's own bound carries a prerelease with the
//   same major/minor/patch. `>=2.0.0 <3` does not admit `3.0.0-rc.1`, which sorts below `3.0.0`
//   and would otherwise slip past an upper bound written by somebody thinking in release
//   numbers. This is npm's rule, and it is the rule because the alternative surprises people.

export interface Semver {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  /** Dot-separated prerelease identifiers, empty for a release. */
  readonly prerelease: readonly string[];
  /** Build metadata, ignored in every comparison. */
  readonly build: string | null;
}

const SEMVER =
  /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-((?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

/** Parse a version, or `null` when it is not exactly one. */
export function parseSemver(value: unknown): Semver | null {
  if (typeof value !== 'string') return null;
  const match = SEMVER.exec(value);
  if (match === null) return null;
  return Object.freeze({
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: Object.freeze(match[4] === undefined ? [] : match[4].split('.')),
    build: match[5] ?? null,
  });
}

export function isSemver(value: unknown): boolean {
  return parseSemver(value) !== null;
}

const comparePrerelease = (a: readonly string[], b: readonly string[]): number => {
  // A version with a prerelease is lower than one without; two releases are equal here.
  if (a.length === 0 && b.length === 0) return 0;
  if (a.length === 0) return 1;
  if (b.length === 0) return -1;
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const x = a[i];
    const y = b[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = /^[0-9]+$/.test(x);
    const ny = /^[0-9]+$/.test(y);
    if (nx && ny) {
      if (Number(x) !== Number(y)) return Number(x) < Number(y) ? -1 : 1;
      continue;
    }
    // Numeric identifiers always have lower precedence than alphanumeric ones.
    if (nx !== ny) return nx ? -1 : 1;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
};

/** Total order over versions. Build metadata is ignored, as SemVer 2.0.0 §10 requires. */
export function compareSemver(a: Semver, b: Semver): number {
  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;
  return comparePrerelease(a.prerelease, b.prerelease);
}

export type ComparatorOperator = '>=' | '>' | '<=' | '<' | '=';

export interface Comparator {
  readonly operator: ComparatorOperator;
  readonly version: Semver;
  /** How many of major/minor/patch the range actually stated: `>=2` bounds only the major. */
  readonly specificity: 1 | 2 | 3;
}

const COMPARATOR = /^(>=|<=|>|<|=)?\s*(.+)$/;

/**
 * Parse one comparator, expanding a partial version.
 *
 * `>=2` means `>=2.0.0`, and `<3` means `<3.0.0`. The expansion is recorded in `specificity`
 * rather than thrown away, because the prerelease rule below needs to know whether the range
 * author wrote a patch level or a major.
 */
export function parseComparator(text: string): Comparator | null {
  const match = COMPARATOR.exec(text.trim());
  if (match === null || match[2] === undefined) return null;
  const operator = (match[1] ?? '=') as ComparatorOperator;
  const raw = match[2].trim();
  if (!/^[0-9]+(\.[0-9]+){0,2}(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/.test(raw)) return null;
  const core = (raw.split('-')[0] ?? '').split('+')[0] ?? '';
  const parts = core.split('.');
  const specificity = parts.length as 1 | 2 | 3;
  const expanded = `${[parts[0] ?? '0', parts[1] ?? '0', parts[2] ?? '0'].join('.')}${raw.slice(core.length)}`;
  const version = parseSemver(expanded);
  if (version === null) return null;
  return Object.freeze({ operator, version, specificity });
}

/** Parse a whitespace-separated conjunction of comparators. */
export function parseRange(range: unknown): readonly Comparator[] | null {
  if (typeof range !== 'string') return null;
  const text = range.trim();
  if (text.length === 0) return null;
  const parts = text.split(/\s+/);
  const out: Comparator[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    // `>= 2.0.0` — an operator separated from its version by a space is one comparator.
    let piece = parts[i] ?? '';
    if (/^(>=|<=|>|<|=)$/.test(piece)) {
      if (i + 1 >= parts.length) return null;
      piece = `${piece}${parts[i + 1] ?? ''}`;
      i += 1;
    }
    const comparator = parseComparator(piece);
    if (comparator === null) return null;
    out.push(comparator);
  }
  return Object.freeze(out);
}

const satisfiesComparator = (version: Semver, comparator: Comparator): boolean => {
  const order = compareSemver(version, comparator.version);
  switch (comparator.operator) {
    case '>=':
      return order >= 0;
    case '>':
      return order > 0;
    case '<=':
      return order <= 0;
    case '<':
      return order < 0;
    case '=':
      return order === 0;
    default:
      return false;
  }
};

/**
 * Whether `version` satisfies `range`.
 *
 * A malformed version or a malformed range is `false`, never a throw and never a default of
 * "compatible". This function is called at admission time, and the safe answer to "I cannot
 * parse your compatibility declaration" is that you are not compatible.
 */
export function satisfies(version: unknown, range: unknown): boolean {
  const parsed = parseSemver(version);
  const comparators = parseRange(range);
  if (parsed === null || comparators === null) return false;

  if (parsed.prerelease.length > 0) {
    // A prerelease is only ever admitted by a range that named a prerelease at the same
    // major.minor.patch. Otherwise `<3` would admit `3.0.0-rc.1`.
    const named = comparators.some(
      (c) =>
        c.version.prerelease.length > 0 &&
        c.version.major === parsed.major &&
        c.version.minor === parsed.minor &&
        c.version.patch === parsed.patch,
    );
    if (!named) return false;
  }
  return comparators.every((c) => satisfiesComparator(parsed, c));
}

/** The highest of `versions` that satisfies `range`, or `null`. */
export function maxSatisfying(versions: readonly string[], range: unknown): string | null {
  let best: { text: string; parsed: Semver } | null = null;
  for (const text of versions) {
    if (!satisfies(text, range)) continue;
    const parsed = parseSemver(text);
    if (parsed === null) continue;
    if (best === null || compareSemver(parsed, best.parsed) > 0) best = { text, parsed };
  }
  return best?.text ?? null;
}

/** How two versions differ, for the update classification an installation records. */
export function releaseKind(
  from: unknown,
  to: unknown,
): 'major' | 'minor' | 'patch' | 'same' | null {
  const a = parseSemver(from);
  const b = parseSemver(to);
  if (a === null || b === null) return null;
  if (a.major !== b.major) return 'major';
  if (a.minor !== b.minor) return 'minor';
  if (a.patch !== b.patch) return 'patch';
  return compareSemver(a, b) === 0 ? 'same' : 'patch';
}
