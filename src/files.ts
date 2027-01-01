// @ottili/contracts-core — the files contract surface.
//
// Blueprint chapters 30 and 43. The predicates here are the ones that decide whether bytes may
// be accepted, served or removed. None of them touch an object store: a store is a port, and a
// contract that knew how to read from S3 would be a contract that cannot be satisfied by a
// filesystem.

import { FILES_V2_SCHEMA } from './generated/schemas.js';
import type {
  FilesAclGrant,
  FilesDownloadGrant,
  FilesFileRecord,
  FilesFileVersion,
  FilesContribution,
  FilesUploadSession,
} from './generated/types.js';
import { subSchema, validate } from './validate.js';
import type { SchemaViolation } from './validate.js';
import { canonicalDigest } from './canonical.js';
import type { JsonValue } from './canonical.js';

export type {
  Files,
  FilesAclGrant,
  FilesAclSubject,
  FilesContribution,
  FilesDownloadGrant,
  FilesFileRecord,
  FilesFileState,
  FilesFileVersion,
  FilesMediaType,
  FilesObjectRef,
  FilesPreview,
  FilesRelation,
  FilesRetention,
  FilesScanResult,
  FilesScanState,
  FilesUploadSession,
  FilesUploadState,
} from './generated/types.js';

export const FILES_WIRE_TAG = 'ottili.files/v2' as const;

export const FILE_RECORD_SCHEMA = subSchema(FILES_V2_SCHEMA, 'fileRecord');
export const FILE_VERSION_SCHEMA = subSchema(FILES_V2_SCHEMA, 'fileVersion');
export const UPLOAD_SESSION_SCHEMA = subSchema(FILES_V2_SCHEMA, 'uploadSession');
export const ACL_GRANT_SCHEMA = subSchema(FILES_V2_SCHEMA, 'aclGrant');
export const DOWNLOAD_GRANT_SCHEMA = subSchema(FILES_V2_SCHEMA, 'downloadGrant');
export const CONTRIBUTION_SCHEMA = subSchema(FILES_V2_SCHEMA, 'contribution');
export const OBJECT_REF_SCHEMA = subSchema(FILES_V2_SCHEMA, 'objectRef');

export function validateFile(value: unknown): readonly SchemaViolation[] {
  return validate(FILES_V2_SCHEMA, { schema_version: FILES_WIRE_TAG, file: value });
}

export function validateUploadSession(value: unknown): readonly SchemaViolation[] {
  return validate(UPLOAD_SESSION_SCHEMA, value);
}

export function validateDownloadGrant(value: unknown): readonly SchemaViolation[] {
  return validate(DOWNLOAD_GRANT_SCHEMA, value);
}

/**
 * Whether a version's bytes may be served.
 *
 * `pending` is not `clean`. A file that has been uploaded and not yet scanned is exactly as
 * unknown as one that failed to scan, and the frozen implementation served both — it checked
 * `scan_state != 'infected'`, which reads as caution and is the opposite of it.
 */
export function isServable(version: FilesFileVersion): boolean {
  return version.scan.state === 'clean' || version.scan.state === 'skipped';
}

export type CompletionRejection =
  | 'digest_mismatch'
  | 'size_mismatch'
  | 'media_type_mismatch'
  | 'session_not_open'
  | 'session_expired';

/**
 * Whether a completion may create a version, or which of the three declarations it broke.
 *
 * The digest and the size are always compared. The media type is compared against what the *server*
 * sniffed, but only where a product restricts what may be attached (`mediaTypeMustMatch`): there
 * the declaration is the contract. Everywhere else the declared type is a browser's guess, and a
 * guess never fails an upload; the stored type is the sniffed one.
 */
export function completionRejection(input: {
  readonly session: FilesUploadSession;
  readonly observedDigest: string;
  readonly observedByteSize: number;
  readonly sniffedMediaType: string;
  readonly declaredDigest: string;
  readonly now: Date;
  readonly mediaTypeMustMatch?: boolean;
}): CompletionRejection | null {
  if (input.session.state !== 'initiated' && input.session.state !== 'uploading') {
    return 'session_not_open';
  }
  if (Date.parse(input.session.expires_at) <= input.now.getTime()) return 'session_expired';
  if (input.observedDigest !== input.declaredDigest) return 'digest_mismatch';
  if (input.observedByteSize !== input.session.declared_byte_size) return 'size_mismatch';
  if (
    input.mediaTypeMustMatch === true &&
    input.sniffedMediaType !== input.session.declared_media_type
  ) {
    return 'media_type_mismatch';
  }
  return null;
}

