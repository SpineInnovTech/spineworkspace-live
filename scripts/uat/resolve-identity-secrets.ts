import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { findPlatformConfigRoot, resolvePlatformConfiguration } from "@spineworkspace/config/platform-config";
import { resolve } from "@spineworkspace/config/resolve-providers";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function spineEnv(): string {
  return process.env.SPINE_ENV || "test";
}

function effectiveConfig() {
  return resolvePlatformConfiguration({ spineEnv: spineEnv(), configRoot: findPlatformConfigRoot() }).effective;
}

export function identitySecretsPreferVault(): boolean {
  return Boolean(process.env.INFISICAL_TOKEN?.trim());
}

function fetchVaultSecret(secretName: string): string {
  return execFileSync("pnpm", ["exec", "tsx", "scripts/vault-get.ts", secretName], {
    cwd: root,
    env: { ...process.env, SPINE_ENV: spineEnv() },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

export function resolveAuthProviderProjectId(): string {
  const r = resolve(effectiveConfig()).infra.identity;
  const allowLocal = process.env.AUTH_PROVIDER_ALLOW_LOCAL_SECRETS === "1";
  if (identitySecretsPreferVault() && !allowLocal) {
    return r.projectId;
  }
  const envName = r.projectIdEnvName;
  const fromEnv = envName ? process.env[envName]?.trim() : undefined;
  return fromEnv || r.projectId;
}

export function resolveAuthProviderManagementKey(): string {
  const r = resolve(effectiveConfig()).infra.identity;
  const allowLocal = process.env.AUTH_PROVIDER_ALLOW_LOCAL_SECRETS === "1";
  const vaultName = r.managementKeyVaultSecretName;

  if (identitySecretsPreferVault()) {
    try {
      const fromVault = fetchVaultSecret(vaultName);
      if (fromVault) return fromVault;
    } catch {
      /* vault miss */
    }
    if (!allowLocal) return "";
  }

  const envName = r.managementKeyEnvName;
  if (envName && process.env[envName]?.trim()) return process.env[envName]!.trim();
  return (process.env.AUTH_PROVIDER_MANAGEMENT_KEY || process.env.DESCOPE_MANAGEMENT_KEY || "").trim();
}
