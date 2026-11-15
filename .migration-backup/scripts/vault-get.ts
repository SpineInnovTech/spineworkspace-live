#!/usr/bin/env -S pnpm exec tsx
/**
 * Fetch a secret from Infisical using vault targets from config/base.yaml + SPINE_ENV.
 *
 *   SPINE_ENV=test INFISICAL_TOKEN=… pnpm exec tsx scripts/vault-get.ts SERVICE_SECRET
 */
import { resolveVaultSecretName } from "@spineworkspace/config/resolve-vault-secret-name";
import { resolveSpineVaultContext } from "@spineworkspace/config/vault-context";

async function main() {
  const ARG = process.argv[2] ?? process.env.SECRET_NAME;
  const TOKEN = process.env.INFISICAL_TOKEN;

  if (!TOKEN || !ARG) {
    console.error("need INFISICAL_TOKEN and a SECRET_NAME or secure:: / secrets.* pointer");
    process.exit(1);
  }

  let NAME: string;
  try {
    NAME = resolveVaultSecretName({ pointerOrName: ARG, spineEnv: process.env.SPINE_ENV });
  } catch (e) {
    console.error(String(e instanceof Error ? e.message : e));
    process.exit(1);
  }

  const ctx = resolveSpineVaultContext({ spineEnv: process.env.SPINE_ENV });
  const { projectId, environment, path } = ctx.infisical;

  const url = `https://app.infisical.com/api/v3/secrets/raw/${NAME}?environment=${environment}&workspaceId=${projectId}&secretPath=${encodeURIComponent(path)}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (r.status === 404) {
    console.error(`${NAME} not found (${environment}${path === "/" ? "" : path})`);
    process.exit(1);
  }
  if (!r.ok) {
    const t = await r.text();
    console.error(`infisical ${r.status}: ${t.slice(0, 200)}`);
    process.exit(1);
  }
  const body = (await r.json()) as { secret?: { secretValue?: string } };
  const value = body?.secret?.secretValue;
  if (typeof value !== "string") {
    console.error("unexpected response shape: no secret.secretValue");
    process.exit(1);
  }
  process.stdout.write(value);
}

main().catch((e) => {
  console.error(String(e?.message || e));
  process.exit(1);
});
