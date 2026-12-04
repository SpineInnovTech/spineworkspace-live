/**
 * Provision the Bitbucket deployment environments and their variables for iworg/spineworkspace-live.
 *
 * Why this exists: `bitbucket-pipelines.yml` declares no `deployment:` on any step, so Bitbucket has never created an
 * environment, has nowhere to store environment-scoped variables, and shows no deployment history. Deployment
 * credentials are meant to come from Bitbucket secured variables populated from Infisical; without environments there is
 * nowhere for them to live.
 *
 * Default is a dry run that prints the exact plan. Nothing is created until --apply is passed with a working token.
 *
 *   BB_USER=<atlassian account email> BB_TOKEN=<api token> node scripts/release/setup-bitbucket-deployments.mjs
 *   BB_USER=... BB_TOKEN=... node scripts/release/setup-bitbucket-deployments.mjs --apply
 *
 * Requires an API token with `read:pipeline` + `write:pipeline` on the workspace. A token without workspace membership
 * returns 401 exactly like an expired one.
 */

const WORKSPACE = process.env.BB_WORKSPACE ?? "iworg";
const REPO = process.env.BB_REPO ?? "spineworkspace-live";
const API = `https://api.bitbucket.org/2.0/repositories/${WORKSPACE}/${REPO}`;
const APPLY = process.argv.includes("--apply");

/**
 * Environments and the variables each one owns.
 * `secured: true` means Bitbucket masks the value in logs; every credential is secured. No value is ever placed here —
 * the script reads them from the environment it runs in, so this file is safe to commit.
 */
const PLAN = {
  environments: [
    {
      name: "test",
      type: "Test",
      variables: [
        { key: "CLOUDFLARE_API_TOKEN", secured: true, source: "Infisical iw-providers/prod (test-scoped token)" },
        { key: "CLOUDFLARE_ACCOUNT_ID", secured: false, source: "Infisical" },
        { key: "CLOUDFLARE_ZONE_ID", secured: false, source: "Infisical" },
        { key: "NEON_DATABASE_URL", secured: true, source: "Infisical (test branch)" },
        { key: "CLERK_SECRET_KEY", secured: true, source: "Infisical (test instance)" },
        { key: "GATEWAY_BASE_URL", secured: false, value: "https://gateway-test.spineworkspace.com" },
      ],
    },
    {
      name: "production",
      type: "Production",
      variables: [
        { key: "CLOUDFLARE_API_TOKEN", secured: true, source: "Infisical iw-providers/prod" },
        { key: "CLOUDFLARE_ACCOUNT_ID", secured: false, source: "Infisical" },
        { key: "CLOUDFLARE_ZONE_ID", secured: false, source: "Infisical" },
        { key: "NEON_DATABASE_URL", secured: true, source: "Infisical (production branch)" },
        { key: "CLERK_SECRET_KEY", secured: true, source: "Infisical (production instance)" },
        { key: "CONFIRM_PRODUCTION", secured: false, value: "1", note: "deploy-platform.sh requires it for prod" },
        { key: "GATEWAY_BASE_URL", secured: false, value: "https://gateway.spineworkspace.com" },
      ],
    },
  ],
  repoVariables: [
    { key: "INFISICAL_TOKEN", secured: true, source: "Infisical service token", usedBy: "scripts/vault-check.mjs" },
    { key: "MIRROR_GH_TOKEN", secured: true, source: "GitHub token for the downstream mirror", usedBy: "mirror-downstream step" },
  ],
};

const auth = () => {
  const user = process.env.BB_USER;
  const token = process.env.BB_TOKEN;
  if (!user || !token) return null;
  return "Basic " + Buffer.from(`${user}:${token}`).toString("base64");
};

async function call(method, url, body) {
  const headers = { accept: "application/json", authorization: auth() };
  if (body) headers["content-type"] = "application/json";
  const response = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* HTML error page */
  }
  return { status: response.status, json, text: text.slice(0, 300) };
}

function printPlan() {
  console.log(`plan: ${WORKSPACE}/${REPO}`);
  for (const environment of PLAN.environments) {
    console.log(`\nenvironment ${environment.name} (${environment.type})`);
    for (const variable of environment.variables) {
      console.log(`  ${variable.secured ? "🔒" : "  "} ${variable.key}${variable.value ? `=${variable.value}` : `  ← ${variable.source}`}`);
    }
  }
  console.log("\nrepository variables");
  for (const variable of PLAN.repoVariables) {
    console.log(`  🔒 ${variable.key}  ← ${variable.source} (${variable.usedBy})`);
  }
}

async function ensureEnvironment(environment) {
  const existing = await call("GET", `${API}/environments`);
  if (existing.status === 401) return { error: "401 — token lacks workspace membership or pipeline scope" };
  if (existing.status >= 300) return { error: `${existing.status} ${existing.text}` };
  const found = (existing.json.values ?? []).find((e) => e.name === environment.name);
  if (found) return { uuid: found.uuid, created: false };
  const created = await call("POST", `${API}/environments`, {
    type: "deployment_environment",
    name: environment.name,
    environment_type: { type: "deployment_environment_type", name: environment.type },
  });
  if (created.status >= 300) return { error: `${created.status} ${created.text}` };
  return { uuid: created.json.uuid, created: true };
}

async function ensureVariable(scope, variable) {
  const value = process.env[variable.key];
  if (!value) return { skipped: `${variable.key} not set in this shell` };
  const list = await call("GET", `${scope}/variables`);
  const exists = (list.json?.values ?? []).some((v) => v.key === variable.key);
  const body = {
    type: "pipeline_variable",
    key: variable.key,
    value,
    secured: Boolean(variable.secured),
  };
  const result = exists
    ? await call("PUT", `${scope}/variables/${encodeURIComponent(variable.key)}`, body)
    : await call("POST", `${scope}/variables`, body);
  return result.status < 300 ? { ok: variable.key } : { error: `${variable.key}: ${result.status} ${result.text}` };
}

if (!APPLY) {
  printPlan();
  console.log("\ndry run — nothing was created. Re-run with --apply and BB_USER/BB_TOKEN set.");
  if (!auth()) console.log("(BB_USER/BB_TOKEN not set; --apply would refuse.)");
  process.exit(0);
}

if (!auth()) {
  console.error("refusing to apply without BB_USER and BB_TOKEN");
  process.exit(2);
}

for (const environment of PLAN.environments) {
  const result = await ensureEnvironment(environment);
  if (result.error) {
    console.error(`environment ${environment.name}: ${result.error}`);
    process.exit(1);
  }
  console.log(`environment ${environment.name}: ${result.created ? "created" : "present"} (${result.uuid})`);
  const scope = `${API}/environments/${result.uuid}`;
  for (const variable of environment.variables) {
    const outcome = await ensureVariable(scope, variable);
    console.log(`  ${environment.name}/${variable.key}: ${outcome.ok ?? outcome.skipped ?? outcome.error}`);
    if (outcome.error) process.exitCode = 1;
  }
}

const repoScope = `${API}/pipelines_config`;
for (const variable of PLAN.repoVariables) {
  const outcome = await ensureVariable(repoScope, variable);
  console.log(`repo/${variable.key}: ${outcome.ok ?? outcome.skipped ?? outcome.error}`);
  if (outcome.error) process.exitCode = 1;
}
