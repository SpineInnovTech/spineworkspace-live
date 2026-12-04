# SpineWorkspace Authoritative Repository Map (`REPO_MAP.md`)

**Class:** CANONICAL REPOSITORY MAP & SUBSYSTEM ENCYCLOPEDIA  
**Canonical Identity:** SpineWorkspace (`spineworkspace.com`)  
**Parent Organization:** Spine InnovTech Private Limited (display: **Spine InnovTech**)  
**Repository Identity:** `SpineInnovLabs/spineworkspace-live`  
**Working Namespace:** `spineworkspace` (npm scope: `@spineworkspace/*`)  
**Authority:** Subordinate to [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](./00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) and [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](./07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md).

---

## 1. System Identity, Architectural Thesis & Operating Invariants

### 1.1 Organizational Hierarchy & Constitutional Invariants
Per ADR-2026-09-28-01 and ADR-2026-10-16-01:
- **Parent Company / Legal Entity:** Spine InnovTech Private Limited (display: **Spine InnovTech**).
- **Product / Platform / Brand:** **SpineWorkspace** (`spineworkspace.com`). Compact technical identifier: `spineworkspace`.
- **Human-Facing Designation:** "SpineWorkspace" (or "Spine Workspace" in informal prose).
- **Machine Namespace:** `spineworkspace` (npm scope: `@spineworkspace/*`, tenant slug: `spineworkspace`).
- **Retired Brand:** IntegrateWise is retired. Leftover `integratewise-*` Cloudflare IDs are inventory only; `integratewise.ai` is not a live host. No new `integratewise` or `@integratewise/*` identifiers may ever be introduced.

### 1.2 The Spine Architectural Thesis: Data Fabric, Not Biology
> **CRITICAL INVARIANT:** The "Spine" is strictly a **data spine** — a living, adaptive data fabric, graph store, and governance substrate underneath the workspace. It is **NEVER** a biological spine, anatomy metaphor, or visual skeleton. When representing Spine in UI, code comments, documentation, or architecture diagrams, use data-store imagery (fabric, graph, store, network, relational mesh) — **never vertebrae, bones, marrow, or skeletal forms.**

- **The Spine / Spine Fabric:** The governed contextual operating layer underneath the workspace — the living, adaptive data fabric that serves as the single source of truth for business context and connection state, through which every tool, host, human, and agent connects once and continues forever.
- **The Work Surfaces:**
  - **Human Workbench (`apps/web`):** The primary operational home and cockpit for human work.
  - **Spine Twin (`apps/web/app/workspace/twin`):** The context-aware AI counterpart pairing deterministically with the human operator.
  - **Platform Console (`apps/platform`):** The shared capability layer, tenant management, and Connected Ecosystem control plane.
  - **Spine Runtime (`services/hermes`, `services/govern`, `services/pipeline`):** The governance, orchestration, and execution plane.

### 1.3 External Systems as Source Authority
- External SaaS systems (Salesforce, GitHub, Jira, Slack, Stripe, HubSpot, Gmail) remain the **authoritative source truth** for the raw records they own (Rule 4).
- The Spine is **operational business context and organizational memory** — the authoritative model of what exists, what happened, and what matters across systems.
- Supermemory provides **historical, episodic, and continuity context** across user sessions; it never overrides operational context.
- The Spine resolves capabilities and holds context; connections remain bound to their owning environment, and provider credentials never persist in the Spine.

### 1.4 Governed Execution Invariant & The Triage Law
- **Execution Invariant (Rule 9):**
  $$\text{Capability} \longrightarrow \text{Governance} \longrightarrow \text{Hermes} \longrightarrow \text{Provider/Host} \longrightarrow \text{Outcome Event} \longrightarrow \text{Observation} \longrightarrow \text{Verification} \longrightarrow \text{Context Update} \longrightarrow \text{Projection Refresh}$$
- **The Triage Law (Rule 24):**
  > *"Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result."*
- **The Zero Auto-Promote Invariant (Rule 23):** AI-derived memories (originating from Twin, agents, chat sessions, triage, or MCP tools) unconditionally land in `org_staging`. High confidence never authorizes auto-promotion to organizational truth (`org_published`).
- **Human Approval Gate (Rule 10):** All mutating/high-risk actions require interactive human review and single-use cryptographic approval tokens.

### 1.5 Fixed Sidebar Navigation Grammar vs. Dynamic L1 Work Projection
Per [`UI-DOCTRINE.md`](./UI-DOCTRINE.md):
- **The SpineWorkspace sidebar is fixed:** `Home`, `My Work`, `Communications`, and `Personal` are common workspace surfaces for every authorized user.
- **Dynamic L1 Work Area:** `Work` is the sole dynamic primary area. It is rendered through [`apps/web/components/l1`](../../apps/web/components/l1) as an authorized, Spine-derived domain projection resolved dynamically by:
  $$\text{Role} \times \text{Department} \times \text{Industry} \times \text{Workspace Policy} \times \text{Current Work Context}$$
- **Personal Isolation:** `Personal` belongs to the user's separate personal-context and continuity boundary. It never leaks into Business Context.
- **Platform Console:** `Platform` is a shared capability layer supplied by [`apps/platform`](../../apps/platform).

---

## 2. Monorepo Subsystem Catalog (100% Census)

### 2.1 Monorepo Structure & Workspace Graph
The SpineWorkspace codebase is structured as a Turborepo + pnpm monorepo consisting of:
- **14 Applications (`apps/*`):** User work surfaces, mobile/desktop clients, auth portals, and operator consoles.
- **44 Services (`services/*`):** 42 Cloudflare Workers and 2 local Node.js services providing ingress, governance, execution, normalization, and memory.
- **60 Package Directories (`packages/*`):** 59 npm packages and 1 UI domain shell directory encapsulating schemas, contracts, UI components, and adapters.
- **Root Tooling & Scripts (`tools/*`, `scripts/*`):** Architecture conformance checkers, fabric compilers, spreadsheet importers, and deployment orchestrators.

---

### 2.2 Applications Catalog (`apps/*`, 14 Applications)

#### 2.2.1 Applications Summary Matrix

| Directory | Package Name | Runtime Environment | Port / Host Binding | Core Role |
| :--- | :--- | :--- | :--- | :--- |
| [`apps/activation`](../../apps/activation) | `@spineworkspace/one-access-activation` | Next.js 16.3.8 App Router, React 18, Tailwind CSS v4 | Port 3011 (`onboarding.spineworkspace.com`) | First-run onboarding and connectivity verification journey |
| [`apps/auth`](../../apps/auth) | `@spineworkspace/one-access-auth` | Next.js 16.3.8 App Router, React 18, Tailwind CSS v4 | Port 3010 (`auth.spineworkspace.com`) | One Access user authentication and identity portal |
| [`apps/connector`](../../apps/connector) | `@spineworkspace/one-access-connector` | Next.js 16.3.8 App Router, React 18, Tailwind CSS v4 | Port 3012 (`connector.spineworkspace.com`) | SaaS connection tray and connection lifecycle management |
| [`apps/desktop`](../../apps/desktop) | `@spineworkspace/desktop` | Electron 28.0.0 + Vite 5.4.19 (`electron-vite`) | Desktop Client (`com.spineworkspace.desktop`) | Native cross-platform desktop wrapper for Human Workbench |
| [`apps/docs`](../../apps/docs) | `@spineworkspace/docs` | Next.js 16.3.8 App Router + Turbopack, React 18 | Port 3004 (`docs.spineworkspace.com`) | Mintlify developer and architecture documentation |
| [`apps/marketing`](../../apps/marketing) | `@spineworkspace/marketing` | Next.js 16.3.8, React 19, OpenNext for Cloudflare Workers | Port 5001 (`spineworkspace.com`, `www.spineworkspace.com`) | Public marketing website and brand positioning portal |
| [`apps/mcp-servers`](../../apps/mcp-servers) | `spine-mcp-gateway` (v2.0.0) | Pure Cloudflare Worker (`nodejs_compat`), TypeScript | `mcp.spineworkspace.com` | Public Spine Network MCP server (29 semantic tools) |
| [`apps/mobile`](../../apps/mobile) | `@spineworkspace/mobile` | React Native 0.76.0 + Expo 52 (`expo-router` v4) | Mobile Client (iOS / Android: `com.spineworkspace.app`) | Mobile companion app for attention feed & one-tap approvals |
| [`apps/one-access`](../../apps/one-access) | `@spineworkspace/one-access` | Next.js 15.5.27 App Router, React 18 | `auth.spineworkspace.com/api` | Identity backend and edge token verification service |
| [`apps/one-access-console`](../../apps/one-access-console) | `@spineworkspace/one-access-console` | Next.js 16.3.8 App Router, React 18, Tailwind CSS v4 | Port 3013 | Operator console for identity grants and host inventories |
| [`apps/platform`](../../apps/platform) | `@spineworkspace/platform` | Next.js 16.3.8 App Router, React 18, Tailwind CSS v4 | Port 3002 (`platform.spineworkspace.com`) | Platform operator control plane and Connected Ecosystem Hub |
| [`apps/platform-console`](../../apps/platform-console) | `@spineworkspace/platform-console` | Next.js 16.3.8 App Router, React 18, Tailwind CSS 4.3.3 | Local dev / console surface | Founder executive dashboard ("the founder seat") |
| [`apps/portfolio`](../../apps/portfolio) | `@spineworkspace/portfolio` | Next.js 16.3.8 App Router, React 19, Tailwind CSS v3/v4 | Local showcase port | Component showcase and v0.dev integration template |
| [`apps/web`](../../apps/web) | `@spineworkspace/web` | Next.js 16.3.8, React 19, OpenNext for Cloudflare Workers | Port 3000 (20 custom domains across 15 domains) | Primary Human & AI Twin Workbench and L1 domain projections |

---

#### 2.2.2 Detailed Application Profiles

##### 1. `apps/activation`
- **Directory:** [`apps/activation`](../../apps/activation)
- **Package Name:** `@spineworkspace/one-access-activation` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router (`next dev --webpack -p 3011`), React 18.3.1, Tailwind CSS 4.1.9.
- **Host Binding:** `onboarding.spineworkspace.com`
- **Core Responsibilities:** First-run onboarding journey after authentication. Guides new users through workspace initialization, evaluates permission and tool readiness checklists, checks data source hydration status, and hands off authenticated sessions to `apps/web`.
- **Key Entry Points:**
  - Configuration: [`apps/activation/package.json`](../../apps/activation/package.json), [`apps/activation/next.config.mjs`](../../apps/activation/next.config.mjs)
  - Layout & Pages: [`apps/activation/app/layout.tsx`](../../apps/activation/app/layout.tsx), [`apps/activation/app/page.tsx`](../../apps/activation/app/page.tsx), [`apps/activation/app/readiness/page.tsx`](../../apps/activation/app/readiness/page.tsx), [`apps/activation/app/complete/page.tsx`](../../apps/activation/app/complete/page.tsx)
- **Internal Dependencies:** [`@spineworkspace/design-system`](../../packages/design-system)
- **External Dependencies:** `next` (16.3.8), `react` (^18.3.1), `react-dom` (^18.3.1), `lucide-react` (^0.487.0), `tailwindcss` (^4.1.9).

##### 2. `apps/auth`
- **Directory:** [`apps/auth`](../../apps/auth)
- **Package Name:** `@spineworkspace/one-access-auth` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router (`next dev --webpack -p 3010`), React 18.3.1, Tailwind CSS 4.1.9.
- **Host Binding:** `auth.spineworkspace.com`
- **Core Responsibilities:** Central One Access authentication and identity gateway. Handles passwordless login, social login, OAuth consent screens, application authorization, active session inspection, client credential registration, and personal security policies.
- **Key Entry Points:**
  - Configuration: [`apps/auth/package.json`](../../apps/auth/package.json), [`apps/auth/next.config.mjs`](../../apps/auth/next.config.mjs)
  - Routes: [`apps/auth/app/layout.tsx`](../../apps/auth/app/layout.tsx), [`apps/auth/app/page.tsx`](../../apps/auth/app/page.tsx), [`apps/auth/app/login/`](../../apps/auth/app/login), [`apps/auth/app/signup/`](../../apps/auth/app/signup), [`apps/auth/app/consent/`](../../apps/auth/app/consent), [`apps/auth/app/sessions/`](../../apps/auth/app/sessions), [`apps/auth/app/security/`](../../apps/auth/app/security)
- **Internal Dependencies:** [`@spineworkspace/contracts`](../../packages/contracts), [`@spineworkspace/one-access-ui`](../../packages/one-access-ui)
- **External Dependencies:** `@descope/react-sdk` (^3.3.6), `lucide-react` (^0.487.0), `next` (16.3.8), `react` (^18.3.1), `react-dom` (^18.3.1), `tailwindcss` (^4.1.9).

