// @ottili/contracts-core — the standalone Skill document (Blueprint chapter 52).
//
// A Skill is versioned guidance and capability metadata bound to executable Actions: intent,
// required context, action references with version ranges, contract-bound input/output schemas,
// a data-use profile, an approval policy, post-execution verification and a publisher signature.
// It is a signed *document* Rooke discovers through the Registry — distinct from an App manifest
// and from the per-app machine-readable surface the extension SDK derives from one.
//
// Chapter 74 requires Skills to "validate fail closed". "Fail closed" means exactly one rule:
// a Skill that is missing a required field, carries an unknown field, refuses to parse its
// semver/range/digest/contract identifiers, has an empty or unmapped action list, or arrives
// without a well-formed publisher signature is a *violation*, never a softly-accepted document.
// `validateSkill` returns every violation it finds; an empty array is the only "valid" answer.

import type { JsonValue } from './canonical.js';
import { canonicalDigest } from './canonical.js';
import { isContractId } from './index.js';
import { isSemver, parseRange } from './semver.js';
import type { SchemaViolation } from './validate.js';

export const SKILL_SCHEMA_VERSION = 'ottili.skill/v1' as const;

/** The versioned Action references a Skill binds to. */
export interface SkillActionRef {
  readonly id: string;
  readonly version_range: string;
}

export interface SkillSignature {
  readonly key_id: string;
  readonly algorithm: string;
  readonly value: string;
}

export interface SkillDocument {
  readonly schema_version: 'ottili.skill/v1';
  readonly skill_id: string;
  readonly version: string;
  readonly owner: string;
  readonly intents: readonly string[];
  readonly requires_context: readonly string[];
  readonly actions: readonly SkillActionRef[];
  readonly action_bundle_digest: string;
  readonly input_schema: string;
  readonly output_schema: string;
  readonly data_use_profile: string;
  readonly approval_policy: string;
  readonly verification: readonly string[];
  readonly signature: SkillSignature;
}

/** Skill identifiers and owners are dotted namespaces: `owner.capability`. Segment bodies may hold `_`/`-` (ch.52 uses `ld3.publish_verified_article`). */
const DOTTED_ID_PATTERN = /^[a-z][a-z0-9_-]*(?:\.[a-z0-9][a-z0-9_-]*)+$/;
/** A data-use profile may carry a pinned version suffix, e.g. `ld3.editorial.default/v1`. */
const DOTTED_PROFILE_PATTERN = /^[a-z][a-z0-9_-]*(?:\.[a-z0-9][a-z0-9_-]*)+(?:\/v[0-9]+)?$/;
const SHA256_DIGEST_PATTERN = /^sha256:[0-9a-f]{64}$/;

/**
 * The digest that binds `actions[]` to `action_bundle_digest` (PAT-SKL-01): canonical JSON
 * over the declared action references, in declaration order. A publisher recomputes it when
 * the bundle changes; a tampered or swapped action ref can never match the signed digest.
 */
export function actionBundleDigest(actions: readonly SkillActionRef[]): string {
  return canonicalDigest(actions as unknown as JsonValue);
}

/**
 * PAT-SKL-02 / AR-11: a Skill is guidance bound to Actions — never a credential carrier
 * (§7.9). These patterns match realistic leaked-secret shapes, not entropies: PEM header
 * blocks, well-known token prefixes, `key=value` credentials and JWTs. The signature's own
 * `value` is exempt (publisher material, checked as a signature below), and a bare
 * `sha256:<hex>` digest is not secret material.
 */
const SECRET_MATERIAL_PATTERNS: readonly RegExp[] = Object.freeze([
  /-----BEGIN [A-Z ]*(?:PRIVATE KEY|RSA|EC|OPENSSH)-----/,
  // No trailing \b: the prefixes end in `_`/`-`, and `_` is a word character, so `\b` after
  // `ghp_` could never match the token that follows it.
  /\b(?:sk_live|sk_test|sk-proj|ghp_|github_pat_|gho_|glpat-|xox[bpas]-|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{20,})/,
  /\b(?:api[_-]?key|secret|token|password|passwd|pwd|credential|private[_-]?key|access[_-]?key|client[_-]?secret)\s*[:=]\s*\S{4,}/i,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]{4,})?/,
]);

