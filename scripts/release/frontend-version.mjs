import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";

export function uploadedFrontendVersion(result, tag, sha) {
  const matches = result.items?.filter(v => v.annotations?.["workers/tag"] === tag
    && v.annotations?.["workers/message"] === `Production candidate ${sha}`) || [];
  if (matches.length !== 1 || !/^[a-f0-9-]{36}$/.test(matches[0].id))
    throw new Error("Expected one uploaded frontend version for this exact release");
  return matches[0].id;
}

async function main() {
  const [action, target, tag, sha] = process.argv.slice(2);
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
    console.log(uploadedFrontendVersion(await request("GET", `${path}/versions`), tag, sha));
  } else throw new Error("Expected preflight|uploaded");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
