import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import {
  type ApiKeyRecord,
  findApiKeyByHash,
  findApiKeyByHashAny,
  listApiKeys,
  revokeApiKey,
  saveApiKey,
  touchApiKey,
} from "./store";

/**
 * API key format: `iw_<env>_<40 hex chars>`
 * e.g. `iw_live_3f9c2e1a...`
 *
 * The plaintext key is returned exactly once at creation. Only the SHA-256
 * hash and a short display prefix are persisted.
 */

export const API_KEY_SCOPES = [
  "gateway:read",
  "gateway:write",
  "connections:read",
  "connections:write",
  "spine:read",
  "spine:write",
  "mcp:invoke",
] as const;

export type ApiKeyScope = (typeof API_KEY_SCOPES)[number];

export interface CreatedApiKey {
  record: ApiKeyRecord;
  /** Full plaintext key. Shown once — never stored. */
  plaintext: string;
}

function hashKey(plaintext: string): string {
  return createHash("sha256").update(plaintext).digest("hex");
}

export function createApiKey(input: {
  tenantId: string;
  name: string;
  scopes: string[];
  createdBy: string;
  environment?: "live" | "test";
}): CreatedApiKey {
  const env = input.environment ?? "live";
  const secret = randomBytes(20).toString("hex");
  const plaintext = `iw_${env}_${secret}`;

  const validScopes = input.scopes.filter((scope) =>
    (API_KEY_SCOPES as readonly string[]).includes(scope)
  );

  const record: ApiKeyRecord = {
    id: `key_${randomBytes(8).toString("hex")}`,
    tenantId: input.tenantId,
    name: input.name.slice(0, 64),
    prefix: plaintext.slice(0, 12),
    hash: hashKey(plaintext),
    scopes: validScopes.length > 0 ? validScopes : ["gateway:read"],
    createdBy: input.createdBy,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
    revokedAt: null,
  };

  saveApiKey(record);
  return { record, plaintext };
}

export function getApiKeys(tenantId: string): ApiKeyRecord[] {
  return listApiKeys(tenantId);
}

export function revoke(tenantId: string, keyId: string): boolean {
  return revokeApiKey(tenantId, keyId);
}

export interface VerifiedKey {
  keyId: string;
  tenantId: string;
  scopes: string[];
}

/**
 * Verify a bearer API key. Constant-time hash comparison; touches
 * `lastUsedAt` on success.
 */
export function verifyApiKey(tenantId: string, plaintext: string): VerifiedKey | null {
  if (!plaintext.startsWith("iw_")) return null;

  const hash = hashKey(plaintext);
  const record = findApiKeyByHash(tenantId, hash);
  if (!record) return null;

  const a = Buffer.from(record.hash, "hex");
  const b = Buffer.from(hash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  touchApiKey(tenantId, record.id);
  return { keyId: record.id, tenantId: record.tenantId, scopes: record.scopes };
}

/** Bound tenant comes from the key record, never from NEXT_PUBLIC_TENANT_ID. */
export function verifyApiKeyBySecret(plaintext: string): VerifiedKey | null {
  if (!plaintext.startsWith("iw_")) return null;

  const hash = hashKey(plaintext);
  const record = findApiKeyByHashAny(hash);
  if (!record) return null;

  const a = Buffer.from(record.hash, "hex");
  const b = Buffer.from(hash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  touchApiKey(record.tenantId, record.id);
  return { keyId: record.id, tenantId: record.tenantId, scopes: record.scopes };
}

export function hasScope(key: VerifiedKey, scope: ApiKeyScope): boolean {
  return key.scopes.includes(scope);
}