##### 3. `apps/connector`
- **Directory:** [`apps/connector`](../../apps/connector)
- **Package Name:** `@spineworkspace/one-access-connector` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router (`next dev --webpack -p 3012`), React 18.3.1, Tailwind CSS 4.1.9.
- **Host Binding:** `connector.spineworkspace.com`
- **Core Responsibilities:** The user tray for adding and managing SaaS tools. Handles connector onboarding, connection lifecycle management (connect, authorize, health-check, refresh, disconnect), provider sync status views, and displays available tools in the Connected Ecosystem.
- **Key Entry Points:**
  - Configuration: [`apps/connector/package.json`](../../apps/connector/package.json), [`apps/connector/next.config.mjs`](../../apps/connector/next.config.mjs)
  - Routes: [`apps/connector/app/layout.tsx`](../../apps/connector/app/layout.tsx), [`apps/connector/app/page.tsx`](../../apps/connector/app/page.tsx), [`apps/connector/app/connections/`](../../apps/connector/app/connections), [`apps/connector/app/marketplace/`](../../apps/connector/app/marketplace), [`apps/connector/app/capabilities/`](../../apps/connector/app/capabilities), [`apps/connector/app/hosts/`](../../apps/connector/app/hosts)
- **Internal Dependencies:** [`@spineworkspace/design-system`](../../packages/design-system)
- **External Dependencies:** `lucide-react` (^0.487.0), `next` (16.3.8), `react` (^18.3.1), `react-dom` (^18.3.1), `tailwindcss` (^4.1.9).

##### 4. `apps/desktop`
- **Directory:** [`apps/desktop`](../../apps/desktop)
- **Package Name:** `@spineworkspace/desktop` (version `0.1.0`)
- **Runtime Environment:** Electron 28.0.0 + Vite 5.4.19 (`electron-vite` v2.0.0) + TypeScript 5.3.0. Targets macOS (`dmg`, `zip`), Windows (`nsis`), Linux (`AppImage`). App ID: `com.spineworkspace.desktop`.
- **Core Responsibilities:** Native desktop client wrapping the Human Workbench. Provides desktop tray menus, native operating system notifications, encrypted credential storage via `electron-store`, and bridges local developer tools (Zed, Cursor, VS Code) without browser CORS restrictions.
- **Key Entry Points:**
  - Configuration: [`apps/desktop/package.json`](../../apps/desktop/package.json), [`apps/desktop/electron.vite.config.ts`](../../apps/desktop/electron.vite.config.ts)
  - Processes: [`apps/desktop/src/main/index.ts`](../../apps/desktop/src/main/index.ts) (Electron main process), [`apps/desktop/src/preload/index.ts`](../../apps/desktop/src/preload/index.ts) (IPC security bridge), [`apps/desktop/src/renderer/index.html`](../../apps/desktop/src/renderer/index.html)
- **Internal Dependencies:** Wraps live [`apps/web`](../../apps/web) deployment or local instance.
- **External Dependencies:** `electron` (^28.0.0), `electron-builder` (^24.0.0), `electron-vite` (^2.0.0), `electron-store` (^8.1.0), `@supabase/supabase-js` (^2.45.4), `vite` (^5.4.19).

##### 5. `apps/docs`
- **Directory:** [`apps/docs`](../../apps/docs)
- **Package Name:** `@spineworkspace/docs` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router with Turbopack (`next dev --port 3004 --turbopack`), React 18.3.0, Tailwind CSS 4.1.9, Mintlify navigation spec via `docs.json`.
- **Host Binding:** `docs.spineworkspace.com`
- **Core Responsibilities:** Public documentation portal for engineers, platform operators, and developers. Provides architecture manuals, API references, SDK documentation, Triage Bot explanations, and connector integration guides.
- **Key Entry Points:**
  - Configuration: [`apps/docs/package.json`](../../apps/docs/package.json), [`apps/docs/docs.json`](../../apps/docs/docs.json), [`apps/docs/next.config.mjs`](../../apps/docs/next.config.mjs)
  - Content: [`apps/docs/index.mdx`](../../apps/docs/index.mdx), MDX directories for `architecture/`, `platform/`, `solutions/`, `security-and-governance/`, `triage/`
- **Internal Dependencies:** [`@spineworkspace/design-system`](../../packages/design-system), [`@spineworkspace/sdk`](../../packages/sdk), [`@spineworkspace/types`](../../packages/types), [`@spineworkspace/ui`](../../packages/ui)
- **External Dependencies:** `lucide-react` (^0.487.0), `next` (16.3.8), `react` (^18.3.0), `react-dom` (^18.3.0), `swr` (^2.3.3), `tailwindcss` (^4.1.9).

##### 6. `apps/marketing`
- **Directory:** [`apps/marketing`](../../apps/marketing)
- **Package Name:** `@spineworkspace/marketing` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router + React 19 + OpenNext for Cloudflare Workers (`@opennextjs/cloudflare` -> `.open-next/worker.js`).
- **Host Bindings:** Production: `spineworkspace.com`, `www.spineworkspace.com`. Staging: `marketing-site.test.spineworkspace.com`.
- **Core Responsibilities:** Public marketing homepage and conversion funnel. Communicates the human-AI shared workbench value proposition, delivers interactive feature previews across the 8 preview modes, and drives enterprise registration.
- **Key Entry Points:**
  - Configuration: [`apps/marketing/package.json`](../../apps/marketing/package.json), [`apps/marketing/wrangler.jsonc`](../../apps/marketing/wrangler.jsonc), [`apps/marketing/open-next.config.ts`](../../apps/marketing/open-next.config.ts), [`apps/marketing/next.config.mjs`](../../apps/marketing/next.config.mjs)
  - Code: [`apps/marketing/app/layout.tsx`](../../apps/marketing/app/layout.tsx), [`apps/marketing/app/page.tsx`](../../apps/marketing/app/page.tsx), [`apps/marketing/lib/marketing-positioning.ts`](../../apps/marketing/lib/marketing-positioning.ts)
- **Internal Dependencies:** [`@spineworkspace/config`](../../packages/config), [`@spineworkspace/design-system`](../../packages/design-system), [`@spineworkspace/workbench-config`](../../packages/workbench-config)
- **External Dependencies:** `@base-ui/react` (^1.5.0), `@opennextjs/cloudflare` (^1.20.8), `class-variance-authority` (^0.7.1), `clsx` (^2.1.1), `framer-motion` (^13.1.0), `lucide-react` (^1.16.0), `next` (16.3.8), `react` (^19), `react-dom` (^19), `shadcn` (^4.8.0), `tailwind-merge` (^3.3.1), `wrangler` (4.134.0).

##### 7. `apps/mcp-servers`
- **Directory:** [`apps/mcp-servers`](../../apps/mcp-servers)
- **Package Name:** `spine-mcp-gateway` (version `2.0.0`)
- **Runtime Environment:** Pure Cloudflare Worker (`nodejs_compat`), TypeScript.
- **Host Binding:** `mcp.spineworkspace.com` (prod), `mcp.staging.spineworkspace.com` (staging), `mcp-dev.spineworkspace.com` (dev).
- **Core Responsibilities:** Public Spine Network MCP server endpoint for external AI hosts (ChatGPT, Claude Desktop, Cursor, Devin). Exposes the 29 ratified semantic MCP tools covering WHO/WHAT/WHERE/WHY/HOW/WHEN operations. Enforces Descope RS256 JWKS token authentication and routes capability calls to backend workers (`SPINE`, `CONNECTOR`, `HERMES`, `GOVERN`).
- **Key Entry Points:**
  - Configuration: [`apps/mcp-servers/package.json`](../../apps/mcp-servers/package.json), [`apps/mcp-servers/wrangler.toml`](../../apps/mcp-servers/wrangler.toml)
  - Code: [`apps/mcp-servers/src/index.ts`](../../apps/mcp-servers/src/index.ts), [`apps/mcp-servers/src/tools/`](../../apps/mcp-servers/src/tools), [`apps/mcp-servers/src/gateway/`](../../apps/mcp-servers/src/gateway)
- **Internal Dependencies:** Service bindings to `SPINE`, `CONNECTOR`, `HERMES`, `GOVERN`.
- **External Dependencies:** Cloudflare Workers runtime, Descope JWKS auth, Workers AI Gateway (`iw-cognition`).

##### 8. `apps/mobile`
- **Directory:** [`apps/mobile`](../../apps/mobile)
- **Package Name:** `@spineworkspace/mobile` (version `0.1.0`)
- **Runtime Environment:** React Native 0.76.0 + Expo 52 (`expo-router` v4), TypeScript 5.3.0. Targets iOS and Android (`com.spineworkspace.app`).
- **Core Responsibilities:** Mobile companion application for mobile executives and operators on the move. Surfaces the attention feed, priority signals, KPI pulse strips, notifications, and interactive one-tap human approvals for pending governed executions.
- **Key Entry Points:**
  - Configuration: [`apps/mobile/package.json`](../../apps/mobile/package.json), [`apps/mobile/app.json`](../../apps/mobile/app.json), [`apps/mobile/babel.config.js`](../../apps/mobile/babel.config.js)
  - Screens: [`apps/mobile/app/_layout.tsx`](../../apps/mobile/app/_layout.tsx), [`apps/mobile/app/index.tsx`](../../apps/mobile/app/index.tsx), [`apps/mobile/app/signals.tsx`](../../apps/mobile/app/signals.tsx), [`apps/mobile/app/playbook.tsx`](../../apps/mobile/app/playbook.tsx)
- **Internal Dependencies:** Communicates over HTTPS to Edge Gateway BFF endpoints.
- **External Dependencies:** `expo` (~52.0.0), `expo-router` (~4.0.0), `expo-secure-store` (~14.0.0), `react-native` (^0.76.0), `react-native-safe-area-context` (^4.12.0), `react-native-screens` (~4.0.0), `react-native-webview` (~13.12.0).

##### 9. `apps/one-access`
- **Directory:** [`apps/one-access`](../../apps/one-access)
- **Package Name:** `@spineworkspace/one-access` (version `0.1.0`)
- **Runtime Environment:** Next.js 15.5.27 App Router, React 18.3.0, TypeScript 5.4.0.
- **Host Binding:** `auth.spineworkspace.com/api`
- **Core Responsibilities:** One Access token authority and protocol translator. Validates Descope session tokens, verifies edge JWKS cryptographic signatures, resolves user profiles to canonical access roles, and supplies authorization claims to Edge Gateway.
- **Key Entry Points:**
  - Configuration: [`apps/one-access/package.json`](../../apps/one-access/package.json), [`apps/one-access/next.config.mjs`](../../apps/one-access/next.config.mjs)
  - Code: [`apps/one-access/src/app/layout.tsx`](../../apps/one-access/src/app/layout.tsx), [`apps/one-access/src/app/api/`](../../apps/one-access/src/app/api), [`apps/one-access/src/app/sign-in/`](../../apps/one-access/src/app/sign-in)
- **Internal Dependencies:** [`@spineworkspace/contracts`](../../packages/contracts), [`@spineworkspace/spine-schema`](../../packages/spine-schema), [`@spineworkspace/kernel`](../../packages/kernel), [`@spineworkspace/design-system`](../../packages/design-system)
- **External Dependencies:** `next` (^15.5.27), `react` (^18.3.0), `react-dom` (^18.3.0).

##### 10. `apps/one-access-console`
- **Directory:** [`apps/one-access-console`](../../apps/one-access-console)
- **Package Name:** `@spineworkspace/one-access-console` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router (`next dev --webpack -p 3013`), React 18.3.1, Tailwind CSS 4.1.9.
- **Core Responsibilities:** Operator console for identity and capability governance. Displays discovered host environment inventories, inspects capability publication rules, configures identity grants, and manages permission matrices across external hosts.
- **Key Entry Points:**
  - Configuration: [`apps/one-access-console/package.json`](../../apps/one-access-console/package.json), [`apps/one-access-console/next.config.mjs`](../../apps/one-access-console/next.config.mjs)
  - Routes: [`apps/one-access-console/app/layout.tsx`](../../apps/one-access-console/app/layout.tsx), [`apps/one-access-console/app/hosts/`](../../apps/one-access-console/app/hosts), [`apps/one-access-console/app/discovery/`](../../apps/one-access-console/app/discovery), [`apps/one-access-console/app/capabilities/`](../../apps/one-access-console/app/capabilities), [`apps/one-access-console/app/grants/`](../../apps/one-access-console/app/grants)
- **Internal Dependencies:** [`@spineworkspace/one-access-ui`](../../packages/one-access-ui)
- **External Dependencies:** `lucide-react` (^0.487.0), `next` (16.3.8), `react` (^18.3.1), `react-dom` (^18.3.1), `tailwindcss` (^4.1.9).

