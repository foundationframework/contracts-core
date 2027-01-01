// @ottili/contracts-core — event, outbox, job and audit envelopes.
//
// Blueprint chapter 37. Consumers are idempotent by `event_id`; the type carries its own
// version so a replayed old event can never bind to a newer payload schema by accident.

import { EVENT_V1_SCHEMA } from './generated/schemas.js';
import type { EventClassification, EventEvent, EventRetentionClass } from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Event,
  EventAuditReceipt,
  EventAuditRecord,
  EventClassification,
  EventDeadLetterRecord,
  EventEvent,
  EventInboxRecord,
  EventJobRecord,
  EventOutboxRecord,
  EventRecoveryReceipt,
  EventRetentionClass,
} from './generated/types.js';

export const EVENT_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'event');
export const OUTBOX_RECORD_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'outboxRecord');
export const JOB_RECORD_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'jobRecord');
export const AUDIT_RECORD_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'auditRecord');

/**
 * What the Event Gateway admits, as distinct from what the envelope permits.
 *
 * The envelope was frozen by workstream A before the outbox existed, so `source_revision`,
 * `payload_digest` and `retention_class` are optional there — widening a frozen contract by
 * making them required would have invalidated every document that validated yesterday. The
 * gateway is nonetheless entitled to be stricter than the minimum it publishes, and this is
 * where that strictness is written down instead of living in a service's imperative code.
 */
export const ADMITTED_EVENT_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'admittedEvent');
export const INBOX_RECORD_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'inboxRecord');
export const DEAD_LETTER_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'deadLetterRecord');
export const RECOVERY_RECEIPT_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'recoveryReceipt');
export const AUDIT_RECEIPT_SCHEMA = subSchema(EVENT_V1_SCHEMA, 'auditReceipt');

export function validateEvent(value: unknown): readonly SchemaViolation[] {
  return validate(EVENT_V1_SCHEMA, value);
}

export interface ParsedEventType {
  readonly namespace: string;
  readonly entity: string;
  readonly verb: string;
  readonly major: number;
}

/** Split `namespace.entity.verb.vN`. Returns null rather than guessing at a malformed type. */
export function parseEventType(eventType: string): ParsedEventType | null {
  const match = /^([a-z][a-z0-9]*(?:\.[a-z0-9_-]+)*)\.([a-z0-9_-]+)\.([a-z0-9_-]+)\.v(\d+)$/.exec(
    eventType,
  );
  if (!match) return null;
  return {
    namespace: match[1] as string,
    entity: match[2] as string,
    verb: match[3] as string,
    major: Number(match[4]),
  };
}

/**
 * Replay compatibility between two versions of an event type.
 *
 * A stored event is replayed against whatever schema the consumer holds today. Only a same-major
 * pair can be replayed; a new major is a new type and needs its own consumer, which is exactly
 * why the major lives inside `event_type` rather than beside it.
 */
export function isReplayCompatible(storedType: string, consumerType: string): boolean {
  const stored = parseEventType(storedType);
  const consumer = parseEventType(consumerType);
  if (!stored || !consumer) return false;
  return (
    stored.namespace === consumer.namespace &&
    stored.entity === consumer.entity &&
    stored.verb === consumer.verb &&
    stored.major === consumer.major
  );
}

const FORBIDDEN_IN_EVENTS: readonly EventClassification[] = ['special_category'];

/**
 * Chapter 37: "Events do not contain secrets or unrestricted personal snapshots."
 *
 * `secret` is not even in the event classification vocabulary, so it cannot be declared. Special
 * category data requires an explicit, separately approved channel and is refused here.
 */
export function classificationViolations(event: EventEvent): readonly SchemaViolation[] {
  return event.classification
    .filter((c) => FORBIDDEN_IN_EVENTS.includes(c))
    .map((c) => ({
      path: '$.classification',
      keyword: 'classification',
      message: `"${c}" may not be carried on the general event bus`,
    }));
}

/** An event that satisfies the admission profile: the three post-freeze members are present. */
export type AdmittedEvent = EventEvent &
  Readonly<{
    source_revision: string;
    payload_digest: string;
    retention_class: EventRetentionClass;
  }>;

export function validateAdmittedEvent(value: unknown): readonly SchemaViolation[] {
  return validate(ADMITTED_EVENT_SCHEMA, value);
}

/**
 * How long a class of event is kept, in days, or `null` for "until a legal hold is lifted".
 *
 * The map is here rather than in the lifecycle engine because retention is a property of the
 * contract: a consumer deciding how far back it may replay has to be able to read the same
 * number the purger acts on, and two copies of that number is how a replay window comes to
 * exceed what still exists.
 */
const RETENTION_DAYS: Readonly<Record<EventRetentionClass, number | null>> = {
  transient: 7,
  operational_90d: 90,
  operational_400d: 400,
  security_2y: 730,
  financial_10y: 3653,
  legal_hold: null,
};

export function retentionDays(retentionClass: EventRetentionClass): number | null {
  return RETENTION_DAYS[retentionClass] ?? null;
}

/**
 * Whether a replay window is still fully covered by retention.
 *
 * Returns the gap rather than a boolean: a caller that only learns "no" cannot tell the
 * operator how much history is missing, and a recovery receipt that reports `retention_gap`
 * without a magnitude is not evidence of anything.
 */
export function retentionCoverage(
  retentionClass: EventRetentionClass,
  windowStart: Date,
  now: Date,
): { readonly covered: boolean; readonly gapSeconds: number } {
  const days = retentionDays(retentionClass);
  if (days === null) return { covered: true, gapSeconds: 0 };
  const horizon = now.getTime() - days * 86_400_000;
  const gap = horizon - windowStart.getTime();
  return gap <= 0
    ? { covered: true, gapSeconds: 0 }
    : { covered: false, gapSeconds: Math.ceil(gap / 1000) };
}

/**
 * The partition an event is ordered within.
 *
 * Ordering is per company *and* per resource, never global: a global order forces every
 * consumer through one lane, and an order per resource alone lets a company's slow resource
 * block another company's fast one. The company comes first so the key sorts by tenant, which
 * is what makes a per-tenant backlog readable in an operational view.
 */
export function partitionKeyFor(event: {
  readonly company_id: string;
  readonly resource: { readonly type: string; readonly id: string };
}): string {
  return `${event.company_id}/${event.resource.type}/${event.resource.id}`;
}

/**
 * Whether `record` is the immediate successor of `previous` in its partition.
 *
 * `null` means "nothing applied yet", where sequence 1 is expected. Anything other than the
 * successor is reported by name — a duplicate and a gap are different operational situations
 * and a consumer that treats both as "not now" will wait forever for an event that was already
 * dead-lettered.
 */
export type OrderVerdict = 'in_order' | 'duplicate' | 'out_of_order' | 'gap';

export function orderVerdict(appliedSequence: number | null, incoming: number): OrderVerdict {
  const expected = (appliedSequence ?? 0) + 1;
  if (incoming === expected) return 'in_order';
  if (incoming <= (appliedSequence ?? 0)) {
    return incoming === appliedSequence ? 'duplicate' : 'out_of_order';
  }
  return 'gap';
}
