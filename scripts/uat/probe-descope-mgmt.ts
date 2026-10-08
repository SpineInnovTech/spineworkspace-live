#!/usr/bin/env tsx
/**
 * Verify identity management key against configured project id (no secret output).
 * Uses platform vault + `infra_tool_wiring.identity` from merged config when vault token is set.
 */
import {
  identitySecretsPreferVault,
  resolveAuthProviderManagementKey,
  resolveAuthProviderProjectId,
} from "./resolve-identity-secrets.ts";

async function main() {
  const projectId = resolveAuthProviderProjectId();
  const key = resolveAuthProviderManagementKey();

  if (!key) {
    console.log(
      JSON.stringify({
        ok: false,
        reason: identitySecretsPreferVault()
          ? "management key not loaded from vault (check vault token and infra_tool_wiring.identity.managementKey)"
          : "identity management key unset (set INFISICAL_TOKEN or eval load-identity-from-vault.sh)",
      })
    );
    process.exit(1);
  }

  const res = await fetch("https://api.descope.com/v1/mgmt/project", {
    headers: { Authorization: `Bearer ${projectId}:${key}` },
  });
  const body = (await res.json().catch(() => ({}))) as { name?: string; errorCode?: string; error?: string };
  console.log(
    JSON.stringify({
      ok: res.status === 200,
      status: res.status,
      project_id: projectId,
      project_name: body.name ?? null,
      key_source: identitySecretsPreferVault() ? "vault" : "env",
      error: body.errorCode || body.error || null,
    })
  );
  process.exit(res.status === 200 ? 0 : 1);
}

main().catch((e) => {
  console.log(JSON.stringify({ ok: false, reason: String(e?.message || e) }));
  process.exit(1);
});
