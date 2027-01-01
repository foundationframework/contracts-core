// @ottili/contracts-core — the shared security runtime's contract surface.
//
// Blueprint chapter 62. What lives here is what a boundary decision *is*, not how any service
// makes one: the grammar of a secret reference, the closed reason vocabulary an egress decision
// draws from, and the predicates that make "deny by default" a checkable property rather than a
// slogan. Registration of a workload belongs to `contract://platform/auth/v2` and is
// deliberately absent — a second definition here would be a second authority over one fact.

import { SECURITY_V2_SCHEMA } from './generated/schemas.js';
import type {
  SecurityAbuseControl,
  SecurityEgressDecision,
  SecurityEgressRule,
  SecuritySecretRecord,
  SecuritySecurityException,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';

export type {
  Security,
  SecurityAbuseControl,
  SecurityArtifactVerification,
  SecurityEgressDecision,
  SecurityEgressRule,
  SecuritySecretAccessReceipt,
  SecuritySecretRecord,
  SecuritySecretRef,
  SecuritySecurityException,
  SecuritySecurityRuntime,
  SecurityThreatModel,
  SecurityTrustBoundary,
  SecurityVulnerabilityFinding,
  SecurityWorkloadAttestation,
} from './generated/types.js';

export const SECURITY_WIRE_TAG = 'ottili.security/v2' as const;

export const SECRET_RECORD_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'secretRecord');
export const SECRET_ACCESS_RECEIPT_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'secretAccessReceipt');
export const WORKLOAD_ATTESTATION_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'workloadAttestation');
export const TRUST_BOUNDARY_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'trustBoundary');
export const EGRESS_RULE_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'egressRule');
export const EGRESS_DECISION_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'egressDecision');
export const ABUSE_CONTROL_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'abuseControl');
export const ARTIFACT_VERIFICATION_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'artifactVerification');
export const THREAT_MODEL_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'threatModel');
export const SECURITY_EXCEPTION_SCHEMA = subSchema(SECURITY_V2_SCHEMA, 'securityException');

export function validateSecurityRuntime(value: unknown): readonly SchemaViolation[] {
  return validate(SECURITY_V2_SCHEMA, value);
}

const SECRET_REF =
  /^ottili-secret:\/\/([a-z][a-z0-9-]{1,31})\/(platform|company|product|environment)\/([a-z][a-z0-9_-]{1,63})#v(\d+)$/u;

export interface ParsedSecretRef {
  readonly provider: string;
  readonly scope: 'platform' | 'company' | 'product' | 'environment';
  readonly name: string;
  readonly version: number;
}

/** Split a secret reference, or `null`. Never throws: a malformed reference is data, not a bug. */
export function parseSecretRef(ref: string): ParsedSecretRef | null {
  const m = SECRET_REF.exec(ref);
  if (!m) return null;
  return {
    provider: m[1] as string,
    scope: m[2] as ParsedSecretRef['scope'],
    name: m[3] as string,
    version: Number(m[4]),
  };
}

/**
 * Whether two references name the same secret at different versions.
 *
 * A rotation produces a new reference, and an overlap window means both are briefly valid. A
 * verifier that compares whole strings sees two unrelated secrets and fails every request made
 * with the older one — which is what an overlap window exists to prevent.
 */
export function sameSecret(a: string, b: string): boolean {
  const left = parseSecretRef(a);
  const right = parseSecretRef(b);
  if (!left || !right) return false;
  return left.provider === right.provider && left.scope === right.scope && left.name === right.name;
}

export type SecretUsability =
  | 'usable'
  | 'usable_within_overlap'
  | 'revoked'
  | 'expired'
  | 'rotation_overdue';

/**
 * Whether a stored secret may be handed out now.
 *
 * `revoked` is distinguished from an unknown reference by the caller, not here — but the reason
 * this function never collapses `revoked` into a generic failure is the same: a revoked secret
 * must not invite a retry, and "not found" does.
 */