##### 11. `apps/platform`
- **Directory:** [`apps/platform`](../../apps/platform)
- **Package Name:** `@spineworkspace/platform` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router (`next dev --webpack -p 3002`), React 18.3.1, Tailwind CSS 4.1.9.
- **Host Binding:** `platform.spineworkspace.com`
- **Core Responsibilities:** The platform operator control plane. Administers tenant workspaces, connector marketplace, MCP Hub (MCP server pool, tool routing, client permissions), capability catalog and test sandbox, governance policies, human approval queue, and model gateway observability.
- **Key Entry Points:**
  - Configuration: [`apps/platform/package.json`](../../apps/platform/package.json), [`apps/platform/next.config.mjs`](../../apps/platform/next.config.mjs)
  - Routes: [`apps/platform/app/layout.tsx`](../../apps/platform/app/layout.tsx), [`apps/platform/app/(shell)/page.tsx`](../../apps/platform/app/(shell)/page.tsx), [`apps/platform/app/(shell)/admin/`](../../apps/platform/app/(shell)/admin), [`apps/platform/app/(shell)/connectors/`](../../apps/platform/app/(shell)/connectors), [`apps/platform/app/(shell)/network/`](../../apps/platform/app/(shell)/network), [`apps/platform/app/(shell)/approvals/`](../../apps/platform/app/(shell)/approvals)
- **Internal Dependencies:** [`@spineworkspace/config`](../../packages/config), [`@spineworkspace/connectors`](../../packages/connectors), [`@spineworkspace/contracts`](../../packages/contracts), [`@spineworkspace/design-system`](../../packages/design-system), [`@spineworkspace/model-gateway`](../../packages/model-gateway), [`@spineworkspace/omni-router`](../../packages/omni-router), [`@spineworkspace/projection-contracts`](../../packages/projection-contracts)
- **External Dependencies:** `clsx` (^2.1.1), `lucide-react` (^0.487.0), `next` (16.3.8), `react` (^18.3.1), `react-dom` (^18.3.1), `swr` (^2.3.0), `tailwind-merge` (^3.3.1), `tailwindcss` (^4.1.9).

##### 12. `apps/platform-console`
- **Directory:** [`apps/platform-console`](../../apps/platform-console)
- **Package Name:** `@spineworkspace/platform-console` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router (`next dev --webpack`), React 18.3.1, Tailwind CSS 4.3.3, Geist font.
- **Core Responsibilities:** High-density executive operations console ("the founder's seat"). Displays platform health derived from gateway readiness, system-wide alert monitoring, incident triage, tenant metrics, and infrastructure deployment change logs.
- **Key Entry Points:**
  - Configuration: [`apps/platform-console/package.json`](../../apps/platform-console/package.json), [`apps/platform-console/next.config.mjs`](../../apps/platform-console/next.config.mjs)
  - Code: [`apps/platform-console/src/app/layout.tsx`](../../apps/platform-console/src/app/layout.tsx), [`apps/platform-console/src/app/page.tsx`](../../apps/platform-console/src/app/page.tsx), [`apps/platform-console/src/components/`](../../apps/platform-console/src/components)
- **Internal Dependencies:** [`@spineworkspace/design-system`](../../packages/design-system)
- **External Dependencies:** `geist` (^1.7.2), `lucide-react` (^1.28.0), `next` (16.3.8), `react` (^18.3.1), `react-dom` (^18.3.1), `tailwindcss` (^4.3.3).

##### 13. `apps/portfolio`
- **Directory:** [`apps/portfolio`](../../apps/portfolio)
- **Package Name:** `@spineworkspace/portfolio` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router, React 19, Tailwind CSS 3.4.17 / 4.1.9, Radix UI suite, Framer Motion.
- **Core Responsibilities:** Showcase portfolio application demonstrating responsive design, project showcases, and v0.dev component integration.
- **Key Entry Points:**
  - Configuration: [`apps/portfolio/package.json`](../../apps/portfolio/package.json), [`apps/portfolio/next.config.mjs`](../../apps/portfolio/next.config.mjs), [`apps/portfolio/tailwind.config.ts`](../../apps/portfolio/tailwind.config.ts)
  - Code: [`apps/portfolio/app/layout.tsx`](../../apps/portfolio/app/layout.tsx), [`apps/portfolio/app/page.tsx`](../../apps/portfolio/app/page.tsx)
- **Internal Dependencies:** [`@spineworkspace/design-system`](../../packages/design-system)
- **External Dependencies:** Full `@radix-ui/react-*` suite, `framer-motion` (12.23.0), `recharts` (2.15.0), `next` (16.3.8), `react` (^19), `react-dom` (^19), `zod` (^3.24.1).

##### 14. `apps/web`
- **Directory:** [`apps/web`](../../apps/web)
- **Package Name:** `@spineworkspace/web` (version `0.1.0`)
- **Runtime Environment:** Next.js 16.3.8 App Router + React 19.2.0 + OpenNext for Cloudflare Workers (`@opennextjs/cloudflare` -> `.open-next/worker.js`). Deployed as Cloudflare Worker `spineworkspace-web` (production) and `spineworkspace-web-test` (staging).
- **Host Bindings:** Serves 20 custom domain routes:
  - 15 Domain Workbenches: `account-success`, `technical-account-success`, `businessops`, `finance`, `sales`, `marketing`, `content`, `service`, `productengineering`, `personal`, `humanresources`, `legal`, `support`, `founderops`, `ops`
  - 5 Common Surfaces: `onboarding`, `activation`, `platform`, `marketplace`, `connector`
- **Core Responsibilities:** The primary operational cockpit for humans (Human Workbench) and their AI Twin (Twin Workbench).
  - Enforces the **fixed sidebar navigation grammar**: `Home`, `My Work`, `Communications`, `Personal`.
  - Assembles and renders **dynamic L1 Work domain projections** ([`apps/web/components/l1`](../../apps/web/components/l1)) resolved by Role × Department × Industry × Policy.
  - Houses the **AI Twin Workbench** (`apps/web/app/workspace/twin`), Open WebUI conversational interface (`twin-chat-view.tsx`), and dynamic model selector.
  - Houses the **Langfuse-grade execution trace inspector** (`twin-trace-inspector.tsx`) across `context.assemble`, `model.inference`, `tool.dispatch`, and `governance.receipt`.
  - Four-Buttons OODA loop controls: `Store in Spine`, `Ask your Twin`, `Assign your Twin`, `Approve Twin's Action`.
  - Pair continuity enforcement carrying `work_id` on all operations.
  - Web BFF proxy dispatching securely to `services/gateway`.
- **Key Entry Points:**
  - Configuration: [`apps/web/package.json`](../../apps/web/package.json), [`apps/web/next.config.mjs`](../../apps/web/next.config.mjs), [`apps/web/open-next.config.ts`](../../apps/web/open-next.config.ts), [`apps/web/wrangler.jsonc`](../../apps/web/wrangler.jsonc)
  - Routes: [`apps/web/app/layout.tsx`](../../apps/web/app/layout.tsx), [`apps/web/app/workspace/`](../../apps/web/app/workspace), [`apps/web/app/domains/`](../../apps/web/app/domains), [`apps/web/app/entry/`](../../apps/web/app/entry), [`apps/web/app/api/`](../../apps/web/app/api)
  - Components: [`apps/web/components/l1/`](../../apps/web/components/l1), [`apps/web/components/workbench/twin/`](../../apps/web/components/workbench/twin)
- **Internal Dependencies:** [`@spineworkspace/capability`](../../packages/capability), [`@spineworkspace/context`](../../packages/context), [`@spineworkspace/context-contracts`](../../packages/context-contracts), [`@spineworkspace/contracts`](../../packages/contracts), [`@spineworkspace/design-system`](../../packages/design-system), [`@spineworkspace/intelligence-contracts`](../../packages/intelligence), [`@spineworkspace/model-gateway`](../../packages/model-gateway), [`@spineworkspace/omni-router`](../../packages/omni-router), [`@spineworkspace/projection-engine`](../../packages/projection-engine), [`@spineworkspace/types`](../../packages/types), [`@spineworkspace/workbench-config`](../../packages/workbench-config), [`@spineworkspace/workbenches`](../../packages/workbenches)
- **External Dependencies:** `@ai-sdk/anthropic`, `@ai-sdk/google`, `@ai-sdk/openai`, `@descope/nextjs-sdk`, `@radix-ui/react-*`, `ai` (5.0.115), `framer-motion`, `lucide-react`, `next` (16.3.8), `react` (19.2.0), `react-dom` (19.2.0), `recharts`, `sonner`, `swr`, `zod`, `@opennextjs/cloudflare` (^1.20.8), `wrangler` (4.134.0).

---

#### 2.2.3 Architectural Clarification on `apps/workspace`
Several legacy documents and diagrams informally cite `apps/workspace`. An explicit disk audit confirms:
- **There is NO directory named `apps/workspace` in the repository.**
- Workspace functionality is architecturally partitioned between:
  1. Primary Human & AI Twin Workbench: [`apps/web/app/workspace/`](../../apps/web/app/workspace)
  2. Platform Operator Workspace: [`apps/platform/app/(shell)/workspace/`](../../apps/platform/app/(shell))
All canonical references to the user workspace point to [`apps/web`](../../apps/web).


---

### 2.3 Backend Services Catalog (`services/*`, 44 Services)

The `services/` directory contains exactly **44 services**, consisting of **42 Cloudflare Workers** and **2 local Node.js services** ([`services/conformance`](../../services/conformance) and [`services/twin-local`](../../services/twin-local)).

#### 2.3.1 Services Summary Matrix

