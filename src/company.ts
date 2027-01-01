// @ottili/contracts-core — the company domain contract surface.
//
// Blueprint chapters 27 and 63. The one predicate worth putting in the contract package is that
// a company slug is never an authorization input; everything else about membership and operator
// context is a decision and belongs to `@ottili/identity` and `services/company`.

import { COMPANY_V2_SCHEMA } from './generated/schemas.js';
import type { CompanyMembershipRecord, CompanyOperatorContext } from './generated/types.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  Company,
  CompanyCompanyRecord,
  CompanyCompanySwitch,
  CompanyDelegationGrant,
  CompanyInvitation,
  CompanyMembershipRecord,
  CompanyMembershipState,
  CompanyOperatorContext,
  CompanyReasonCode,
  CompanyRoleAssignment,
  CompanyRoleName,
  CompanyScopedWorkTicket,
} from './generated/types.js';

export const COMPANY_WIRE_TAG = 'ottili.company/v2' as const;

/** Only an active membership carries authority. `invited` is not yet a member. */
export function isActiveMembership(membership: CompanyMembershipRecord): boolean {
  return membership.state === 'active';
}

/**
 * Whether an operator context is usable at `now`.
 *
 * Closed contexts and expired ones are equally unusable. A context is never "still fine because
 * the work started while it was valid": chapter 63 requires the window to bound the access, not
 * the intent.
 */
export function isOperatorContextActive(context: CompanyOperatorContext, now: Date): boolean {
  if (context.closed_at !== null) return false;
  const granted = Date.parse(context.granted_at);
  const expires = Date.parse(context.expires_at);
  if (Number.isNaN(granted) || Number.isNaN(expires)) return false;
  const t = now.getTime();
  return granted <= t && t < expires;
}

export function companySubSchema(name: string): JsonSchema {
  return subSchema(COMPANY_V2_SCHEMA as JsonSchema, name);
}

export function validateCompany(value: unknown): readonly SchemaViolation[] {
  return validate(COMPANY_V2_SCHEMA as JsonSchema, value);
}

export function validateMembership(value: unknown): readonly SchemaViolation[] {
  return validate(companySubSchema('membershipRecord'), value);
}

export function validateOperatorContext(value: unknown): readonly SchemaViolation[] {
  return validate(companySubSchema('operatorContext'), value);
}
