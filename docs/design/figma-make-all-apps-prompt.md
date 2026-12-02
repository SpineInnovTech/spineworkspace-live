# Figma Make prompt set: every SpineWorkspace app in one prototype

**How to use:** start a new Figma Make file. Paste Prompt 1 and let it build. Then paste Prompts 2 to 10 one at a time in the same chat, checking each result before the next. Where a prompt says "attach", export the matching UX Pilot screens as images (pages `jBZl1QRn1hwdcUtB9yJq` and `Pm8OPC1phTS2h0BRASEg`) and attach them as references.

**What it combines:** six apps in one React prototype. Route prefixes stand in for the real hosts, so the flows between apps are clickable.

| Prefix | App | Real host |
| --- | --- | --- |
| `/site` | Marketing front door | spineworkspace.com |
| `/auth` | One Auth: sign-in, sign-up, onboarding, workspace choice | app.spineworkspace.com |
| `/workspace` | Human Workbench: where people work | Human Workbench host |
| `/platform` | Platform Console: integrate, configure, govern | platform.spineworkspace.com |
| `/agentic` | Agentic Home: where the Twin and agents work | ai.spineworkspace.com |
| `/operator` | Internal Operator Console, for operators only | admin.spineworkspace.com |

---

## Prompt 1: foundation (tokens, shared components, six shells, routing)

