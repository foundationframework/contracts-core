// @ottili/contracts-core — the flows contract surface.
//
// Blueprint chapters 37 and 38. The two things that have to be right before a flow ever runs are
// here: whether the graph is valid, and whether a state transition is legal. Both are pure. The
// engine schedules and persists; it does not get to decide that a broken graph is fine because
// it looked reasonable in the editor.

import { FLOWS_V2_SCHEMA } from './generated/schemas.js';
import type {
  FlowsConnection,
  FlowsFlowDefinition,
  FlowsFlowRun,
  FlowsNodeDefinition,
  FlowsNodeTypeRegistration,
  FlowsPortType,
  FlowsRunState,
  FlowsValidationFinding,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';
import { credentialShapedStrings, isCredentialName } from './integrations.js';

export type {
  Flows,
  FlowsCompensation,
  FlowsConnection,
  FlowsFlowDefinition,
  FlowsFlowRun,
  FlowsNodeDefinition,
  FlowsNodeKind,
  FlowsNodeRun,
  FlowsNodeRunState,
  FlowsNodeTypeRegistration,
  FlowsPort,
  FlowsPortType,
  FlowsRetryPolicy,
  FlowsRunState,
  FlowsSchedule,
  FlowsValidationFinding,
} from './generated/types.js';

export const FLOWS_WIRE_TAG = 'ottili.flows/v2' as const;

export const FLOW_DEFINITION_SCHEMA = subSchema(FLOWS_V2_SCHEMA, 'flowDefinition');
export const FLOW_RUN_SCHEMA = subSchema(FLOWS_V2_SCHEMA, 'flowRun');
export const NODE_TYPE_REGISTRATION_SCHEMA = subSchema(FLOWS_V2_SCHEMA, 'nodeTypeRegistration');
export const NODE_DEFINITION_SCHEMA = subSchema(FLOWS_V2_SCHEMA, 'nodeDefinition');

export function validateFlowDefinition(value: unknown): readonly SchemaViolation[] {
  return validate(FLOWS_V2_SCHEMA, { schema_version: FLOWS_WIRE_TAG, definition: value });
}

export function validateFlowRun(value: unknown): readonly SchemaViolation[] {
  return validate(FLOW_RUN_SCHEMA, value);
}

/**
 * Whether two ports may be connected.
 *
 * `json` widens in one direction only. A typed output may feed a `json` input — information is
 * kept — but a `json` output feeding a typed input is a claim the engine cannot check, and
 * allowing it is how a flow loses its typing three nodes from the trigger and fails at the
 * fourth with an error about a string that should have been a number.
 */
export function portsCompatible(from: FlowsPortType, to: FlowsPortType): boolean {
  if (from === to) return true;
  if (to === 'json') return true;
  if (from === 'integer' && to === 'number') return true;
  return false;
}

/**
 * Everything wrong with a definition, as findings rather than a thrown error.
 *
 * All of them, not the first: an author fixing one problem at a time through six publish
 * attempts is how a validation gate teaches people to distrust it.
 */
export function definitionFindings(
  definition: FlowsFlowDefinition,
  registry: ReadonlyMap<string, FlowsNodeTypeRegistration>,
): readonly FlowsValidationFinding[] {
  const out: FlowsValidationFinding[] = [];
  const finding = (
    code: FlowsValidationFinding['code'],
    detail: string,
    nodeKey: string | null = null,
    portName: string | null = null,
  ): void => {
    out.push(Object.freeze({ code, node_key: nodeKey, port_name: portName, detail }));
  };

  const byKey = new Map<string, FlowsNodeDefinition>();
  for (const node of definition.nodes) byKey.set(node.key, node);

  const triggers = definition.nodes.filter((n) => n.kind === 'trigger');
  if (triggers.length === 0) finding('no_trigger', 'a flow needs exactly one trigger and has none');
  if (triggers.length > 1) {
    finding('multiple_triggers', `a flow needs exactly one trigger and has ${triggers.length}`);
  }

  for (const node of definition.nodes) {
    const registration = registry.get(node.type_id);
    if (registration === undefined) {
      finding('unknown_node_type', `no node type ${node.type_id} is registered`, node.key);
      continue;
    }
    // A node instance may not widen the port shape its type declared. It may only wire what the
    // registration named, so a product cannot grow a port by editing a stored flow.
    for (const port of node.inputs) {
      if (!registration.inputs.some((p) => p.name === port.name && p.type === port.type)) {
        finding(
          'port_missing',
          `input ${port.name} is not declared by ${node.type_id}`,
          node.key,
          port.name,
        );
      }
    }
    for (const port of node.outputs) {
      if (!registration.outputs.some((p) => p.name === port.name && p.type === port.type)) {
        finding(
          'port_missing',
          `output ${port.name} is not declared by ${node.type_id}`,
          node.key,
          port.name,
        );
      }
    }

    const provider = registration.requires_connection_provider ?? null;
    const connectionRef = node.connection_ref ?? null;
    if (provider !== null && connectionRef === null) {
      finding(
        'connection_provider_mismatch',
        `${node.type_id} needs a ${provider} connection and the node names none`,
        node.key,
      );
    }

    // Credentials in configuration are the specific defect this contract exists to stop, so the
    // check is on the stored bytes rather than on a reviewer noticing — and it is two checks,
    // because a name is honest when a value is opaque and a value is honest when a name is not.
    for (const entry of node.config ?? []) {
      if (isCredentialName(entry.name)) {
        finding(
          'credential_in_config',
          `config ${entry.name} names a credential; use connection_ref`,
          node.key,
          null,
        );
      }
    }
    const leaked = credentialShapedStrings((node.config ?? []) as unknown as JsonValue);
    for (const path of leaked) {
      finding(
        'credential_in_config',
        `${path} looks like a credential; use connection_ref`,
        node.key,
      );
    }

    if (registration.compensation.strategy !== 'none' && node.compensation.strategy === 'none') {
      finding(
        'compensation_undeclared',
        `${node.type_id} declares ${registration.compensation.strategy} compensation and the node declares none`,
        node.key,
      );
    }
  }

  for (const connection of definition.connections) {
    const from = byKey.get(connection.from_node);
    const to = byKey.get(connection.to_node);
    if (from === undefined) {
      finding('unknown_node_reference', `connection from unknown node ${connection.from_node}`);
      continue;
    }
    if (to === undefined) {
      finding('unknown_node_reference', `connection to unknown node ${connection.to_node}`);
      continue;
    }
    const output = from.outputs.find((p) => p.name === connection.from_port);
    const input = to.inputs.find((p) => p.name === connection.to_port);
    if (output === undefined) {
      finding(
        'port_missing',
        `${from.key} has no output ${connection.from_port}`,
        from.key,
        connection.from_port,
      );
      continue;
    }
    if (input === undefined) {
      finding(
        'port_missing',
        `${to.key} has no input ${connection.to_port}`,
        to.key,
        connection.to_port,
      );
      continue;
    }
    if (!portsCompatible(output.type, input.type)) {
      finding(
        'port_type_mismatch',
        `${from.key}.${output.name} is ${output.type} and ${to.key}.${input.name} is ${input.type}`,
        to.key,
        input.name,
      );
    }
  }

  const connectedInputs = new Set(definition.connections.map((c) => `${c.to_node}.${c.to_port}`));
  for (const node of definition.nodes) {
    if (node.kind === 'trigger') continue;
    for (const port of node.inputs) {
      if (!port.required) continue;
      if (connectedInputs.has(`${node.key}.${port.name}`)) continue;
      const configured = (node.config ?? []).some((c) => c.name === port.name);
      if (!configured) {
        finding(
          'required_input_unconnected',
          `${node.key}.${port.name} is required and unconnected`,
          node.key,
          port.name,
        );
      }
    }
  }

  if (hasCycle(definition.nodes, definition.connections)) {
    finding('cycle_detected', 'the graph contains a cycle; loops are a node kind, not a back edge');
  }

  const schedule = definition.schedule;
  if (schedule.kind === 'cron' && (schedule.cron === null || schedule.timezone === null)) {
    finding('schedule_invalid', 'a cron schedule needs both an expression and a time zone');
  }
  if (
    schedule.kind === 'interval' &&
    (schedule.interval_seconds === null || schedule.interval_seconds === undefined)
  ) {
    finding('schedule_invalid', 'an interval schedule needs an interval');
  }
  if (
    schedule.kind === 'event' &&
    (schedule.event_type === null || schedule.event_type === undefined)
  ) {
    finding('schedule_invalid', 'an event schedule needs an event type');
  }

  return Object.freeze(out);
}

function hasCycle(
  nodes: readonly FlowsNodeDefinition[],
  connections: readonly FlowsConnection[],
): boolean {
  const edges = new Map<string, string[]>();
  for (const node of nodes) edges.set(node.key, []);
  for (const connection of connections) {
    const list = edges.get(connection.from_node);
    if (list !== undefined) list.push(connection.to_node);
  }
  const state = new Map<string, 0 | 1 | 2>();
  const visit = (key: string): boolean => {
    const seen = state.get(key) ?? 0;
    if (seen === 1) return true;
    if (seen === 2) return false;
    state.set(key, 1);
    for (const next of edges.get(key) ?? []) {
      if (visit(next)) return true;
    }
    state.set(key, 2);
    return false;
  };
  return nodes.some((node) => visit(node.key));
}

/** The digest a published version is identified by. Publishing identical content is idempotent. */
export function definitionDigest(
  definition: Omit<FlowsFlowDefinition, 'content_digest' | 'revision' | 'published_at'>,
): string {
  return canonicalDigest({
    flow_id: definition.flow_id,
    version: definition.version,
    company_id: definition.company_id,
    name: definition.name,
    nodes: definition.nodes as unknown as JsonValue,
    connections: definition.connections as unknown as JsonValue,
    schedule: definition.schedule as unknown as JsonValue,
  } as unknown as JsonValue);
}

/**
 * The legal run transitions.
 *
 * Written as data rather than as a switch so the test can assert the whole table and so an
 * illegal transition is a lookup miss instead of a fallthrough that silently succeeds.
 */
const RUN_TRANSITIONS: Readonly<Record<FlowsRunState, readonly FlowsRunState[]>> = Object.freeze({
  pending: Object.freeze(['running', 'cancelled'] as const),
  running: Object.freeze([
    'waiting',
    'suspended',
    'succeeded',
    'failed',
    'cancelled',
    'timed_out',
    'compensating',
  ] as const),
  waiting: Object.freeze(['running', 'cancelled', 'timed_out'] as const),
  suspended: Object.freeze(['running', 'cancelled', 'failed', 'timed_out'] as const),
  compensating: Object.freeze(['failed', 'cancelled'] as const),
  succeeded: Object.freeze([] as const),
  failed: Object.freeze([] as const),
  cancelled: Object.freeze([] as const),
  timed_out: Object.freeze([] as const),
}) as Readonly<Record<FlowsRunState, readonly FlowsRunState[]>>;

export function canTransition(from: FlowsRunState, to: FlowsRunState): boolean {
  return (RUN_TRANSITIONS[from] ?? []).includes(to);
}

export function isTerminal(state: FlowsRunState): boolean {
  return (RUN_TRANSITIONS[state] ?? []).length === 0;
}

/**
 * The nodes a rollback has to undo, newest first, and whether the plan is complete.
 *
 * `complete` false means at least one finished step declares no compensation. The engine reports
 * that rather than quietly skipping it: a partial rollback described as a rollback is how an
 * operator concludes a failed run left nothing behind when it charged a card.
 */
export function compensationPlan(
  run: FlowsFlowRun,
  definition: FlowsFlowDefinition,
): {
  readonly nodes: readonly string[];
  readonly complete: boolean;
} {
  const byKey = new Map(definition.nodes.map((n) => [n.key, n]));
  const done = run.node_runs.filter((n) => n.state === 'succeeded');
  const ordered = [...done].sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at));
  const nodes: string[] = [];
  let complete = true;
  for (const nodeRun of ordered) {
    const node = byKey.get(nodeRun.node_key);
    if (node === undefined) continue;
    if (node.compensation.strategy === 'none') {
      complete = false;
      continue;
    }
    nodes.push(node.key);
  }
  return Object.freeze({ nodes: Object.freeze(nodes), complete });
}
