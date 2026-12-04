#!/usr/bin/env node
/**
 * inventory-devin-host-estate.mjs — Customer Zero Host Connected Environment
 * inventory for host=devin.
 *
 * Records the COMPLETE host estate as versioned inventory — agents, models,
 * skills, workflows, automations, schedules, tasks, MCP servers, plugins,
 * native tools, connected apps, runtimes, memory, resources — at capability-
 * class granularity. Per the canonical model: discovery records that an asset
 * exists and what it advertises; a spine.connection_binding (separate plane)
 * establishes reachability + authorization + health + route eligibility.
 *
 * Evidence discipline:
 *   attached     — the server answered list_tools / a live call this epoch
 *   discovered   — present in the host manifest, not probed this epoch
 *   authenticated— a live probe proved provider auth (get_me / auth_status)
 *   unauthorized — a live probe returned an auth error (e.g. Pipedrive 401)
 *   degraded     — enumerated but calls fail (gmail / google-calendar)
 *   unavailable  — enumeration itself failed (perplexity, spineworkspace, iw-spine)
 *
 * Usage:
 *   SERVICE_SECRET=… node scripts/inventory/inventory-devin-host-estate.mjs
 *     → POSTs assets to /api/v1/capability-registry/host-inventory when the
 *       endpoint is reachable (wrangler dev --remote on integration-management)
 *     → always emits scripts/sql/cz_host_estate_inventory.sql +
 *       scripts/sql/cz_host_estate_bindings.sql (bindings have no API surface;
 *       inventory SQL is the fallback while deploy auth is blocked)
 *     → POSTs new capability routes via the registry API (falls back to SQL)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BASE = process.env.REGISTRY_BASE_URL ?? "http://127.0.0.1:8790";
const SERVICE_SECRET = process.env.SERVICE_SECRET;
const TENANT = "iw-customer-zero";
const WORKSPACE = "iw-customer-zero";
const HOST = "devin";
const EPOCH = 1;
const OBSERVED_AT = "2026-09-30T00:00:00Z";

const esc = (s) => s.replace(/'/g, "''");
const arr = (xs) => `ARRAY[${xs.map((x) => `'${esc(x)}'`).join(",")}]`;

// ── MCP servers (host manifest epoch 1: 63 attached/configured) ─────────────
// classes = capability envelope the server advertises — NOT its tool list.
const ok = (toolsCount, evidence = {}) => ({
  lifecycleState: "attached", authorizationState: "authenticated",
  healthState: "healthy", evidence: { listed: true, toolsCount, ...evidence },
});
const listed = (toolsCount, evidence = {}) => ({
  lifecycleState: "attached", authorizationState: "unknown",
  healthState: "healthy", evidence: { listed: true, toolsCount, ...evidence },
});
const unreachable = (why) => ({
  lifecycleState: "discovered", authorizationState: "unknown",
  healthState: "unavailable", evidence: { error: why },
});
const discovered = { lifecycleState: "discovered", authorizationState: "unknown", healthState: "unknown", evidence: {} };

const MCP_SERVERS = [
  // probed live this epoch
  ["devin", "devin", ["session.manage", "automation.manage", "schedule.manage", "playbook.manage", "knowledge.manage", "review.manage", "oncall.read", "codescan.manage", "billing.read", "mcp.install.manage", "repo.docs.ask"], { lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { listed: true, probe: "devin_automation_manage + X-Org-Id", probeResult: "authenticated", note: "DEVIN_SERVICE_USER_KEY + DEVIN_ORG_ID (vaulted) authorizes org reads; mcp_servers.manage + membership.view not granted; oncall/billing not enabled for org" } }],
  ["github", "github", ["repo.read", "repo.write", "issue.manage", "pull_request.manage", "actions.inspect", "code.search"], { lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { listed: true, probe: "get_me", probeResult: "ok", principal: "NirmalPrinceJ" } }],
  ["customer-io", "customer-io", ["messaging.campaign.manage", "messaging.audience.manage", "customer.profile.read", "messaging.broadcast.manage"], { lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { listed: true, toolsCount: 8, probe: "cio_auth_status", probeResult: "verified", account: "233350" } }],
  ["mailerlite", "mailerlite", ["marketing.campaign.manage", "marketing.subscriber.manage", "marketing.automation.manage", "marketing.group.manage"], { lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { listed: true, probe: "get_auth_status", probeResult: "authenticated" } }],
  ["pipedrive-openapi", "pipedrive", ["crm.account.read", "crm.deal.manage", "crm.activity.manage", "crm.lead.manage", "crm.person.manage", "mail.thread.read"], { lifecycleState: "attached", authorizationState: "unauthorized", healthState: "healthy", evidence: { listed: true, toolsCount: 213, probe: "getCurrencies", probeResult: "401" } }],
  ["gmail", "google-mail", ["email.thread.read", "email.draft.manage", "email.label.manage", "email.message.read"], { lifecycleState: "attached", authorizationState: "unknown", healthState: "degraded", evidence: { listed: true, toolsCount: 23, probe: "list_labels", probeResult: "connect_failed" } }],
  ["google-calendar", "google-calendar", ["calendar.event.read", "calendar.event.manage", "calendar.list"], { lifecycleState: "attached", authorizationState: "unknown", healthState: "degraded", evidence: { listed: true, toolsCount: 9, probe: "list_calendars", probeResult: "connect_failed" } }],
  ["apollo", "apollo", ["sales.prospect.search", "crm.account.enrich", "sales.sequence.manage", "sales.contact.manage", "analytics.read"], listed(98)],
  ["cloudflare-api", "cloudflare-api", ["deployment.inspect", "deployment.manage", "project.manage", "logs.read", "domain.manage"], listed(40)],
  ["neon", "neon", ["db.branch.manage", "db.sql.execute", "db.schema.manage", "db.migration.manage", "project.manage"], listed(40)],
  ["mcp-server-neon", "neon", ["db.branch.manage", "db.sql.execute", "db.schema.manage", "db.migration.manage"], discovered],
  ["descope", "descope", ["identity.user.manage", "identity.audit.read", "identity.tenant.manage", "identity.flow.manage"], listed(10)],
  // attached earlier epochs / manifest-visible, not probed this epoch
  ["supabase", "supabase", ["db.sql.execute", "db.schema.manage", "auth.user.manage", "storage.manage"], discovered],
  ["notion", "notion", ["docs.read", "docs.write", "wiki.search", "database.query"], discovered],
  ["google-drive", "google-drive", ["file.read", "file.write", "file.search", "folder.manage"], discovered],
  ["google-chat", "google-chat", ["chat.message.read", "chat.message.send", "chat.space.manage"], discovered],
  ["netlify", "netlify", ["deployment.inspect", "deployment.manage", "site.manage", "dns.manage"], discovered],
  ["terraform", "terraform", ["iac.plan", "iac.apply", "iac.state.manage", "registry.discover"], discovered],
  ["aws-mcp", "aws", ["cloud.resource.read", "cloud.resource.manage"], discovered],
  ["figma", "figma", ["design.read", "design.write", "design.connect.map", "diagram.generate", "shader.manage", "plugin.manage"], discovered],
  ["playwright", "playwright", ["browser.navigate", "browser.interact", "browser.test"], discovered],
  ["hugging-face", "huggingface", ["ml.model.discover", "ml.dataset.discover", "ml.paper.read"], discovered],
  ["genspark", "genspark", ["agent.task.execute"], discovered],
  ["infisical", "infisical", ["secrets.read", "secrets.manage"], discovered],
  ["hermes", "spineworkspace", ["execution.run", "workflow.execute"], discovered],
  ["omniroute", "spineworkspace", ["model.route", "model.infer"], { lifecycleState: "attached", authorizationState: "unknown", healthState: "degraded", evidence: { listed: true, probe: "omniroute_get_health", probeResult: "api_404_routes", note: "server up; /v1/api/* endpoints 404 — API surface version mismatch" } }],
  ["iw-mcppool", "spineworkspace", ["connector.route", "capability.execute", "tool.invoke"], discovered],
  ["iw-mcppool-http", "spineworkspace", ["connector.route", "capability.execute", "tool.invoke"], discovered],
  ["spineworkspace", "spineworkspace", ["spine.work.read", "spine.work.manage"], unreachable("list_tools failed")],
  ["iw-spine", "spineworkspace", ["spine.entity.read", "spine.entity.manage"], unreachable("list_tools failed")],
  // cloudflare plane
  ["cloudflare-observability", "cloudflare", ["observability.logs.read", "observability.metrics.read"], discovered],
  ["cloudflare-builds", "cloudflare", ["builds.inspect", "builds.logs.read"], discovered],
  ["cloudflare-bindings", "cloudflare", ["workers.bindings.manage"], discovered],
  ["cloudflare-ai-search", "cloudflare", ["ai_search.query", "ai_search.manage"], discovered],
  ["cloudflare-graphql", "cloudflare", ["analytics.query"], discovered],
  ["cloudflare-radar", "cloudflare", ["radar.intel.read"], discovered],
  ["cloudflare-casb", "cloudflare", ["casb.posture.read"], discovered],
  ["cloudflare-dex", "cloudflare", ["dex.monitoring.read"], discovered],
  ["cloudflare-audit-logs", "cloudflare", ["audit.logs.read"], discovered],
  ["cloudflare-dns-analytics", "cloudflare", ["dns.analytics.read"], discovered],
  ["cloudflare-logpush", "cloudflare", ["logpush.manage"], discovered],
  ["cloudflare-ai-gateway", "cloudflare", ["ai_gateway.manage"], discovered],
  ["cloudflare-agents", "cloudflare", ["agents.manage"], discovered],
  ["cloudflare-containers", "cloudflare", ["sandbox.execute", "sandbox.file.manage"], discovered],
  ["cloudflare-browser", "cloudflare", ["browser.automate"], discovered],
  ["cloudflare-docs", "cloudflare", ["docs.read"], discovered],
  // docs / knowledge / utility plane
  ["context7", "context7", ["docs.read", "docs.resolve"], discovered],
  ["mintlify", "mintlify", ["docs.read"], discovered],
  ["mintlify-index", "mintlify", ["docs.read"], discovered],
  ["deepwiki", "deepwiki", ["repo.docs.read", "repo.docs.ask"], discovered],
  ["openaiDeveloperDocs", "openai", ["docs.read"], discovered],
  ["SuperhumanDocs", "superhuman", ["docs.read"], discovered],
  ["spineworkspace-docs", "spineworkspace", ["docs.read"], discovered],
  ["perplexity", "perplexity", ["research.search", "research.query", "research.report"], unreachable("list_tools failed")],
  ["Perplexity", "perplexity", ["research.search", "research.query"], discovered],
  ["perplexity-ask", "perplexity", ["research.query"], discovered],
  ["exa-code", "exa", ["code.search"], discovered],
  ["sequential-thinking", "sequential-thinking", ["reasoning.assist"], discovered],
  ["fetch", "fetch", ["http.fetch"], discovered],
  ["time", "time", ["time.read", "time.convert"], discovered],
  ["memory", "memory", ["memory.entity.read", "memory.entity.write", "memory.graph.query"], discovered],
  ["filesystem", "filesystem", ["file.read", "file.write"], discovered],
  ["filesystem-spineworkspace", "filesystem", ["file.read", "file.write"], discovered],
  ["filesystem-docs", "filesystem", ["file.read", "file.write"], discovered],
  ["filesystem-workspace", "filesystem", ["file.read", "file.write"], discovered],
];

// ── Non-MCP host surfaces ────────────────────────────────────────────────────
const AGENTS = [
  ["ai-ml-engineer", ["agent.execute", "ml.model.integrate"]],
  ["cloudflare-specialist", ["agent.execute", "cloudflare.manage"]],
  ["data-analyst", ["agent.execute", "analytics.read", "kpi.analyze"]],
  ["devops-engineer", ["agent.execute", "infra.manage", "ci.manage"]],
  ["documentation-writer", ["agent.execute", "docs.write"]],
  ["spineworkspace-human-ai-twin", ["agent.execute", "twin.interact"]],
  ["spineworkspace-twin-orchestrator", ["agent.execute", "twin.orchestrate"]],
  ["spineworkspace-twin-workbench", ["agent.execute", "twin.workbench"]],
  ["integration-architect", ["agent.execute", "integration.design"]],
  ["spine-developer", ["agent.execute", "spine.schema.manage"]],
  ["subagent_explore", ["agent.execute", "repo.read"]],
  ["subagent_general", ["agent.execute", "repo.write"]],
  ["zed-production-twin", ["agent.execute", "pair.program"]],
].map(([id, classes]) => ({
  assetId: `agent:${id}`, assetKind: "agent", provider: "devin",
  transport: "local", capabilityClasses: classes,
  ...listed(undefined, { surface: "subagent_profiles" }),
}));

const HOST_SURFACES = [
  { assetId: "model:omniroute", assetKind: "model", provider: "spineworkspace", transport: "local", capabilityClasses: ["model.infer", "model.route"], lifecycleState: "attached", authorizationState: "unknown", healthState: "degraded", evidence: { listed: true, surface: "omniroute dv/* iw-*", probe: "omniroute_get_health", probeResult: "api_404_routes" } },
  { assetId: "model:devin-embedded", assetKind: "model", provider: "devin", transport: "local", capabilityClasses: ["model.infer"], ...listed(undefined, { surface: "host runtime model" }) },
  { assetId: "skills:repo", assetKind: "skill", provider: "devin", transport: "local", capabilityClasses: ["skill.invoke"], ...listed(undefined, { surface: ".agents/skills, .devin/skills" }) },
  { assetId: "skills:global", assetKind: "skill", provider: "devin", transport: "local", capabilityClasses: ["skill.invoke"], ...listed(undefined, { surface: "~/.claude, ~/.cursor, ~/.agents skills" }) },
  { assetId: "skills:plugin-spineworkspace", assetKind: "skill", provider: "devin", transport: "local", capabilityClasses: ["skill.invoke"], ...listed(undefined, { surface: "spineworkspace plugin manifest" }) },
  // Devin-native primitives (via the devin MCP server's manage tools) —
  // epoch 2: verified live against org-ea954b43a41346f881b94bf64e828923
  // via DEVIN_SERVICE_USER_KEY + X-Org-Id.
  { assetId: "primitive:automations", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.manage", "automation.trigger"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_automation_manage", instances: 6, ids: ["auto-54edba4470324ec9a678b14d2ac6709f", "auto-f07722d371d44d9aa43015159ecba1bd", "auto-4fd7c1439de34588bd2b30cbe79a0340", "auto-263dd078eeab416e93fe000c0641643f", "auto-3b88193f9b6e4c07a82948a3c2a7e682", "auto-b457b04afe874b278e413ee22cc69f68"], names: ["Weekly Changelog", "Dependency Vulnerability Scanner", "Code Pattern Enforcer", "Weekly Status Digest", "Cloudflare Security Audit", "Changelog maintenance (spineworkspace-live)"] } },
  { assetId: "primitive:schedules", assetKind: "schedule", provider: "devin", transport: "mcp", capabilityClasses: ["schedule.manage", "session.schedule"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_schedule_manage", instances: 0, note: "empty — no scheduled sessions" } },
  { assetId: "primitive:sessions", assetKind: "task", provider: "devin", transport: "mcp", capabilityClasses: ["session.create", "session.interact", "session.search"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_session_search", instances: 104 } },
  { assetId: "primitive:playbooks", assetKind: "workflow", provider: "devin", transport: "mcp", capabilityClasses: ["playbook.manage"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_playbook_manage", instances: 0 } },
  { assetId: "primitive:knowledge", assetKind: "memory", provider: "devin", transport: "mcp", capabilityClasses: ["knowledge.manage", "knowledge.suggest"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_knowledge_manage", instances: 16 } },
  { assetId: "primitive:oncall", assetKind: "native_tool", provider: "devin", transport: "mcp", capabilityClasses: ["oncall.read", "oncall.page"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "unavailable", evidence: { surface: "devin_oncall_manage", probeResult: "oncall not enabled for this organization" } },
  { assetId: "primitive:reviews", assetKind: "native_tool", provider: "devin", transport: "mcp", capabilityClasses: ["review.trigger", "review.read"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_review_manage", note: "per-PR actions only (trigger/get_status/get_findings/report_triage)" } },
  { assetId: "primitive:code-scans", assetKind: "native_tool", provider: "devin", transport: "mcp", capabilityClasses: ["codescan.manage", "finding.remediate"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_code_scan_manage", instances: 0, profiles: 0 } },
  { assetId: "primitive:billing-tags", assetKind: "native_tool", provider: "devin", transport: "mcp", capabilityClasses: ["billing.tag.manage", "usage.report"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "unavailable", evidence: { surface: "devin_billing_tag_manage", probeResult: "billing tags not enabled for this organization" } },
  { assetId: "primitive:mcp-installs", assetKind: "plugin", provider: "devin", transport: "mcp", capabilityClasses: ["mcp.install.manage"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "degraded", evidence: { surface: "GET /v3/organizations/{org}/mcp-servers", catalog: 185, installed: 1, installedIds: ["cloudflare-ai-gateway"], probeResult: "read OK; install/update blocked — org.mcp_servers.manage not granted to service user", classification: { native_preferred: ["aws", "cloudflare-audit-logs", "cloudflare-casb", "cloudflare-dex", "cloudflare-dns-analytics", "cloudflare-docs", "cloudflare-graphql", "cloudflare-logpush", "cloudflare-observability", "cloudflare-radar", "context7", "deepwiki", "exa", "figma-remote", "gmail", "google-calendar", "google-drive", "grafana-remote", "hugging-face", "mintlify", "mintlify-index", "neon", "notion", "perplexity", "supabase-remote", "cloudflare-api"], duplicate_optional: ["attio", "clerk", "linear", "posthog", "postman", "sanity", "sentry", "stripe"], unsupported_no_catalog_url: ["firecrawl", "hubspot", "netlify", "playwright"], basis: "session-connected ∧ catalog-manifest-url; duplicate = in catalog but not session-connected; unsupported = no catalog URL (netlify is custom-installable)" } } },
  { assetId: "primitive:org-users", assetKind: "native_tool", provider: "devin", transport: "mcp", capabilityClasses: ["org.user.list"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "degraded", evidence: { surface: "devin_user_list", probeResult: "403 — org.membership.view not granted to service user" } },
  { assetId: "primitive:integrations", assetKind: "connected_app", provider: "devin", transport: "mcp", capabilityClasses: ["integration.list", "settings.lookup"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { surface: "devin_list_integrations", installed: ["github"], notInstalled: ["gitlab", "bitbucket", "azure-devops", "jira", "linear", "slack", "microsoftTeams"] } },
  // runtime surfaces
  { assetId: "runtime:devin-vm", assetKind: "sandbox", provider: "devin", transport: "local", capabilityClasses: ["shell.execute", "process.run", "file.system"], ...listed(undefined, { surface: "exec/file tools" }) },
  { assetId: "runtime:browser", assetKind: "browser", provider: "devin", transport: "local", capabilityClasses: ["browser.use"], ...listed(undefined, { surface: "browser tools" }) },
  // org-scoped automation instances (epoch 2 — live enumeration, all enabled)
  { assetId: "automation:auto-54edba4470324ec9a678b14d2ac6709f", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.trigger", "session.start"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { name: "Weekly Changelog", trigger: "schedule:recurring", action: "start_session", orgScope: true, enabled: true } },
  { assetId: "automation:auto-f07722d371d44d9aa43015159ecba1bd", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.trigger", "session.start"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { name: "Dependency Vulnerability Scanner", trigger: "schedule:recurring", action: "start_session", orgScope: true, enabled: true } },
  { assetId: "automation:auto-4fd7c1439de34588bd2b30cbe79a0340", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.trigger", "session.start"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { name: "Code Pattern Enforcer", trigger: "schedule:recurring", action: "start_session", orgScope: true, enabled: true } },
  { assetId: "automation:auto-263dd078eeab416e93fe000c0641643f", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.trigger", "session.message"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { name: "Weekly Status Digest", trigger: "schedule:recurring", action: "message_session", orgScope: true, enabled: true } },
  { assetId: "automation:auto-3b88193f9b6e4c07a82948a3c2a7e682", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.trigger", "session.start"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { name: "Cloudflare Security Audit", trigger: "schedule:recurring", action: "start_session", orgScope: true, enabled: true } },
  { assetId: "automation:auto-b457b04afe874b278e413ee22cc69f68", assetKind: "automation", provider: "devin", transport: "mcp", capabilityClasses: ["automation.trigger", "session.start"], lifecycleState: "attached", authorizationState: "authenticated", healthState: "healthy", evidence: { name: "Changelog maintenance (spineworkspace-live)", trigger: "github:pull_request", action: "start_session", orgScope: true, enabled: true } },
];

const ASSETS = [
  ...MCP_SERVERS.map(([assetId, provider, classes, st]) => ({
    id: `hei_${TENANT}_${HOST}_mcp_server_${assetId}`,
    host: HOST, assetKind: "mcp_server", assetId, provider, transport: "mcp",
    capabilityClasses: classes, observedAt: OBSERVED_AT, inventoryEpoch: EPOCH, ...st,
  })),
  ...AGENTS.map((a) => ({
    id: `hei_${TENANT}_${HOST}_agent_${a.assetId.replace(/^agent:/, "")}`,
    host: HOST, transport: a.transport, provider: a.provider,
    assetKind: a.assetKind, assetId: a.assetId, capabilityClasses: a.capabilityClasses,
    lifecycleState: a.lifecycleState, authorizationState: a.authorizationState,
    healthState: a.healthState, evidence: a.evidence, observedAt: OBSERVED_AT,
    inventoryEpoch: EPOCH,
  })),
  ...HOST_SURFACES.map((s) => ({
    id: `hei_${TENANT}_${HOST}_${s.assetKind}_${s.assetId.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
    host: HOST, provider: s.provider, transport: s.transport,
    assetKind: s.assetKind, assetId: s.assetId, capabilityClasses: s.capabilityClasses,
    lifecycleState: s.lifecycleState, authorizationState: s.authorizationState,
    healthState: s.healthState, evidence: s.evidence, observedAt: OBSERVED_AT,
    inventoryEpoch: EPOCH,
  })),
];

// ── New eligibility bindings — ONLY assets with live auth evidence ──────────
// Discovered/attached-but-unauthorized assets (pipedrive 401, gmail/calendar
// connect failures) get inventory rows but NO binding: discovery != authority.
const NEW_BINDINGS = [
  {
    id: "cnb_cz_devin_mcp_devin", provider: "devin", transport: "mcp",
    scopes: ["session.manage", "automation.manage", "knowledge.manage", "schedule.manage", "playbook.manage", "codescan.manage", "integration.list", "mcp.install.read", "repo.docs.ask"],
    assetRef: `hei_${TENANT}_${HOST}_mcp_server_devin`,
  },
  {
    id: "cnb_cz_devin_mcp_github", provider: "github", transport: "mcp",
    scopes: ["repo.read", "repo.pr.read"],
    assetRef: `hei_${TENANT}_${HOST}_mcp_server_github`,
  },
  {
    id: "cnb_cz_devin_mcp_customerio", provider: "customer-io", transport: "mcp",
    scopes: ["messaging.campaign.manage", "customer.profile.read"],
    assetRef: `hei_${TENANT}_${HOST}_mcp_server_customer-io`,
  },
  {
    id: "cnb_cz_devin_mcp_mailerlite", provider: "mailerlite", transport: "mcp",
    scopes: ["marketing.campaign.manage", "marketing.subscriber.manage"],
    assetRef: `hei_${TENANT}_${HOST}_mcp_server_mailerlite`,
  },
];

// ── Routes — repo.read / repo.pr.read gain an MCP host route alongside the
// existing host_api route (multi-route capability per canonical model). ──────
const NEW_ROUTES = [
  { capabilityId: "repo.read", bindingId: "cnb_cz_devin_mcp_github", tool: "github.repo.read", transport: "mcp", risk: "read", approval: false },
  { capabilityId: "repo.pr.read", bindingId: "cnb_cz_devin_mcp_github", tool: "github.repo.pr.read", transport: "mcp", risk: "read", approval: false },
];

// ── SQL emission (fallback + bindings path) ─────────────────────────────────
mkdirSync(join(root, "scripts/sql"), { recursive: true });

const invValues = ASSETS.map((a) =>
  `('${esc(a.id)}','${TENANT}','${WORKSPACE}','${a.host}','${a.assetKind}','${esc(a.assetId)}',` +
  `${a.provider ? `'${esc(a.provider)}'` : "NULL"},'${a.transport}',${arr(a.capabilityClasses)},` +
  `'${a.lifecycleState}','${a.authorizationState}','${a.healthState}',` +
  `'${a.observedAt}'::timestamptz,${a.inventoryEpoch},'${esc(JSON.stringify(a.evidence))}'::jsonb)`
).join(",\n  ");

writeFileSync(join(root, "scripts/sql/cz_host_estate_inventory.sql"),
`INSERT INTO platform.host_environment_inventory
  (id, tenant_id, workspace_id, host, asset_kind, asset_id, provider, transport,
   capability_classes, lifecycle_state, authorization_state, health_state,
   observed_at, inventory_epoch, evidence)
VALUES
  ${invValues}
ON CONFLICT (tenant_id, workspace_id, host, asset_kind, asset_id) DO UPDATE SET
  provider = EXCLUDED.provider,
  transport = EXCLUDED.transport,
  capability_classes = EXCLUDED.capability_classes,
  lifecycle_state = EXCLUDED.lifecycle_state,
  authorization_state = EXCLUDED.authorization_state,
  health_state = EXCLUDED.health_state,
  observed_at = EXCLUDED.observed_at,
  inventory_epoch = EXCLUDED.inventory_epoch,
  evidence = EXCLUDED.evidence,
  updated_at = now();
`);

const bindValues = NEW_BINDINGS.map((b) =>
  `('${b.id}','${TENANT}','${WORKSPACE}','${HOST}','${b.provider}','${b.transport}','active',` +
  `${arr(b.scopes)},'1','healthy',ARRAY['one-access.host'],'${b.assetRef}')`
).join(",\n  ");

writeFileSync(join(root, "scripts/sql/cz_host_estate_bindings.sql"),
`INSERT INTO spine.connection_binding
  (id, tenant_id, workspace_id, host, provider, transport, authorization_status,
   granted_scopes, capability_version, health, policy_refs, asset_ref)
VALUES
  ${bindValues}
ON CONFLICT (id) DO UPDATE SET
  authorization_status = EXCLUDED.authorization_status,
  granted_scopes = EXCLUDED.granted_scopes,
  health = EXCLUDED.health,
  asset_ref = EXCLUDED.asset_ref,
  updated_at = now();
`);

const routeValues = NEW_ROUTES.map((r) =>
  `('cr_${TENANT}_${r.bindingId.replace(/^cnb_cz_/, "")}_${r.capabilityId}','${TENANT}','${WORKSPACE}',` +
  `'${r.capabilityId}','${r.bindingId}','${r.tool}','${r.transport}','${r.risk}',${r.approval},` +
  `ARRAY[]::TEXT[],ARRAY[]::TEXT[],NULL,NULL,TRUE)`
).join(",\n  ");

writeFileSync(join(root, "scripts/sql/cz_host_estate_routes.sql"),
`INSERT INTO platform.capability_routes
  (route_id, tenant_id, workspace_id, capability_id, connection_binding_id,
   tool_or_action_name, transport, risk_class, requires_approval,
   allowed_roles, allowed_task_types, estimated_cost, latency_class, enabled)
VALUES
  ${routeValues}
ON CONFLICT (route_id) DO UPDATE SET
  enabled = TRUE,
  updated_at = now();
`);

// ── API path when reachable ──────────────────────────────────────────────────
async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-service-secret": SERVICE_SECRET ?? "",
      "x-tenant-id": TENANT,
      "x-workspace-id": WORKSPACE,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`POST ${path} -> ${res.status}: ${text.slice(0, 200)}`);
  return text;
}

let apiStatus = "skipped";
if (SERVICE_SECRET) {
  try {
    // host-inventory endpoint: each upsert is one DB subrequest; a single
    // Worker invocation caps at ~50 — chunk batches under the limit.
    const CHUNK = 40;
    for (let i = 0; i < ASSETS.length; i += CHUNK) {
      await post("/api/v1/capability-registry/host-inventory", { assets: ASSETS.slice(i, i + CHUNK) });
    }
    apiStatus = `inventory_api_ok(${ASSETS.length})`;
  } catch (e) {
    apiStatus = `inventory_api_unavailable(${String(e.message ?? e).slice(0, 80)}) — use SQL`;
  }
  try {
    for (const r of NEW_ROUTES) {
      await post("/api/v1/capability-registry/route", {
        route: {
          routeId: `cr_${TENANT}_${r.bindingId.replace(/^cnb_cz_/, "")}_${r.capabilityId}`,
          capabilityId: r.capabilityId, connectionBindingId: r.bindingId,
          toolOrActionName: r.tool, transport: r.transport, riskClass: r.risk,
          requiresApproval: r.approval, allowedRoles: [], allowedTaskTypes: [],
        },
      });
    }
    apiStatus += `; routes_api_ok(${NEW_ROUTES.length})`;
  } catch (e) {
    apiStatus += `; routes_api_unavailable(${String(e.message ?? e).slice(0, 80)}) — use SQL`;
  }
}

console.log(JSON.stringify({
  assets: ASSETS.length,
  byKind: ASSETS.reduce((m, a) => ((m[a.assetKind] = (m[a.assetKind] ?? 0) + 1), m), {}),
  newBindings: NEW_BINDINGS.map((b) => b.id),
  newRoutes: NEW_ROUTES.map((r) => r.capabilityId),
  apiStatus,
  sql: ["cz_host_estate_inventory.sql", "cz_host_estate_bindings.sql", "cz_host_estate_routes.sql"],
}, null, 1));