| Directory | Package Name | Worker / Runtime | Entry Point | Core Role & Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| [`services/admin`](../../services/admin) | `spineworkspace-admin-service` | `spineworkspace-admin` | [`services/admin/src/index.ts`](../../services/admin/src/index.ts) | Full CRUD API for tenant management, user accounts, and administrative operations |
| [`services/agent-registry`](../../services/agent-registry) | `@spineworkspace/agent-registry` | `spineworkspace-agent-registry` | [`services/agent-registry/src/index.ts`](../../services/agent-registry/src/index.ts) | Central registry managing AI agent registration, lifecycle status, and capabilities |
| [`services/ai-provider-mcp`](../../services/ai-provider-mcp) | `@spineworkspace/ai-provider-mcp` | `spineworkspace-ai-provider-mcp` | [`services/ai-provider-mcp/src/index.ts`](../../services/ai-provider-mcp/src/index.ts) | Unified MCP router proxying requests to Anthropic, OpenAI, Perplexity, and Workers AI |
| [`services/billing`](../../services/billing) | `@spineworkspace/billing` | `spineworkspace-billing` | [`services/billing/src/index.ts`](../../services/billing/src/index.ts) | Subscription lifecycle, usage tracking, quota enforcement, Stripe/RazorPay webhooks |
| [`services/capability`](../../services/capability) | `@spineworkspace/service-capability` | `spineworkspace-capability-worker` | [`services/capability/src/index.ts`](../../services/capability/src/index.ts) | Read-only query surface over the canonical Capability Fabric registry |
| [`services/conformance`](../../services/conformance) | `@spineworkspace/conformance` | Node.js Test Harness | [`services/conformance/src/invariants.ts`](../../services/conformance/src/invariants.ts) | Executable stop-ship invariants and architectural boundary verification harness |
| [`services/connector`](../../services/connector) | `@spineworkspace/connector` | `spineworkspace-connector` | [`services/connector/src/index.ts`](../../services/connector/src/index.ts) | Wave 1 decoupled compatibility router for SaaS integrations; dispatches via service bindings |
| [`services/connector-sync`](../../services/connector-sync) | `spineworkspace-hubspot-sync` | `spineworkspace-connector-sync` | [`services/connector-sync/src/index.ts`](../../services/connector-sync/src/index.ts) | Schema-driven CRM sync engine (HubSpot, Salesforce) orchestrated via Durable Objects |
| [`services/context`](../../services/context) | `@spineworkspace/service-context` | `spineworkspace-context-worker` | [`services/context/src/index.ts`](../../services/context/src/index.ts) | Runtime context frame resolution service providing typed frames for workspace domains |
| [`services/context-fetch`](../../services/context-fetch) | `@spineworkspace/context-fetch` | `spineworkspace-context-fetch` | [`services/context-fetch/src/index.ts`](../../services/context-fetch/src/index.ts) | Bounded Active Context worker assembling signed context envelopes for prompt generation |
| [`services/continuity`](../../services/continuity) | `@spineworkspace/continuity` | `spineworkspace-continuity` | [`services/continuity/src/index.ts`](../../services/continuity/src/index.ts) | Governed continuity and session context service; manages session events & handoff envelopes |
| [`services/core-engine`](../../services/core-engine) | `@spineworkspace/core-engine` | `spineworkspace-core-engine` | [`services/core-engine/src/index.ts`](../../services/core-engine/src/index.ts) | Core execution runtime orchestrating cross-service calls and unified spine state transitions |
| [`services/deployment-mcp`](../../services/deployment-mcp) | `@spineworkspace/deployment-mcp` | `spineworkspace-deployment-mcp` | [`services/deployment-mcp/src/index.ts`](../../services/deployment-mcp/src/index.ts) | Deployment MCP server acting as coding-tool boundary for Claude Code, Gemini CLI, Cursor |
| [`services/folder-watcher`](../../services/folder-watcher) | `@spineworkspace/folder-watcher` | `spineworkspace-folder-watcher` | [`services/folder-watcher/src/index.ts`](../../services/folder-watcher/src/index.ts) | Local/R2 directory monitoring service queuing raw file events into the normalization pipeline |
| [`services/gateway`](../../services/gateway) | `@spineworkspace/gateway` | `spineworkspace-gateway` | [`services/gateway/src/index.ts`](../../services/gateway/src/index.ts) | CANONICAL SOLE ENTRY POINT for all incoming traffic; JWT auth, rate limits, 24 service bindings |
| [`services/govern`](../../services/govern) | `@spineworkspace/govern` | `spineworkspace-govern` | [`services/govern/src/runtime.ts`](../../services/govern/src/runtime.ts) | Central governance and policy runtime; evaluates capability risk & mints approval tokens |
| [`services/hermes`](../../services/hermes) | `@spineworkspace/hermes` | `spineworkspace-hermes` | [`services/hermes/src/index.ts`](../../services/hermes/src/index.ts) | Governed execution runtime; executes pre-authorized action plans, signs ActionReceipts |
| [`services/huggingface-inference`](../../services/huggingface-inference) | `@spineworkspace/huggingface-inference` | `spineworkspace-huggingface-inference` | [`services/huggingface-inference/src/index.ts`](../../services/huggingface-inference/src/index.ts) | Serverless proxy and router for HuggingFace Inference API embeddings and model endpoints |
| [`services/integration-management-mcp`](../../services/integration-management-mcp) | `@spineworkspace/integration-management-mcp` | `spineworkspace-integration-management-mcp` | [`services/integration-management-mcp/src/worker.ts`](../../services/integration-management-mcp/src/worker.ts) | Internal MCP server managing provider credentials, OAuth tokens, and connection bindings |
| [`services/intelligence`](../../services/intelligence) | `@spineworkspace/intelligence` | `spineworkspace-intelligence` | [`services/intelligence/src/index.ts`](../../services/intelligence/src/index.ts) | Consolidated AI worker: signal analysis, situation detection (Think), proposal formulation |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `@spineworkspace/agent-runtime` | `spineworkspace-agent-runtime` | [`services/iw-agent-runtime/src/index.ts`](../../services/iw-agent-runtime/src/index.ts) | Tenant-isolated agent runtime hosting 8 stateful Durable Objects (TwinAgent, Discovery, etc.) |
| [`services/knowledge`](../../services/knowledge) | `@spineworkspace/knowledge` | `spineworkspace-knowledge` | [`services/knowledge/src/index.ts`](../../services/knowledge/src/index.ts) | Semantic search, document chunking, Vectorize index management, and memory consolidation |
| [`services/loader`](../../services/loader) | `spineworkspace-loader-service` | `spineworkspace-loader` | [`services/loader/src/index.ts`](../../services/loader/src/index.ts) | Schema-driven data extraction engine; creamy-layer onboarding sync and delta extraction |
| [`services/marketplace-installation`](../../services/marketplace-installation) | `@spineworkspace/marketplace-installation` | `spineworkspace-marketplace-installation` | [`services/marketplace-installation/src/index.ts`](../../services/marketplace-installation/src/index.ts) | State machine managing connector marketplace installation lifecycles |
| [`services/mcp-connector`](../../services/mcp-connector) | `@spineworkspace/mcp-connector` | `spineworkspace-mcp-connector` | [`services/mcp-connector/src/index.ts`](../../services/mcp-connector/src/index.ts) | Canonical MCP tool server exposing the 29 ratified semantic tools (WHO/WHAT/WHERE/WHY/HOW/WHEN) |
| [`services/mcp-pool`](../../services/mcp-pool) | `@spineworkspace/mcp-pool` | `spineworkspace-mcp-pool` | [`services/mcp-pool/src/index.ts`](../../services/mcp-pool/src/index.ts) | Internal capability routing and MCP lifecycle control plane over service bindings |
| [`services/normalizer`](../../services/normalizer) | `@spineworkspace/normalizer-service` | `spineworkspace-normalizer-worker` | [`services/normalizer/src/index.ts`](../../services/normalizer/src/index.ts) | Microservice exposing the 6-stage normalization engine (NA0 to NA5) for entity mapping |
| [`services/one-access`](../../services/one-access) | `@spineworkspace/service-one-access` | `spineworkspace-one-access` | [`services/one-access/src/index.ts`](../../services/one-access/src/index.ts) | Trusted claims and profile resolution service; maps user credentials to 4 canonical profiles |
| [`services/pipeline`](../../services/pipeline) | `@spineworkspace/pipeline` | `spineworkspace-pipeline` | [`services/pipeline/src/index.ts`](../../services/pipeline/src/index.ts) | CANONICAL WRITE AUTHORITY for SpineWorkspace; sole writer to Neon Spine SSOT and D1 entities |
| [`services/projection`](../../services/projection) | `@spineworkspace/service-projection` | `spineworkspace-projection-worker` | [`services/projection/src/index.ts`](../../services/projection/src/index.ts) | Dynamic Work projection assembly runtime computing domain-specific views (L1 Work) |
| [`services/provider-management-mcp`](../../services/provider-management-mcp) | `@spineworkspace/provider-management-mcp` | `spineworkspace-provider-management-mcp` | [`services/provider-management-mcp/src/index.ts`](../../services/provider-management-mcp/src/index.ts) | Internal MCP server managing provider apps, connections, and OAuth flows for Hermes |
| [`services/schema-ai`](../../services/schema-ai) | `@spineworkspace/schema-ai` | `spineworkspace-schema-ai` | [`services/schema-ai/src/index.ts`](../../services/schema-ai/src/index.ts) | Dynamic schema intelligence and drift detection engine generating tenant-specific schemas |
| [`services/session-logs`](../../services/session-logs) | `@spineworkspace/session-logs` | `spineworkspace-session-logs` | [`services/session-logs/src/index.ts`](../../services/session-logs/src/index.ts) | Consolidated session logging and execution trace querying with semantic recall |
| [`services/signals`](../../services/signals) | `@spineworkspace/signals` | `spineworkspace-signals` | [`services/signals/src/index.ts`](../../services/signals/src/index.ts) | Event bus implementing observe() + replay() pattern; captures platform events & KPI signals |
| [`services/spine`](../../services/spine) | `@spineworkspace/spine` | `spineworkspace-spine` | [`services/spine/src/index.ts`](../../services/spine/src/index.ts) | Canonical Spine query service; hybrid D1 & Neon Postgres read access for accounts and entities |
| [`services/store`](../../services/store) | `spineworkspace-store-service` | `spineworkspace-store` | [`services/store/src/index.ts`](../../services/store/src/index.ts) | File upload pipeline, R2 asset storage engine, and token authority |
| [`services/task-management`](../../services/task-management) | `@spineworkspace/task-management` | `spineworkspace-task-management` | [`services/task-management/src/index.ts`](../../services/task-management/src/index.ts) | Internal MCP server managing background cron schedules, recurring tasks, and job status |
| [`services/telemetry`](../../services/telemetry) | `@spineworkspace/telemetry` | `spineworkspace-telemetry` | [`services/telemetry/src/index.ts`](../../services/telemetry/src/index.ts) | Worker tail log aggregation and telemetry metrics service across Cloudflare Workers |
| [`services/tenants`](../../services/tenants) | `@spineworkspace/tenants` | `spineworkspace-tenants` | [`services/tenants/src/index.ts`](../../services/tenants/src/index.ts) | Tenant provisioning, workspace settings, invitation flows, SSO/OAuth configurations |
| [`services/twin-local`](../../services/twin-local) | `@spineworkspace/twin-local` | Node.js Local Server | [`services/twin-local/src/server.ts`](../../services/twin-local/src/server.ts) | Local developer server running natively on Mac/dev machines exposing OpenAI API to Zed/Cursor |
| [`services/twin-orchestrator`](../../services/twin-orchestrator) | `@spineworkspace/twin-orchestrator` | `spineworkspace-twin-orchestrator` | [`services/twin-orchestrator/src/index.ts`](../../services/twin-orchestrator/src/index.ts) | Cognitive orchestration layer for AI Twins coordinating context synthesis & proposal drafting |
| [`services/webhook-ingress`](../../services/webhook-ingress) | `spineworkspace-webhook-ingress` | `spineworkspace-webhook-ingress` | [`services/webhook-ingress/src/index.ts`](../../services/webhook-ingress/src/index.ts) | Real-time webhook ingestion engine verifying signatures (GitHub, Stripe, HubSpot) |
| [`services/workbench`](../../services/workbench) | `@spineworkspace/workbench-edge` | `spineworkspace-workbench` | [`services/workbench/src/index.ts`](../../services/workbench/src/index.ts) | Edge BFF for Spine Workbench; hosts static shell and proxies requests to Gateway |
| [`services/workflow`](../../services/workflow) | `spineworkspace-workflow-service` | `spineworkspace-workflow` | [`services/workflow/src/index.ts`](../../services/workflow/src/index.ts) | Workflow orchestration, real-time presence/rooms (SignalStreamDO, PresenceDO), HITL gate |

---

#### 2.3.2 System-Wide Topology & Binding Matrices

##### 1. D1 Database Allocation Matrix
Cloudflare D1 databases serve as edge-resident state ledgers, entity indexes, and operational caches:

| D1 Database Name | Canonical Database ID | Consuming Services (Worker / Binding) | Purpose & Stored Records |
| :--- | :--- | :--- | :--- |
| `spineworkspace-spine-cache` | `782ba037-7c68-4ac8-ad0a-9e7f2ceab63a` | `connector` (`EDGE_DB`), `connector-sync` (`DB`), `context-fetch` (`DB`), `continuity` (`DB`), `deployment-mcp` (`DB`), `folder-watcher` (`SPINE_CACHE_DB`), `gateway` (`DB`), `govern` (`CONNECTIONS_DB`), `intelligence` (`D1`), `iw-agent-runtime` (`D1`), `knowledge` (`DB`), `loader` (`EDGE_DB`), `marketplace-installation` (`DB`), `mcp-connector` (`DB`), `normalizer` (`DB`), `one-access` (`DB`), `pipeline` (`CACHE_DB`), `session-logs` (`SESSION_LOGS_DB`), `telemetry` (`LOGS_DB`), `tenants` (`DB`), `twin-orchestrator` (`D1`), `workflow` (`DB`) | Edge operational state, connections, sync jobs, memory staging (`org_memory` staging), session logs, tenant configurations |
| `spineworkspace-canonical-spine` | `49434cc3-9378-40e5-85ba-f5d6be5d9352` | `govern` (`DB`), `pipeline` (`CANONICAL_SPINE_DB`), `projection` (`DB`), `spine` (`DB`) | Canonical edge entity store: `spine_entities`, `spine_relationships`, `spine_timeline`, `spine_entity_resolution`, `spine_tenant_config` |
| `spineworkspace-spine-test` | `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` | `capability` (`DB`), `context` (`DB`), `core-engine` (`DB`) | Isolated test / verification environment DB |
| `spineworkspace-signals` | `c053f12b-c10b-4017-9567-65aaa97d842b` | `signals` (`SIGNALS_DB`) | Signal event log and replay stream |
| `spineworkspace-tasks` | `30438502-ac2e-45d3-8f71-a0163a83ba12` | `task-management` (`TASK_DB`) | Background tasks, schedules, and job status |
| `spineworkspace-schema-ai` | `d41b4853-85bc-48b0-b191-b41ea42c500e` | `schema-ai` (`SCHEMA_DB`) | Dynamic tenant schemas and lifecycle event schemas |
| `spineworkspace-analytics` | `935ed54b-4fba-4a39-ab96-6d1ad910577d` | `workflow` (`ANALYTICS_DB`) | Aggregated usage, execution metrics, analytics |

##### 2. Cloudflare Queues Architecture Matrix
Asynchronous processing queues decouple high-throughput webhook ingress, normalization, vectorization, and memory promotion:

