// @ottili/contracts-core — RFC 8785 (JCS) canonical JSON and content digests.
//
// Every signature and every schema digest in this platform is taken over these bytes. The
// TypeScript and Python implementations must agree exactly, so the shared subset is enforced
// rather than assumed: non-ASCII object keys and non-integer numbers are refused instead of
// serialised. Both restrictions are places where JCS is well defined but the two standard
// libraries would need extra care to agree — refusing is fail-closed, guessing is not.

import { sha256Utf8 } from './sha256.js';

export class CanonicalizationError extends Error {
  public override readonly name = 'CanonicalizationError';
}

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

function serialize(value: JsonValue, path: string): string {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new CanonicalizationError(`${path}: non-finite numbers cannot be canonicalized`);
    }
    if (!Number.isInteger(value)) {
      throw new CanonicalizationError(
        `${path}: only integer numbers are canonicalizable in the Ottili JCS subset`,
      );
    }
    if (!Number.isSafeInteger(value)) {
      throw new CanonicalizationError(`${path}: integer exceeds the safe range`);
    }
    return String(value);
  }
  if (typeof value === 'string') return JSON.stringify(normalizeNfc(value));
  if (Array.isArray(value)) {
    return `[${value.map((v, i) => serialize(v as JsonValue, `${path}[${i}]`)).join(',')}]`;
  }
  const object = value as { readonly [key: string]: JsonValue };
  const keys = Object.keys(object).sort();
  const parts: string[] = [];
  for (const key of keys) {
    if (!/^[\x20-\x7e]*$/.test(key)) {
      throw new CanonicalizationError(
        `${path}.${key}: non-ASCII object keys are outside the Ottili JCS subset`,
      );
    }
    const child = object[key];
    if (child === undefined) continue;
    parts.push(`${JSON.stringify(key)}:${serialize(child, `${path}.${key}`)}`);
  }
  return `{${parts.join(',')}}`;
}

/**
 * Normalise a string to Unicode Normalisation Form C before it enters a digest.
 *
 * `JSON.stringify` emits whatever bytes the caller handed it, and a string can legally arrive
 * in several byte sequences that compare equal as characters: `\u00e9` (composed) and
 * `e\u0301` (decomposed) are the same letter, and both are valid UTF-8. Without this step two
 * receipts for the same record hash differently depending on which form the client sent, which
 * is not a content difference — it is a serialisation difference — and a verifier that cannot
 * tell the difference reports legitimate evidence as tampered. JCS itself says nothing about
 * it; this is the Ottili rule on top, and it is applied to every string value, keys included,
 * because a key is a value too.
 */
export function normalizeNfc(value: string): string {
  return value.normalize('NFC');
}

/** RFC 8785 canonical JSON text for `value`. */
export function canonicalize(value: JsonValue): string {
  return serialize(value, '$');
}

/** `sha256:<hex>` over the canonical JSON bytes of `value`. */
export function canonicalDigest(value: JsonValue): string {
  return `sha256:${sha256Utf8(canonicalize(value))}`;
}

/** `sha256:<hex>` over the UTF-8 bytes of `text`, for file-level digests. */
export function textDigest(text: string): string {
  return `sha256:${sha256Utf8(text)}`;
}
