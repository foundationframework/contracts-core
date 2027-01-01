// @ottili/contracts-core — the audit trail query surface.
//
// Blueprint chapters 12, 28 and 63. The audit gateway answers one question: what happened in this
// company, in order, read-only. Every entry is a reference to a fact another Platform service
// already emitted — an OttiliEvent from the events spine, or an approval decision from the
// approvals service — so this module composes those shapes by reference and never re-declares
// them. Chapter 12's ownership model is why: the event envelope and the decision shape belong to
// the services that own them, and a second, hand-copied authority here would drift exactly where
// an audit trail is least allowed to.
//
// Pagination is keyset over a stable, append-only position (`position_key`), so a page boundary
// does not move when a new entry lands after it. The cursor is the shared request-context cursor,
// bound to the company and the ordering it was issued for, so it cannot be replayed across
// tenants or against a different sort.

import { AUDIT_V1_SCHEMA } from './generated/schemas.js';
import type { AuditTrailEntry } from './generated/types.js';
import type { EventEvent } from './event.js';
import type { ApprovalsDecision } from './approvals.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { encodeCursor } from './request-context.js';

export type {
  AuditDecisionSubject,
  AuditTrailEntry,
  AuditTrailPage,
  AuditTrailQuery,
} from './generated/types.js';

export const AUDIT_WIRE_TAG = 'ottili.audit/v1' as const;

/** The ordering(s) the audit cursor may be bound to. Oldest-first by `occurred_at`. */
export const TRAIL_SORT = 'trail:occurred_at:asc' as const;

export const AUDIT_QUERY_SCHEMA = subSchema(AUDIT_V1_SCHEMA, 'trailQuery');
export const AUDIT_PAGE_SCHEMA = subSchema(AUDIT_V1_SCHEMA, 'trailPage');
export const AUDIT_ENTRY_SCHEMA = subSchema(AUDIT_V1_SCHEMA, 'trailEntry');

export function validateAuditQuery(value: unknown): readonly SchemaViolation[] {
  return validate(AUDIT_QUERY_SCHEMA, value);
}

export function validateAuditPage(value: unknown): readonly SchemaViolation[] {
  return validate(AUDIT_PAGE_SCHEMA, value);
}
// -------------------------------------------------------------------------------- composed shapes


/** The resource context an auditor filters on, projected from the approval subject. */
export interface TrailSubject {
  readonly kind: string;
  readonly reference: string;
  readonly product_id?: string | null;
}

/**
 * The decision half of a trail entry, spelled out here only as an intersection.
 *
 * The fields declared by the approvals contract (decision_id, decider_id, verdict, decided_at,
 * policy_revision) are the `ApprovalsDecision` intersected in below, so they stay owned by the
 * approvals contract; this module only adds the request id, the subject the decision was made
 * against and the requester, which an auditor needs in order to filter by resource reference or
 * actor.
 */
export type TrailDecision = ApprovalsDecision & {
  readonly request_id: string;
  readonly subject: TrailSubject;
  readonly requested_by: string;
};

export interface EventTrailEntry {
  readonly kind: 'event';
  readonly position_key: string;
  readonly occurred_at: string;
  readonly event: EventEvent;
  readonly decision: null;
}

export interface DecisionTrailEntry {
  readonly kind: 'decision';
  readonly position_key: string;
  readonly occurred_at: string;
  readonly event: null;
  readonly decision: TrailDecision;
}

export type TrailEntry = EventTrailEntry | DecisionTrailEntry;

// ------------------------------------------------------------- pure read-layer trail logic
//
// The functions below are pure: given the already-emitted events and decisions for a company,
// they merge, filter and paginate into one ordered page. No I/O, no service, no second write
// path. The gateway service gathers the source rows and calls in here, and the tests call the
// same functions against a hand-built fixture, which is how the append-only ordering and the
// concurrent-append stability are pinned without a database.

const POSITION_WIDTH = 15;

/**
 * The stable, append-only position of an entry.
 *
 * Padded epoch millis first, then the kind and the entry's own id. Padded fixed-width millis make
 * lexicographic comparison equal chronological comparison; the trailing kind:id makes the position
 * unique even when two facts share a second, and makes a new entry appended between two pages
 * resume correctly (strict `>` keyset) instead of re-reading or skipping its neighbour.
 */