| Queue Name | Producers (Worker Binding) | Consumers (Batch / Timeout / Retries / DLQ) | Flow Description |
| :--- | :--- | :--- | :--- |
| `pipeline-process` | `connector`, `folder-watcher`, `intelligence`, `loader`, `mcp-connector`, `pipeline`, `webhook-ingress` | `pipeline` (max 10, 30s) | Central ingestion & normalization processing queue feeding the canonical write authority |
| `knowledge-ingest` | `connector`, `mcp-connector`, `pipeline` | `knowledge` (max 10, 30s) | Unstructured content ingestion for semantic chunking & vector indexing |
| `signals` | `pipeline`, `signals` | `signals` (max 100, 30s, retries 3, DLQ: `ops-dlq`) | Platform event bus implementing observe() and replay() patterns |
| `memory-promote` | `intelligence`, `pipeline` | `pipeline` (max 10, 30s) | Governed promotion queue moving candidate staging memories to approved org memory |
| `memory-consolidation-tasks` | `knowledge` | `knowledge` (max 5, 60s) | Background tasks for merging and deduping episodic memory traces |
| `execution-outcomes` | `hermes` | `hermes` | Hermes action outcome events and verification receipts |
| `intelligence-act` | `intelligence`, `workflow` | None (worker-direct or queue-bound) | Dispatched action tasks from Twin / intelligence to workflow engine |
| `connector-sync` | `connector-sync` | `connector-sync` (max 10, 30s) | Delta and scheduled sync execution jobs for external SaaS connectors |
| `continuity-triage` | `continuity` | `continuity` (max 10, 30s) | Session continuity triage and checkpointing |
| `session-logs-ingest` | `session-logs` | `session-logs` (max 10, 30s, DLQ: `ops-dlq`) | Batch ingestion of Cloudflare Worker tail logs and session execution traces |
| `accelerator-trigger` | `pipeline` | `pipeline` (max 10, 30s) | Immediate trigger queue for pre-configured domain accelerators |
| `ops-dlq` | `intelligence`, `pipeline`, `task-management` | DLQ for `signals`, `session-logs` | Operational dead-letter queue for failed asynchronous jobs |

##### 3. Durable Object Fleet Matrix
Stateful actors, coordination engines, and real-time streaming hubs are provisioned as Cloudflare Durable Objects:

| Worker Service | DO Binding Name | DO Class Name | Responsibility |
| :--- | :--- | :--- | :--- |
| [`services/connector-sync`](../../services/connector-sync) | `SYNC_SCHEDULER` | `SyncSchedulerDO` | Manages scheduled and incremental sync cycles per connector instance |
| [`services/context-fetch`](../../services/context-fetch) | `MEMORY` | `ContextMemoryDO` | Fast edge cache for session/user/workspace hot context frames |
| [`services/folder-watcher`](../../services/folder-watcher) | `FOLDER_WATCHER_DO` | `FolderWatcherDO` | File system event accumulator and debouncer |
| [`services/hermes`](../../services/hermes) | `EXECUTION_ENGINE` | `ExecutionEngineDO` | Stateful execution plan runner and step-level state coordinator |
| [`services/hermes`](../../services/hermes) | `STREAM_HUB` | `StreamHubDO` | Real-time SSE / WebSocket streaming hub for execution output |
| [`services/intelligence`](../../services/intelligence) | `HANDOFF_TIMEOUT` | `HandoffTimeoutDO` | Stateful watchdog timer for agent-to-agent handoffs and continuity timeouts |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `TWIN_AGENT` | `TwinAgent` | Stateful AI Twin Counterpart actor |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `DISCOVERY_AGENT` | `DiscoveryAgent` | Host connection discovery agent enforcing Discovery != Eligibility |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `SCHEMA_AGENT` | `SchemaAgent` | Dynamic tenant schema analysis and recommendation agent |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `TRIAGE_AGENT` | `TriageAgent` | Inbound signal classifier and 7-promotion-signal scorer |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `COWORKER_AGENT` | `CollaborationLogAgent` | Multi-agent collaboration session logger |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `ADAPTIVE_AUTOTUNER_AGENT` | `AdaptiveAutotunerAgent` | Background context cache optimizer |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `CONFIGURATION_AGENT` | `ConfigurationAgent` | Dynamic tenant policy and configuration actor |
| [`services/iw-agent-runtime`](../../services/iw-agent-runtime) | `TENANT_BRAIN` | `TenantBrainDO` | Central tenant-isolated episodic memory & reasoning brain |
| [`services/knowledge`](../../services/knowledge) | `CONSOLIDATOR` | `MemoryConsolidator` | Consolidates and clusters episodic memory into canonical semantic nodes |
| [`services/session-logs`](../../services/session-logs) | `SESSION_MEMORY` | `SessionMemoryDO` | Stateful buffer for active session logs |
| [`services/session-logs`](../../services/session-logs) | `INGEST_COORDINATOR` | `IngestCoordinatorDO` | Coordinates parallel session log batch writes |
| [`services/workflow`](../../services/workflow) | `HITL_GATE` | `HITLGate` | Human-In-The-Loop interactive approval holding gate |
| [`services/workflow`](../../services/workflow) | `SIGNAL_STREAM` | `SignalStreamDO` | Real-time WebSocket event broadcaster for signals |
| [`services/workflow`](../../services/workflow) | `PRESENCE` | `PresenceDO` | Collaborative presence and cursor state tracker |
| [`services/workflow`](../../services/workflow) | `ROOM` | `RoomDO` | Multi-user and multi-agent collaborative workspace room |

##### 4. Vectorize & Semantic Search Matrix
Vector embeddings power semantic retrieval across knowledge documents, active prompts, and past session transcripts:

| Worker Service | Vectorize Binding | Index Name | Vector Dimension / Metric | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| [`services/context-fetch`](../../services/context-fetch) | `VECTORIZE` | `spineworkspace-knowledge` | 1536 / cosine | Semantic context retrieval for active prompts |
| [`services/folder-watcher`](../../services/folder-watcher) | `AI_SEARCH` | `spineworkspace-knowledge` | 1536 / cosine | File and document semantic search |
| [`services/knowledge`](../../services/knowledge) | `VECTORIZE_INDEX` | `spineworkspace-knowledge` | 1536 / cosine | Authoritative org-memory vector indexing |
| [`services/knowledge`](../../services/knowledge) | `AI_SEARCH` | `spineworkspace-knowledge` | 1536 / cosine | Cloudflare AI Search semantic index binding |
| [`services/session-logs`](../../services/session-logs) | `SESSION_MEMORY_INDEX` | `spineworkspace-knowledge` | 1536 / cosine | Semantic recall over past session transcripts |
| [`services/twin-orchestrator`](../../services/twin-orchestrator) | `VECTORIZE_INDEX` | `spineworkspace-knowledge` | 1536 / cosine | Semantic lookup during Twin OODA reasoning loop |
| [`services/twin-orchestrator`](../../services/twin-orchestrator) | `AI_SEARCH` | `spineworkspace-knowledge` | 1536 / cosine | Knowledge bank semantic lookup |


---

### 2.4 Shared Packages Catalog (`packages/*`, 60 Package Directories)

A filesystem scan of `packages/*` reveals exactly **60 package directories** (59 versioned npm packages with `package.json` and 1 unpackaged UI domain shells directory, [`packages/domain-shells`](../../packages/domain-shells)).

#### 2.4.1 Packages Summary Matrix