/**
 * Deepest nesting the secret scan walks (BAR C, cycle 60). A Skill document
 * is guidance, not a data carrier: legitimate schemas nest a handful of
 * levels. The bound fails closed — anything deeper is reported as secret
 * material rather than walked, so a hostile document can neither hide a
 * secret below the walk nor exhaust the stack with a 2000-deep nest (the
 * old recursive walk threw RangeError on exactly that probe).
 */
const SECRET_SCAN_MAX_DEPTH = 64;

function containsSecretMaterial(value: unknown, path: string, out: SchemaViolation[]): void {
  // Iterative walk with an explicit stack: recursion depth is attacker
  // controlled, stack depth must not be. A node past the depth bound is a
  // violation at its own path (fail-closed), never a silent skip.
  const stack: { value: unknown; path: string; depth: number }[] = [{ value, path, depth: 0 }];
  while (stack.length > 0) {
    const node = stack.pop() as { value: unknown; path: string; depth: number };
    const current = node.value;
    if (typeof current === 'string') {
      for (const pattern of SECRET_MATERIAL_PATTERNS) {
        if (pattern.test(current)) {
          out.push(violation(node.path, 'secretMaterial', 'Skill documents must not carry secret-like material (PAT-SKL-02)'));
          break;
        }
      }
      continue;
    }
    if (typeof current !== 'object' || current === null) continue;
    if (node.depth >= SECRET_SCAN_MAX_DEPTH) {
      out.push(violation(node.path, 'secretMaterial', 'Skill documents must not carry secret-like material (PAT-SKL-02)'));
      continue;
    }
    if (Array.isArray(current)) {
      for (let i = current.length - 1; i >= 0; i -= 1) {
        stack.push({ value: current[i], path: `${node.path}[${i}]`, depth: node.depth + 1 });
      }
      continue;
    }
    const entries = Object.entries(current as Record<string, unknown>);
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      const [key, entry] = entries[i] as [string, unknown];
      stack.push({ value: entry, path: `${node.path}.${key}`, depth: node.depth + 1 });
    }
  }
}

/** Publisher signatures must name a recognised asymmetric algorithm. Anything else fails closed. */
const ALLOWED_SIGNATURE_ALGORITHMS: readonly string[] = Object.freeze([
  'Ed25519',
  'EdDSA',
]);

const REQUIRED_FIELDS: readonly string[] = Object.freeze([
  'schema_version',
  'skill_id',
  'version',
  'owner',
  'intents',
  'requires_context',
  'actions',
  'action_bundle_digest',
  'input_schema',
  'output_schema',
  'data_use_profile',
  'approval_policy',
  'verification',
  'signature',
]);

const KNOWN_FIELDS: ReadonlySet<string> = new Set(REQUIRED_FIELDS);

const violation = (path: string, keyword: string, message: string): SchemaViolation => ({
  path,
  keyword,
  message,
});

const NON_EMPTY_STRING = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

