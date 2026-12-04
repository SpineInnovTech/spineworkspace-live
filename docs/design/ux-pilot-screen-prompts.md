# UX Pilot — screen prompts (one screen per prompt)

UX Pilot generates **one screen per prompt**. The master prompt is project *context*; it will not produce a screen by
itself. Use it like this:

1. **Project context** — paste `ux-pilot-full-prompt.md` once, as project instructions.
2. **One screen at a time** — paste one prompt below. Each is self-contained: viewport, layout, components, real data,
   states, tokens.

Never ask for "the platform" or "the whole module" in one prompt. One screen, one prompt, then iterate on that screen.

## Template

```
Screen: <APP> — <Module> — <Screen name>
Viewport: 1440×900 desktop
Layout: header 56px | left nav 264px | main fluid | right inspector 320px (optional) | status bar 28px
Sections: <numbered zones with exact contents>
Data: <the real values to render — counts, names, badges>
States: <the 2–3 states this screen must show>
Style: ice-blue/white surfaces, #2563EB primary, #0F172A text, #E2E8F0 borders, 12px radius, 44px table rows
Avoid: gradients, hero cards, invented metrics, green status without an observation time
```

---

## 1. Onboarding — Connect (host connectors first)

```
Screen: PLATFORM — Onboarding — Connect
Viewport: 1440×900
Layout: centred column 880px; stepper (1 Sign in · 2 Workspace · 3 Connect · 4 Done) above; footer with "Skip for now"
Sections:
 1  Title "Connect your tools" + subline "Spine reads context; it never stores your credentials."
 2  Section A "Host connectors" — label "Authorised in your AI host", 9 cards in a 3×3 grid:
    ChatGPT, Claude, Gemini, Cursor, GitHub Copilot, Microsoft 365 Copilot, Windsurf, Perplexity, Grok.
    Each card: host mark, name, badge "Authorised in <host>", button "Connect".
 3  Section B "Integrations" — search field + segmented filter (All · CRM · Comms · Finance · Dev · Storage),
    scrollable table of connectors with columns Connector · Category · Auth (OAuth / Managed / API key) · State.
    Show 8 rows: Salesforce, HubSpot, Pipedrive, Zoho CRM, Dynamics 365, Attio, Slack, Stripe.
    States per row: "Not connected" ghost button; one row shows "Syncing 42 of 118 objects" with progress.
 4  Footer: primary "Continue" (disabled until one connection or skip), secondary "Skip for now".
Data: 9 host connectors, 191 integrations total, "Showing 8 of 191".
States: default; one integration mid-sync; one host card in "authorising…" spinner state.
Style: ice-blue background #F8FAFC, white cards, #E2E8F0 borders, 12px radius, #2563EB primary.
Avoid: any password/API-key input in the host section, fake logos, invented object counts.
```

## 2. Hosts & Integrations — catalogue

```
Screen: PLATFORM — Hosts & Integrations — Catalogue
Viewport: 1440×900
Layout: header | left nav 264px with "Hosts & Integrations" expanded and active | main | right inspector closed
Sections:
 1  Page header: "Hosts & Integrations", subtitle "9 host connectors · 191 integrations · 3 connected in Acme",
    buttons "Add integration" (primary), "Sync all" (secondary), overflow menu.
 2  Tabs: Host connectors (9) · Integrations (191) · Connections (3) · Sync runs · Webhooks.
 3  Toolbar: search, filters (Category, Auth, State, Owner), density toggle, "Last synced 4 min ago".
 4  Table, 44px rows: Name · Type (Host / OAuth / Managed / API key) · Category · Owner · State badge · Last sync ·
    row menu. 10 rows of real data: ChatGPT (Host, authorised in ChatGPT), Claude (Host), HubSpot (OAuth, connected,
    2 min ago), Salesforce (OAuth, syncing 42/118), Slack (Managed, degraded — token expiring), Stripe (API key,
    connected), GitHub (OAuth, connected), Linear (OAuth, not connected), Google Workspace (OAuth, revoked),
    Notion (OAuth, failed — 401 from provider).
 5  Pagination + "184 more".
States: default; degraded row with inline explanation; revoked row greyed with "Reconnect".
Avoid: a green badge without a timestamp; hiding the failed row.
```

## 3. Integration detail — connection health

```
Screen: PLATFORM — Hosts & Integrations — Integration detail (HubSpot)
Viewport: 1440×900
Layout: header | nav | main with two columns (content 1fr, inspector 320px)
Sections:
 1  Breadcrumb Hosts & Integrations / HubSpot. Title row: logo, "HubSpot", badge "Connected", overflow.
 2  Summary strip, 4 cells: Auth "OAuth · expires in 51 min", Owner "Priya (admin)", Objects "118", Last sync "2 min ago".
 3  Tabs: Overview · Objects · Field mapping · Sync history · Webhooks · Permissions · Audit.
 4  Overview body: "What Spine reads" list (Contacts, Companies, Deals, Tickets, Owners) and
    "What Spine can write" (Deal stage, Note, Task — each with a lock icon and "requires approval").
 5  Sync history table: Started · Duration · Objects · Result — 5 rows, one "Partial: 42/118, 76 skipped (missing
    required field email)".
 6  Inspector: "Connection health" — token expiry countdown, scopes list, reauthorise button, incident note.
States: healthy; token-expiring warning; partial sync.
Avoid: implying write access without approval; hiding skipped objects.
```

## 4. MCP — tenant pool server detail

