// @ottili/contracts-core — the Action framework contract.
//
// Blueprint chapter 33. Platform owns the Action *framework*; a product owns its Action
// catalogue. The check that matters at runtime is the last one: "an Action whose observed
// effect exceeds its declaration fails closed and opens a security event."

import { ACTION_V1_SCHEMA } from './generated/schemas.js';
import type { ActionActionDefinition, ActionEffects, ActionReceipt } from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Action,
  ActionActionDefinition,
  ActionEffects,
  ActionExecutionRequest,
  ActionPreflightRequest,
  ActionPreflightResult,
  ActionReceipt,
} from './generated/types.js';

export const ACTION_DEFINITION_SCHEMA = subSchema(ACTION_V1_SCHEMA, 'actionDefinition');
export const ACTION_PREFLIGHT_REQUEST_SCHEMA = subSchema(ACTION_V1_SCHEMA, 'preflightRequest');
export const ACTION_PREFLIGHT_RESULT_SCHEMA = subSchema(ACTION_V1_SCHEMA, 'preflightResult');
export const ACTION_EXECUTION_REQUEST_SCHEMA = subSchema(ACTION_V1_SCHEMA, 'executionRequest');
export const ACTION_RECEIPT_SCHEMA = subSchema(ACTION_V1_SCHEMA, 'receipt');

export function validateAction(value: unknown): readonly SchemaViolation[] {
  return validate(ACTION_V1_SCHEMA, value);
}

export function actionDigest(definition: ActionActionDefinition): string {
  return canonicalDigest(definition as unknown as JsonValue);
}

/**
 * The stable MCP tool name of an action.
 *
 * The MCP tool names use underscores, because a dot is a nesting character in most MCP
 * clients: `integrations.connection.create` would arrive at the client as three nested names
 * rather than one tool. The mapping is mechanical and total, so a client can rely on it and a
 * publisher can predict the tool name of the action it declares.
 *
 * @param actionId the action's id, e.g. `integrations.connection.create`
 * @returns the tool name, e.g. `integrations_connection_create`
 */
export function mcpToolName(actionId: string): string {
  return String(actionId).replaceAll('.', '_');
}

/**
 * The action a tool name stands for, from a catalogue.
 *
 * The lookup is a comparison and not a string transformation: an action id may itself contain
 * an underscore, so `integrations_sync_start` cannot be turned back into an id by replacing
 * underscores with dots — the catalogue decides. A name that is in no catalogue comes back as
 * `null`, and the caller answers with the Actions service's own refusal for an unknown
 * action, which is the refusal a client expects.
 *
 * Both spellings are accepted, so a client that hard-codes an action id still works after
 * the tool names changed.
 *
 * @param toolName the name the client called
 * @param catalogue the rows the facade discovered: `{ action_id }` each
 * @returns the action id, or `null`
 */
export function actionIdForTool(
  toolName: string,
  catalogue: ReadonlyArray<{ action_id?: string | null }> = [],
): string | null {
  const name = String(toolName);
  for (const row of catalogue) {
    const actionId = row?.action_id ?? null;
    if (actionId === null) continue;
    if (actionId === name) return actionId;
    if (mcpToolName(actionId) === name) return actionId;
  }
  return null;
}

/**
 * The rank of a value the closed vocabulary names, or `+Infinity` for one it does not.
 *
 * An off-contract value used to rank `undefined`, and `undefined > n` is `false` in every
 * comparison — so an observed effect the contract has no word for was read as *less* than what
 * the definition declared and produced no escalation at all. Measured: `mutation: 'write'` on a
 * receipt passed the escalation check silently, and a client that renamed a mutation could
 * thereby downgrade the only comparison that catches an action doing more than it declared.
 * Unrankable is not harmless: it sorts above everything and escalates.
 */
const rankOf = (table: Record<string, number>, value: unknown): number =>
  typeof value === 'string' && Object.hasOwn(table, value)
    ? (table[value] as number)
    : Number.POSITIVE_INFINITY;

const MUTATION_RANK: Record<ActionEffects['mutation'], number> = {
  none: 0,
  create: 1,
  update: 1,
  delete: 2,
  mixed: 3,
};
const EXTERNALITY_RANK: Record<ActionEffects['externality'], number> = {
  none: 0,
  ottili: 1,
  third_party: 2,
  public: 3,
};
const REVERSIBILITY_RANK: Record<ActionEffects['reversibility'], number> = {
  reversible: 0,
  compensatable: 1,
  irreversible: 2,
};

export interface EffectEscalation {
  readonly dimension: 'mutation' | 'externality' | 'reversibility' | 'writes' | 'destinations';
  readonly declared: string;
  readonly observed: string;
}

/**
 * Compare observed effects against the declaration.
 *
 * Any non-empty result is a contract violation *and* a security event: the Action did more than
 * the policy engine was shown when it granted the request. Doing less is allowed — a dry run or
 * a no-op path legitimately writes nothing.
 */
export function effectEscalations(
  declared: ActionEffects,
  observed: ActionEffects,
): readonly EffectEscalation[] {
  const out: EffectEscalation[] = [];
  if (rankOf(MUTATION_RANK, observed.mutation) > rankOf(MUTATION_RANK, declared.mutation)) {
    out.push({ dimension: 'mutation', declared: declared.mutation, observed: observed.mutation });
  }
  if (rankOf(EXTERNALITY_RANK, observed.externality) > rankOf(EXTERNALITY_RANK, declared.externality)) {
    out.push({
      dimension: 'externality',
      declared: declared.externality,
      observed: observed.externality,
    });
  }
  if (rankOf(REVERSIBILITY_RANK, observed.reversibility) > rankOf(REVERSIBILITY_RANK, declared.reversibility)) {
    out.push({
      dimension: 'reversibility',
      declared: declared.reversibility,
      observed: observed.reversibility,
    });
  }
  for (const written of observed.writes) {
    if (!declared.writes.includes(written)) {
      out.push({ dimension: 'writes', declared: declared.writes.join(','), observed: written });
    }
  }
  for (const destination of observed.destinations) {
    if (!declared.destinations.includes(destination)) {
      out.push({
        dimension: 'destinations',
        declared: declared.destinations.join(','),
        observed: destination,
      });
    }
  }
  return out;
}

/** A receipt is acceptable only when it validates *and* declares no effect escalation. */
export function validateReceipt(receipt: unknown): readonly SchemaViolation[] {
  const violations = validate(ACTION_RECEIPT_SCHEMA, receipt);
  if (violations.length > 0) return violations;
  const typed = receipt as ActionReceipt;
  return effectEscalations(typed.declared_effects, typed.observed_effects).map((e) => ({
    path: `$.observed_effects.${e.dimension}`,
    keyword: 'effect_escalation',
    message: `observed "${e.observed}" exceeds declared "${e.declared}"`,
  }));
}