```
Build one React + Tailwind prototype that combines every SpineWorkspace app into a single connected product. Product promise: "Context you own. AI you rent. Approval in between." Desktop first, 1440px. All numbers and IDs are sample data.

APPS AND ROUTES (route prefixes stand in for the real hosts):
/site (marketing front door), /auth (One Auth: sign in, sign up, onboarding, workspace choice), /workspace (Human Workbench), /platform (Platform Console), /agentic (Agentic Home), /operator (Internal Operator Console, operators only).

DESIGN TOKENS: one file, src/theme/tokens.ts, used everywhere; never hard-code colours in components.
- Customer apps: white #FFFFFF base and cards; ice-blue #EAF6FC for subtle backgrounds, hover, selection and freshness; borders #E2E8F0; radii 10-12px; primary blue #00A1E0 for actions, links and active states; navy #0F172A for headings, sidebar structure, auth brand panels and policy bars. No purple or indigo anywhere.
- Operator Console only: dark-compact navy (#080E2B canvas, #0F1838 cards, #1E293B borders, sky #38BDF8, amber #F59E0B, rose #FB7185), dense.
- Type: Inter for UI; JetBrains Mono for IDs, versions, planHash, checksums, latency, scopes, endpoints, API routes. Icons: Lucide 1.5px outline. No emojis.
- Status states, one component, six values: Verified live (green #059669 on #ECFDF5), Partial / Pending (amber #D97706 on #FFFBEB), Contract required / Info (blue #0284C7 on #E0F2FE), Unavailable / Denied / Drifted (rose #E11D48 on #FFF1F2), Not configured / Empty (slate #64748B on #F1F5F9), Healthy (green).

SHARED COMPONENTS (src/components/shared, reused by every app):
AppSwitcher, TopBar, StatusBar, PageHeader, KpiCard, DataTable, InspectorDrawer, GovernanceRail, StatusPill, LifecycleRail (Available -> Installed -> Bound -> Enabled -> Healthy -> Authorized -> Executable), ApprovalDecisionCard, ReceiptRail (Executing -> Verifying Readback -> Reconciled), CorrelationId (mono chip with copy), EmptyState, ContractRequiredState, SampleDataBadge.
ApprovalDecisionCard is the ONLY place a person approves or rejects an action, in any app: plan title, planHash (mono), action diff, One Access trace (decisionId, policyVersion, winning scope), required audit reason, buttons "Approve & Bind planHash" and "Reject", then the ReceiptRail and correlation ID. Never build a second approval UI.

SESSION SIMULATION (src/state/session.ts): signedIn, actor {name, role: Viewer | Editor | Org Admin | Operator}, organization, workspace, environment, arrivedFromHost (null | "Claude" | "ChatGPT"). Add a small collapsible "Preview as" panel at the bottom-left to switch role and arrivedFromHost; label it "Prototype controls".

NAVIGATION LAW:
- Customer apps share a 48px TopBar: Spine InnovTech mark | AppSwitcher (Workbench, Platform, Agentic Home) | Org > Workspace > Environment pill | Cmd+K search | Gateway pill "7/7 · 2ms" | bell with pending approvals | Help | avatar menu (Profile, One Access scope, Sign out).
- The Operator Console is never in the customer AppSwitcher. When role = Operator, the avatar menu shows "Operator Console", which opens /operator in its own dark shell.
- Every app route needs a session. Without one, redirect to /auth/login?next=<route> and return to exactly that route after sign-in.
- A 28px StatusBar on every app: GATEWAY: 7/7 HEALTHY · 2MS | CONTRACT: 2026-11-28.PLATFORM-RUNTIME.V1 | BUILD SHA | SampleDataBadge.

SAMPLE DATA: one module, src/data/sample.ts (organization Acme, workspaces Production / Staging / Sandbox, connections, MCP servers, plans, notes, agents, executions). Pages read from it; nothing is hard-coded in pages.

RULES: no "L0-L6" or "Level 1/2" labels; one honest state per widget; catalog visibility never implies permission; every widget shows an explicit state; destinations are "Spine Fabric"; sample model names are current (for example "Claude Sonnet 5.5 · Governed Router").

BUILD NOW: tokens, shared components, session simulation, routing with the redirect rule, and the six app shells with the sidebars below. Every sidebar item gets a route that renders PageHeader plus a "Not configured" EmptyState for now. Do not build page content yet.

SIDEBARS
/workspace (Human Workbench, 256px): Home; My Work; Approvals; Inbox; Activity.
/platform (Platform Console, 256px, groups):
 PLATFORM: Overview; Activity & Readiness
 ECOSYSTEM & MARKETPLACES: Connector Marketplace; MCP Marketplace; Plugins, Skills & Accelerators; Connected AI Hosts
 INTEGRATE & CONFIGURE: Integration Manager; Activation Manager; Configuration Manager; Integration Routes & Mapping; Capability Fabric & MCP Pool
 CONTEXT & MEMORY: Memory & Knowledge; Memory Planes & Triage; Book of Records & Spine Fabric; Context Bundles & Projections; Files & Media; Continuity & Checkpoints; Pipelines & Event Backbone
 GOVERN & OBSERVE: Approvals & Execution; Governance Policies; Hermes Executions & Readback; Fortress Audit & Traces; Observability & Health
 DEVELOPERS: API Playground; API Keys & Service Principals; Webhooks & Deliveries; Request Logs & Usage
 ORGANIZATION ADMIN: Organization & Workspaces; Members & One Access; One Auth & Security; Billing & Metering
 pinned: Settings; Help Center
 Right rail 300px (collapsible): Governance Queue, Recent Activity with correlation IDs, Role & Authority notice.
/agentic (Agentic Home, Open WebUI style, 260px): "+ New Work Session"; search; Chats; Agents & Live Runs; Models & Routing; Prompts & Tools; Playground & Evaluations; Conversations; history groups Pinned Work, Today, Previous 7 Days. Collapsible 300px inspector drawer on the right.
/operator (dark, 240px): Estate; Tenancy; Configuration; Runtime; Registries; Connectivity; Data; Governance; Intelligence; Execution; Change; Trust; Delivery; Commercial; Monitor (read-only). Top bar badge "INTERNAL STAFF ONLY · DEFAULT-DENY" and amber pill "Support access: metadata-only".
```

## Prompt 2: front door and One Auth (`/site`, `/auth`)

