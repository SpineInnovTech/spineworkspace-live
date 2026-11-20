import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient, CloudflareHttpError } from "./frontend-routes.mjs";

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
  if (!["web", "marketing", "platform"].includes(target)) throw new Error("Unknown frontend");
  const required = target === "platform" ? [
    ["IW_ONBOARDING_SECRET", "secret_text"],
    ["NEON_AUTH_URL", "plain_text"],
    ["IW_GATEWAY_URL", "plain_text"],
    ["ONE_ACCESS_LOGIN_URL", "plain_text"],
    ["AUTH_COOKIE_DOMAIN", "plain_text"],
    ["ENVIRONMENT", "plain_text"],
    ["PLATFORM_BOARD_PERSISTENCE", "plain_text"],
  ] : target === "web" ? [
    ["GATEWAY", "service"],
    ["PIPELINE", "service"],
    ["PROJECTION_CANVAS", "service"],
    ["IW_ONBOARDING_SECRET", "secret_text"],
    ["NEON_AUTH_URL", "plain_text"],
    ["NEXT_PUBLIC_NEON_AUTH_URL", "plain_text"],
    ["AUTH_COOKIE_DOMAIN", "plain_text"],
    ["PLATFORM_CONSOLE_URL", "plain_text"],
  ] : [
    ["WEB_APP_URL", "plain_text"],
  ];
  const bindings = version?.resources?.bindings;
  for (const [name, type] of required) {
    if (!bindings?.some(binding => binding.name === name && binding.type === type))
      throw new Error(`Uploaded ${target} version missing required ${name} binding`);
  }
  const expected = target === "platform" ? {
    ENVIRONMENT: "production", IW_GATEWAY_URL: "https://gateway.spineworkspace.com",
    ONE_ACCESS_LOGIN_URL: "https://app.spineworkspace.com/login", AUTH_COOKIE_DOMAIN: "spineworkspace.com",
    PLATFORM_BOARD_PERSISTENCE: "disabled",
    // The Console's administrator sign-in uses the production One Auth endpoint (ADR-2026-11-20-01).
    NEON_AUTH_URL: "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth",
  } : target === "web" ? {
    AUTH_COOKIE_DOMAIN: "spineworkspace.com", PLATFORM_CONSOLE_URL: "https://platform.spineworkspace.com",
  } : {};
  for (const [name, value] of Object.entries(expected)) {
    if (!bindings.some(binding => binding.name === name && binding.text === value))
      throw new Error(`Uploaded ${target} version has unexpected ${name}`);
  }
  if (target === "platform" && bindings.some(binding => ["DATABASE_URL", "SPINE_DATABASE_URL"].includes(binding.name)))
    throw new Error("Platform database bindings require a separately verified persistence release");
  if (target === "web" && !bindings.some(binding => binding.name === "PIPELINE"
    && binding.service === "spineworkspace-pipeline" && binding.entrypoint === "MemoryReviewService"))
    throw new Error("Uploaded Web PIPELINE binding must target the private MemoryReviewService entrypoint");
}

export async function preflightFrontend(target, request, account) {
  if (!["web", "marketing", "platform"].includes(target)) throw new Error("Unknown frontend");
  const path = `/accounts/${account}/workers/scripts/spineworkspace-${target}`;
  let settings;
  try { settings = await request("GET", `${path}/settings`); }
  catch (error) {
    if (target === "platform" && error instanceof CloudflareHttpError && error.status === 404)
      throw new Error("Platform Worker is absent: provision the reviewed unrouted bootstrap and shared sign-in secret before validating this release");
    throw error;
  }
  if (["web", "platform"].includes(target) && !settings.bindings?.some(b => b.type === "secret_text" && b.name === "IW_ONBOARDING_SECRET"))
    throw new Error(`${target} production requires its vault-backed IW_ONBOARDING_SECRET binding`);
  if (target === "platform") {
    const exposure = await request("GET", `${path}/subdomain`);
    if (exposure.enabled !== false || exposure.previews_enabled !== false)
      throw new Error("Platform workers.dev and preview URLs must be disabled before release");
  }
}

async function main() {
  const [action, target, tag, sha] = process.argv.slice(2);
  if (action === "message") {
    console.log(frontendReleaseMessage(target));
    return;
  }
  if (!["web", "marketing", "platform"].includes(target)) throw new Error("Unknown frontend");
  const request = cloudflareClient();
  const path = `/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-${target}`;
  if (action === "preflight") {
    await preflightFrontend(target, request, process.env.CLOUDFLARE_ACCOUNT_ID);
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
