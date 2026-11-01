import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";

export function frontendReleaseMessage(sha) {
  if (!/^[a-f0-9]{40}$/.test(sha || "")) throw new Error("Expected immutable source SHA");
  // OpenNext forwards passthrough values through a second shell without quoting.
  return `production-candidate-${sha}`;
}

export function uploadedFrontendVersion(result, tag, sha) {
  const message = frontendReleaseMessage(sha);
  const matches = result.items?.filter(v => v.annotations?.["workers/tag"] === tag
    && v.annotations?.["workers/message"] === message) || [];
  if (matches.length !== 1 || !/^[a-f0-9-]{36}$/.test(matches[0].id))
    throw new Error("Expected one uploaded frontend version for this exact release");
  return matches[0].id;
}

/** Refuse activation when the uploaded version cannot serve product authentication. */
export function assertFrontendVersionBindings(target, version) {
  const required = target === "web" ? [
    ["GATEWAY", "service"],
    ["PIPELINE", "service"],
    ["PROJECTION_CANVAS", "service"],
    ["IW_ONBOARDING_SECRET", "secret_text"],
    ["NEON_AUTH_URL", "plain_text"],
    ["NEXT_PUBLIC_NEON_AUTH_URL", "plain_text"],
  ] : [
    ["WEB_APP_URL", "plain_text"],
  ];
  const bindings = version?.resources?.bindings;
  for (const [name, type] of required) {
    if (!bindings?.some(binding => binding.name === name && binding.type === type))
      throw new Error(`Uploaded ${target} version missing required ${name} binding`);
  }
  if (target === "web" && !bindings.some(binding => binding.name === "PIPELINE"
    && binding.service === "spineworkspace-pipeline" && binding.entrypoint === "MemoryReviewService"))
    throw new Error("Uploaded Web PIPELINE binding must target the private MemoryReviewService entrypoint");
}

async function main() {
  const [action, target, tag, sha] = process.argv.slice(2);
  if (action === "message") {
    console.log(frontendReleaseMessage(target));
    return;
  }
  if (!["web", "marketing"].includes(target)) throw new Error("Unknown frontend");
  const request = cloudflareClient();
  const path = `/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-${target}`;
  if (action === "preflight") {
    const settings = await request("GET", `${path}/settings`);
    if (target === "web" && !settings.bindings?.some(b => b.type === "secret_text" && b.name === "IW_ONBOARDING_SECRET"))
      throw new Error("Web production requires its vault-backed IW_ONBOARDING_SECRET binding");
  } else if (action === "uploaded") {
    if (!/^[a-zA-Z0-9-]{1,63}$/.test(tag || "") || !/^[a-f0-9]{40}$/.test(sha || ""))
      throw new Error("Expected an immutable release identity");
    const versionId = uploadedFrontendVersion(await request("GET", `${path}/versions`), tag, sha);
    assertFrontendVersionBindings(target, await request("GET", `${path}/versions/${versionId}`));
    console.log(versionId);
  } else throw new Error("Expected message|preflight|uploaded");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