```
Build the marketing front door and One Auth pages. Attach: the UX Pilot sign-in, AI-host sign-in and onboarding screens.

/site (marketing home, light, no app shell): hero "Context you own. AI you rent. Approval in between."; primary "Get started" (to /auth/signup) and "Sign in" (to /auth/login). Section "Open the platform apps" as cards: Human Workbench (live, "Open" to /workspace), Platform Console (live, "Open" to /platform/overview), Agentic Home ("Coming soon", no link), Spine Network ("Connect Claude, ChatGPT and other AI hosts over MCP", to a short /site/spine-network page with the endpoint https://mcp.spineworkspace.com/mcp), Documentation. Do not offer the Operator Console. An integration logo grid (Salesforce, HubSpot, Slack, GitHub, Gmail, Stripe, Zendesk, Notion and more); each logo links to /platform/connector-marketplace through sign-in, aria-label "Connect <name> in the Connector Marketplace".

/auth/login and /auth/signup: split screen; left 45% navy brand panel with the promise and three trust points; right white card on ice-blue. Tabs Sign In | Create Account; Continue with Google, GitHub, Microsoft, Enterprise SSO (SAML/OIDC with work-domain lookup); "or continue with work email"; email, password, primary "Sign In"; "Forgot password / Recovery", "Accept an invitation"; MFA & Passkey readiness strip (TOTP, WebAuthn Passkeys, Recovery Codes). After sign-in go to ?next or /workspace.

AI-host variant (when arrivedFromHost is set or next starts with /auth/host): host chip "Claude", line "Connecting Claude to SpineWorkspace", helper "Sign in or create an account. You'll return to Claude to finish connecting.", Create Account selected, 3-step hint Sign in -> Set up workspace -> Back to Claude.

/auth/onboarding: centred 640px card, 4-step progress: Organization name, Industry, Operating profile, Primary focus cards (Platform Control Plane, Integrations & MCP, Agentic AI, Governance); notice "Setup does not widen One Access permissions. Discovery is not authorization."; "Back", "Create Workspace". AI-host arrivals see the banner "You'll return to Claude when setup is done".

/auth/workspace: workspace choice for people with several workspaces (cards with role and environment).

/auth/host/connected: "Claude is connected" with the scopes granted, "Return to Claude", and "Open your workspace".
```

## Prompt 3: Human Workbench (`/workspace`)

```
Build the Human Workbench core (no domain workbenches). It is where people do Work and make approval decisions.
- Home: greeting, My Work summary, approvals waiting on me (count + top 3), Twin suggestions with "Open in Agentic Home", recent activity.
- My Work: Work items table (work_id mono, title, owner, status, due, linked context), filters, Work detail drawer with linked notes and records.
- Approvals: list of plans waiting on me (risk tier, requester Human or Twin, source app: Agentic Home, Claude, Platform), expiry countdown; selecting one opens the shared ApprovalDecisionCard in full. Deep link /workspace/approvals?plan=<planId> opens that plan directly (this is the link Claude and other AI hosts send people to).
- Inbox: notifications for proposals, readback failures and mentions.
- Activity: my decisions and outcomes with correlation IDs.
```

## Prompt 4: Platform Console, part 1 (overview, marketplaces, integrate)