| Directory | Package Identifier | Format & Runtime | Key Exports / Entry Points | Core Role & Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| [`packages/accelerators`](../../packages/accelerators) | `@spineworkspace/accelerators` | CJS / TS | `src/index.ts` | Domain vertical accelerators, playbooks, pre-wired sync registries |
| [`packages/adapters`](../../packages/adapters) | `@spineworkspace/adapters` | ESM / TS | `., ./neon, ./blob, ./redis` | Universal storage & platform adapters (Neon, R2, Redis, AI Gateway) |
| [`packages/adk`](../../packages/adk) | `@spineworkspace/adk` | CJS / TS | `., ./resolver, ./registry` | Agentic Development Kit — Capability routing & spine cache client |
| [`packages/analytics`](../../packages/analytics) | `@spineworkspace/analytics` | CJS / TS | `., ./providers/*` | Cross-platform telemetry abstractions (PostHog, Segment, internal) |
| [`packages/api`](../../packages/api) | `hub-controller-api` | ESM / TS | Root source files | Hub Controller Hono router for entities, metrics, tenant spine config |
| [`packages/auth`](../../packages/auth) | `@spineworkspace/auth` | ESM / TS | `.` (`dist/index.js`) | Core auth library — JWT signing, verification, password hashing |
| [`packages/auth-connectors-mfe`](../../packages/auth-connectors-mfe) | `@spineworkspace/auth-connectors-mfe` | ESM / TS | `., ./styles.css` | Micro-frontend module encapsulating OAuth connection flows |
| [`packages/auth-onboarding-mfe`](../../packages/auth-onboarding-mfe) | `@spineworkspace/auth-onboarding-mfe` | ESM / TS | `., ./styles.css` | Micro-frontend module providing login, signup, onboarding flows |
| [`packages/bootstrap`](../../packages/bootstrap) | `@spineworkspace/bootstrap` | CJS / TS | `.` | Platform runtime context provider (PlatformProvider, usePlatform) |
| [`packages/capability`](../../packages/capability) | `@spineworkspace/capability` | ESM / TS | `.` (`src/index.ts`) | Canonical Capability Fabric contracts, resolution logic, execution plans |
| [`packages/cloudflare-adapters`](../../packages/cloudflare-adapters) | `@spineworkspace/cloudflare-adapters` | CJS / TS | `.` (`dist/index.js`) | Cloudflare runtime implementations for KV/D1 binding adapters |
| [`packages/coda-pack`](../../packages/coda-pack) | `@spineworkspace/coda-pack` | CJS / TS | `pack.ts` | SpineWorkspace Coda Pack enabling two-way sync and KPI monitoring |
| [`packages/config`](../../packages/config) | `@spineworkspace/config` | ESM / TS | `., ./platform-config` | Semantic configuration loader and provider slots for backend workers |
| [`packages/config-fabric`](../../packages/config-fabric) | `@spineworkspace/config-fabric` | ESM / TS | `., ./compile` | Declarative YAML Configuration Fabric compiler and manifest schemas |
| [`packages/connector-contracts`](../../packages/connector-contracts) | `@spineworkspace/connector-contracts` | CJS / TS | `src/index.ts` | Connector metadata, schema definitions, sync frequency policies |
| [`packages/connector-utils`](../../packages/connector-utils) | `@spineworkspace/connector-utils` | CJS / TS | `src/index.ts` | Connector payload sanitization, hashing, deduplication, webhooks |
| [`packages/connectors`](../../packages/connectors) | `@spineworkspace/connectors` | CJS / TS | `., ./catalog, ./registry` | Connector implementations (QuickBooks, Xero, Salesforce, HubSpot, GitHub) |
| [`packages/context`](../../packages/context) | `@spineworkspace/context` | ESM / TS | `.` (`src/index.ts`) | Context assembly engine binding entity graphs, KPIs, memory into prompts |
| [`packages/context-contracts`](../../packages/context-contracts) | `@spineworkspace/context-contracts` | ESM / TS | `.` (`index.ts`) | Frozen schemas for context bundles, session frames, gateway assertions |
| [`packages/contracts`](../../packages/contracts) | `@spineworkspace/contracts` | CJS / TS | `., ./surfaces, ./commands` | Canonical cross-service contracts for auth, execution receipts, tenancy |
| [`packages/core`](../../packages/core) | `@spineworkspace/core` | CJS / TS | `., ./registry, ./engine` | Core execution runtime and capability dispatcher managing task scheduling |
| [`packages/db`](../../packages/db) | `@spineworkspace/db` | CJS / TS | `src/index.ts` | Shared PostgreSQL / Neon database connection pooling utilities |
| [`packages/descope-mcp`](../../packages/descope-mcp) | `@spineworkspace/descope-mcp` | ESM / TS | `dist/index.js` | MCP server integration for Descope authentication and RBAC claims |
| [`packages/design-system`](../../packages/design-system) | `@spineworkspace/design-system` | ESM / TS | `., ./styles.css, ./components/*` | Canonical SpineWorkspace Design System (SVDS) UI primitives & themes |
| [`packages/discovery-fabric`](../../packages/discovery-fabric) | `@spineworkspace/discovery-fabric` | ESM / TS | `.` (`src/index.ts`) | Discovery Fabric manifest models, host estate fingerprinting, tool models |
| [`packages/domain-shells`](../../packages/domain-shells) | *(Local Source)* | ESM / TS | `index.ts` | Unpackaged UI domain shell layouts for specialized vertical views |
| [`packages/gateway-sdk`](../../packages/gateway-sdk) | `@spineworkspace/gateway-sdk` | ESM / TS | `.` | Type-safe client SDK for Edge Gateway BFF and Entity 360 endpoints |
| [`packages/handoff-adapters`](../../packages/handoff-adapters) | `@spineworkspace/handoff-adapters` | ESM / TS | `src/index.ts` | Deterministic agent-to-agent and agent-to-tool handoff adapters (ACP) |
| [`packages/hermes-spine-memory`](../../packages/hermes-spine-memory) | `@spineworkspace/hermes-spine-memory` | ESM / TS | `.` (`dist/index.js`) | Distributed memory and continuity state substrate supporting checkpoints |
| [`packages/host-platform-connector`](../../packages/host-platform-connector) | `@spineworkspace/host-platform-connector` | CJS / TS | `dist/index.js` | Host environment probe discovering connected tools in external AI hosts |
| [`packages/integration-tests`](../../packages/integration-tests) | `@spineworkspace/integration-tests` | CJS / TS | Root source files | End-to-end integration test harnesses validating Flows A, B, C, D |
| [`packages/intelligence`](../../packages/intelligence) | `@spineworkspace/intelligence-contracts` | ESM / TS | `.` (`src/index.ts`) | Contracts for cognitive agents, Triage Bot classification, and proposals |
| [`packages/kernel`](../../packages/kernel) | `@spineworkspace/kernel` | ESM / TS | `.` (`src/index.ts`) | Unified kernel coordinating MCP execution, ADK loops, and context injection |
| [`packages/knowledge-bank-ui`](../../packages/knowledge-bank-ui) | `@spineworkspace/knowledge-bank-ui` | ESM / TS | `., ./App, ./types` | Interactive UI explorer for organizational knowledge assets |
| [`packages/lib`](../../packages/lib) | `@spineworkspace/lib` | ESM / TS | `., ./*` | Cross-cutting utilities: Neon helpers, normalizers, OpenTelemetry |
| [`packages/loader`](../../packages/loader) | `@spineworkspace/loader` | ESM / TS | `.` (`src/index.ts`) | High-throughput data ingestion kernel managing webhook buffering |
| [`packages/memory`](../../packages/memory) | `@spineworkspace/memory` | CJS / TS | `.` (`src/index.ts`) | Unified memory plane abstractions implementing the 5-scope hierarchy |
| [`packages/model-gateway`](../../packages/model-gateway) | `@spineworkspace/model-gateway` | CJS / TS | `src/index.ts` | Governed model routing middleware enforcing token quotas and failover |
| [`packages/normalizer`](../../packages/normalizer) | `@spineworkspace/normalizer` | ESM / TS | `.` (`src/index.ts`) | Six-stage data normalization pipeline transforming raw provider payloads |
| [`packages/omni-router`](../../packages/omni-router) | `@spineworkspace/omni-router` | ESM / TS | `.` (`src/index.ts`) | Provider-agnostic router dispatching capability calls to connectors/hosts |
| [`packages/one-access-ui`](../../packages/one-access-ui) | `@spineworkspace/one-access-ui` | ESM / TS | `., ./styles.css` | Legacy UI components for One Access (superseded by design-system) |
| [`packages/orchestrator`](../../packages/orchestrator) | `@spineworkspace/orchestrator` | ESM / TS | `.` (`src/index.ts`) | Workflow DAG orchestrator executing multi-step business automations |
| [`packages/platform-mfe`](../../packages/platform-mfe) | `@spineworkspace/platform-mfe` | ESM / TS | `., ./styles.css` | Micro-frontend suite exposing platform administration and tenant controls |
| [`packages/projection-contracts`](../../packages/projection-contracts) | `@spineworkspace/projection-contracts` | ESM / TS | `.` | Contract definitions for UI projections, command buses, and view models |
| [`packages/projection-engine`](../../packages/projection-engine) | `@spineworkspace/projection-engine` | ESM / TS | `.` (`src/index.ts`) | Sole projection composition engine assembling dynamic L1 workbenches |
| [`packages/provider-base`](../../packages/provider-base) | `@spineworkspace/provider-base` | ESM / TS | `.` | Base classes and lifecycle interfaces for SaaS connectors and providers |
| [`packages/rbac`](../../packages/rbac) | `@spineworkspace/rbac` | CJS / TS | `src/index.ts` | Role-Based Access Control evaluator checking principal permissions |
| [`packages/sdk`](../../packages/sdk) | `@spineworkspace/sdk` | ESM / TS | `., ./contracts` | TypeScript SDK for external and internal clients invoking capabilities |
| [`packages/skills`](../../packages/skills) | `@spineworkspace/skills` | ESM / TS | `., ./spine-schema, ./ooda` | Modular AI agent skill toolpacks (OODA, Canvas, Governance, Spine Read) |
| [`packages/spine-entities`](../../packages/spine-entities) | `@spineworkspace/spine-entities` | ESM / TS | `src/index.ts` | Canonical TypeScript interfaces for the 16 root concepts in the Spine |
| [`packages/spine-network`](../../packages/spine-network) | `iw-spine-network` | ESM / TS | `.` (`dist/index.js`) | Public MCP server implementing the 29 ratified semantic tools |
| [`packages/spine-schema`](../../packages/spine-schema) | `@spineworkspace/spine-schema` | ESM / TS | `.` (`dist/index.js`) | Authoritative Business Context Spine schema: 71 KPIs, 20 bridge keys |
| [`packages/spine-schema-generator`](../../packages/spine-schema-generator) | `@spineworkspace/spine-schema-generator` | ESM / TS | `.` | Automated code generator compiling schemas to TypeScript and SQL |
| [`packages/spineworkspace-mcp-tool-connector`](../../packages/spineworkspace-mcp-tool-connector) | `spineworkspace-mcp-tool-connector` | ESM / TS | `src/index.ts` | Prototype MCP direct-database connector (internal development artifact) |
| [`packages/tenancy`](../../packages/tenancy) | `@spineworkspace/tenancy` | CJS / TS | `src/index.ts` | Tenant resolution middleware, context propagation, schema isolation |
| [`packages/types`](../../packages/types) | `@spineworkspace/types` | ESM / TS | `.` (`src/index.ts`) | Foundational platform type definitions covering spine entities & memory |
| [`packages/ui`](../../packages/ui) | `@spineworkspace/ui` | ESM / TS | `., ./*` | Legacy shared UI component library (superseded by design-system) |
| [`packages/webhooks`](../../packages/webhooks) | `spineworkspace-webhooks` | ESM / TS | `src/worker.ts` | Cloudflare Worker handling external webhook ingress and verification |
| [`packages/workbench-config`](../../packages/workbench-config) | `@spineworkspace/workbench-config` | ESM / TS | `.` (`src/index.ts`) | Role-to-capability mappings, navigation trees, dynamic L1 Work configs |
| [`packages/workbenches`](../../packages/workbenches) | `@spineworkspace/workbenches` | ESM / TS | `.` (`src/index.ts`) | Canonical domain workbench export registry defining default layouts |

---

### 2.5 Tooling, Scripts & Root Workspace Configuration

#### 2.5.1 Root Workspace Configuration Files
- [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml): Monorepo workspace configuration defining package globs (`services/*`, `packages/*`, `packages/connectors/*`, `packages/projection-engine`, `apps/*`, `tools/*`, `tools/scripts/*`). Specifies exclusion patterns (`!*-backup-*`, `!*.old`) and pnpm 10+ `onlyBuiltDependencies` for `electron`, `esbuild`, `isolated-vm`, `sharp`, `workerd`.
- [`package.json`](../../package.json): Root monorepo orchestration manifest (`spineworkspace` v1.0.0, private). Configures `pnpm@10.4.1`, Turborepo pipelines (`turbo dev`, `turbo build`, `turbo lint`, `turbo test`, `turbo typecheck`), and architectural enforcement scripts (`pnpm check:architecture`, `pnpm test:governed-chain`, `pnpm test:workbench-governed-path`).
- [`turbo.json`](../../turbo.json): Turborepo build task pipeline definition. Defines concurrency limit (`50`), caching boundaries, and topological dependency ordering (`build` depends on `^build`, `test` and `typecheck` depend on `^build`).
- [`tsconfig.json`](../../tsconfig.json) & [`tsconfig.base.json`](../../tsconfig.base.json): Root TypeScript compiler configuration. Enforces `ES2022` target, `Bundler` module resolution, strict mode, and project references linking root path aliases (`@spineworkspace/*` -> `packages/*/src`).
- [`wrangler.toml`](../../wrangler.toml): Root orchestration manifest declaring deployment order and base service bindings across the Cloudflare Workers fleet. The legacy overlays `wrangler.dev.toml`, `wrangler.customer-zero.toml` and `wrangler.external-users.toml` were removed on 2026-11-26: each pointed at a root `src/index.ts` that does not exist (see `docs/operations/archived-folders.md`).

#### 2.5.2 Tooling Subsystems (`tools/*`)
- **Spreadsheet Importer ([`tools/scripts/spreadsheet-importer`](../../tools/scripts/spreadsheet-importer)):** Reads canonical workbench spreadsheets (`.xlsx`) via SheetJS and emits typed TypeScript navigation artifacts into `packages/spine-schema`, `packages/spine-entities`, and `packages/workbench-config`. *(Note: Active working truth is currently the committed generated files per `AGENTS.md`).*
- **Workbench Integration Harness ([`tools/workbench-integration`](../../tools/workbench-integration)):** Integration and coverage reconciliation engine for Human and AI Workbench views. Script `coverage-reconcile.ts` maps 411 catalog entries against the real runtime registry (`domain-view-runtime-registry.tsx`).

#### 2.5.3 Script Subsystems (`scripts/*`)
Contains 266 scripts and 13 subdirectories organized into 4 critical operational categories:
1. **Architecture & Boundary Enforcement:** `scripts/validate/check-architecture-boundaries.mjs` (enforces all 26 boundary rules), `scripts/validate/check-architecture-boundaries-r13.test.mjs` (enforces Rule R13 edge SQL write rules), `scripts/validate/check-deployment-policy.mjs`, `scripts/validate/check-governed-url-literals.mjs`.
2. **Fabric Compilation & Storage Audit:** `scripts/fabric-validate.ts`, `scripts/fabric-compile.ts`, `scripts/fabric-verify-equivalence.mjs`, `scripts/fabric-storage-alignment-audit.mjs`.
3. **Continuous Verification & Proofs:** `scripts/smoke/verify-workbench-governed-live.mjs`, `scripts/smoke/verify-p0-6-certification.mjs`, `scripts/smoke/verify-gateway-bindings.mjs`, `scripts/smoke/verify-intelligence-govern.mjs`, `scripts/smoke/verify-authority-convergence.mjs`.
4. **Cloudflare Deployment & Git Lifecycle:** `scripts/cloudflare-deploy.sh`, `scripts/cloudflare-workers-build.sh`, `scripts/branch-guard.sh` (enforces 3-lane Git branching discipline and PR cleanliness).


---

## 3. Dual-Storage & Data Architecture Map

### 3.1 Logical Authority vs. Physical Storage Topology
Per ADR-2026-09-15-01:
- **Logical Authority:** The Business Context Spine is the single canonical logical authority for operational state across the enterprise. No single physical database "is" the Spine.
- **Physical Placement:** Storage is physically partitioned across two specialized storage engines optimized for operational workload characteristics:
  1. **Neon Postgres:** Deep relational business context, multi-department schemas, industry extensions, financial records, and foreign-key constraints rooted at `spine.account`.
  2. **Cloudflare D1 (SQLite) & KV:** High-speed edge entity store, versioned entity snapshots, relationship graph, audit timeline, and the 5-scope memory hierarchy.

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   LOGICAL BUSINESS CONTEXT SPINE                       │
│    Rooted at spine.account(account_id) with 20 Canonical Bridge Keys   │
└───────────────────┬────────────────────────────────┬───────────────────┘
                    │                                │
                    ▼                                ▼