export function secretUsability(record: SecuritySecretRecord, now: Date): SecretUsability {
  if (record.state === 'revoked') return 'revoked';
  if (record.state === 'expired') return 'expired';
  if (record.state === 'rotating') return 'usable_within_overlap';
  if (record.rotation.state === 'overdue') return 'rotation_overdue';
  const last = record.rotation.last_rotated_at;
  if (last !== null) {
    const due = Date.parse(last) + record.rotation.interval_days * 86_400_000;
    if (now.getTime() > due) return 'rotation_overdue';
  }
  return 'usable';
}

/** Addresses no outbound request may reach, whatever name resolved to them. */
export interface AddressVerdict {
  readonly allowed: boolean;
  readonly reason: SecurityEgressDecision['reason_code'];
}

/**
 * Classify one resolved IP address.
 *
 * The check is on the *address*, not on the hostname, and every private range is enumerated
 * including the ones a name-based check never reaches: IPv4-mapped IPv6, the unspecified
 * address, carrier-grade NAT and 0.0.0.0/8. A resolver that only rejects literal `127.0.0.1`
 * is defeated by a hostname whose A record is `127.0.0.1`, which is the entire technique.
 */
export function classifyAddress(address: string): AddressVerdict {
  const value = address
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/gu, '');
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/u.exec(value);
  if (mapped?.[1] !== undefined) return classifyAddress(mapped[1]);

  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/u.exec(value);
  if (v4) {
    const octets = v4.slice(1, 5).map(Number);
    if (octets.some((o) => o > 255)) return { allowed: false, reason: 'dns_resolution_failed' };
    const [a, b] = octets as [number, number, number, number];
    if (a === 0) return { allowed: false, reason: 'unspecified_address' };
    if (a === 127) return { allowed: false, reason: 'loopback_address' };
    if (a === 169 && b === 254) {
      // 169.254.169.254 is the cloud metadata address; the rest of the range is link-local.
      // They are reported separately because a metadata hit is an attack signature and a
      // link-local hit is usually a misconfiguration.
      return {
        allowed: false,
        reason: value === '169.254.169.254' ? 'metadata_endpoint' : 'link_local_address',
      };
    }
    if (a === 10) return { allowed: false, reason: 'private_address' };
    if (a === 172 && b >= 16 && b <= 31) return { allowed: false, reason: 'private_address' };
    if (a === 192 && b === 168) return { allowed: false, reason: 'private_address' };
    if (a === 100 && b >= 64 && b <= 127) return { allowed: false, reason: 'private_address' };
    if (a >= 224) return { allowed: false, reason: 'private_address' };
    return { allowed: true, reason: 'allowed' };
  }

  // IPv6 is decided on the expanded address, never on its spelling. The textual checks this
  // replaced let `::ffff:7f00:1` through as "allowed" -- and that is exactly how the WHATWG URL
  // parser serialises `[::ffff:127.0.0.1]`, and how a resolver may answer an AAAA query -- as well
  // as the expanded loopback `0:0:0:0:0:0:0:1` (SEC-009 follow-up, 2026-11-09).
  const groups = expandIPv6(value);
  if (groups === null) return { allowed: false, reason: 'dns_resolution_failed' };
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups as [number, number, number, number, number, number, number, number];
  const embedded = (hi: number, lo: number): string =>
    `${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`;
  const zeroPrefix = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0;
  if (zeroPrefix && g5 === 0 && g6 === 0 && g7 === 0) return { allowed: false, reason: 'unspecified_address' };
  if (zeroPrefix && g5 === 0 && g6 === 0 && g7 === 1) return { allowed: false, reason: 'loopback_address' };
  // IPv4-mapped (::ffff:a.b.c.d) and IPv4-compatible (::a.b.c.d): the IPv4 rules decide.
  if (zeroPrefix && (g5 === 0xffff || g5 === 0)) return classifyAddress(embedded(g6, g7));
  // NAT64 (64:ff9b::/96) carries an IPv4 destination in its last 32 bits.
  if (g0 === 0x64 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return classifyAddress(embedded(g6, g7));
  }
  // 6to4 (2002::/16) carries an IPv4 address in bits 16..48.
  if (g0 === 0x2002) return classifyAddress(embedded(g1, g2));
  if ((g0 & 0xffc0) === 0xfe80) return { allowed: false, reason: 'link_local_address' };
  if ((g0 & 0xfe00) === 0xfc00) return { allowed: false, reason: 'unique_local_address' };
  if ((g0 & 0xff00) === 0xff00) return { allowed: false, reason: 'private_address' };
  return { allowed: true, reason: 'allowed' };
}