```
Build these /platform pages with the shared components. Attach: the UX Pilot Overview, Activity & Readiness, marketplaces, Integration Manager, Activation, Configuration, Routes and Capability Fabric screens.
- Overview: KPIs Active Connections 24, MCP Servers Online 6, Canonical Context Governed (Synced 2m ago), Pending Governance Approvals 4 (1 overdue); Activity Trends chart (Runs, Syncs, Approvals; 24h/7d/30d); Platform Authority & Contract Status Matrix (12 owners); Integration Health table.
- Activity & Readiness: tabs Readiness Checklist, My Decisions, Execution Outcomes; 5-step tracker Auth verified -> Provider connected -> Capability bound -> Context Bundle fresh -> First governed execution reconciled; filterable timeline with correlation IDs.
- Connector Marketplace: "spine-marketplace · 191 Apps · 128 Available", policy banner "Catalog visibility never implies execution permission." with checksum; search, categories, route chips Spine Connector / Managed OAuth / Native MCP; card grid with LifecycleRail; inspector with deny-wins Platform -> Tenant -> Workspace -> User, scopes, provenance, "Connect via Integration Manager".
- MCP Marketplace: endpoint https://mcp.spineworkspace.com/mcp with "Copy Endpoint"; tabs Third-Party MCP Servers, Spine MCP Tool Packs, Registry Submissions; "Install to Org MCP Pool".
- Plugins, Skills & Accelerators: tabs Internal Packages, Domain Packs, Skills, Workflows, Accelerators; table with required connectors (missing in rose), version, checksum, lifecycle; "Inspect Manifest" drawer.
- Connected AI Hosts: 10 hosts (ChatGPT, Claude Code, Cursor, Gemini CLI, Grok, VS Code / GitHub Copilot, Microsoft 365 Copilot, Windsurf, Perplexity, Generic MCP Registry) with package ID, setup mode, config snippet, verification, sessions, "Setup Guide", "Revoke Host Access".
- Integration Manager: sub-tabs Overview, Resources, Authorization, Mapping, Sync & Events, Health, Activity, Settings; KPIs; connections table (OAuth custody Spine Broker / AI Host, readback state); provider inspector (granted vs missing scopes; "Revoke immediately invalidates MCP & Agent access"); webhook & sync events.
- Activation Manager: "Salesforce -> Spine Fabric Activation" with a 5-step stepper (Provider Authorized, Scopes Granted, Readback Verified, Spine Bindings Mapped, Live Context Sync), readback evidence, activation queue.
- Configuration Manager: environment cards Production / Staging (Drifted) / Sandbox; Plan Freeze banner; diff table with "Promote to Prod"; secrets as vault:// references only; promotion history.
- Integration Routes & Mapping: KPIs; routes table (Salesforce -> spine.account, Stripe -> spine.subscription, HubSpot -> spine.contact, Zendesk -> spine.ticket); 8-stage strip ANALYZE -> ... -> NORMALIZE; field mapping preview with a rose E164 warning row.
- Capability Fabric & MCP Pool: tabs Capability Registry, Organization MCP Pool, Live JSON-RPC Inspector; registry (Read / Prepare / Governed Act); JSON-RPC 2.0 inspector with host traces and One Access verdicts.
```

## Prompt 5: Platform Console, part 2 (context and memory)

```
Build the CONTEXT & MEMORY pages. Context is a living knowledge base read by people and AI agents; AI and Triage never overwrite canonical truth silently. Attach: the UX Pilot context and memory screens.
- Memory & Knowledge: plane tabs Living Notes, Organizational, Personal, Agentic, Triage & Promotion Queue; collections tree with live sync dots; a living note with version v12, "Read by 3 AI agents today", Human Reading View | Agent Context View, citation pills; amber strip "Twin & Triage proposed 1 update. Diff ready" with "Review Diff & Promote".
- Memory Planes & Triage: invariant banner; plane cards; triage candidates with "Promote to Org Memory", "Keep Personal Only", "Hold in Triage", "Discard"; inspector with diff, redaction check, audience preview.
- Book of Records & Spine Fabric: entity graph; ledger table; record dossier with v13 -> v14 diff and Agent Readability Preview.
- Context Bundles & Projections: bundle explorer showing what Workbench, Twin and MCP receive (scope, entities, redactions, freshness) with a Human vs Agent parity indicator; projection lag table with "Rebuild Projection".
- Files & Media: files and recordings with "Transcript Auto-Indexed", "Agent-Readable"; transcript drawer; "Promote Excerpt to Living Note / Triage".
- Continuity & Checkpoints: cross-host checkpoints (work_id, contextRevision, Web -> Claude Code -> Cursor); "Inspect Handoff Package".
- Pipelines & Event Backbone: 5-stage flow Provider Intake -> Normalize & Chunk -> Triage & Living KB Refresh -> Canonical Spine Write -> Projection & Agent Bundle Invalidation; runs; DLQ with "Replay Safely".
```

