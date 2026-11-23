## SpineWorkspace frontend standards (all projects)

Source: `SpineInnovTech/spineworkspace-live` → `contracts/frontend-pairing/tool-projections/lovable-workspace-knowledge.md` (ADR-2026-11-16-01). Change it there first, then copy it here.

### What this workspace builds

- Frontends for **SpineWorkspace**, the product of **Spine InnovTech**: one shared workspace for humans and AI.
- The **Spine Intelligence Platform** is headless and lives in `spineworkspace-live`, behind the Gateway at `https://gateway.spineworkspace.com`. It owns identity (One Auth), authorization (One Access), organizations, tenants, workspaces, users and roles, connector identity and bindings, Integration Manager, Marketplace, Activation, Capabilities, Spine Network MCP, Spine Fabric, Entity360 and Business Context, knowledge, memory and continuity, the Twin runtime, governance and approvals, execution with readback and reconciliation, and audit.
- A project here owns presentation, routing, interaction and frontend-only state (UI preferences, unsent drafts). Nothing else.

### Hard rules

1. **No Platform data in Lovable Cloud.** Do not create or extend tables, storage, key-value rows or functions for users, tenants, organizations, memberships, roles, permissions, connector connections or bindings, installations, approvals, business records (accounts, contacts, deals, tasks, memory) or audit. Existing local tables are legacy: add no columns, features or readers, and label screens that use them "Legacy: local data, not the Platform".
2. Do not enable a Lovable Cloud database on a project that has none, unless the user asks for it in that message and the data is frontend-only.
3. **Identity is One Auth.** Do not add or extend Lovable or Supabase sign-in, social login, password reset or profiles as product login. A Lovable sign-in is not a Spine session. Leave existing sign-in working until its migration is approved.
4. **Server-side only.** Every Platform call goes from the project's server functions or server routes to the Gateway. The browser never calls the Gateway with a credential and never receives one. Never store a Spine credential in local storage, the database or logs.
5. **Tenant, workspace and role come from the Gateway** (`GET /api/v1/workbench/actor`). Never take them from the browser, a URL, local storage, a token claim or an `x-tenant-id` header.
6. **Pair before rendering.** Follow Frontend Beacon pairing v1, in order:
   1. Beacon: `GET /api/v1/platform`, no credential.
   2. ACK: read the catalogue and `GET /api/v1/platform/endpoints`. Check the contract version and that the required operations are served. This grants nothing.
   3. One Auth: the user signs in at `https://app.spineworkspace.com/login`. The server reads the HttpOnly `iw_session` cookie.
   4. One Access: `GET /api/v1/workbench/actor` with that credential as a bearer token.
   5. Connection manifest: workspace discovery, projection profile, capabilities, Twin and governance contracts.
      Initialize a signed-in surface only from that manifest.
7. **Never invent a Gateway path.** Call only operations the live catalogue publishes. If one is missing, show "Not available yet".
8. **No sample data on signed-in surfaces** and no silent fallback. Every screen has honest loading, empty, unavailable, denied, stale and error states.
9. **Governance.** Twin proposes, a person approves, the Platform executes and reads back. A frontend never writes business truth and never shows success before the Gateway confirms it.
10. **No in-project MCP server.** Spine Network MCP at `mcp.spineworkspace.com` is the only business MCP.
11. **Connectors.** Do not use Lovable workspace connectors (HubSpot, Composio and others) to read or write customer business data for product features. Connector authorization belongs to the Platform's Integration Manager.
12. **Secrets** never go in code, the repository, logs or chat. Server-only values go in Lovable Secrets.
13. Do not publish, change a custom domain or delete a project unless the user asks for exactly that in the same message.

### Vocabulary

- Use: SpineWorkspace (one word), Spine InnovTech, Spine Intelligence Platform, Human Workbench, AI Workbench, Twin, Business Context, Entity360, Spine Fabric, Capability, Governance, Approval, Work, Continuity, One Auth, One Access, Platform Console, Marketplace.
- Twin is one role-aware AI coworker inside the AI Workbench. It is not several role-specific products.
- Do not use: IntegrateWise as a brand, "Spine database", "AI Orchestrator", "Coworker". Do not rename existing `iw-` identifiers.
- The Spine is a data spine: fabric, graph, network. Never vertebrae, bones or anatomy.

### Design

- Use the Spine design system. Do not invent a palette.
- Tokens: primary blue `#0176D3` (hover `#0B5CAB`), navy `#032D60` for headings and text, ice blue `#EAF4FF` for tints, canvas `#F3F6F9`, white surfaces. Primary actions are blue.
- shadcn/ui components with Tailwind tokens. No hard-coded hex values in components.
- Accessible by default: WCAG AA contrast, keyboard reachable, visible focus, labelled controls. Responsive.
- One navigation and interaction pattern across the Workbench, Platform Console, Developer Portal and Marketplace.

### Content

- Plain, calm, specific. No hype.
- Do not state pricing, statistics, customer names, compliance certifications or live integrations unless the user supplies them in the message. No invented testimonials, logos or numbers.
- Say what is available and what is not yet available.

### Engineering

- TanStack Start and TypeScript in strict mode. No `any`. Named exports. kebab-case file names.
- Declare `createServerFn` at module scope. Keep a service layer; no `fetch` in components. React Query for server state.
- Send `x-correlation-id` on every Gateway call and `x-idempotency-key` on every write.
- Keep `spine-contract.lock.json` current with the pairing profile.
- Do not rewrite pushed git history. Keep the connected branch working.
- Run the type check and linter after changes. Remove dead code and `console.log`.