/**
 * Whether a grant redeemed now is still good for these bytes.
 *
 * The version is compared as well as the clock. A grant issued for version 3 that still works
 * after version 4 is uploaded is a grant for "the current file", which is not what the person
 * who shared the link agreed to.
 */
export type GrantRejection =
  | 'expired'
  | 'already_redeemed'
  | 'wrong_subject'
  | 'wrong_version'
  | 'wrong_company'
  | 'digest_changed';

export function grantRejection(input: {
  readonly grant: FilesDownloadGrant;
  readonly subjectId: string;
  readonly companyId: string;
  readonly version: number;
  readonly currentDigest: string;
  readonly now: Date;
}): GrantRejection | null {
  if (input.grant.company_id !== input.companyId) return 'wrong_company';
  if (input.grant.subject_id !== input.subjectId) return 'wrong_subject';
  if (input.grant.version !== input.version) return 'wrong_version';
  if (input.grant.digest !== input.currentDigest) return 'digest_changed';
  if (Date.parse(input.grant.expires_at) <= input.now.getTime()) return 'expired';
  if (
    input.grant.single_use &&
    input.grant.redeemed_at !== null &&
    input.grant.redeemed_at !== undefined
  ) {
    return 'already_redeemed';
  }
  return null;
}

/**
 * The permissions a set of grants gives one subject.
 *
 * Expired grants are dropped here rather than at read time, because a caller that forgets to
 * check the expiry gets an empty set instead of a stale permission.
 */
export function effectivePermissions(
  acl: readonly FilesAclGrant[],
  subject: { readonly kind: string; readonly id: string },
  now: Date,
): ReadonlySet<string> {
  const out = new Set<string>();
  for (const grant of acl) {
    if (grant.subject.kind !== subject.kind || grant.subject.id !== subject.id) continue;
    if (
      grant.expires_at !== null &&
      grant.expires_at !== undefined &&
      Date.parse(grant.expires_at) <= now.getTime()
    ) {
      continue;
    }
    for (const permission of grant.permissions) out.add(permission);
  }
  return out;
}

/**
 * Whether a file may be deleted or purged now.
 *
 * A legal hold beats a retention policy and beats an explicit delete. This returns the reason
 * rather than a boolean because "you cannot delete this" without saying why is the support
 * ticket, not the answer.
 */
export type DeletionRefusal = 'legal_hold' | 'retention_not_elapsed' | 'already_purged';

export function deletionRefusal(record: FilesFileRecord, now: Date): DeletionRefusal | null {
  if (record.state === 'purged') return 'already_purged';
  if (record.retention.legal_hold.held) return 'legal_hold';
  const policy = record.retention.policy;
  // `null` is a file that never got a retention policy — `normalizeRetentionPolicy(null)` is the
  // service's answer for "no policy", and `retention_json.policy` stores it as JSON null. The
  // generated type says the member is a policy object, and the runtime value is what this
  // predicate is asked about: no policy means nothing to refuse (`indefinite`), not a crash on
  // `policy.mode` for every file that was simply never put under retention.
  if (policy === null || policy === undefined) return null;
  if (policy.mode !== 'indefinite' && policy.delete_at !== null && policy.delete_at !== undefined) {
    if (Date.parse(policy.delete_at) > now.getTime()) return 'retention_not_elapsed';
  }
  return null;
}

/** Whether a product's contribution admits this upload. */
export type ContributionRejection = 'media_type_not_allowed' | 'too_large' | 'too_many_versions';

export function contributionRejection(
  contribution: FilesContribution,
  input: {
    readonly mediaType: string;
    readonly byteSize: number;
    readonly existingVersions: number;
  },
): ContributionRejection | null {
  if (!contribution.allowed_media_types.includes(input.mediaType)) return 'media_type_not_allowed';
  const max = contribution.max_byte_size;
  if (max !== null && max !== undefined && input.byteSize > max) return 'too_large';
  if (input.existingVersions >= contribution.max_versions) return 'too_many_versions';
  return null;
}

/** The digest a download grant is bound to, derived from the grant's own material. */
export function grantDigest(grant: Omit<FilesDownloadGrant, 'digest' | 'redeemed_at'>): string {
  return canonicalDigest({
    grant_id: grant.grant_id,
    file_id: grant.file_id,
    company_id: grant.company_id,
    version: grant.version,
    subject_id: grant.subject_id,
    nonce: grant.nonce,
    issued_at: grant.issued_at,
    expires_at: grant.expires_at,
    single_use: grant.single_use,
  } as unknown as JsonValue);
}
