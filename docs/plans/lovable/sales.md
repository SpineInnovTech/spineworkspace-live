# Sales workbench — Lovable initial message

Template for the other ten workbenches. Send everything below the line as the
`initial_message` of `create_project` in the SpineInnovtech workspace
(`Mf4ZDHnsDeSxhqOEWm6y`). Sources: the canonical Sales copy is in
`apps/marketing/lib/route-content.ts` and `domain-door-content.ts`; the routes come from
`packages/sdk/src/governed/*`; the Sales views come from `SALES_PACKAGE` in
`packages/workbench-config/src/work-packages.ts`.

---

Build **SpineWorkspace Sales**: the public Sales solution page plus the signed-in Sales workbench, to be served at `https://sales.spineworkspace.com`. It is one of 13 solution workbenches on one shared platform. Sign-in, the Gateway, business data, the AI Twin and governance already exist on that platform and are NOT part of this app. Use the default TanStack Start + TypeScript stack, Tailwind and shadcn/ui.

## Non-negotiable architecture

1. **No Lovable Cloud / Supabase.** Do not enable a database, Supabase Auth, storage or edge functions. Do not add payments, analytics trackers or an MCP server.

2. **Sign-in is the shared One Auth.** The session is an httpOnly cookie named `iw_session` on `.spineworkspace.com`, set by One Auth. Browser code cannot read it and must never try. Build no login, signup or password forms. Use only these links:
   - Sign in: `https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work&entry_domain=sales`
   - Create account: `https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work&entry_domain=sales`
   - Sign out: `https://app.spineworkspace.com/api/auth/sign-out`

3. **All data comes from the Gateway through this app's own server route** `src/routes/api/gateway/$.ts` (TanStack Start server handler):
   - On the server, read the `iw_session` cookie from the incoming request. If it is missing, return 401 JSON `{ "error": "signed_out" }` without calling upstream.
   - Forward to `SPINE_GATEWAY_URL` (server env, default `https://gateway.spineworkspace.com`) + the same path and query string, with header `Authorization: Bearer <iw_session value>`. Forward only `content-type`, `accept` and `x-idempotency-key`. Never forward the browser's `authorization`, `cookie`, `x-tenant-id`, `origin` or `host`.
   - Allow only these method + path pairs; reject everything else with 404 and never call upstream:
     - GET `/api/v1/auth/me`
     - GET `/api/v1/projections/profile`
     - GET `/api/v1/projections/compose/sales`
     - GET `/api/v1/projections/entity360/:id`
     - GET `/api/v1/workspace/entities`
     - GET and POST `/api/v1/work`
     - POST `/api/v1/cognitive/twin/ask`
     - POST `/api/v1/twin/propose`
     - POST `/api/v1/handoff/prepare`
     - POST `/api/v1/handoff/:id/approve`
     - GET `/api/v1/handoff/:id/state`
     - GET `/api/v1/connectors/list`
     - GET `/api/v1/continuity`
     - GET `/api/v1/knowledge/search`
   - Reject path segments containing `..`, encoded slashes or backslashes. Return the upstream status and JSON body with `cache-control: private, no-store`. Never log tokens, cookies or bodies.

4. **One typed Gateway client** in `src/lib/spine/` that calls `/api/gateway/...` and mirrors the names of the platform SDK `@spineworkspace/sdk` exactly, so it can be swapped for the npm package later:
   `session.me()`, `workspace.profile({ projection: "sales" })`, `workspace.compose("sales")`, `workspace.entities({ type, limit })`, `workspace.entity360(id)`, `work.list()`, `work.create({ title, objective?, note?, dueDate? })`, `twin.ask({ query })`, `twin.propose(workId)`, `execution.prepare(proposal)`, `execution.approve(packageId, reason?)`, `execution.reject(packageId, reason?)`, `execution.state(packageId)`, `connectors.list()`, `continuity.status()`, `knowledge.search({ q, limit })`.
   Validate every response with zod at this boundary; treat unknown fields as optional. Map 401 to a signed-out state, 403 to "Not permitted for your role", and other failures to "Unavailable — try again". Components never call fetch directly; they use TanStack Query hooks.

5. **Honest data.** Never invent figures, health scores, people, company names or "live" claims. Missing data stays visibly missing ("No CRM connected", "Not available"). Forecast is always labelled as forecast. A silent champion is a gap, not a score. Show source and freshness when the Gateway provides them.

6. **Preview mode.** Only when `window.location.hostname` does not end with `.spineworkspace.com` (for example Lovable previews), show a persistent banner: "Preview with sample data. Sign in at sales.spineworkspace.com to see your workspace." and render clearly labelled sample fixtures from `src/lib/spine/sample.ts`. On `*.spineworkspace.com` hosts, never show sample data.

7. **The Twin proposes; people approve.** The app never changes CRM records directly. Any change (stage update, follow-up, email draft) is created as Work (`work.create`). The Twin then proposes (`twin.propose`), and a person approves or rejects it (`execution.prepare`, then `execution.approve` or `execution.reject` with an optional reason). The app then shows `execution.state`. Show progress as Proposed → Approved → Handed over → In progress → Done → Verified. Show the proposal's rationale, evidence and governance note. If `executable` is false, show `non_executable_reason` and no Approve button.

