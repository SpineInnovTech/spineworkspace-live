/**
 * Read a platform key that must be bound before this Worker can serve.
 *
 * An empty fallback is not a safe default: it sends a blank credential on
 * `x-service-auth`, which either authenticates as nobody or, on a permissive
 * peer, as anyone. A missing key is a deployment fault and fails closed.
 *
 * Values are provisioned with `npx tsx scripts/manage-secrets.ts provision`.
 * The Worker declares the binding in its `wrangler.toml` as a
 * `secrets_store_secrets` entry; what must exist for it to resolve is the
 * matching name in the account Secrets Store, which differs between test and
 * prod so the two environments never share a credential.
 */
export function requireSecret(value: string | undefined, name: string): string {
  if (!value || value.length === 0) {
    throw new Error(
      `${name} is not bound in this environment. Provision it with ` +
        `\`npx tsx scripts/manage-secrets.ts provision\`, then create the value ` +
        `in the Cloudflare Secrets Store under the name this environment's ` +
        `\`secrets_store_secrets\` binding for ${name} points at.`
    );
  }
  return value;
}
