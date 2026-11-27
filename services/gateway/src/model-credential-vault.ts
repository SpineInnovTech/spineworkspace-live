/**
 * BYOK model-credential vault (ADR-2026-11-16-05, decision 4).
 *
 * Customer provider keys are encrypted, tenant-scoped and referenced only by
 * credential reference. A stored key is never returned by any operation here;
 * callers receive a `StoredModelCredential` record (reference + hint).
 *
 * The ADR leaves the vault technology open. This module ships the interface
 * plus one interim adapter: AES-256-GCM envelope encryption with a single
 * key-encryption key (`MODEL_CREDENTIAL_KEK`, base64, 32 bytes) over a D1
 * table. The table is NOT created automatically — see
 * docs/plans/2026-11-26-openrouter-oauth-byok.md for the pending migration.
 * Without the KEK the gateway wires no vault and credential intake answers 503.
 */

export interface ModelCredentialScope {
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export interface StoredModelCredential {
  credentialRef: string;
  providerId: string;
  keyHint: string;
  source: "oauth_pkce" | "manual";
  connectedAt: string;
}

export interface ModelCredentialVault {
  put(
    scope: ModelCredentialScope,
    input: { providerId: string; apiKey: string; source: StoredModelCredential["source"] }
  ): Promise<StoredModelCredential>;
}

/** Short, non-reversible display hint: provider prefix + last four characters. */
export function modelCredentialHint(apiKey: string): string {
  const prefix = apiKey.startsWith("sk-or-") ? "sk-or-" : "";
  return `${prefix}…${apiKey.slice(-4)}`;
}

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

export async function importModelCredentialKek(base64Key: string): Promise<CryptoKey> {
  const raw = fromBase64(base64Key.trim());
  if (raw.byteLength !== 32) throw new Error("model_credential_kek_invalid");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

/** Additional authenticated data binds a ciphertext to its row and tenant. */
const aad = (ref: string, tenantId: string, providerId: string) =>
  new TextEncoder().encode(`${ref}|${tenantId}|${providerId}`);

export async function sealModelCredential(
  kek: CryptoKey,
  ref: string,
  tenantId: string,
  providerId: string,
  apiKey: string
): Promise<{ ciphertext: string; iv: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad(ref, tenantId, providerId) },
    kek,
    new TextEncoder().encode(apiKey)
  );
  return { ciphertext: toBase64(new Uint8Array(sealed)), iv: toBase64(iv) };
}

export async function openModelCredential(
  kek: CryptoKey,
  ref: string,
  tenantId: string,
  providerId: string,
  sealed: { ciphertext: string; iv: string }
): Promise<string> {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(sealed.iv), additionalData: aad(ref, tenantId, providerId) },
    kek,
    fromBase64(sealed.ciphertext)
  );
  return new TextDecoder().decode(plain);
}

const newCredentialRef = (providerId: string) => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return `model-credential:${providerId}:${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
};

/**
 * Interim D1 adapter. Connecting a provider again supersedes (revokes) the
 * workspace's previous credential for that provider in the same batch.
 */
export function createD1ModelCredentialVault(
  db: D1Database,
  kek: CryptoKey,
  now: () => Date = () => new Date()
): ModelCredentialVault {
  return {
    async put(scope, input) {
      const ref = newCredentialRef(input.providerId);
      const connectedAt = now().toISOString();
      const keyHint = modelCredentialHint(input.apiKey);
      const sealed = await sealModelCredential(kek, ref, scope.tenantId, input.providerId, input.apiKey);
      await db.batch([
        db
          .prepare(
            `UPDATE model_credentials SET revoked_at = ?1
             WHERE tenant_id = ?2 AND workspace_id = ?3 AND provider_id = ?4 AND revoked_at IS NULL`
          )
          .bind(connectedAt, scope.tenantId, scope.workspaceId, input.providerId),
        db
          .prepare(
            `INSERT INTO model_credentials
               (credential_ref, tenant_id, workspace_id, provider_id, ciphertext, iv, key_hint, source, created_by, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
          )
          .bind(
            ref, scope.tenantId, scope.workspaceId, input.providerId, sealed.ciphertext, sealed.iv,
            keyHint, input.source, scope.actorId, connectedAt
          ),
      ]);
      return { credentialRef: ref, providerId: input.providerId, keyHint, source: input.source, connectedAt };
    },
  };
}
