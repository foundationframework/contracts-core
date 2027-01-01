// @ottili/contracts-core — the auth domain contract surface.
//
// Blueprint chapter 26. This module exposes the schema, its named sub-schemas and the two
// predicates that are properties of the contract itself rather than of any implementation:
// which session statuses are absorbing, and whether a refresh presentation is still current.
// Everything that decides — rotation, replay handling, step-up binding — lives in
// `@ottili/identity`, because a contract package that decides is an authority in disguise.

import { AUTH_V2_SCHEMA } from './generated/schemas.js';
import type { AuthSessionState, AuthSessionStatus } from './generated/types.js';
import { validate, subSchema } from './validate.js';
import type { JsonSchema, SchemaViolation } from './validate.js';

export type {
  Auth,
  AuthAssuranceLevel,
  AuthAudience,
  AuthAuthorizationCallback,
  AuthAuthorizationRequest,
  AuthCookieBinding,
  AuthCredentialResetRequest,
  AuthDeviceConsentGrant,
  AuthGeneration,
  AuthReasonCode,
  AuthRefreshDecision,
  AuthRefreshPresentation,
  AuthServiceTokenGrant,
  AuthSessionState,
  AuthSessionStatus,
  AuthStepUpChallenge,
  AuthStepUpResumeRequest,
  AuthTerminalReason,
  AuthWorkloadIdentity,
} from './generated/types.js';

export const AUTH_WIRE_TAG = 'ottili.auth/v2' as const;

/**
 * The absorbing states.
 *
 * A session that reaches one of these never returns to `active`. Re-authentication mints a new
 * session with a new family; it does not revive the old one. `F/packages/foundation/auth/src/
 * session-machine.ts` had no such rule — its `REFRESH_SUCCEEDED` and `AUTHENTICATED` cases set
 * `authenticated` unconditionally, so a refresh resolving after a revocation resurrected it.
 */
const TERMINAL: ReadonlySet<AuthSessionStatus> = new Set<AuthSessionStatus>([
  'expired',
  'revoked',
  'signed_out',
]);

export function isTerminalSessionStatus(status: AuthSessionStatus): boolean {
  return TERMINAL.has(status);
}

export function isTerminalSession(session: AuthSessionState): boolean {
  return isTerminalSessionStatus(session.status);
}

/**
 * Whether a credential minted at `presentedGeneration` is still the current one.
 *
 * This is the whole stale-refresh rule in one comparison, and it is deliberately an equality
 * rather than a `<=`: a credential from a *newer* generation than the server knows about is
 * just as wrong as an old one, and treating it as acceptable would let a rolled-back replica
 * mint from the future.
 */
export function isCurrentGeneration(
  session: AuthSessionState,
  presentedGeneration: number,
): boolean {
  return session.generation === presentedGeneration;
}

export function authSubSchema(name: string): JsonSchema {
  return subSchema(AUTH_V2_SCHEMA as JsonSchema, name);
}

export function validateAuth(value: unknown): readonly SchemaViolation[] {
  return validate(AUTH_V2_SCHEMA as JsonSchema, value);
}

export function validateSessionState(value: unknown): readonly SchemaViolation[] {
  return validate(authSubSchema('sessionState'), value);
}

export function validateCookieBinding(value: unknown): readonly SchemaViolation[] {
  return validate(authSubSchema('cookieBinding'), value);
}

export function validateStepUpChallenge(value: unknown): readonly SchemaViolation[] {
  return validate(authSubSchema('stepUpChallenge'), value);
}

export function validateServiceTokenGrant(value: unknown): readonly SchemaViolation[] {
  return validate(authSubSchema('serviceTokenGrant'), value);
}