┌──────────────────────────────────────┐ ┌───────────────────────────────┐
│        NEON POSTGRES (RELATIONAL)    │ │   CLOUDFLARE D1 & KV (EDGE)   │
│  • spine.account (Root Anchor)       │ │  • spine_entities (Append-only│
│  • 12 Department Schemas             │ │    versioned store with JSON) │
│  • 11 Industry Extension Schemas     │ │  • spine_relationships (Graph)│
│  • Row-Level Security (RLS)          │ │  • spine_timeline (Ledger)    │
│  • Foreign Keys & Cascades           │ │  • 5-Scope Memory Hierarchy   │
│  • Neon Serverless Drivers           │ │  • KV Caches & Fast Edge Read │
└──────────────────────────────────────┘ └───────────────────────────────┘
```

---

### 3.2 Neon Postgres: Relational Business Context Spine (`sql-migrations/055_adaptive_spine_12x11_full.sql`)

The migration [`sql-migrations/055_adaptive_spine_12x11_full.sql`](../../sql-migrations/055_adaptive_spine_12x11_full.sql) defines the durable, account-centric operational schema across 12 department schemas and 11 industry extensions.

#### 3.2.1 Universal Account Anchor (`spine.account`) & Multi-Tenancy RLS
Every departmental record anchors directly or transitively to `spine.account(account_id)`.
```sql
CREATE TABLE IF NOT EXISTS spine.account (
    account_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           TEXT NOT NULL REFERENCES tenant_spine_config(tenant_id) ON DELETE CASCADE,
    account_name        TEXT NOT NULL,
    industry_vertical   TEXT,
    industry_subsector  TEXT,
    geography           TEXT,
    country             TEXT,
    status              status_enum DEFAULT 'ACTIVE',
    created_at          TIMESTAMPTZ DEFAULT now(),
    updated_at          TIMESTAMPTZ DEFAULT now(),
    goal_refs           UUID[] DEFAULT '{}'
);
```
- **Row-Level Security (RLS):** Every query enforces `WHERE tenant_id = current_setting('app.current_tenant_id')` or `WHERE tenant_id = ?` (Architecture Rule R20).
- **Cascade Deletion:** Tenant deletion cleanly purges all child records across all 12 department schemas.

#### 3.2.2 The 12 Operational Department Schemas
1. `spine`: Universal L0 core SSOT (`spine.account`, `spine.contact`, `spine.goal`, `spine.metric`, `spine.signal`, `spine.file`, `spine.audit_log`).
2. `sales`: Commercial pipeline (`sales.deal`, `sales.opportunity`).
3. `marketing`: Campaigns and events (`marketing.campaign`, `marketing.campaign_block`, `marketing.audience`, `marketing.interaction_event`).
4. `revops`: Revenue operations (`revops.quota`, `revops.forecast`, `revops.kpi`).
5. `cs`: Customer Success health & retention (`cs.account_health`, `cs.renewal`, `cs.outcome`, `cs.risk_register`).
6. `support`: Cases and sentiment (`support.ticket`, `support.csat`).
7. `eng`: Engineering delivery & reliability (`eng.sprint`, `eng.incident`, `eng.deploy`).
8. `product`: Product usage & features (`product.feature`, `product.usage_metric`).
9. `finance`: Accounting & rev-rec (`finance.invoice`, `finance.payment`, `finance.rev_rec_schedule`, `finance.cash_flow`).
10. `legal`: Contracts and obligations (`legal.contract`, `legal.clause`, `legal.obligation`).
11. `hr`: People operations (`hr.employee`, `hr.comp_band`, `hr.engagement`, `hr.attrition_risk`).
12. `sc`: Supply chain & logistics (`sc.order`, `sc.inventory`, `sc.supplier`, `sc.fulfilment`).
*(Additional auxiliary service schema: `svc` for field services & work orders: `svc.work_order`, `svc.asset`).*

#### 3.2.3 The 11 Industry Extension Schemas
1. `industry_saas`: SaaS metrics (`product_usage`, `subscription`).
2. `industry_ps`: Professional Services (`project`, `resource_allocation`).
3. `industry_hc`: Healthcare (`patient`, `claim`, `provider`).
4. `industry_edu`: Education (`student`, `enrollment`).
5. `industry_mfg`: Manufacturing (`bom`, `production_order`).
6. `industry_auto`: Automotive (`vehicle`, `service_record`).
7. `industry_retail`: Retail (`sku`, `pos_transaction`).
8. `industry_financial`: Financial Services (`portfolio`, `kyc_record`).
9. `industry_logistics`: Logistics & Transportation (`shipment`, `route`).
10. `industry_media`: Media & Entertainment (`content_asset`, `metric`).
11. `industry_public`: Public Sector & Government (`citizen`, `grant`, `project`).

#### 3.2.4 The 20 Canonical Bridge Keys (`packages/spine-schema/src/account-anchor.ts`)
Defined in [`packages/spine-schema/src/account-anchor.ts`](../../packages/spine-schema/src/account-anchor.ts) (lines 52–93), these 20 bridge keys provide cross-departmental traceability without requiring direct relational joins between distinct SaaS schemas:

```typescript
export interface UniversalBridgeKeys {
  linked_initiative_id?: string;    // 1. Strategic initiative reference
  linked_feature_id?: string;       // 2. Product feature reference
  linked_opportunity_id?: string;   // 3. Sales opportunity reference
  linked_ticket_id?: string;        // 4. Support ticket reference
  linked_issue_id?: string;         // 5. Engineering issue/bug reference
  linked_contract_id?: string;      // 6. Legal agreement/contract reference
  linked_invoice_id?: string;       // 7. Billing invoice reference
  linked_campaign_id?: string;      // 8. Marketing campaign reference
  linked_value_stream_id?: string;  // 9. Business value stream reference
  linked_capability_id?: string;    // 10. Semantic capability reference
  linked_engagement_id?: string;    // 11. Client engagement reference
  linked_risk_id?: string;          // 12. Risk register reference
  linked_decision_id?: string;      // 13. Architectural/business decision reference
  linked_work_id?: string;          // 14. Durable work coordination unit reference
  linked_person_id?: string;        // 15. External contact / person reference
  linked_employee_id?: string;      // 16. Internal employee reference
  linked_vendor_id?: string;        // 17. Supplier / vendor reference
  linked_process_id?: string;       // 18. Standardized SOP / workflow reference
  linked_success_plan_id?: string;  // 19. Customer Success plan reference
  linked_milestone_id?: string;     // 20. Deliverable milestone reference
}
```

---

### 3.3 Cloudflare D1 & KV: Edge Entity Store & Memory Topology (`sql-migrations/080_canonical_spine_entities.sql`)

The migration [`sql-migrations/080_canonical_spine_entities.sql`](../../sql-migrations/080_canonical_spine_entities.sql) implements the low-latency edge entity store in Cloudflare D1 (`spineworkspace-canonical-spine`):

1. **`spine_entities` (Append-Only Versioned Store):**
   - Stores immutable versions of canonical entities (`Organization`, `Person`, `Project`, etc.).
   - Mutations do not overwrite existing records; they insert a new row with incremented `version` and update `valid_until` on the superseded row.
   - Preserves source lineage with `source_connector`, `source_record_id`, and `evidence_refs`.
2. **`spine_relationships` (Directed Relationship Graph):**
   - Connects entities via typed, weighted edges (`owns`, `belongs_to`, `depends_on`, `reports_to`).
   - Carries metadata: `{ weight, confidence, start_date, end_date }`.
3. **`spine_timeline` (Append-Only Mutation Ledger):**
   - Captures all system events with `actor_type` (`pipeline`, `user`, `twin`, `system`, `connector`), `operation`, `evidence_refs`, and cryptographic correlation IDs.
4. **`spine_entity_resolution` (External Identity Mapping):**
   - Maps third-party external IDs (`provider` + `external_id`, e.g., Salesforce Contact ID, GitHub handle) to the internal `canonical_id` with resolution confidence scores.
5. **`spine_tenant_config` (Adaptive Resolver Configuration):**
   - Configures per-tenant domain subscriptions, industry classification, depth matrix, and connected connector priorities.
6. **Cloudflare KV & Vectorize Substrates:**
   - **KV Namespaces:** Fast, rebuildable read-cache for active sessions (`SESSIONS`), rate limits (`RATE_LIMITS`), connector health (`CONNECTOR_STATUS`), and signal caches (`SIGNAL_CACHE`).
   - **Vectorize (`spineworkspace-knowledge`):** 1536-dimensional cosine similarity index storing embeddings of approved organizational memories for semantic search.

---

### 3.4 Five-Scope Memory Hierarchy & Three Physical Planes

As specified in [`38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md`](./38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md) §2, SpineWorkspace rigorously separates the **3 physical D1 tables** from the **5 logical memory scopes**:

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│              PHYSICAL STORAGE PLANES VS. FIVE LOGICAL MEMORY SCOPES               │
├─────────────────────────┬─────────────────────────┬───────────────────────────────┤
│     personal_memory     │      agent_memory       │          org_memory           │
│   (Physical D1 Store)   │   (Physical D1 Store)   │      (Physical D1 Store)      │
├─────────────────────────┼─────────────────────────┼───────────────────────────────┤
│ 1. `personal` Scope     │ 2. `conversational`     │ 4. `org_staging` Scope        │
│ • Owner: Human user     │ • Owner: Session/Thread │ • Owner: Quarantined Candidate│
│ • Private notes, layout,│ • Ephemeral turn-by-turn│ • Triage insights, candidate  │
│   reflections, coaching │   prompt context        │   facts awaiting review       │
│ • Zero exposure to team ├─────────────────────────┼───────────────────────────────┤
│   or org search         │ 3. `agent` Scope        │ 5. `org_published` Scope      │
│ • Custody: Strict user  │ • Owner: Twin / Agent   │ • Owner: Tenant / Organization│
│   boundary              │ • OODA scratchpads,     │ • Governed ground truth       │
│                         │   working hypotheses    │ • Indexed in Vectorize search │
└─────────────────────────┴─────────────────────────┴───────────────────────────────┘
```

#### 3.4.1 Detailed Memory Plane Characteristics

| Scope | Physical Table | Isolation Key | Indexing & Retrieval | Lifecycle & Promotion Rules |
| :--- | :--- | :--- | :--- | :--- |
| **1. `personal`** | `personal_memory` | `tenant_id` + `user_id` | Private text lookup only; never indexed in Vectorize | Retained under strict user custody. Cannot be promoted to organizational memory without manual export. |
| **2. `conversational`**| `agent_memory` | `tenant_id` + `session_id` | Ephemeral KV / session cache | Expired by TTL after session completion. Does not cross conversation boundaries. |
| **3. `agent`** | `agent_memory` | `tenant_id` + `agent_id` + `work_id` | Working scratchpad for active OODA turns | AI reasoning state. Untrusted cognitive scratchpad; never treated as organizational ground truth. |
| **4. `org_staging`** | `org_memory` | `tenant_id` (`governance_state = 'staging'`) | Staging queue; evaluated by Triage Bot | Quarantined candidate memory awaiting human review. Score >= 2 required to enter staging. |
| **5. `org_published`**| `org_memory` | `tenant_id` (`governance_state = 'approved'`) | Vectorized in Cloudflare AI Search (1536-dim) | Authoritative organizational truth. Promoted strictly via human approval or pipeline receipt. |

#### 3.4.2 The Zero Auto-Promote Invariant & The 7 Promotion Signals
- **The Zero Auto-Promote Invariant (Rule 23):** AI-sourced memories (from Twin, chat, triage, or MCP agents) unconditionally land in `org_staging`. High model confidence **never** authorizes automatic promotion to `org_published`.
- **The 7 Canonical Promotion Signals:** Triage Bot scores raw candidates against 7 weighted signals:
  1. `strategic` (weight: 2) — Touches company goals, OKRs, or long-term bets.
  2. `decision` (weight: 2) — Formal architectural, financial, or executive decisions.
  3. `exception` (weight: 2) — Contract deviations, SLA breaches, security exceptions.
  4. `important` (weight: 1) — High-priority milestones or leadership communications.
  5. `repeated` (weight: 1) — Recurring issues or patterns across multiple accounts.
  6. `behavioral` (weight: 1) — Documented user preferences or operating protocols.
  7. `preference` (weight: 1) — Specific tooling, format, or delivery constraints.
- **Promotion Threshold:** A cumulative score of **$\ge 2$** is strictly required to qualify a candidate memory for staging.

---

### 3.5 Write Authorities & Governance Guardrails

1. **Pipeline as Sole Canonical Write Authority (Rule R13 / Rule 22):**
   - The Business Context Spine pipeline ([`services/pipeline`](../../services/pipeline)) is the **sole service** possessing write credentials to the canonical Neon Postgres tables and `spineworkspace-canonical-spine` D1 database.
   - All peripheral workers receive read projections or submit mutation requests through Gateway $\rightarrow$ Govern $\rightarrow$ Hermes $\rightarrow$ Pipeline.
2. **Direct Edge SQL Write Annotation Invariant (`// EDGE_PROJECTION_WRITE`):**
   - Edge services (e.g., [`services/gateway`](../../services/gateway)) executing direct SQL against local projection tables MUST annotate the query within two lines with `// EDGE_PROJECTION_WRITE`. This is enforced automatically on every commit by `pnpm check:architecture`.
3. **The Triage Law (Rule 24):**
   - *"Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result."*
   - Triage Bot operates as a cognitive intake filter. It possesses zero database write bindings to canonical entities, approved memory, or policy grants.
4. **Separation of Duties:**
   - On all consequential operations and memory promotions, `requested_by != reviewer_id`. An actor proposing an action cannot self-approve that action.


---

## 4. Core Architecture Flows (Mermaid & ASCII)

### 4.1 Capability Resolution & Host Precedence Flow

The Capability Resolver ([`packages/capability/src/resolver.ts`](../../packages/capability/src/resolver.ts)) resolves requested business actions through strict host-first precedence, ensuring that discovered tools do not execute without verified authority.

#### 4.1.1 The Precedence Law & Discovery Boundary
$$\text{Host-Controlled} \longrightarrow \text{Spine-Canonical} \longrightarrow \text{Managed Provider} \longrightarrow \text{Spine-Cache} \longrightarrow \text{Activation Required} \longrightarrow \text{Unavailable}$$