## Prompt 6: Platform Console, part 3 (govern and developers)

```
Build GOVERN & OBSERVE and DEVELOPERS.
- Approvals & Execution: the organization-wide queue for Org Admins. Correlation search ("X-Correlation-Id, planHash, or work_id") with trace strip Identity -> One Access -> Proposal -> Approval -> Hermes Dispatch -> Provider Readback -> Spine Reconciled. Left: proposals; right: the shared ApprovalDecisionCard (same component as /workspace/approvals).
- Governance Policies: rules table (action class, capability, risk tier, approvers/quorum, TTL, Plan Freeze window); editor drawer that needs an audit reason before "Save Rule".
- Hermes Executions & Readback: executions with planHash, idempotency key, ReceiptRail, receipt vs independent readback, "Inspect Receipt".
- Fortress Audit & Traces: full chain view; audit log with Retention Lock; "Export Evidence Bundle (JSON/CSV)".
- Observability & Health: /health/ready grid of 7 services; volume, error rate, P95 charts; SLO cards.
- API Playground: endpoint selector (/api/v1/platform/runtime, /api/v1/workspace/discovery, /api/v1/connectors/catalog, /api/v1/govern/approvals), "Send Request", "HTTP 200 · 14ms · X-Correlation-Id", JSON viewer, SDK and cURL tabs.
- API Keys & Service Principals: keys table; "Issue Expiring Key" modal showing the secret once; explicit empty state.
- Webhooks & Deliveries: receivers; delivery attempts with "Redeliver" and payload drawer.
- Request Logs & Usage: log table; usage cards (API calls, model tokens, units of operational work).
```

## Prompt 7: Platform Console, part 4 (organization admin, settings)

```
Build ORGANIZATION ADMIN and Settings.
- Organization & Workspaces: org profile; "Discovery is not authorization."; workspaces table; "+ Create Workspace".
- Members & One Access: members and roles; Deny-Wins Permission Simulator (scopes Platform / Tenant / Workspace / User = Allow / Deny / Inherit) with verdict "EFFECTIVE DECISION: DENIED. Denied at Tenant scope; downstream allows cannot widen authority"; active sessions with "Revoke".
- One Auth & Security: identity providers (Google, GitHub, Microsoft Entra ID, Enterprise SAML/OIDC); posture (MFA %, session timeout, IP allowlist, SCIM).
- Billing & Metering: plan; units of operational work; quota bars; invoices.
- Settings & Help: profile, preferences, notifications, Personal AI & Memory Capture Consent; support case and diagnostics.
```

## Prompt 8: Agentic Home (`/agentic`)

```
Build Agentic Home in its Open WebUI-style shell. Twin Law: nothing is ever auto-executed. Attach: the UX Pilot Agentic Home screens.
- Chats (home): model selector "Claude Sonnet 5.5 · Governed Router" + "Compare Model"; mounted context strip (Living KB 14 notes, memory planes, MCP Tools 6, work_id WRK-402); conversation with a tool-call accordion (living_kb.read 11ms, mcp.list_connector_bindings ALLOWED 18ms), a Twin answer with citation chips and "Save synthesis to Triage Queue", and an inline proposal "Suspend stale HubSpot webhook binding" rendered with the shared ApprovalDecisionCard (an Org Admin can decide here; others see "Send for approval" which appears in /workspace/approvals). Composer "Ask Twin, / for prompts, # to attach living notes, @ to invoke agents...". Inspector tabs Mounted Context, Parameters, Governance Trace.
- Agents & Live Runs: KPIs; agent registry (family, model, memory scope, MCP tools, autonomy Read / Propose / Governed Act, status, controls); live step trace waterfall.
- Models & Routing: provider cards (OpenAI, Anthropic, Google Gemini, xAI Grok, Azure AI, HuggingFace) Runnable vs Key Not Configured; router rules; spend limits.
- Prompts & Tools: slash commands table; prompt editor drawer with test run.
- Playground & Evaluations: side-by-side runner grounded in a Context Bundle with "Sandbox: cannot dispatch writes"; evaluation scores; trace waterfall.
- Conversations: governed thread list; thread detail with the Context Bundle snapshot per turn and a cross-host handoff indicator.
```