/** Validate a standalone Skill document fail-closed. An empty array means the document is valid. */
export function validateSkill(document: unknown): readonly SchemaViolation[] {
  const out: SchemaViolation[] = [];
  if (typeof document !== 'object' || document === null || Array.isArray(document)) {
    return [violation('$', 'type', 'a Skill document must be a JSON object')];
  }
  const skill = document as Record<string, unknown>;

  const version = skill['schema_version'];
  if (version !== SKILL_SCHEMA_VERSION) {
    out.push(
      violation(
        '$.schema_version',
        'const',
        `unknown Skill schema_version ${JSON.stringify(version ?? null)} (expected ${SKILL_SCHEMA_VERSION})`,
      ),
    );
  }

  for (const field of REQUIRED_FIELDS) {
    if (!(field in skill)) out.push(violation('$', 'required', `missing required property "${field}"`));
  }

  for (const key of Object.keys(skill)) {
    if (!KNOWN_FIELDS.has(key)) {
      out.push(
        violation('$', 'additionalProperties', `unknown Skill field "${key}" is not declared by the contract`),
      );
    }
  }

  if (typeof skill['skill_id'] === 'string' && !DOTTED_ID_PATTERN.test(skill['skill_id'])) {
    out.push(
      violation('$.skill_id', 'pattern', 'skill_id must be a dotted namespace identifier (e.g. ld3.publish_verified_article)'),
    );
  }

  if (typeof skill['version'] === 'string' && !isSemver(skill['version'])) {
    out.push(violation('$.version', 'pattern', 'version must be an exact SemVer string'));
  }

  if (typeof skill['owner'] === 'string' && !DOTTED_ID_PATTERN.test(skill['owner'])) {
    out.push(violation('$.owner', 'pattern', 'owner must be a dotted namespace identifier (e.g. one.ld3)'));
  }

  if (!Array.isArray(skill['intents'])) {
    out.push(violation('$.intents', 'type', 'intents must be an array'));
  } else if (skill['intents'].length === 0) {
    out.push(violation('$.intents', 'minItems', 'intents must declare at least one intent'));
  } else {
    (skill['intents'] as unknown[]).forEach((intent, i) => {
      if (!NON_EMPTY_STRING(intent)) {
        out.push(violation(`$.intents[${i}]`, 'type', 'each intent must be a non-empty string'));
      }
    });
  }

  if (!Array.isArray(skill['requires_context'])) {
    out.push(violation('$.requires_context', 'type', 'requires_context must be an array'));
  } else {
    (skill['requires_context'] as unknown[]).forEach((ctx, i) => {
      if (!NON_EMPTY_STRING(ctx)) {
        out.push(violation(`$.requires_context[${i}]`, 'type', 'each required context must be a non-empty string'));
      }
    });
  }

  if (!Array.isArray(skill['actions'])) {
    out.push(violation('$.actions', 'type', 'actions must be an array'));
  } else if (skill['actions'].length === 0) {
    out.push(violation('$.actions', 'minItems', 'a Skill must reference at least one executable Action'));
  } else {
    const seen = new Set<string>();
    (skill['actions'] as unknown[]).forEach((action, i) => {
      const at = `$.actions[${i}]`;
      if (typeof action !== 'object' || action === null || Array.isArray(action)) {
        out.push(violation(at, 'type', 'each Action reference must be an object'));
        return;
      }
      const ref = action as Record<string, unknown>;
      const id = ref['id'];
      if (!NON_EMPTY_STRING(id)) {
        out.push(violation(`${at}.id`, 'type', 'Action reference id must be a non-empty string'));
      } else if (!DOTTED_ID_PATTERN.test(id)) {
        out.push(
          violation(
            `${at}.id`,
            'pattern',
            'Action reference id must be a dotted namespace authority (e.g. ld3.article.publish)',
          ),
        );
      } else if (seen.has(id)) {
        out.push(violation(`${at}.id`, 'uniqueItems', `duplicate Action reference "${id}"`));
      } else {
        seen.add(id);
      }
      const range = ref['version_range'];
      if (typeof range !== 'string' || parseRange(range) === null) {
        out.push(violation(`${at}.version_range`, 'pattern', 'version_range must be a parseable SemVer range'));
      }
    });
  }

  if (typeof skill['action_bundle_digest'] === 'string' && !SHA256_DIGEST_PATTERN.test(skill['action_bundle_digest'])) {
    out.push(violation('$.action_bundle_digest', 'pattern', 'action_bundle_digest must be a sha256:<64 hex> digest'));
  } else if (
    typeof skill['action_bundle_digest'] === 'string' &&
    Array.isArray(skill['actions']) &&
    skill['actions'].length > 0 &&
    skill['actions'].every(
      (a) =>
        typeof a === 'object' &&
        a !== null &&
        !Array.isArray(a) &&
        NON_EMPTY_STRING((a as Record<string, unknown>)['id']) &&
        typeof (a as Record<string, unknown>)['version_range'] === 'string' &&
        parseRange((a as Record<string, unknown>)['version_range'] as string) !== null,
    )
  ) {
    // PAT-SKL-01: the declared actions must be exactly the bundle the digest covers.
    // A document whose actions were swapped after the bundle was signed fails here,
    // before any signature check downstream could be confused by a mismatched body.
    const declared = actionBundleDigest(skill['actions'] as SkillActionRef[]);
    if (declared !== skill['action_bundle_digest']) {
      out.push(
        violation(
          '$.action_bundle_digest',
          'bundleDigest',
          'action_bundle_digest does not cover the declared actions (PAT-SKL-01)',
        ),
      );
    }
  }

  // PAT-SKL-02: no secret-like material anywhere except the signature value itself.
  for (const [key, entry] of Object.entries(skill)) {
    if (key === 'signature') continue;
    containsSecretMaterial(entry, `$.${key}`, out);
  }

  for (const field of ['input_schema', 'output_schema'] as const) {
    const uri = skill[field];
    if (typeof uri === 'string' && !isContractId(uri)) {
      out.push(violation(`$.${field}`, 'pattern', `${field} must be a contract://.../vN URI`));
    }
  }

  if (typeof skill['data_use_profile'] === 'string' && !DOTTED_PROFILE_PATTERN.test(skill['data_use_profile'])) {
    out.push(violation('$.data_use_profile', 'pattern', 'data_use_profile must be a dotted profile id (e.g. ld3.editorial.default/v1)'));
  }

  if (typeof skill['approval_policy'] === 'string' && !DOTTED_ID_PATTERN.test(skill['approval_policy'])) {
    out.push(violation('$.approval_policy', 'pattern', 'approval_policy must be a dotted namespace identifier'));
  }

  if (!Array.isArray(skill['verification'])) {
    out.push(violation('$.verification', 'type', 'verification must be an array'));
  } else {
    (skill['verification'] as unknown[]).forEach((step, i) => {
      if (!NON_EMPTY_STRING(step)) {
        out.push(violation(`$.verification[${i}]`, 'type', 'each verification step must be a non-empty string'));
      }
    });
  }

  const signature = skill['signature'];
  if (typeof signature !== 'object' || signature === null || Array.isArray(signature)) {
    out.push(violation('$.signature', 'type', 'a Skill must carry a publisher signature'));
  } else {
    const sig = signature as Record<string, unknown>;
    if (!NON_EMPTY_STRING(sig['key_id'])) {
      out.push(violation('$.signature.key_id', 'type', 'signature.key_id must be a non-empty string'));
    }
    const algorithm = sig['algorithm'];
    if (!NON_EMPTY_STRING(algorithm) || !ALLOWED_SIGNATURE_ALGORITHMS.includes(algorithm)) {
      out.push(
        violation(
          '$.signature.algorithm',
          'enum',
          `signature.algorithm must be one of ${ALLOWED_SIGNATURE_ALGORITHMS.join(', ')}`,
        ),
      );
    }
    if (!NON_EMPTY_STRING(sig['value'])) {
      out.push(violation('$.signature.value', 'type', 'signature.value must be a non-empty string'));
    }
  }

  return out;
}

/** True when `document` is a contract-valid Skill. */
export function isValidSkill(document: unknown): boolean {
  return validateSkill(document).length === 0;
}

/**
 * The digest a Skill's signed body must cover.
 *
 * Taken over the document with `signature` removed, so a publisher does not have to solve the
 * chicken-and-egg problem of a signature that covers itself (the same choice `manifestDigest`
 * makes for the `integrity` block on manifests).
 */
export function skillDocumentDigest(document: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(document)) {
    if (key !== 'signature') covered[key] = document[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}
