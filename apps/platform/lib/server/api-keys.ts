import "server-only";

export interface VerifiedKey {
  keyId: string;
  tenantId: string;
  scopes: string[];
}

/**
 * Legacy Console keys lived only in one process's globalThis Map. They were
 * neither durable nor recognized by Gateway's user-session authority. Keep
 * the verification seam closed until a retained key owner can enforce expiry,
 * scopes, revocation and independent readback across all consumers.
 */
export function verifyApiKey(_tenantId: string, _plaintext: string): VerifiedKey | null {
  return null;
}

export function verifyApiKeyBySecret(_plaintext: string): VerifiedKey | null {
  return null;
}
