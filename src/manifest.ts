// @ottili/contracts-core — Product, Surface, App, Domain, Route, Compatibility and Release.
//
// Blueprint chapters 19, 20, 26, 60 and 61. This module owns the manifest *schemas* and the
// integrity computation over them. It does not own registration: accepting a manifest, deciding
// collisions and issuing revisions is the Registry's job (workstream B), and keeping those two
// apart is what stops the manifest schema from becoming a second registry truth.

import {
  APP_MANIFEST_V2_SCHEMA,
  COMPATIBILITY_V1_SCHEMA,
  DOMAIN_MANIFEST_V1_SCHEMA,
  PRODUCT_MANIFEST_V2_SCHEMA,
  RELEASE_MANIFEST_V1_SCHEMA,
  ROUTE_MANIFEST_V1_SCHEMA,
  SURFACE_MANIFEST_V1_SCHEMA,
} from './generated/schemas.js';

import { validate } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  AppManifest,
  Compatibility,
  DomainManifest,
  ProductManifest,
  ReleaseManifest,
  RouteManifest,
  SurfaceManifest,
} from './generated/types.js';

export const MANIFEST_SCHEMAS: Readonly<Record<string, JsonSchema>> = {
  'ottili.product/v2': PRODUCT_MANIFEST_V2_SCHEMA,
  'ottili.platform-surface/v1': SURFACE_MANIFEST_V1_SCHEMA,
  'ottili.app/v2': APP_MANIFEST_V2_SCHEMA,
  'ottili.domain/v1': DOMAIN_MANIFEST_V1_SCHEMA,
  'ottili.route-manifest/v1': ROUTE_MANIFEST_V1_SCHEMA,
  'ottili.compatibility/v1': COMPATIBILITY_V1_SCHEMA,
  'ottili.release/v1': RELEASE_MANIFEST_V1_SCHEMA,
};

export type ManifestKind = keyof typeof MANIFEST_SCHEMAS;

/**
 * Validate a manifest by its own declared `schema_version`.
 *
 * An unknown `schema_version` is a violation rather than a fallback to "try them all": guessing
 * which schema a document meant is how an App manifest gets accepted as a Product manifest.
 */
export function validateManifest(document: unknown): readonly SchemaViolation[] {
  const version =
    typeof document === 'object' && document !== null
      ? (document as Record<string, unknown>)['schema_version']
      : undefined;
  if (typeof version !== 'string' || !(version in MANIFEST_SCHEMAS)) {
    return [
      {
        path: '$.schema_version',
        keyword: 'enum',
        message: `unknown manifest schema_version ${JSON.stringify(version)}`,
      },
    ];
  }
  return validate(MANIFEST_SCHEMAS[version] as JsonSchema, document);
}

/**
 * The digest a manifest's `integrity.digest` must equal.
 *
 * It is taken over the manifest with `integrity` removed, so signing does not have to solve the
 * chicken-and-egg problem of a digest that covers itself.
 */
