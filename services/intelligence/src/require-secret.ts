/**
 * Read a platform key that must be bound before this Worker can serve.
 *
 * A missing key is a deployment fault, not a runtime condition to absorb.
 * Falling back to a constant is worse than failing: the fallback is committed
 * to the repository, so anything it signs is forgeable and anything it
 * authenticates is open. Governance is a hard gate, which means it has to fail
 * closed when its key is absent.
 *
 * Values are provisioned with `npx tsx scripts/manage-secrets.ts provision`
 * and bound per environment with `wrangler secret put <NAME>`.
 */
export function requireSecret(value: string | undefined, name: string): string {
  if (!value || value.length === 0) {
    throw new Error(
      `${name} is not bound in this environment. Provision it with ` +
        `\`npx tsx scripts/manage-secrets.ts provision\`, then bind it with ` +
        `\`wrangler secret put ${name} --env <test|prod>\`.`
    );
  }
  return value;
}