## Gateway shapes (partial; anything else is optional)
- `GET /api/v1/auth/me` → `{ user: { id, email?, name? }, tenant: { id, name } | null, needsTenantSelection: boolean, tenants?: { id, name }[] }`
- `GET /api/v1/projections/compose/sales` → `{ workbench: object, metadata: unknown, workbench_state: object | null, next_actions?: string[], empty_state?: object }`
- `GET /api/v1/work` → `{ scope: "mine" | "all", items: { id, title?, status?, objective?, due_date?, owner_user_id?, created_at?, updated_at? }[], total, empty?: true, next_actions?: string[] }`
- `POST /api/v1/work` body `{ title, objective?, note?, dueDate? }` → work item
- `POST /api/v1/twin/propose` body `{ work_id }` → `{ proposal: { proposal_id, work: { id, title?, status? }, executable, non_executable_reason?, intent, action, capabilities: string[], governance: { approval, note }, evidence_basis: unknown, rationale, prepare_body: object | null } }`
- `POST /api/v1/handoff/prepare` body = `proposal.prepare_body` → `{ package_id, ... }`
- `POST /api/v1/handoff/{id}/approve` body `{ decision: "approved" | "rejected", reason? }`
- `GET /api/v1/handoff/{id}/state` → `{ package_id, state, history: [], outcomes: [], created_at, updated_at, expires_at }`

## Pages

**Public, no sign-in:** `/` is the Sales solution page.
- Eyebrow "SALES". Headline "Bring the business context into the next account conversation." Intro: "A sales decision can depend on stakeholder history, existing commitments, service experience and delivery expectations held across different systems." and "See the governed account story before the next step, while your CRM keeps its record."
- "Questions worth exploring": "What changed for this account since the last conversation?" and "Which commitments, risks and stakeholders should shape the next step?"
- "A focused evaluation", four steps:
  1. Pick one account conversation: "Choose a live opportunity or renewal-adjacent conversation where context is currently fragmented across CRM, notes and other systems."
  2. Establish permitted context: "Confirm which records and evidence the sales owner may see, and which gaps must stay visible."
  3. Prepare with the Twin: "Summarize changes, open questions and a proposed next communication or action for human review."
  4. Decide and continue: "Approve only what authority allows. Carry the decision and evidence forward with the account."
- Availability note: "Sales context and actions depend on your permissions and supported connections. Consequential actions require approval, and outcomes must be verified."
- Final section: eyebrow "SALES · WORKFLOW EVALUATION", heading "Discuss a Sales workflow with us." CTAs "Sign in" (One Auth link), "Request a Sales evaluation" and "Contact about Sales" (both to `https://spineworkspace.com/contact?topic=sales`).
- Header: SpineWorkspace wordmark with "/ Sales", a "Sign in" link, and a "Request evaluation" button. Footer: "© Spine InnovTech Private Limited". No stock logos, testimonials or fake customer names.

**Signed in, under `/app/*`:**
- On load, call `session.me()`. If signed out, show a calm sign-in prompt with the One Auth links. If `needsTenantSelection` is true, explain that a workspace must be chosen and link to sign in.
- Shell: left sidebar with the SpineWorkspace wordmark and "Sales".
  - **Today:** Sales Today (`/app`), My Work (`/app/work`), Approvals (`/app/approvals`).
  - **Sales:** Pipeline, Accounts, Deals, Forecast, Leads & Qualification, Contacts, Opportunities, Activities, Meetings. Build Pipeline, Accounts, Deals and Forecast fully now. Give the other five a route and an honest "Coming next" state; they will be built in a follow-up.
  - **Platform** (external links): Connections → `https://platform.spineworkspace.com/integrate`, Platform → `https://platform.spineworkspace.com`.
- Top bar: workspace name from the session, a user menu with Sign out, and a "Twin" button. It opens a right-side panel that answers questions about the current page with `twin.ask`, and can turn an answer into Work plus a proposal.
- Pipeline, Deals and Forecast check `connectors.list()`. If there is no CRM-category connector, show "Connect a CRM in Platform" with the Connections link instead of data.
- **Sales Today:** what changed (`workbench_state` and `next_actions` from compose), my open Work, approvals waiting on me, and opportunities closing soon when present.
- **Pipeline:** read-only board by stage from `workspace.entities({ type: "opportunity" })`. "Propose stage change" creates Work and a proposal.
- **Accounts:** table from `workspace.entities({ type: "account" })`. Each row opens Account 360 (`workspace.entity360(id)`) with evidence and related deals.
- **Deals:** list with stage, amount with currency, close date and owner, using the same proposal flow.
- **Forecast:** grouped by period and clearly labelled "Forecast". Show committed versus pipeline only if the Gateway provides them.
- **My Work:** `work.list()` plus a create form.
- **Approvals:** proposals waiting for a decision, with rationale, evidence and governance note; Approve or Reject with a reason; a state timeline from `execution.state`.

## Design
Product name "SpineWorkspace" (one word); parent company "Spine InnovTech". Calm enterprise B2B: white and ice-blue surfaces, blue primary, navy text, Inter. Tables dense but readable, at the quality of Linear and Superhuman. Fully keyboard accessible with visible focus. Desktop-first and responsive down to 375px wide. Plain, specific copy; no hype.

## Done means
The build passes. `/api/gateway/*` rejects any path not on the allowlist. No Supabase client, no tokens in `localStorage` or `sessionStorage`, and no hard-coded business data outside `sample.ts`. The preview banner appears on lovable.app hosts. All pages above render, with signed-out and empty states.