export function manifestDigest(document: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(document)) {
    if (key !== 'integrity') covered[key] = document[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}

export interface IntegrityCheck {
  readonly ok: boolean;
  readonly expected: string;
  readonly declared: string | null;
}

export function checkManifestIntegrity(
  document: Readonly<Record<string, unknown>>,
): IntegrityCheck {
  const expected = manifestDigest(document);
  const integrity = document['integrity'] as { digest?: unknown } | undefined;
  const declared = typeof integrity?.digest === 'string' ? integrity.digest : null;
  return { ok: declared === expected, expected, declared };
}

/** The canonical interactive Auth domain. Chapter 26 permits exactly one. */
export const CANONICAL_AUTH_HOST = 'auth.ottili.one' as const;

/** Removed by chapter 26 after its redirect window; no new manifest may name it. */
export const RETIRED_AUTH_HOST = 'login.ottili.one' as const;

// ---------------------------------------------------------------------------
// Publisher signatures — `ottili.manifest-signature/v1`
//
// The rule the whole platform signs under, in one place, because a signature profile that is
// stated twice is a signature profile that will be implemented twice. The registry service, the
// signing CLI and every consumer that wants to check a manifest for itself all read *these*
// functions, so "what exactly was signed" has exactly one answer.
//
// The profile, stated in full:
//
//   1. **Canonical form.** The covered document is serialized as RFC 8785 (JCS) canonical JSON in
//      the subset `canonicalize` supports — object keys sorted by code unit, no insignificant
//      whitespace, integer numbers only, ASCII keys only. A document that cannot be canonicalized
//      is refused rather than approximated.
//   2. **Covered document.** A product-style manifest with its top-level `integrity` block
//      removed — that block holds the digest and the signature it is proving, so it cannot cover
//      itself. An `ottili.app/v2` manifest removes only `bundle.signature`, because chapter 20
//      binds integrity in `bundle` and chapter 21 requires the *artifact* digest to be verified
//      too: dropping the whole `bundle` would leave `bundle.digest` and `bundle.canonicalization`
//      outside the signature, which is exactly the gap that lets a reviewed bundle be swapped for
//      a different one after review.
//   3. **Digest.** `sha256:` + 64 lowercase hex characters of the covered document's canonical
//      bytes. A 71-character ASCII string.
//   4. **Signed message.** Those 71 ASCII bytes, verbatim. No domain-separation prefix is added,
//      and none is needed: the digest is taken over a document that contains its own
//      `schema_version` and its own product/publisher identity, so a product's digest is never
//      byte-equal to an app's or a skill's, and a signature made for one cannot be replayed as
//      though it had been made for another.
//   5. **Signature.** Ed25519 (RFC 8032) over those bytes. `value` is the unpadded base64url
//      encoding of the 64-byte signature — 86 characters, which is what the manifest schemas
//      already require. Any other `algorithm` is a refusal, never a fallback to "try it anyway".
//
// `docs/m1/MANIFEST_SIGNING.md` is the prose form of this block and carries the committed test
// vectors; this is the executable one.

export const MANIFEST_SIGNATURE_PROFILE = 'ottili.manifest-signature/v1' as const;

/** The only signature algorithm any Ottili manifest may declare. */
export const MANIFEST_SIGNATURE_ALGORITHM = 'ed25519' as const;

/** The `schema_version` whose signature lives in `bundle.signature` rather than `integrity`. */
const APP_SCHEMA_VERSION = 'ottili.app/v2';

/**
 * The document a publisher signature covers, for any manifest kind.
 *
 * Dispatching on the document's own `schema_version` is the point: a caller cannot pick which
 * rule applies, so the CLI and the registry cannot disagree about what was signed, and an app
 * manifest cannot be made to take the product path (which would drop the bundle) by changing one
 * field.
 */
export function publisherCoveredDocument(
  document: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const version = document['schema_version'];
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(document)) {
    if (version !== APP_SCHEMA_VERSION) {
      if (key !== 'integrity') covered[key] = document[key];
      continue;
    }
    if (key !== 'bundle') {
      covered[key] = document[key];
      continue;
    }
    const bundle = document['bundle'];
    if (bundle === null || typeof bundle !== 'object' || Array.isArray(bundle)) {
      covered[key] = bundle;
      continue;
    }
    const { signature, ...rest } = bundle as Record<string, unknown>;
    void signature;
    covered[key] = rest;
  }
  return covered;
}

/** The exact 71 bytes a publisher signs for `document`: its covered-document digest. */
export function publisherSigningPayload(document: Readonly<Record<string, unknown>>): string {
  return canonicalDigest(publisherCoveredDocument(document) as unknown as JsonValue);
}

/** The manifest's own declaration of what it covers, for the kind it declares itself to be. */
export function publisherDeclaredDigest(
  document: Readonly<Record<string, unknown>>,
): string | null {
  if (document['schema_version'] === APP_SCHEMA_VERSION) {
    const bundle = document['bundle'] as { manifest_digest?: unknown } | undefined;
    return typeof bundle?.manifest_digest === 'string' ? bundle.manifest_digest : null;
  }
  const integrity = document['integrity'] as { digest?: unknown } | undefined;
  return typeof integrity?.digest === 'string' ? integrity.digest : null;
}

/** The publisher signature a manifest carries, in whichever block its kind declares. */
export function publisherSignature(
  document: Readonly<Record<string, unknown>>,
): { key_id: string; algorithm: string; value: string } | null {
  const block =
    document['schema_version'] === APP_SCHEMA_VERSION
      ? (document['bundle'] as { signature?: unknown } | undefined)
      : (document['integrity'] as { signature?: unknown } | undefined);
  const signature = block?.signature as
    | { key_id?: unknown; algorithm?: unknown; value?: unknown }
    | undefined;
  if (typeof signature?.key_id !== 'string') return null;
  if (typeof signature.algorithm !== 'string' || typeof signature.value !== 'string') return null;
  return {
    key_id: signature.key_id,
    algorithm: signature.algorithm,
    value: signature.value,
  };
}

/**
 * The declared self-digest, on the *narrower* of the two shapes.
 *
 * `publisherSigningPayload` binds everything except the signature (an app's `bundle.digest`
 * included); this binds the manifest content alone, which is the digest the manifest itself
 * publishes. Both must hold: a manifest whose published `manifest_digest` does not cover its own
 * content is not a manifest, and a signature that does not bind that published digest leaves the
 * artifact binding decorative.
 */
export function checkPublisherSelfDigest(
  document: Readonly<Record<string, unknown>>,
): IntegrityCheck {
  const expected =
    document['schema_version'] === APP_SCHEMA_VERSION
      ? appManifestDigest(document)
      : publisherSigningPayload(document);
  const declared = publisherDeclaredDigest(document);
  return { ok: declared === expected, expected, declared };
}

/** `ottili.app/v2`'s `bundle.manifest_digest`: the app manifest with its whole bundle removed. */
function appManifestDigest(document: Readonly<Record<string, unknown>>): string {
  const covered: Record<string, unknown> = {};
  for (const key of Object.keys(document)) {
    if (key !== 'bundle') covered[key] = document[key];
  }
  return canonicalDigest(covered as unknown as JsonValue);
}
