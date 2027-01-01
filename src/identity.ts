// @ottili/contracts-core — actor chain, delegation and company context.
//
// Blueprint chapters 26–28. Two rules are enforced here rather than left to prose:
// an actor chain is only coherent when its delegation links actually connect the principal to
// the effective actor, and a company slug is never an authorization input.

import { IDENTITY_V1_SCHEMA } from './generated/schemas.js';
import type {
  Identity,
  IdentityActorRef,
  IdentityActorType,
  IdentityActorChain,
  IdentityCompanyContext,
  IdentityDelegation,
} from './generated/types.js';
import { validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Identity,
  IdentityActorChain,
  IdentityActorRef,
  IdentityActorType,
  IdentityCompanyContext,
  IdentityDelegation,
  IdentityProductScope,
} from './generated/types.js';

export function validateIdentity(value: unknown): readonly SchemaViolation[] {
  return validate(IDENTITY_V1_SCHEMA, value);
}

/**
 * Check that a delegation chain really links principal to effective actor.
 *
 * A schema can only say the chain is a list of well-formed links. Whether those links compose
 * is a semantic property, and an impersonation bug hides exactly in the gap between the two.
 */
export function isCoherentActorChain(chain: IdentityActorChain): boolean {
  const links = chain.delegation_chain;
  if (links.length === 0) {
    return chain.principal.actor_id === chain.effective.actor_id;
  }
  const first = links[0] as IdentityDelegation;
  if (first.delegator.actor_id !== chain.principal.actor_id) return false;
  for (let i = 1; i < links.length; i += 1) {
    const previous = links[i - 1] as IdentityDelegation;
    const current = links[i] as IdentityDelegation;
    if (previous.delegate.actor_id !== current.delegator.actor_id) return false;
  }
  const last = links[links.length - 1] as IdentityDelegation;
  return last.delegate.actor_id === chain.effective.actor_id;
}

/** Delegation is expired when `now` is outside any link's validity window. */
export function isExpiredDelegation(chain: IdentityActorChain, now: Date): boolean {
  return chain.delegation_chain.some(
    (link) =>
      Date.parse(link.expires_at) <= now.getTime() || Date.parse(link.granted_at) > now.getTime(),
  );
}

/**
 * The only supported way to obtain a company scope key.
 *
 * Chapter 27: caches, storage keys, job leases, event partitions, search documents, file
 * objects and metrics labels MUST include company scope. Taking the slug here would make the
 * key rename itself when a company is renamed — the slug is routing metadata, nothing else.
 */
const CANONICAL_COMPANY_ID = /^[a-z][a-z0-9]{1,15}_[0-9ABCDEFGHJKMNPQRSTVWXYZ]{16,32}$/;

export function companyScopeKey(company: IdentityCompanyContext, suffix: string): string {
  const companyId = company.company_id;
  if (companyId === null || companyId === undefined || !CANONICAL_COMPANY_ID.test(companyId)) {
    throw new Error('company scope requires a canonical company_id');
  }
  return `${companyId}:${suffix}`;
}

export function isActiveMember(company: IdentityCompanyContext): boolean {
  return company.membership_state === 'active';
}

/**
 * Whether an actor ref's audience is the one its actor type is allowed to present.
 *
 * Blueprint chapter 26: service accounts and Bimbos use separate audiences from interactive
 * users, so an interactive token can never be replayed as a service identity. The schema's
 * `audience` enum cannot express this cross-field rule, so it is enforced here instead of
 * left to prose — a `service_account` presenting an `ottili.interactive` audience is a forged
 * claim and fails closed.
 */
const AUDIENCE_FOR_TYPE: Readonly<Record<IdentityActorType, readonly string[]>> = {
  user: ['ottili.interactive'],
  service_account: ['ottili.service'],
  bimbo: ['ottili.bimbo'],
  system: ['ottili.system'],
  anonymous: ['ottili.public'],
};

export function isAudienceCoherent(actor: IdentityActorRef): boolean {
  const allowed = AUDIENCE_FOR_TYPE[actor.actor_type];
  return allowed !== undefined && allowed.includes(actor.audience);
}

/**
 * Whether the whole identity is safe to act on: it is schema-clean, its delegation chain really
 * connects principal to effective actor, and no principal/effective actor presents an audience
 * that does not belong to its actor type. This is the fail-closed gate an upstream should run
 * before honouring any permission derived from the identity.
 */
export function isCoherentIdentity(identity: Identity): boolean {
  if (!isCoherentActorChain(identity.actor_chain)) return false;
  return (
    isAudienceCoherent(identity.actor_chain.principal) &&
    isAudienceCoherent(identity.actor_chain.effective)
  );
}
