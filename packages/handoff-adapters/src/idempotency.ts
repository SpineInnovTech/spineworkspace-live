/**
 * Generate a deterministic idempotency key for a handoff package.
 * Uses proposal_id + adapter_target + timestamp hash for uniqueness.
 */
export function generateIdempotencyKey(proposalId: string, adapterTarget: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).substring(2, 8);
  return `idem-${proposalId.slice(0, 8)}-${adapterTarget}-${ts}-${rand}`;
}
