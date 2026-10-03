#!/usr/bin/env node
/**
 * Operator guide: connect Customer Zero CRM/communication via Nango (Path A).
 *
 * Does NOT perform OAuth — emits curl/UI steps and provider id mapping.
 *
 * Usage:
 *   node scripts/p0-6-nango-connect-guide.mjs
 *   node scripts/p0-6-nango-connect-guide.mjs --json
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { D1_PROVIDER_TO_AUDIT } from "./lib/p0-6-provider-aliases.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

const TENANT = "iw-customer-zero";
const DEFAULT_GATEWAY =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  "https://api.spineworkspace.com";
const DEFAULT_WEB = process.env.IW_WEB_URL || "https://app.spineworkspace.com";
const NANGO_CONNECT_URL = "https://connect.nango.dev";

/** connectorId for onboarding POST → Nango integration id → D1 provider column */
const CONNECT_TARGETS = [
  {
    category: "crm",
    connector_id: "pipedrive-openapi",
    nango_integration_id: "pipedrive",
    audit_provider: "pipedrive-openapi",
    freeze_field: "crm.provider",
  },
  {
    category: "crm",
    connector_id: "apollo",
    nango_integration_id: "apollo",
    audit_provider: "apollo",
    freeze_field: "crm.provider",
    note: "Apollo is host/MCP-first on Customer Zero — use when Nango integration is registered.",
  },
  {
    category: "communication",
    connector_id: "gmail",
    nango_integration_id: "google-mail",
    audit_provider: "gmail",
    freeze_field: "communication.provider",
  },
  {
    category: "communication",
    connector_id: "google-calendar",
    nango_integration_id: "google-calendar",
    audit_provider: "google-calendar",
    freeze_field: "communication.provider",
  },
];

function loadNangoMapSnippet() {
  try {
    const src = readFileSync(
      join(root, "services/connector/src/lib/nango.ts"),
      "utf8"
    );
    const m = src.match(/export const NANGO_INTEGRATION_MAP[^=]*=\s*\{([\s\S]*?)\n\};/);
    return m ? m[1].trim().split("\n").slice(0, 6).join("\n") + "\n  // ..." : null;
  } catch {
    return null;
  }
}

const onboardingCookieBody = {
  completed: true,
  tenantId: TENANT,
  steps: {
    identity: { completed: true, skipped: false },
    organization: { completed: true, skipped: false },
    "work-profile": { completed: true, skipped: false },
    discover: { completed: true, skipped: false },
    connect: { completed: true, skipped: false },
    resolve: { completed: true, skipped: false },
    configure: { completed: true, skipped: false },
    activate: { completed: true, skipped: false },
    hydration: { completed: true, skipped: false },
    "workspace-ready": { completed: true, skipped: false },
  },
  profile: {
    name: "Customer Zero Operator",
    email: "operator@customer-zero.local",
    role: "platform-owner",
    department: "founder-ops",
    industry: "saas",
  },
};

const guide = {
  program: "P0.6-nango-connect-guide",
  audited_at: new Date().toISOString(),
  tenant: TENANT,
  path: "A — Nango OAuth → loader webhook → tenant_connections",
  gateway_origin: DEFAULT_GATEWAY,
  web_origin: DEFAULT_WEB,
  nango_connect_url: NANGO_CONNECT_URL,
  provider_alias_map: D1_PROVIDER_TO_AUDIT,
  connect_targets: CONNECT_TARGETS,
  prerequisites: [
    "Valid Customer Zero session or minted iw_onboarding cookie with tenantId iw-customer-zero",
    "Gateway + connector deployed with NANGO_SECRET_KEY and loader webhook wired",
    "CLOUDFLARE_API_TOKEN for post-connect D1 audit refresh",
  ],
  ui_steps: [
    `Open ${DEFAULT_WEB}/onboarding?step=connect (or workspace onboarding connect step)`,
    "Select CRM (pipedrive-openapi or apollo) and communication (gmail) connectors",
    "Complete OAuth in the Nango Connect popup",
    "Wait for loader auth webhook — D1 tenant_connections row appears with Nango provider_config_key",
  ],
  curl_mint_onboarding_cookie: {
    description: "Mint iw_onboarding cookie (local dev or operator shell)",
    command: `curl -c /tmp/iw-onboarding.jar -X POST '${DEFAULT_WEB}/api/onboarding/state' \\
  -H 'content-type: application/json' \\
  -d '${JSON.stringify(onboardingCookieBody)}'`,
  },
  curl_nango_session: CONNECT_TARGETS.map((t) => ({
    connector_id: t.connector_id,
    description: `Start Nango session for ${t.audit_provider}`,
    command: `curl -b /tmp/iw-onboarding.jar -X POST '${DEFAULT_WEB}/api/onboarding/connectors' \\
  -H 'content-type: application/json' \\
  -d '{"connectorId":"${t.connector_id}"}'`,
    open_nango:
      "Use response token field, or session_token if gateway passes connector shape unchanged: " +
      `${NANGO_CONNECT_URL}?session_token=<token>`,
    expected_d1_provider: t.nango_integration_id,
    expected_audit_provider: t.audit_provider,
  })),
  post_connect_verification: [
    "node scripts/p0-6-d1-freeze-candidates.mjs",
    "cat mcp-d1.json | node scripts/p0-6-d1-freeze-candidates.mjs --stdin-json --write-evidence docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
    "node scripts/p0-6-preflight-blockers.mjs --json",
  ],
  warnings: [
    "Composio managed-provider OAuth does NOT write tenant_connections — complete Path A or C after Composio.",
    "Support provider is not on Customer Zero MCP surface — resolve support.provider via One Access separately.",
    "D1 audit normalizes google-mail→gmail and pipedrive→pipedrive-openapi for certification checks.",
    "Onboarding API may return session_token from connector; UI expects token — use whichever field is present.",
  ],
  nango_map_reference: loadNangoMapSnippet(),
  boundary:
    "Guide only — no OAuth, no freeze writes. Operator confirms One Access bindings before preflight apply.",
  evidence:
    "docs/evidence/2026-10-03/p0-6-connect-providers-operator-path.md",
};

if (jsonOut) {
  console.log(JSON.stringify(guide, null, 2));
} else {
  console.log("=== P0.6 Nango connect guide (Customer Zero) ===");
  console.log(`tenant: ${guide.tenant}`);
  console.log(`gateway: ${guide.gateway_origin}`);
  console.log("");
  console.log("Connect targets (connectorId → Nango id → D1 audit id):");
  for (const t of CONNECT_TARGETS) {
    console.log(
      `  [${t.category}] ${t.connector_id} → ${t.nango_integration_id} → ${t.audit_provider}`
    );
  }
  console.log("");
  console.log("UI: onboarding connect step → Nango popup → loader webhook");
  console.log("");
  console.log("Mint cookie:");
  console.log(guide.curl_mint_onboarding_cookie.command);
  console.log("");
  console.log("Example Nango session (pipedrive-openapi):");
  console.log(guide.curl_nango_session[0].command);
  console.log("");
  console.log("Post-connect:");
  for (const cmd of guide.post_connect_verification) console.log(`  ${cmd}`);
  console.log("");
  console.log(`boundary: ${guide.boundary}`);
}

process.exit(0);
