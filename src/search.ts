// @ottili/contracts-core — the search contract surface.
//
// Blueprint chapter 32. Two authorization passes, both expressed here as pure functions so that
// neither can be skipped by an index implementation that finds them inconvenient. The pre-filter
// decides what the index is allowed to return; the post-check decides what the caller is allowed
// to see *now*. Running one without the other is the specific failure both exist to prevent.

import { SEARCH_V2_SCHEMA } from './generated/schemas.js';
import type {
  SearchSearchDocument,
  SearchSearchHit,
  SearchSearchQuery,
  SearchSearchResult,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Search,
  SearchAclTerm,
  SearchAuthorizationInputs,
  SearchFacetValue,
  SearchProjectionRegistration,
  SearchResultProvenance,
  SearchSearchDocument,
  SearchSearchHit,
  SearchSearchQuery,
  SearchSearchResult,
} from './generated/types.js';

export const SEARCH_WIRE_TAG = 'ottili.search/v2' as const;

export const SEARCH_DOCUMENT_SCHEMA = subSchema(SEARCH_V2_SCHEMA, 'searchDocument');
export const SEARCH_QUERY_SCHEMA = subSchema(SEARCH_V2_SCHEMA, 'searchQuery');
export const SEARCH_RESULT_SCHEMA = subSchema(SEARCH_V2_SCHEMA, 'searchResult');
export const PROJECTION_REGISTRATION_SCHEMA = subSchema(SEARCH_V2_SCHEMA, 'projectionRegistration');

export function validateDocument(value: unknown): readonly SchemaViolation[] {
  return validate(SEARCH_V2_SCHEMA, { schema_version: SEARCH_WIRE_TAG, document: value });
}

export function validateQuery(value: unknown): readonly SchemaViolation[] {
  return validate(SEARCH_QUERY_SCHEMA, value);
}

/**
 * The pre-query filter, as a predicate over one document.
 *
 * Tenancy first and unconditionally: a document from another company is not a low-scoring hit,
 * it is not a hit. The ACL intersection follows, and an empty term set on the query matches
 * nothing rather than everything — which is the correct answer for a searcher with no grants and
 * the opposite of what an "if terms then filter" implementation does.
 */
export function passesPreFilter(document: SearchSearchDocument, query: SearchSearchQuery): boolean {
  if (document.company_id !== query.company_id) return false;
  if (document.deleted_at !== null && document.deleted_at !== undefined) return false;
  if (document.authorization.revoked_at !== null && document.authorization.revoked_at !== undefined)
    return false;

  const products = query.product_ids ?? [];
  if (products.length > 0 && !products.includes(document.product_id)) return false;

  const projections = query.projections ?? [];
  if (projections.length > 0 && !projections.includes(document.projection)) return false;

  const facets = query.facets ?? [];
  for (const facet of facets) {
    if (!document.facets.some((f) => f.name === facet.name && f.value === facet.value))
      return false;
  }

  const granted = new Set(query.acl_terms);
  return document.authorization.acl_terms.some((term) => granted.has(term));
}

/** Which of the searcher's grants matched, recorded on the hit so a support question has an answer. */
export function matchedTerms(
  document: SearchSearchDocument,
  query: SearchSearchQuery,
): readonly string[] {
  const granted = new Set(query.acl_terms);
  return Object.freeze(
    document.authorization.acl_terms.filter((term) => granted.has(term)).slice(0, 32),
  );
}

/**
 * Whether an indexed document is behind the record it projects.
 *
 * A stale document is dropped and counted rather than served with a warning. The count is what
 * makes a broken projection feeder visible; serving it and hoping nobody notices is how a
 * deleted record keeps appearing in search for weeks.
 */
export function isStale(
  document: SearchSearchDocument,
  currentSourceRevision: string | null,
): boolean {
  if (currentSourceRevision === null) return true;
  return document.source_revision !== currentSourceRevision;
}

/**
 * Assemble a result from hits that already passed both checks.
 *
 * `dropped_by_post_check` and `dropped_stale` are required arguments rather than optional
 * bookkeeping: a caller that has to supply them cannot forget that dropping happened.
 */
export function buildResult(input: {
  readonly hits: readonly SearchSearchHit[];
  readonly totalMatched: number;
  readonly droppedByPostCheck: number;
  readonly droppedStale: number;
  readonly queryRevision: string;
  readonly evaluatedAt: Date;
  readonly cursor: string | null;
}): SearchSearchResult {
  return Object.freeze({
    hits: Object.freeze([...input.hits]),
    total_matched: input.totalMatched,
    dropped_by_post_check: input.droppedByPostCheck,
    dropped_stale: input.droppedStale,
    query_revision: input.queryRevision,
    evaluated_at: input.evaluatedAt.toISOString(),
    cursor: input.cursor,
  });
}

/**
 * A very small scoring function.
 *
 * Deliberately naive and deliberately here: what this milestone owes is authorization
 * correctness, and a scoring model that lives in the contract can be replaced by a real engine
 * without any of the authorization moving. A title match outranks a body match; nothing else.
 */
export function score(document: SearchSearchDocument, text: string): number {
  const needle = text.trim().toLowerCase();
  if (needle.length === 0) return 1;
  const title = document.title.toLowerCase();
  const body = document.text.toLowerCase();
  let value = 0;
  for (const token of needle.split(/\s+/u)) {
    if (token.length === 0) continue;
    if (title.includes(token)) value += 2;
    else if (body.includes(token)) value += 1;
  }
  return value;
}