/** Eight 16-bit groups of an IPv6 address (dotted IPv4 tail allowed), or null when it is not one. */
function expandIPv6(value: string): number[] | null {
  if (!/^[0-9a-f:.]+$/u.test(value) || !value.includes(':')) return null;
  let text = value;
  const tail = /:(\d{1,3}(?:\.\d{1,3}){3})$/u.exec(text);
  if (tail?.[1] !== undefined) {
    const octets = tail[1].split('.').map(Number);
    if (octets.some((o) => o > 255)) return null;
    const [a, b, c, d] = octets as [number, number, number, number];
    text = `${text.slice(0, tail.index)}:${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }
  const halves = text.split('::');
  if (halves.length > 2) return null;
  const parse = (part: string): number[] | null => {
    if (part === '') return [];
    const out: number[] = [];
    for (const group of part.split(':')) {
      if (!/^[0-9a-f]{1,4}$/u.test(group)) return null;
      out.push(Number.parseInt(group, 16));
    }
    return out;
  };
  const head = parse(halves[0] ?? '');
  const rest = halves.length === 2 ? parse(halves[1] ?? '') : [];
  if (head === null || rest === null) return null;
  if (halves.length === 1) return head.length === 8 ? head : null;
  const missing = 8 - head.length - rest.length;
  if (missing < 1) return null;
  return [...head, ...new Array<number>(missing).fill(0), ...rest];
}

/**
 * Whether an allowlist rule covers a host.
 *
 * Exact, or a single leading label under `*.`. Never a suffix comparison: `evilcorp.com`
 * ends with `corp.com`, and an allowlist implemented with `endsWith` has approved it.
 */
export function hostMatches(rule: SecurityEgressRule, host: string): boolean {
  const candidate = host.trim().toLowerCase().replace(/\.$/u, '');
  if (rule.host.startsWith('*.')) {
    const suffix = rule.host.slice(2);
    if (candidate === suffix) return false;
    if (!candidate.endsWith(`.${suffix}`)) return false;
    return !candidate.slice(0, candidate.length - suffix.length - 1).includes('.');
  }
  return candidate === rule.host;
}

/**
 * Chapter 62: abuse and rate limits fail closed for sensitive mutations.
 *
 * A limiter that lets everything through when its storage is unavailable is not a limiter, and
 * the one place that is always true is a sensitive mutation or an authentication attempt.
 */
export function abuseControlViolations(control: SecurityAbuseControl): readonly string[] {
  const out: string[] = [];
  const sensitive =
    control.sensitivity === 'sensitive_mutation' || control.sensitivity === 'authentication';
  if (sensitive && control.on_backend_unavailable === 'allow') {
    out.push(`${control.id}: fails open on backend unavailability for a ${control.sensitivity}`);
  }
  if (sensitive && control.on_exceeded === 'queue') {
    out.push(`${control.id}: queues a ${control.sensitivity} instead of denying it`);
  }
  if (!control.key_dimensions.includes('company') && control.sensitivity !== 'public') {
    out.push(
      `${control.id}: is not keyed on the company, so one tenant can exhaust another's budget`,
    );
  }
  return out;
}

/**
 * Whether a security exception is in force at `now`.
 *
 * Expiry is checked here rather than by the reader, so a gate cannot forget: an exception whose
 * `expires_at` has passed is simply not in force, and the finding it covered reappears.
 */
export function exceptionInForce(exception: SecuritySecurityException, now: Date): boolean {
  return (
    Date.parse(exception.granted_at) <= now.getTime() &&
    now.getTime() < Date.parse(exception.expires_at)
  );
}