## Prompt 9: Operator Console (`/operator`)

```
Build the Operator Console in its dark-compact shell. It is visible only when role = Operator; anyone else gets a "403 · OPERATOR_GRANT_MISSING" page.
- Estate (home): KPIs Gateway Ingress 7/7 Ready · 2ms, Operator Groups 14 (2 ok, 12 attention), Config Persistence disabled, Marketplace Sync 381 items; operator groups status grid (route paths, required scope, status, unbound upstream sources in rose); incident queue.
- Tenancy: tenant directory, quota overrides, suspension circuit-breaker, Expiring Support-Access Grant flow (metadata-only by default; time-bound content access needs a ticket and TTL).
- Runtime: compute hosts and worker fleet (CPU, memory, throughput; "Drain Host" gated by approval), queues.
- Registries: marketplace, capability and app registries; rollouts; drift ledger.
- Data: migrations, storage health, global queue/DLQ, reconciliation failures.
- Trust: One Access decision traces, OPERATOR_GRANT_MISSING audit.
- Commercial: capacity and unit economics.
- Monitor: read-only estate map and /health/ready probes (build SHA, live-unmanaged workers, DNS cutover gaps).
The other groups (Configuration, Connectivity, Governance, Intelligence, Execution, Change, Delivery) get PageHeader plus a "Contract required" state.
```

## Prompt 10: flows between apps and final polish

```
Wire and test these end-to-end flows; fix anything that breaks the navigation law or uses a second approval UI.
1. Marketplace entry: Preview as arrivedFromHost = Claude -> /auth/signup (AI-host variant) -> /auth/onboarding -> /auth/host/connected -> "Return to Claude".
2. Landing entry: /site -> "Get started" -> /auth/signup -> /auth/onboarding -> /workspace (Home).
3. Deep link while signed out: /platform/integration-manager -> /auth/login?next=/platform/integration-manager -> back to Integration Manager after sign-in.
4. Connector logo: /site logo "Salesforce" -> sign-in -> /platform/connector-marketplace with Salesforce selected -> "Connect via Integration Manager" -> /platform/activation-manager.
5. Governed action: /agentic proposal -> "Send for approval" -> /workspace/approvals?plan=<id> -> Approve with audit reason -> ReceiptRail reaches Reconciled -> the same planHash appears in /platform/hermes-executions and /platform/fortress-audit.
6. Role check: Preview as Viewer, Editor, Org Admin and Operator; the AppSwitcher never shows the Operator Console; only Operator reaches /operator.
Finish: consistent spacing and tokens across apps, every widget with an explicit state, the SampleDataBadge in every StatusBar, and keyboard focus styles on all interactive elements.
```

---

**Decisions baked in** (from the 2026-12-02 review of the UX Pilot prompt pack):
- canonical blue palette, not indigo;
- no Operator Console in the customer switcher;
- operator groups as in `apps/admin` (14 plus read-only Monitor);
- the AI-host entry path;
- current model names in sample data;
- one shared ApprovalDecisionCard. People decide in `/workspace/approvals`, Org Admins also in the Console queue and inline in Agentic Home. Which surface is primary is still open.
