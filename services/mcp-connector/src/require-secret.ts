/**
 * Read a platform key that must be bound before this Worker can serve.
 *
 * An empty fallback is not a safe default: it sends a blank credential on
 * `x-service-auth`, which either authenticates as nobody or, on a permissive
 * peer, as anyone. A missing key is a deployment fault and fails closed.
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
