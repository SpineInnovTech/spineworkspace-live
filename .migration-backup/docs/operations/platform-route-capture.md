# Platform route capture

Captured 2026-11-05 against `apps/platform` running locally (`next dev`, port 3000), lane `test` for Configuration Fabric.

Source of truth for this list: `apps/platform/lib/platform-route-manifest.ts`. The conformance test `lib/platform-route-manifest.test.ts` fails if a page file exists that is not listed here, if a listed URL has no page file, or if a navigation destination points at a redirect or an unknown slug.

Method: every URL was requested over HTTP (status and redirect target below) and then opened in a real browser, recording the final pathname, `h1`, and whether the body contained an error or `Unknown surface` marker. All entries passed. Unknown slugs such as `/platform/does-not-exist` return a real 404.

Total: 66 URLs (58 pages, 8 redirects).


## Overview

| URL | Result | Status |
|---|---|---|
| `/` | renders | 200 |
| `/platform` | renders | 200 |

## Work

| URL | Result | Status |
|---|---|---|
| `/my-work` | renders | 200 |
| `/workspace` | renders | 200 |
| `/workbench` | renders | 200 |
| `/communications` | renders | 200 |
| `/onboarding` | renders | 200 |

## Ecosystem

| URL | Result | Status |
|---|---|---|
| `/marketplace` | renders | 200 |
| `/platform/integration-manager` | renders | 200 |
| `/agents` | renders | 200 |
| `/network` | renders | 200 |

## Runtime

| URL | Result | Status |
|---|---|---|
| `/network/mcp` | renders | 200 |
| `/environment` | renders | 200 |

## Governance

| URL | Result | Status |
|---|---|---|
| `/governance` | renders | 200 |

## Administration

| URL | Result | Status |
|---|---|---|
| `/tenants` | renders | 200 |
| `/settings` | renders | 200 |
| `/platform/api-keys` | renders | 200 |

## Control Board

| URL | Result | Status |
|---|---|---|
| `/admin` | renders | 200 |
| `/admin/tenants` | renders | 200 |
| `/admin/agents` | renders | 200 |
| `/admin/brain` | renders | 200 |
| `/admin/capabilities` | renders | 200 |

## Documentation

| URL | Result | Status |
|---|---|---|
| `/architecture` | renders | 200 |
| `/tailadmin-architecture` | renders | 200 |

## Redirects

| URL | Result | Status |
|---|---|---|
| `/approvals` | redirects to `/governance` | 307 |
| `/connectors` | redirects to `/platform/integration-manager` | 307 |

## Configuration Fabric

| URL | Result | Status |
|---|---|---|
| `/platform/configuration-fabric` | renders | 200 |
| `/platform/configuration-fabric/layers` | renders | 200 |
| `/platform/configuration-fabric/manifests` | renders | 200 |
| `/platform/configuration-fabric/lenses` | renders | 200 |
| `/platform/configuration-fabric/variables` | renders | 200 |
| `/platform/configuration-fabric/checks` | renders | 200 |
| `/platform/configuration-fabric/provenance` | renders | 200 |

## Platform sections

| URL | Result | Status |
|---|---|---|
| `/platform/connector-marketplace` | redirects to `/marketplace` | 307 |
| `/platform/activation-hub` | renders | 200 |
| `/platform/capability-manager` | redirects to `/admin/capabilities` | 307 |
| `/platform/mcp-pool` | renders | 200 |
| `/platform/ai-models` | redirects to `/admin/brain` | 307 |
| `/platform/knowledge` | renders | 200 |
| `/platform/memory-continuity` | renders | 200 |
| `/platform/automation` | renders | 200 |
| `/platform/pipelines` | renders | 200 |
| `/platform/governance` | redirects to `/governance` | 307 |
| `/platform/observability` | renders | 200 |
| `/platform/context-assembly` | renders | 200 |
| `/platform/audit` | renders | 200 |
| `/platform/policies` | renders | 200 |
| `/platform/organizations` | redirects to `/tenants` | 307 |
| `/platform/users` | renders | 200 |
| `/platform/roles` | renders | 200 |
| `/platform/billing` | renders | 200 |
| `/platform/deployments` | renders | 200 |
| `/platform/security` | renders | 200 |
| `/platform/settings` | redirects to `/settings` | 307 |

## Control surfaces

| URL | Result | Status |
|---|---|---|
| `/control/overview` | renders | 200 |
| `/control/connectors` | renders | 200 |
| `/control/marketplace` | renders | 200 |
| `/control/mcp-servers` | renders | 200 |
| `/control/agents` | renders | 200 |
| `/control/pipelines` | renders | 200 |
| `/control/automations` | renders | 200 |
| `/control/observability` | renders | 200 |
| `/control/governance` | renders | 200 |
| `/control/settings` | renders | 200 |
| `/control/organizations` | renders | 200 |
| `/control/users` | renders | 200 |

## Not verified here

- The signed-in sidebar. The sandbox has no session or gateway, so the sidebar settles to its signed-out state (`Sign in to see your workspace navigation`). Navigation destinations are verified against this manifest by test, not by clicking through a signed-in session.
- Data-bearing screens (Tenants, Governance, Integration Manager, Marketplace) rendered their loading or empty states because no gateway is reachable from the sandbox.
- Destinations marked `unbound` in `lib/navigation-catalog.ts` (Knowledge, Memory & Continuity, Context Assembly, Automation, Pipelines, Observability, Audit Log, Policies, Users, Roles & Permissions, Billing, Deployments, Security) resolve to a real page that says `Not connected yet`. They have no verified data source; the page does not claim otherwise.