```
Screen: PLATFORM — MCP & Capabilities — Server detail
Viewport: 1440×900
Layout: header | nav | main | inspector
Sections:
 1  Breadcrumb MCP Pool / Acme / GitHub MCP. Title with publisher + version "v1.4.2".
 2  Badge rail, six badges in order: Available ✓ · Installed ✓ · Authorised ✓ · Connected ✓ · Tool-verified ✓ ·
    Execution ready ✗ (grey, tooltip "No capability has executed yet").
 3  Tabs: Overview · Tools (14) · Capabilities · Authorisation · Policy · Usage · Audit.
 4  Tools table: Tool name (monospace) · Description · Read/Write · Last call · schema link. 8 rows of plausible
    GitHub tools; one row shows "schema unreadable" with a warning icon.
 5  Side panel: tenant scope "Acme's pool", quota 10k calls/day, 412 used, roles allowed (owner, admin, operator).
States: all six badges true (contrast screen); execution-ready false; tool schema unreadable.
Avoid: a single "connected" badge standing in for six states.
```

## 5. Configuration Manager — impact review

```
Screen: PLATFORM — Configuration Manager — Impact review
Viewport: 1440×900
Layout: header | nav | main full width, no inspector
Sections:
 1  Header: "Apply configuration cfg_7f3a…" + state chip "impact-reviewed" + environment chip "prod".
 2  Diff summary: "12 keys changed · 3 added · 1 removed" with a collapsible unified diff (monospace), red/green.
 3  Impact table: Affected · Kind · Environment · Change · Risk.
    Rows: spineworkspace-gateway (Service, prod, restart required, High), Acme (Tenant, prod, model routing,
    Medium), MCP Pool quota (Capability, prod, 10k → 20k, Low), HubSpot connector (Integration, prod, scope added
    contacts.read, Medium).
 4  Blocking checks list: "3 approvals required · 1 policy conflict (rate limit below plan floor)".
 5  Footer actions: "Validate again" · "Rollback" · "Request approval" (primary, approval-gated).
States: reviewable; blocked by policy conflict; already applied (read-only with "rolled back" chip).
Avoid: a plain Save button; hiding the blast radius.
```

## 6. Estate — observed services

```
Screen: PLATFORM — Infrastructure & Deployment — Estate
Viewport: 1440×900, dark-first operator theme
Layout: header | nav (Infrastructure expanded) | main | status bar
Sections:
 1  Header: "Estate · prod", chips "observed 4 min ago", "57 Workers · 44 declared · 3 drifted".
 2  Filter row: Environment (prod/test/dev), Category, Verification (Observed / Declared only / Not readable),
    search.
 3  Table, monospace identifiers, 44px rows: Worker · Environment · Version · Deployed · Bindings · Dependencies ·
    Verification · Drift. 10 rows of real workers: spineworkspace-gateway (prod, v241, 2h ago, 9 bindings, 8 deps,
    Observed), spineworkspace-hermes (prod, v88, 1h ago, 18 bindings, Observed), spineworkspace-schema-ai
    (prod, —, Declared only, grey), spineworkspace-admin (prod, v31, Observed, ⚠ drift: token binding missing),
    spineworkspace-mcp-connector, spineworkspace-pipeline, spineworkspace-fabric, spineworkspace-docs
    (test, not deployed), spineworkspace-marketing, spineworkspace-mcp-pool.
 4  Right rail: totals by resource class — Workers 57, D1 10, KV 19, Queues 30, Durable Objects 22, Workflows 3,
    AI Gateways 3, Vectorize 2, Hyperdrive 2, R2 "not readable (403)".
States: normally observed; declared-only row; drift row; R2 card in "not readable".
Avoid: green dots without observation time; implying R2 is empty.
```

## 7. Service detail — tabs

```
Screen: PLATFORM — Infrastructure & Deployment — Service detail (spineworkspace-gateway)
Viewport: 1440×900, dark
Sections: breadcrumb; title + "prod" chip + "Observed 4 min ago"; 15 tabs (Overview · Health · Deployments · APIs ·
Dependencies · Bindings · Configuration · Queues · Storage · Logs · Metrics · Traces · Incidents · Audit ·
Operations); Overview body: 2×3 fact grid (runtime, version, hostname, repo path, owner, commit), dependency list
with health, recent deployments table with commit + result.
States: healthy; one dependency degraded; deployment in progress.
```

## 8. Topology map

```
Screen: PLATFORM — Infrastructure & Deployment — Topology
Viewport: 1920×1080, dark
Sections: filter bar (environment, category, health overlay toggle); canvas with three bands —
Applications (Marketing, Platform, Admin, Fabric, Agentic Home, One Auth) → Gateway → Services (12 named workers)
→ Data stores (Neon, D1, KV, R2, Queues, Vectorize); edges typed: request (solid), queue (dashed),
binding (dotted); incident highlight on one service with blast radius to two dependants; legend; mini-map.
States: healthy; incident with blast radius.
Avoid: decorative graph with no direction or health encoding.
```

## 9. Human Workbench — Account 360

```
Screen: WB — Account Success — Account 360
Viewport: 1440×900
Sections: header with account name, tier, owner; health strip (health score, renewal date, adoption, open risks);
two-column body — left: context timeline, stakeholders, adoption chart, success plan progress; right inspector:
Twin proposal card "Draft a renewal plan", evidence refs, approval state; bottom: related work items.
States: healthy account; at-risk account with one red risk row; proposal pending approval.
```

## 10. Onboarding — Land (first-run)

```
Screen: PLATFORM — Onboarding — Land
Viewport: 1440×900
Sections: product home underneath; panel top-right 360×260 "Get started" with three rows —
"Connect another source" (done, HubSpot, 2 min ago), "Activate one capability" (in progress, 3 of 5 steps),
"Invite a teammate or create an API key" (not started) — each with its state chip and action; panel dismissible.
States: first run; two of three done; blocked row with "needs admin" note.
```