export function positionKey(
  occurredAt: string,
  kind: 'event' | 'decision',
  id: string,
): string {
  const ms = Date.parse(occurredAt);
  if (!Number.isFinite(ms)) {
    throw new RangeError(`audit: not a valid occurrence timestamp "${occurredAt}"`);
  }
  if (kind !== 'event' && kind !== 'decision') {
    throw new RangeError(`audit: unexpected trail entry kind "${String(kind)}"`);
  }
  if (typeof id !== 'string' || id.length === 0) {
    throw new RangeError('audit: a trail position key needs the entry id');
  }
  if (!/^[A-Za-z0-9_-]+$/.test(id)) {
    throw new RangeError(`audit: trail entry id must be an identifier, got "${id}"`);
  }
  return `${String(ms).padStart(POSITION_WIDTH, '0')}|${kind}:${id}`;
}

/** Merge the company's events and decisions into one oldest-first ordered trail. */
export function buildTrail(input: {
  readonly events: readonly EventEvent[];
  readonly decisions: readonly TrailDecision[];
}): readonly TrailEntry[] {
  const eventEntries: EventTrailEntry[] = input.events.map((event) => ({
    kind: 'event',
    position_key: positionKey(event.occurred_at, 'event', event.event_id),
    occurred_at: event.occurred_at,
    event,
    decision: null,
  }));
  const decisionEntries: DecisionTrailEntry[] = input.decisions.map((decision) => ({
    kind: 'decision',
    position_key: positionKey(decision.decided_at, 'decision', decision.decision_id),
    occurred_at: decision.decided_at,
    event: null,
    decision,
  }));
  return [...eventEntries, ...decisionEntries].sort((a, b) =>
    a.position_key < b.position_key ? -1 : a.position_key > b.position_key ? 1 : 0,
  );
}

function matchesFilters(entry: TrailEntry, filter: { readonly resource?: string; readonly actor?: string }): boolean {
  if (entry.kind === 'event') {
    if (
      filter.resource !== undefined &&
      entry.event.resource !== undefined &&
      !(
        entry.event.resource.id === filter.resource ||
        entry.event.resource.type === filter.resource
      )
    ) {
      return false;
    }
    if (
      filter.actor !== undefined &&
      !(entry.event.actor?.subject_id === filter.actor) &&
      !(entry.event.actor?.actor_id === filter.actor) &&
      !(entry.event.actor?.id === filter.actor)
    ) {
      return false;
    }
    return true;
  }
  if (
    filter.resource !== undefined &&
    entry.decision.subject.reference !== filter.resource
  ) {
    return false;
  }
  if (
    filter.actor !== undefined &&
    entry.decision.decider_id !== filter.actor &&
    entry.decision.requested_by !== filter.actor
  ) {
    return false;
  }
  return true;
}

export interface TrailFilter {
  readonly resource?: string;
  readonly actor?: string;
}

export interface TrailPageRequest extends TrailFilter {
  readonly after?: string | null;
  readonly limit: number;
}

export interface TrailPageResult {
  readonly entries: readonly TrailEntry[];
  readonly next_cursor: string | null;
}

/**
 * Filter and keyset-paginate an already-ordered trail.
 *
 * `after` is the `position_key` of the last entry a previous page returned (the cursor's
 * `last_key`). Resuming with strict `>` means a newly appended entry positioned after the
 * boundary is picked up on the next page and a boundary entry is never re-read, so page
 * boundaries are stable while the trail keeps growing — the property a concurrent-append test
 * pins. The result's `next_cursor` is null exactly when there is no page left.
 */
export function resolveTrailPage(
  trail: readonly TrailEntry[],
  request: TrailPageRequest,
): TrailPageResult {
  const candidates = trail.filter(
    (entry) =>
      matchesFilters(entry, request) && (request.after === null || request.after === undefined ? true : entry.position_key > request.after),
  );
  const page = candidates.slice(0, request.limit);
  const next =
    candidates.length > request.limit ? page[page.length - 1]?.position_key ?? null : null;
  return { entries: page, next_cursor: next };
}

/** Encode a next-page cursor for the audit ordering, bound to the company that queried. */
export function encodeTrailCursor(input: {
  readonly company_id: string;
  readonly last_key: string;
  readonly issued_at: string;
}): string {
  return encodeCursor({
    v: 1,
    sort: TRAIL_SORT,
    last_key: input.last_key,
    company_id: input.company_id,
    issued_at: input.issued_at,
  });
}

/** The wire entry shape for a composed trail entry — used to build a schema-valid page. */
export function toWireEntry(entry: TrailEntry): AuditTrailEntry {
  if (entry.kind === 'event') {
    return {
      kind: 'event',
      position_key: entry.position_key,
      occurred_at: entry.occurred_at,
      event: entry.event as unknown as Record<string, unknown>,
      decision: null,
    };
  }
  return {
    kind: 'decision',
    position_key: entry.position_key,
    occurred_at: entry.occurred_at,
    event: null,
    decision: entry.decision as unknown as Record<string, unknown>,
  };
}
