#!/usr/bin/env tsx
import { resolveAuthProviderManagementKey, resolveAuthProviderProjectId } from "./resolve-identity-secrets.ts";

const projectId = resolveAuthProviderProjectId();
const managementKey = resolveAuthProviderManagementKey();
if (!managementKey) {
  console.error(JSON.stringify({ ok: false, reason: "identity management key not resolved from vault" }));
  process.exit(1);
}
process.stdout.write(JSON.stringify({ ok: true, projectId, managementKey }));
