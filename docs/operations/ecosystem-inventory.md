# Ecosystem inventory (2026-11-26)

Measured on `main` at `55cc8117`, against the founder's ecosystem configuration pack and the eight parts the repository
must carry ([ADR-2026-11-26-03](../canonical/adr/ADR-2026-11-26-03-six-applications-ecosystem-layer-tenant-connections.md)).

These are repository facts. Nothing here was proven live. "Registered" never means "working": working requires an
authorized operation with evidence (level 6).

## 1. The eight parts at a glance

| Part                                                   | Canonical home                                                                               | Measured state                                                                                                                                                                             | Gap                                                                                                                     |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Connectors and MCP Marketplace (external and internal) | `packages/connectors` (`marketplace`), served by the Gateway                                 | Live catalog: 191 apps (128 with a route), 9 AI hosts, 15 MCP servers, 5 accelerators, 6 MCP tools                                                                                         | No connection is live. Two of its routes are per user; they must be reconciled with organization activation (section 7) |
| Host connectors                                        | `config/hosts/host-adapters.json`; Spine Network MCP in `services/mcp-connector`             | 20 host adapters vs 9 Marketplace AI hosts, with different IDs; 3 `server.json` files disagree                                                                                             | One host list, one `server.json`, One Auth in place of the Descope host keys                                            |
| Packages                                               | `packages/*`; allowlist `config/packages/public-packages.json`                               | 61 packages. 8 are prepared for npm; `iw-spine-network@1.0.0` has been on npm since 20 Aug 2026; the `@spineworkspace` scope does not exist (404)                                          | Publication boundaries (ADR decision 4); npm organization                                                               |
| Integrations for every external tool the code uses     | `config/providers/provider-registry.json` (55 providers)                                     | 28 of the pack's 78 providers are registered there. 19 tools named in 3 or more source files are in no registry at all (section 9)                                                         | Transports, credential references, consumers and health checks per provider; register the missing tools                 |
| MCP servers for every tool call                        | `config/capabilities/mcp-global.json` (94 servers)                                           | 24 of the 78 providers have an MCP entry. `validate:config` passes since #872                                                                                                              | Add official MCP servers where they exist; Perplexity on demand                                                         |
| MCP registries                                         | global catalog; tenant MCP Pool (`services/mcp-pool`, keyed by tenant); public `server.json` | The tenant pool is tenant-scoped already. Public manifests disagree (section 6)                                                                                                            | One public manifest                                                                                                     |
| What the codebase needs to execute                     | engineering profile, rendered agent configs, skills                                          | Agent configs are rendered from the registry (#871). Skills sit in three places: `.agents/skills` (50), `.devin/skills` (6), `packages/skills` (10, private). There is no `.claude/skills` | One skills home, rendered to each agent                                                                                 |
| Secret manager                                         | Infisical (`.infisical.json`); `infrastructure/secrets/registry.yaml`                        | The code reads 603 environment names, 136 of them credentials. The registry lists 23, covers 6 of those 136, and 9 of its entries are no longer read. The Infisical token has expired      | Regenerate the registry from the code, with a gate; re-authorize Infisical                                              |

## 2. Applications

| Today                     | Files | Deploys to                                                                      | Proposed (needs approval)                                                                                                                             |
| ------------------------- | ----- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/platform`           | —     | Worker `spineworkspace-platform` (frozen; the live site is the Lovable console) | Stays: the customer Platform. Its Control Board routes go to `apps/admin` and its architecture and estate pages to `apps/monitor`                     |
| `apps/web`                | —     | `spineworkspace-web`, `app.spineworkspace.com`                                  | Stays: the Workbench                                                                                                                                  |
| `apps/marketing`          | —     | `spineworkspace.com`                                                            | Stays                                                                                                                                                 |
| `apps/docs`               | —     | Mintlify                                                                        | Stays                                                                                                                                                 |
| `apps/platform-console`   | 73    | No release target                                                               | Becomes `apps/admin` (ADR-2026-11-12-04 already named it for `admin.*`)                                                                               |
| (new)                     | —     | —                                                                               | `apps/monitor`                                                                                                                                        |
| `apps/mcp-servers`        | 26    | Worker `spineworkspace-mcp-gateway`, `mcp-gateway.spineworkspace.com`           | Move to `services/mcp-gateway`: it is a server, not an app. Its README wrongly claims `mcp.spineworkspace.com`, which `services/mcp-connector` serves |
| `apps/vercel-connect`     | 6     | Vercel (account blocked)                                                        | Archive: Vercel is no longer a deploy target (ADR-2026-11-25-01)                                                                                      |
| `apps/vercel-gateway`     | 4     | Vercel                                                                          | Archive                                                                                                                                               |
| `apps/desktop` (Electron) | 7     | none                                                                            | Archive, or keep outside `apps/` if desktop is still planned                                                                                          |
| `apps/mobile` (Expo)      | 14    | none                                                                            | Archive, or keep outside `apps/` if mobile is still planned                                                                                           |

## 3. UI components

| Layer                       | Where it is                                                                                                       | Measured                                                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Shared primitives and shell | `packages/design-system`                                                                                          | The one shared UI package: imported in 147 Platform files, 21 Workbench, 7 Marketing and 6 Platform console files               |
| Docs-only UI                | `packages/ui`                                                                                                     | Imported only by `apps/docs` (8 files). Fold into `design-system`                                                               |
| Workbench product UI        | `apps/web/components`                                                                                             | 1,147 components in 33 folders; `domain-views` (438), `l1` (293), `workbench` (57), `views` (53), `ui` (47), `projections` (41) |
| Platform product UI         | `apps/platform/components`                                                                                        | 203 components; `twin` (22), `console` (19), `integration-manager` (18), `fabric` (12)                                          |
| Packages no code imports    | `workbenches`, `knowledge-bank-ui`, `one-access-ui`, `platform-mfe`, `auth-connectors-mfe`, `auth-onboarding-mfe` | 0 import sites anywhere. Candidates to archive                                                                                  |
| Domain shells               | `packages/domain-shells`                                                                                          | 16 import sites in services and packages. Keep                                                                                  |

Shared product components (Workbench frame, Canvas, Twin, Entity360) move from an app into a package only when a second
consumer needs them, as ADR-2026-11-26-02 decision 5 requires. Twin is the first candidate: Platform has 22 Twin
components, and the Workbench needs the same Twin.

## 4. Domains

`BUSINESS_DOMAINS` in `packages/workbench-config/src/product-routes.ts` already holds the pack's 13 domains. The
roughly 30 view folders in `apps/web/components/domain-views` are projections that roll up into them.

| Registry ID        | Pack ID                 | Projections                                                    |
| ------------------ | ----------------------- | -------------------------------------------------------------- |
| `executive`        | executive-strategy      | founderops, founder, business-intelligence                     |
| `sales`            | sales-pipeline          | sales, salesops, leads                                         |
| `revops`           | revenue-operations      | revops                                                         |
| `customer_success` | customer-success        | account-success, technical-account-success, cs                 |
| `support`          | customer-support        | support                                                        |
| `marketing`        | marketing-demand        | marketing, content, campaigns, brandstore                      |
| `finance`          | finance-billing         | finance                                                        |
| `operations`       | operations-process      | (several)                                                      |
| `product`          | product-adoption        | product                                                        |
| `engineering`      | engineering-delivery    | productengineering, engineering, product-engineering, it-admin |
| `people`           | people-talent           | humanresources                                                 |
| `legal`            | legal-compliance        | legal                                                          |
| `platform`         | platform-administration | none yet                                                       |

Duplicated view folders to merge: `ops` and `operations`; `product-engineering` and `productengineering`.

## 5. Packages the pack proposes, against what exists

| Pack name                                          | What exists                                                                                                                                | Note                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| `@spineworkspace/auth` (One Auth client)           | `packages/auth` already uses the name for a server-side JWT, session and password layer; the SDK has a `browser-session` entry             | Name collision. Pick one before publishing |
| `mcp-client`                                       | `packages/mcp-bridge` (stdio bridge), `iw-spine-network`                                                                                   | Likely not needed as a separate package    |
| `ui`, `app-shell`                                  | `packages/design-system` (primitives and shell), `packages/ui`                                                                             | Consolidate into `design-system`           |
| `workbench`, `domain-registry`                     | `packages/workbench-config`, `packages/domain-shells`                                                                                      | Exists                                     |
| `canvas`, `twin`, `business-context`               | In `apps/web` and `apps/platform` components                                                                                               | Extract when a second consumer needs them  |
| `connectors`, `capabilities`                       | `packages/connectors`, `packages/capability`                                                                                               | Exist                                      |
| `normalizer`, `governance`                         | `packages/normalizer`; `services/govern`                                                                                                   | Exist                                      |
| `host-adapters`, `provider-adapters`               | `config/hosts`, `packages/host-platform-connector` (unused), `packages/provider-base`, `packages/adapters`, `packages/cloudflare-adapters` | Consolidate                                |
| `infrastructure`, `deployment`, `release`          | `scripts/release`, `packages/cloudflare-adapters`                                                                                          | Exist as scripts                           |
| `observability`, `telemetry`                       | `services/telemetry`                                                                                                                       | Exists as a service                        |
| `cli`, `create-spineworkspace`, `testing`, `*-sdk` | none                                                                                                                                       | New. P1 and P2 in the pack                 |

## 6. Host connectors and public manifests

| File                                 | Name                               | Version | Remote                               | Package            |
| ------------------------------------ | ---------------------------------- | ------- | ------------------------------------ | ------------------ |
| `packages/spine-network/server.json` | `com.spineworkspace/spine-network` | 1.1.0   | `https://mcp.spineworkspace.com/mcp` | `iw-spine-network` |
| `services/mcp-connector/server.json` | `iw-spine-network`                 | 1.0.0   | none                                 | none               |
| `mcp/server.json`                    | `spineworkspace-spine-network`     | 1.0.0   | none                                 | none               |

Host listings already exist in `config/marketplace/` for `chatgpt`, `claude` and `perplexity`.
`apps/web/.well-known/ai-plugin.json` is the retired ChatGPT plugin format.

AI host IDs disagree between the two lists:

- The Marketplace (`CURATED_AI_HOSTS`) has 9: chatgpt, claude, gemini, cursor, github-copilot, microsoft-365-copilot,
  windsurf, perplexity, grok.
- The host adapters have 20, with different IDs for the same host (`openai-chatgpt` and `chatgpt`; `claude-desktop`,
  `claude-code` and `claude`), and no adapter for GitHub Copilot or Microsoft 365 Copilot.

## 7. Per-user connection paths to reconcile

Under ADR-2026-11-26-03 decision 3, each of these is kept only where user delegation is required (for example, a
person's own mailbox). Otherwise it becomes an organization activation.

- `services/gateway/src/connection-registry.ts`, lines 89 and 114: platform-managed connections with `subject: "user"`.
- `apps/platform/lib/catalog/catalog-items.ts`: the `personal-managed` and `personal-key` Marketplace routes.
- Account Success (Lovable repository): `app_user_connections`, the App User Connector.

`services/mcp-pool` is keyed by tenant already.

## 8. Reporting points reconciled

- **28 vs 27 MCP servers in the #871 probe.** 28 servers were probed. `mintlify-index` was then marked unreachable and
  is no longer loaded, which leaves 27.
- **"Nothing is on npm" vs `iw-spine-network@1.0.0`.** Version 1.0.0 was published on 20 Aug 2026, before #871.
  Nothing new has been published, and the `@spineworkspace` scope does not exist.

## 9. Provider coverage

> **Gate (since this inventory):** `node scripts/validate/check-external-coverage.mjs --check`, part of `validate:config`. It
> classifies every external host in callable code against the provider registry, the connector curation, the host
> adapters, and the internal, example and asset rules. It checks every credential name against the secrets registry.
> What is still undeclared is the ratchet baseline `config/providers/external-coverage.baseline.json`: 5 hosts and 101
> credentials. The table below is the original measurement, made by name and alias across all files.

Every provider in the pack's `providers.csv`, matched by ID, name and alias against the four registries.

"Source files" counts non-test files that name the provider under `services/*/src`, `packages/**/src`, `apps/*/{app,lib,src,components}` and `scripts`. Common words use specific patterns instead: `make.com`, not "make"; `cursor.com` or `.cursor/`, not "cursor". It is a usage signal, not proof of an integration.

**Tools used in 3 or more files that are in none of the four registries (19):** Redis (30), CouchDB (11), OpenTelemetry (3), Datadog (23), Neon Auth (84), GitHub Actions (24), Wrangler (137), Workers Builds (6), OpenRouter (50), VS Code Copilot (14), Outlook Calendar (4), Confluence (25), SharePoint (10), Asana (75), Monday.com (14), Workday (17), BambooHR (21), Zapier (14), n8n (12).

The connector catalog covers 15 business providers that the provider registry and MCP catalog do not. That is expected: the provider registry describes engineering and platform accounts, and the connector catalog describes customer connections.

| Provider         | Category             | Provider registry | MCP catalog | Connector catalog | Host adapter | Source files naming it |
| ---------------- | -------------------- | ----------------- | ----------- | ----------------- | ------------ | ---------------------- |
| Cloudflare       | infrastructure       | yes               | yes         | —                 | —            | 343                    |
| Neon             | infrastructure       | yes               | yes         | —                 | —            | 267                    |
| Infisical        | infrastructure       | yes               | yes         | —                 | —            | 55                     |
| Redis            | infrastructure       | —                 | —           | —                 | —            | 30                     |
| CouchDB          | infrastructure       | —                 | —           | —                 | —            | 11                     |
| OpenTelemetry    | infrastructure       | —                 | —           | —                 | —            | 3                      |
| Datadog          | infrastructure       | —                 | —           | —                 | —            | 23                     |
| Clerk            | infrastructure       | yes               | yes         | —                 | —            | 30                     |
| Neon Auth        | infrastructure       | —                 | —           | —                 | —            | 84                     |
| Descope          | infrastructure       | yes               | yes         | —                 | —            | 127                    |
| GitHub           | engineering          | yes               | yes         | yes               | —            | 260                    |
| Bitbucket        | engineering          | —                 | —           | yes               | —            | 33                     |
| npm              | engineering          | —                 | —           | —                 | —            | 2                      |
| CircleCI         | engineering          | —                 | yes         | —                 | —            | 44                     |
| GitHub Actions   | engineering          | —                 | —           | —                 | —            | 24                     |
| Vercel           | engineering          | —                 | yes         | —                 | —            | 74                     |
| Lovable          | engineering          | —                 | yes         | —                 | yes          | 15                     |
| v0               | engineering          | —                 | —           | —                 | —            | 1                      |
| Replit           | engineering          | —                 | —           | —                 | —            | 2                      |
| Bolt             | engineering          | —                 | —           | —                 | —            | 0                      |
| Figma            | engineering          | yes               | yes         | —                 | —            | 48                     |
| UX Pilot         | engineering          | —                 | —           | —                 | —            | 1                      |
| Linear           | engineering          | yes               | yes         | yes               | —            | 7                      |
| Mintlify         | engineering          | yes               | yes         | —                 | —            | 4                      |
| Sanity           | engineering          | yes               | yes         | —                 | —            | 16                     |
| Wrangler         | engineering          | —                 | —           | —                 | —            | 137                    |
| Workers Builds   | engineering          | —                 | —           | —                 | —            | 6                      |
| OpenAI           | ai-model             | yes               | yes         | yes               | —            | 130                    |
| Anthropic        | ai-model             | yes               | —           | yes               | —            | 74                     |
| Google Gemini    | ai-model             | —                 | —           | —                 | yes          | 5                      |
| OpenRouter       | ai-model             | —                 | —           | —                 | —            | 50                     |
| Perplexity       | ai-model             | yes               | yes         | yes               | yes          | 45                     |
| Grok             | ai-model             | —                 | —           | —                 | yes          | 35                     |
| Hugging Face     | ai-model             | yes               | yes         | —                 | —            | 18                     |
| ChatGPT          | ai-host              | yes               | —           | —                 | —            | 106                    |
| Claude           | ai-host              | yes               | —           | —                 | —            | 145                    |
| Claude Code      | ai-host              | —                 | —           | —                 | yes          | 5                      |
| Cursor           | ai-host              | —                 | —           | —                 | yes          | 40                     |
| Codex            | ai-host              | yes               | —           | —                 | yes          | 25                     |
| Gemini CLI       | ai-host              | —                 | —           | —                 | —            | 1                      |
| Devin            | ai-host              | yes               | yes         | —                 | yes          | 51                     |
| OpenCode         | ai-host              | —                 | —           | —                 | yes          | 32                     |
| VS Code Copilot  | ai-host              | —                 | —           | —                 | —            | 14                     |
| Gemini host      | ai-host              | —                 | —           | —                 | —            | 0                      |
| Salesforce       | crm                  | yes               | —           | yes               | —            | 209                    |
| HubSpot          | crm                  | yes               | yes         | yes               | —            | 286                    |
| Attio            | crm                  | yes               | yes         | —                 | —            | 19                     |
| Zoho CRM         | crm                  | —                 | —           | yes               | —            | 14                     |
| Gmail            | email                | yes               | yes         | yes               | —            | 110                    |
| Outlook          | email                | —                 | —           | yes               | —            | 43                     |
| Google Calendar  | calendar             | yes               | yes         | yes               | —            | 20                     |
| Outlook Calendar | calendar             | —                 | —           | —                 | —            | 4                      |
| Slack            | communication        | yes               | —           | yes               | —            | 220                    |
| Microsoft Teams  | communication        | —                 | —           | yes               | —            | 32                     |
| Notion           | knowledge            | yes               | yes         | yes               | —            | 131                    |
| Confluence       | knowledge            | —                 | —           | —                 | —            | 25                     |
| Coda             | knowledge            | yes               | —           | —                 | —            | 5                      |
| Google Drive     | documents            | yes               | yes         | yes               | —            | 22                     |
| SharePoint       | documents            | —                 | —           | —                 | —            | 10                     |
| Dropbox          | documents            | —                 | —           | yes               | —            | 39                     |
| Jira             | project              | —                 | —           | yes               | —            | 109                    |
| Asana            | project              | —                 | —           | —                 | —            | 75                     |
| Monday.com       | project              | —                 | —           | —                 | —            | 14                     |
| Zendesk          | support              | —                 | —           | yes               | —            | 99                     |
| Intercom         | support              | —                 | —           | yes               | —            | 71                     |
| Freshdesk        | support              | —                 | —           | yes               | —            | 48                     |
| Stripe           | finance              | yes               | yes         | yes               | —            | 160                    |
| Chargebee        | finance              | —                 | —           | yes               | —            | 37                     |
| QuickBooks       | finance              | —                 | —           | yes               | —            | 60                     |
| Xero             | finance              | —                 | —           | yes               | —            | 36                     |
| Mailchimp        | marketing            | —                 | —           | yes               | —            | 37                     |
| Google Analytics | marketing            | —                 | —           | yes               | —            | 42                     |
| GitLab           | engineering-business | —                 | —           | yes               | —            | 49                     |
| Workday          | people               | —                 | —           | —                 | —            | 17                     |
| BambooHR         | people               | —                 | —           | —                 | —            | 21                     |
| Zapier           | automation           | —                 | —           | —                 | —            | 14                     |
| Make             | automation           | —                 | —           | —                 | —            | 1                      |
| n8n              | automation           | —                 | —           | —                 | —            | 12                     |