- **Discovery $\ne$ Eligibility (Rule 7):**
  - `platform.host_environment_inventory`: Complete catalog of everything discovered in connected AI hosts, including unbound tools.
  - `spine.connection_binding`: Strictly the subset of assets that are authorized, healthy, and entitled for tenant execution.
  - Discovered but unbound tools resolve to `activation_required`.

#### 4.1.2 Mermaid Diagram: Capability Resolution Flow

```mermaid
graph TD
  Start["Actor Expresses Intent (e.g. crm.deal.update)"] --> ResolveReq["Capability Resolver Evaluates Intent"]
  ResolveReq --> CheckBoundary{"One Access Boundary Valid?"}
  CheckBoundary -- "No" --> Unavail["Terminal: unavailable (auth denied)"]
  CheckBoundary -- "Yes" --> CheckHost{"1. Host-Native Tool Confirmed & Eligible?"}
  
  CheckHost -- "Yes" --> RouteHost["Terminal: resolved_host (ChatGPT / Claude / Cursor)"]
  CheckHost -- "No" --> CheckSpine{"2. Spine-Canonical Route Available?"}
  
  CheckSpine -- "Yes" --> RouteSpine["Terminal: resolved_spine_canonical (Spine Entity Graph)"]
  CheckSpine -- "No" --> CheckManaged{"3. Managed Provider Connected & Healthy?"}
  
  CheckManaged -- "Yes" --> RouteManaged["Terminal: resolved_managed (Salesforce / GitHub via Connector)"]
  CheckManaged -- "No" --> CheckCache{"4. Spine Cache Projection Fresh?"}
  
  CheckCache -- "Yes" --> RouteCache["Terminal: resolved_cache (Read-only Projection)"]
  CheckCache -- "No" --> CheckDiscovered{"Discovered in Host Inventory?"}
  
  CheckDiscovered -- "Yes (Unbound)" --> ActReq["Terminal: activation_required (Consent/Entitlement Needed)"]
  CheckDiscovered -- "No" --> Unavail2["Terminal: unavailable (No Route Exists)"]
```

#### 4.1.3 ASCII Sequence: Capability Resolution & Discovery Boundary

```text
[Actor Expresses Intent: "crm.deal.update"]
                   │
                   ▼
     [One Access Boundary Verification]
                   │
                   ├─ Denied / Revoked ───────────► [TERMINAL: "unavailable" (Fail Closed)]
                   │
                   ▼ (Active Claims Verified)
     [Host Precedence Evaluation]
                   │
                   ├── 1. Host-Native Available? ──► [TERMINAL: "resolved_host" (e.g. ChatGPT / Claude tool)]
                   │
                   ├── 2. Spine Canonical Store? ──► [TERMINAL: "resolved_spine_canonical" (Spine DB Write)]
                   │
                   ├── 3. Managed SaaS Provider? ──► [TERMINAL: "resolved_managed" (Direct SaaS API call)]
                   │
                   ├── 4. Read-Only Spine Cache? ──► [TERMINAL: "resolved_cache" (KV Projection Read)]
                   │
                   ├── 5. In Host Inventory? ──────► [TERMINAL: "activation_required" (Discovery != Eligibility)]
                   │
                   └── 6. Unmatched Route ─────────► [TERMINAL: "unavailable" (No route configured)]
```

---

### 4.2 Governed Execution Chain Flow

Consequential mutations initiate via the Human Workbench or Twin Proposal, route through Governance policy evaluation, mint cryptographic approval tokens tied to `work_id`, execute via Hermes, and reconcile back to the Spine.

#### 4.2.1 The Execution Invariant
$$\text{Capability} \longrightarrow \text{Governance} \longrightarrow \text{Hermes} \longrightarrow \text{Provider/Host} \longrightarrow \text{Outcome Event} \longrightarrow \text{Observation} \longrightarrow \text{Verification} \longrightarrow \text{Context Update} \longrightarrow \text{Projection Refresh}$$

1. **Proposal Formulation:** Twin or Human drafts a structured mutation plan carrying `work_id`.
2. **Policy Evaluation:** [`services/govern`](../../services/govern) evaluates policy and flags mutating actions as `approval_required`.
3. **Interactive Human Approval:** Operator reviews plan in Human Workbench and approves.
4. **Cryptographic Token Minting:** Governance mints an HMAC-SHA256 single-use token cryptographically binding `(user_id, work_id, capability_id, plan_hash)`.
5. **Hermes Execution:** [`services/hermes`](../../services/hermes) executes against the confirmed provider route and signs an immutable `ActionReceipt`.
6. **Read-Back Verification:** Endpoint `/v1/spine/work/verify` performs source read-back, verifies the mutation took effect, advances `kpi_signal_links` to `verified`, updates canonical Neon/D1 records, and refreshes the Workbench.

#### 4.2.2 Mermaid Diagram: Governed Execution Chain

```mermaid
sequenceDiagram
  autonumber
  participant Human as Human Operator
  participant Twin as AI Twin Counterpart
  participant BFF as Web BFF and Gateway
  participant Govern as Governance Engine
  participant Hermes as Hermes Runtime
  participant Provider as External SaaS Provider
  participant Pipeline as Spine Pipeline Verifier
  participant Fabric as Business Context Spine

  Twin->>BFF: prepare_action(intent, params, work_id)
  BFF->>Govern: Evaluate Plan & Policy
  Govern-->>BFF: Policy Evaluation: approval_required
  BFF-->>Human: Interactive Proposal (Review & Approve)
  Human->>BFF: Approve Action (User Auth)
  BFF->>Govern: Mint Approval Token (bound to work_id)
  Govern-->>BFF: Signed Single-Use Token
  BFF->>Hermes: Dispatch Plan with Approval Token
  Hermes->>Provider: Execute Mutation (REST / GraphQL / Tool)
  Provider-->>Hermes: Mutation Result
  Hermes->>Hermes: Sign Immutable ActionReceipt (SHA-256)
  Hermes->>Pipeline: Report Outcome (/v1/spine/work/verify)
  Pipeline->>Provider: Observation & Read-back Verification
  Pipeline->>Fabric: Commit Canonical Update (Neon & D1)
  Pipeline-->>Fabric: Refresh Projections & Invalidate Cache
  Fabric-->>Human: Workbench Rehydrates with Verified State
```

#### 4.2.3 ASCII Flow: Governed Execution Loop

```text
[Twin / Human Action Proposal] (work_id, target entity, intent)
                │
                ▼
       [Governance Review] ── (Policy check: read vs mutating)
                │
                ├─ Mutating Action ──► [Interactive Human Approval Gate]
                │                               │
                │                     (Human Operator approves)
                │                               ▼
                │                  [Mint Single-Use Approval Token]
                │                               │
                ▼                               ▼
      [Hermes Execution Runtime] ◄──────────────┘
                │
                ▼
    [Execute Provider / Host API] (GitHub, Salesforce, Slack)
                │
                ▼
     [Sign ActionReceipt Hash] (Immutable cryptographic evidence)
                │
                ▼
   [/v1/spine/work/verify Endpoint] (Source read-back observation)
                │
                ▼
   [Spine Canonical Context Update] (Neon tables + D1 timeline commit)
                │
                ▼
   [Projection Invalidation & Cache Refresh] (Workbench rehydrates)
```

---

### 4.3 Context Assembly & Dynamic Projection Generation Flow

The dynamic L1 Work domain projection is assembled by the Projection Engine ([`packages/projection-engine`](../../packages/projection-engine)) by combining the YAML boot contract, Neon relational tables, D1 entity store, 5-scope memory, and KPIs into a serialized view model rendered inside the fixed sidebar grammar.

#### 4.3.1 Mermaid Diagram: Context Assembly & Dynamic Projection

```mermaid
graph TD
  subgraph Inputs ["Canonical Context Sources"]
    YAML["EffectiveConfiguration (YAML Boot Contract)"]
    Postgres["Neon Postgres (12x11 Department Relational Tables)"]
    D1["Cloudflare D1 (Entities, Graph & Timeline)"]
    Mem["5-Scope Memory (Personal, Conversational, Agent, Approved Org)"]
    KPIs["KPI & Signal Engine (71 KPIs, 13 Families)"]
  end

  subgraph Engine ["Projection Engine (packages/projection-engine)"]
    Assembler["EntityAssembler (Hydrates Entities & Relationships)"]
    ObjectiveChain["ObjectiveChainResolver (Links Goals -> Metrics -> Actions)"]
    Enricher["BusinessContextEnricher (Injects KPIs & Attention Signals)"]
    Readiness["ReadinessCalculator & CoverageEvaluator"]
    Mapper["mapToWorkbenchProjection (Transforms to Role/Dept Projection)"]
  end

  subgraph UI ["Human Workbench (apps/web)"]
    FixedNav["Fixed Sidebar Grammar (Home, My Work, Comms, Personal)"]
    DynamicL1["Dynamic L1 Work Area (components/l1/[department])"]
  end

  YAML --> Assembler
  Postgres --> Assembler
  D1 --> Assembler
  Mem --> Assembler
  KPIs --> Enricher

  Assembler --> ObjectiveChain
  ObjectiveChain --> Enricher
  Enricher --> Readiness
  Readiness --> Mapper

  Mapper --> DynamicL1
  FixedNav -. "Surrounds" .-> DynamicL1
```

#### 4.3.2 ASCII Map: Context Assembly to Fixed Sidebar Workbench

```text
┌────────────────────────────────────────────────────────────────────────┐
│                      CANONICAL DATA FABRIC SOURCES                     │
│  • EffectiveConfiguration (YAML Boot Contract)                         │
│  • Neon Postgres (12 Department Schemas × 11 Industry Extensions)      │
│  • Cloudflare D1 (Versioned Entities, Relationships, Timeline)         │
│  • 5-Scope Memory (Personal, Conversational, Agent, Staged, Approved)  │
│  • KPI & Signal Engine (71 Canonical KPIs, 13 KPI Families)            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│              PROJECTION ENGINE (packages/projection-engine)            │
│  1. EntityAssembler: Hydrates Account 360 and Bridge Keys              │
│  2. ObjectiveChainResolver: Connects Objectives → Goals → Metrics      │
│  3. BusinessContextEnricher: Injects KPIs and attention signals        │
│  4. ProjectionProfileResolver: Evaluates Role × Dept × Industry        │
│  5. mapToWorkbenchProjection: Formulates serialized view model         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   HUMAN WORKBENCH UI (apps/web)                        │
│ ┌─────────────────────────┬──────────────────────────────────────────┐ │
│ │ FIXED SIDEBAR GRAMMAR   │ DYNAMIC L1 WORK PROJECTION               │ │
│ │ • Home                  │ (apps/web/components/l1/[department]/)   │ │
│ │ • My Work               │ • Account 360 / CSM & TAM Views          │ │
│ │ • Communications        │ • Dynamic Signals & KPI Attention Cards  │ │
│ │ • Personal (Strict Priv)│ • Pre-wired Role × Domain Action DAGs    │ │
│ │ • Platform (Shared Cap) │ • Unified Work Queue with work_id        │ │
│ │ • Administration        │                                          │ │
│ └─────────────────────────┴──────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Architectural Cross-Reference Index & Verification

### 5.1 Canonical Specifications & Contracts
- [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](./00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md): Constitutional product rules, branding hierarchy, and foundational invariants.
- [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](./07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md): Comprehensive ASCII architecture map, Flows A–D, and wiring status.
- [`38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md`](./38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md): Host-connected architecture, 5-scope memory hierarchy, and 29 semantic MCP tools.
- [`UI-DOCTRINE.md`](./UI-DOCTRINE.md): Workbench layout doctrine, fixed sidebar navigation grammar, and dynamic L1 Work rules.

### 5.2 Key Migration Scripts
- [`sql-migrations/055_adaptive_spine_12x11_full.sql`](../../sql-migrations/055_adaptive_spine_12x11_full.sql): Full Neon Postgres relational schema across 12 department schemas, 11 industry extensions, and RLS policies.
- [`sql-migrations/080_canonical_spine_entities.sql`](../../sql-migrations/080_canonical_spine_entities.sql): Cloudflare D1 canonical edge entity store, relationships, audit timeline, and entity resolution tables.

### 5.3 Automated Architecture Verification Commands
To independently verify the integrity of the architecture boundaries and governed execution flows:

1. **Verify Architectural Boundaries (26 Rules):**
   ```bash
   pnpm check:architecture
   ```
2. **Verify Workbench Governed Path Integration Proofs (7/7 suites):**
   ```bash
   pnpm run test:workbench-governed-path
   ```
3. **Verify Governed Chain Cross-Service Tests (15/15 tests):**
   ```bash
   pnpm run test:governed-chain
   ```
4. **Verify TypeScript Monorepo Build Graph:**
   ```bash
   pnpm turbo typecheck --dry-run
   ```
