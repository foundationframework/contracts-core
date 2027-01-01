// @ottili/contracts-core — the connector manifest contract surface (blueprint §13.5, §13.8).
//
// A connector cannot register without a valid manifest: the manifest *is* the domain mapping
// (§13.1) — how this external system's objects and actions map to canonical ones — and a mapping
// nobody can read is a mapping nobody can contract-test (PAT-INT-07). What is not here: any
// credential, any host, any connection. The provider profile carries the endpoints; the vault
// carries the secret; this file carries only the mapping and the maturity ladder it has proven.
//
// The generated `Connector` type is the mechanical projection of the canonical schema. This
// module adds the runtime validators and the two predicates the registry and the contract test
// need: does this manifest declare the capability, and does this maturity cover it?

import { CONNECTOR_V1_SCHEMA } from './generated/schemas.js';
import type { Connector, ConnectorCapabilities } from './generated/types.js';
import { validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type { Connector, ConnectorCapabilities, ConnectorWebhooks } from './generated/types.js';

export const CONNECTOR_WIRE_TAG = 'ottili.connector/v1' as const;

/** The five operations a REST-shaped connector may declare (§13.8). */
export type ConnectorOperation = 'list' | 'read' | 'create' | 'update' | 'delete';

/** The capability set §13.5 keys to the maturity ladder. */
export type ConnectorCapability =
  | 'read'
  | 'write'
  | 'delta'
  | 'webhooks'
  | 'reconciliation'
  | 'compensation';

/** The manifest schema itself — the root *is* the manifest, unlike binding's envelope. */
export const CONNECTOR_SCHEMA = CONNECTOR_V1_SCHEMA;

/** The whole manifest, validated against the canonical schema. */
export function validateConnectorManifest(value: unknown): readonly SchemaViolation[] {
  return validate(CONNECTOR_V1_SCHEMA, value);
}

/**
 * Whether a declared maturity covers a capability (§13.5, the same ladder `binding.ts` publishes).
 *
 * Listed here as well rather than imported across two hand-written modules for one reason: this
 * file is the one a *connector author* reads, and a connector author should not have to know that
 * bindings exist in order to learn that maturity 2 is where delta arrives. The two are kept in
 * step by a test (`tests/integrations/binding-router.test.mjs` pins the binding side; this side
 * is pinned by the connector contract test), and a divergence would fail one of the two.
 */
export function maturityCoversCapability(
  maturity: 0 | 1 | 2 | 3,
  capability: ConnectorCapability,
): boolean {
  switch (capability) {
    case 'read':
      return maturity >= 0;
    case 'write':
      return maturity >= 1;
    case 'delta':
    case 'webhooks':
      return maturity >= 2;
    case 'reconciliation':
    case 'compensation':
      return maturity >= 3;
    default:
      return false;
  }
}

/**
 * Whether the manifest declares a capability the maturity then promises.
 *
 * The registry refuses the inverse at registration: a manifest claiming `delta: true` at
 * maturity 1 would be a connector whose contract test cannot pass its own declaration — the
 * capability exists on paper and preflight would route a delta sync to a handler that has never
 * proven one. This predicate is what `provider.register` (and the contract test) call.
 */
export function manifestConsistentWithMaturity(manifest: {
  readonly maturity: 0 | 1 | 2 | 3;
  readonly capabilities: ConnectorCapabilities;
}): readonly string[] {
  const problems: string[] = [];
  const { maturity, capabilities } = manifest;
  if (capabilities.delta === true && !maturityCoversCapability(maturity, 'delta')) {
    problems.push('capabilities.delta requires maturity >= 2');
  }
  if (capabilities.webhooks === true && !maturityCoversCapability(maturity, 'webhooks')) {
    problems.push('capabilities.webhooks requires maturity >= 2');
  }
  if (capabilities.reconciliation === true && !maturityCoversCapability(maturity, 'reconciliation')) {
    problems.push('capabilities.reconciliation requires maturity >= 3');
  }
  if (capabilities.compensation === true && !maturityCoversCapability(maturity, 'compensation')) {
    problems.push('capabilities.compensation requires maturity >= 3');
  }
  if (maturity >= 1 && !capabilities.operations.includes('read')) {
    problems.push('maturity >= 1 requires capabilities.operations to include "read"');
  }
  if (maturity >= 1 && !capabilities.operations.some((op) => op !== 'read' && op !== 'list')) {
    problems.push('maturity >= 1 requires a write operation (create, update or delete)');
  }
  return problems;
}

/**
 * Whether a preflight may run `capability` against this connector (§13.5, §8.4).
 *
 * Returns `null` when covered, or the refusal reason `unsupported_by_provider` when not — the
 * one error class that degrades to a human task instead of failing the action. A connector at
 * maturity 1 asked for a delta is not broken; it has declared exactly what it is, and the
 * answer is the declaration.
 */
export function capabilityRefusal(
  manifest: Pick<Connector, 'maturity' | 'capabilities'>,
  capability: ConnectorCapability,
): 'unsupported_by_provider' | null {
  const maturity = manifest.maturity;
  if (maturityCoversCapability(maturity, capability)) return null;
  return 'unsupported_by_provider';
}