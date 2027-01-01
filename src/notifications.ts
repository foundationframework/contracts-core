// @ottili/contracts-core — the notifications contract surface.
//
// Blueprint chapters 31 and 51. The decisions here are whether an intent is well-formed, which
// channels it may use for each recipient, and whether it is a duplicate. Rendering is not here
// and must not be: a function that turned a template plus parameters into prose would be a
// second place locale is decided, and the message catalogue is the first.

import { NOTIFICATIONS_V2_SCHEMA } from './generated/schemas.js';
import type {
  NotificationsChannel,
  NotificationsDelivery,
  NotificationsNotificationIntent,
  NotificationsPreference,
  NotificationsPublishVerdict,
  NotificationsTemplate,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Notifications,
  NotificationsChannel,
  NotificationsDelivery,
  NotificationsDeliveryAttempt,
  NotificationsDeliveryState,
  NotificationsNotificationIntent,
  NotificationsPreference,
  NotificationsPriority,
  NotificationsPublishVerdict,
  NotificationsTemplate,
  NotificationsTemplateParameter,
} from './generated/types.js';

export const NOTIFICATIONS_WIRE_TAG = 'ottili.notifications/v2' as const;

export const NOTIFICATION_INTENT_SCHEMA = subSchema(NOTIFICATIONS_V2_SCHEMA, 'notificationIntent');
export const NOTIFICATION_TEMPLATE_SCHEMA = subSchema(NOTIFICATIONS_V2_SCHEMA, 'template');
export const NOTIFICATION_PREFERENCE_SCHEMA = subSchema(NOTIFICATIONS_V2_SCHEMA, 'preference');
export const NOTIFICATION_DELIVERY_SCHEMA = subSchema(NOTIFICATIONS_V2_SCHEMA, 'delivery');
export const PUBLISH_VERDICT_SCHEMA = subSchema(NOTIFICATIONS_V2_SCHEMA, 'publishVerdict');

export function validateIntent(value: unknown): readonly SchemaViolation[] {
  return validate(NOTIFICATIONS_V2_SCHEMA, {
    schema_version: NOTIFICATIONS_WIRE_TAG,
    intent: value,
  });
}

/**
 * The identity two publishes must share to be the same notification.
 *
 * The parameters are in it as well as the key. A caller that reuses a dedupe key for a different
 * amount is not sending the same notification twice, and suppressing the second would hide a
 * real message behind a bookkeeping mistake.
 */
export function dedupeDigest(intent: NotificationsNotificationIntent): string {
  return canonicalDigest({
    company_id: intent.company_id,
    product_id: intent.product_id,
    template_key: intent.template_key,
    dedupe_key: intent.dedupe_key,
    recipients: [...intent.recipients].sort(),
    parameters: [...intent.parameters]
      .map((p) => ({ name: p.name, value: p.value }))
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)),
  } as unknown as JsonValue);
}

/** Whether a previous intent with the same digest still suppresses this one. */
export function withinDedupeWindow(
  intent: NotificationsNotificationIntent,
  previousCreatedAt: string,
  now: Date,
): boolean {
  if (intent.dedupe_window_seconds <= 0) return false;
  return now.getTime() - Date.parse(previousCreatedAt) < intent.dedupe_window_seconds * 1000;
}

/**
 * Whether an intent may be published at all.
 *
 * Parameter completeness is checked here rather than at render time, so a missing placeholder is
 * a refused publish with a named reason instead of a delivered email containing a brace.
 */
export function publishVerdict(input: {
  readonly intent: NotificationsNotificationIntent;
  readonly template: NotificationsTemplate | null;
  readonly duplicateOf: string | null;
  readonly companyMatches: boolean;
  readonly now: Date;
}): NotificationsPublishVerdict {
  const deny = (
    reason: NotificationsPublishVerdict['reason_code'],
    duplicateOf: string | null = null,
  ): NotificationsPublishVerdict =>
    Object.freeze({
      accepted: false,
      reason_code: reason,
      intent_id: null,
      duplicate_of: duplicateOf,
      delivery_ids: Object.freeze([]),
    });

  if (!input.companyMatches) return deny('wrong_company');
  if (input.template === null) return deny('unknown_template');
  if (input.intent.recipients.length === 0) return deny('no_recipients');
  if (
    input.intent.expires_at !== null &&
    input.intent.expires_at !== undefined &&
    Date.parse(input.intent.expires_at) <= input.now.getTime()
  ) {
    return deny('expired');
  }

  const supplied = new Set(input.intent.parameters.map((p) => p.name));
  if (!input.template.required_parameters.every((name) => supplied.has(name))) {
    return deny('parameter_missing');
  }
  if (input.duplicateOf !== null) return deny('duplicate_suppressed', input.duplicateOf);

  return Object.freeze({
    accepted: true,
    reason_code: 'queued',
    intent_id: input.intent.intent_id,
    duplicate_of: null,
    delivery_ids: Object.freeze([]),
  });
}

/**
 * The channels one recipient will actually be reached on.
 *
 * `security` priority ignores preferences, in the contract rather than in every caller. A person
 * may decline every marketing message; they may not decline being told their password changed,
 * and putting that rule here means no channel adapter can get it wrong.
 */
export function effectiveChannels(input: {
  readonly template: NotificationsTemplate;
  readonly intent: NotificationsNotificationIntent;
  readonly preferences: readonly NotificationsPreference[];
  readonly recipientId: string;
  readonly hourOfDay: number;
}): readonly NotificationsChannel[] {
  const category = input.template.category ?? 'general';
  const security = input.intent.priority === 'security';
  const out: NotificationsChannel[] = [];

  for (const channel of input.template.allowed_channels) {
    if (channel === 'inbox' || security) {
      out.push(channel);
      continue;
    }
    const preference = input.preferences.find(
      (p) => p.actor_id === input.recipientId && p.channel === channel && p.category === category,
    );
    if (preference !== undefined && !preference.enabled) continue;
    if (preference !== undefined && inQuietHours(preference, input.hourOfDay)) continue;
    out.push(channel);
  }
  return Object.freeze(out);
}

function inQuietHours(preference: NotificationsPreference, hour: number): boolean {
  const start = preference.quiet_hours_start;
  const end = preference.quiet_hours_end;
  if (start === null || start === undefined || end === null || end === undefined) return false;
  // A window that wraps midnight is the normal case, not the exception: 22 to 7 is what people
  // actually set, and a naive `hour >= start && hour < end` is silently never true for it.
  return start <= end ? hour >= start && hour < end : hour >= start || hour < end;
}

/**
 * What happens to a delivery after this attempt.
 *
 * A permanent error goes straight to the dead letter rather than consuming the retry budget: a
 * rejected address does not become deliverable by being tried eight more times, and the retries
 * are what turn one bad address into an hour of queue.
 */
export function nextDeliveryState(input: {
  readonly delivery: NotificationsDelivery;
  readonly outcome: 'delivered' | 'retryable_error' | 'permanent_error' | 'timeout';
  readonly maxAttempts: number;
}): NotificationsDelivery['state'] {
  if (input.outcome === 'delivered') return 'delivered';
  if (input.outcome === 'permanent_error') return 'dead_letter';
  // The delivery handed in is the one before this attempt was recorded, so the attempt that just
  // happened has to be counted here. Reading the stored length alone spent `maxAttempts + 1`
  // attempts on every failing delivery — an off-by-one nobody notices until a provider outage
  // multiplies it by the whole queue.
  const attempts = input.delivery.attempts.length + 1;
  return attempts >= input.maxAttempts ? 'dead_letter' : 'retrying';
}
