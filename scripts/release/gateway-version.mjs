import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";

/** The health endpoint alone cannot prove that session validation is configured. */
export function assertGatewayAuthBinding(version) {
  if (!version?.resources?.bindings?.some(binding =>
    binding.name === "NEON_AUTH_URL" && binding.type === "plain_text"))
    throw new Error("Active Gateway version missing required NEON_AUTH_URL binding");
}

async function main() {
  const versionId = process.argv[2];
  if (!/^[a-f0-9-]{36}$/.test(versionId || ""))
    throw new Error("Expected an active Gateway version ID");
  const request = cloudflareClient();
  const version = await request("GET",
    `/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-gateway/versions/${versionId}`);
  assertGatewayAuthBinding(version);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
