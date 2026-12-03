# Console reconciliation — served Lovable console vs canonical `apps/platform`

**Status:** Phase 0 artefact (Platform plan v2.2, tasks T0.1–T0.4). Read-only analysis, 2026-12-03.
**Decision context:** D-U2 — `apps/platform` in `SpineInnovTech/spineworkspace-live` is the canonical target; the served Lovable console is reconciled into it, preserving the better implementation of each surface. ADR-2026-11-26-02 §4 must be amended (draft: `ADR-2026-12-03-01`) before anything is unfrozen.

## Method

| Layer         | Sources compared                                                                                                    | Method                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Route         | `apps/platform/app/**/page.tsx` (156) vs console `src/routes/*.tsx` (144) + 59 module slugs (140 platform surfaces) | feature-token match on path segments; route groups stripped |
| Component     | `apps/platform/components/**` (163 files) vs console `src/components/platform/**` (47)                              | filename intersection                                       |
| Contract      | `"/api/v1/…"` literals in `apps/platform/lib` (28) vs console `src/lib` (134)                                       | literal extraction, deduped                                 |
| Functionality | not mechanical                                                                                                      | ten highest-value duplicates in §7 for manual diff          |

Route matching is a **screening tool, not a verdict**: token matching over-matches (`/admin/members` ↔ `members`). Every `keep-canonical · port behaviour` row still needs the manual pass in §7.

## 1. Summary

| Measure                          | Canonical `apps/platform` | Served Lovable console                              |
| -------------------------------- | ------------------------- | --------------------------------------------------- |
| Pages / routes                   | **156**                   | **144** routes + **59** module slugs = 140 surfaces |
| Distinct Gateway calls           | **28**                    | **134**                                             |
| Platform components              | **163**                   | **47**                                              |
| Screens matched by feature token | **134 of 156**            | 134                                                 |
| Canonical-only routes            | 22                        | —                                                   |
| Lovable-only platform surfaces   | —                         | 94                                                  |

**Finding:** complementary, not competing. Lovable is **contract-rich** (134 Gateway paths vs 28); canonical is **page- and component-rich** (156 pages, 163 components vs 144/47) but contract-thin. Canonical gains the contract wiring; Lovable's screens land in canonical where the route already exists.

## 2. Route reconciliation — matched (134)

| Canonical route                             | Lovable surface                         | Kind   | Action                          |
| ------------------------------------------- | --------------------------------------- | ------ | ------------------------------- |
| `/account`                                  | `/account-success`                      | route  | keep-canonical · port behaviour |
| `/activation`                               | `/console/activation`                   | route  | keep-canonical · port behaviour |
| `/activity`                                 | `/platform/modules/activity`            | module | keep-canonical · port behaviour |
| `/admin/access`                             | `/console/access`                       | route  | keep-canonical · port behaviour |
| `/admin/billing`                            | `/console/billing`                      | route  | keep-canonical · port behaviour |
| `/admin/capabilities`                       | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/admin/organizations`                      | `/platform/modules/organizations`       | module | keep-canonical · port behaviour |
| `/admin/security`                           | `/platform/modules/security-compliance` | module | keep-canonical · port behaviour |
| `/admin/workspaces`                         | `/platform/modules/workspaces`          | module | keep-canonical · port behaviour |
| `/agents`                                   | `/console/agents`                       | route  | keep-canonical · port behaviour |
| `/agents/autotuner`                         | `/console/agents`                       | route  | keep-canonical · port behaviour |
| `/agents/executions`                        | `/console/agents`                       | route  | keep-canonical · port behaviour |
| `/agents/registry`                          | `/console/agents`                       | route  | keep-canonical · port behaviour |
| `/agents/runtime`                           | `/console/agents`                       | route  | keep-canonical · port behaviour |
| `/agents/schedules`                         | `/console/agents`                       | route  | keep-canonical · port behaviour |
| `/agents/twin`                              | `/twin`                                 | route  | keep-canonical · port behaviour |
| `/approvals`                                | `/platform/modules/approvals`           | module | keep-canonical · port behaviour |
| `/capabilities`                             | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/capabilities/assets`                      | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/capabilities/distribution`                | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/capabilities/extensions`                  | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/capabilities/mcp-clients`                 | `/console/mcp`                          | route  | keep-canonical · port behaviour |
| `/capabilities/mcp-marketplace`             | `/platform/modules/mcp-marketplace`     | module | keep-canonical · port behaviour |
| `/capabilities/mcp-pool`                    | `/console/mcp`                          | route  | keep-canonical · port behaviour |
| `/capabilities/mcp-registry`                | `/console/mcp`                          | route  | keep-canonical · port behaviour |
| `/capabilities/network`                     | `/platform/network`                     | route  | keep-canonical · port behaviour |
| `/capabilities/testing`                     | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/capabilities/verification`                | `/console/capabilities`                 | route  | keep-canonical · port behaviour |
| `/configuration`                            | `/platform/modules/configuration`       | module | keep-canonical · port behaviour |
| `/configuration/versions/[id]`              | `/platform/modules/configuration`       | module | keep-canonical · port behaviour |
| `/configure`                                | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/configure/discovery`                      | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/configure/mappings`                       | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/configure/policies`                       | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/configure/routes`                         | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/configure/schemas`                        | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/configure/versions`                       | `/platform/configure`                   | route  | keep-canonical · port behaviour |
| `/connections`                              | `/console/connections`                  | route  | keep-canonical · port behaviour |
| `/connections/[id]`                         | `/console/connections`                  | route  | keep-canonical · port behaviour |
| `/context`                                  | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/continuity`                       | `/console/continuity`                   | route  | keep-canonical · port behaviour |
| `/context/data-quality`                     | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/graph`                            | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/inspector`                        | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/knowledge`                        | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/mappings`                         | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/memory-providers`                 | `/console/memory`                       | route  | keep-canonical · port behaviour |
| `/context/retrieval-testing`                | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/context/sources`                          | `/platform/modules/context`             | module | keep-canonical · port behaviour |
| `/customer-success/[[...path]]`             | `/account-success`                      | route  | keep-canonical · port behaviour |
| `/developers`                               | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/docs`                          | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/keys`                          | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/logs`                          | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/mcp-pool`                      | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/playground`                    | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/repositories`                  | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/sdk`                           | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/testing`                       | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/usage`                         | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/webhooks`                      | `/developers`                           | route  | keep-canonical · port behaviour |
| `/developers/workbench`                     | `/developers`                           | route  | keep-canonical · port behaviour |
| `/govern`                                   | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/alerts`                            | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/approvals`                         | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/approvals/[planId]`                | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/audit`                             | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/dependencies`                      | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/executions`                        | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/metrics`                           | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/observability`                     | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/performance`                       | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/policies`                          | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/govern/traces`                            | `/platform/govern`                      | route  | keep-canonical · port behaviour |
| `/governance`                               | `/console/governance`                   | route  | keep-canonical · port behaviour |
| `/health`                                   | `/console/health`                       | route  | keep-canonical · port behaviour |
| `/hosts`                                    | `/console/ai-hosts`                     | route  | keep-canonical · port behaviour |
| `/integrate`                                | `/integrate/`                           | route  | keep-canonical · port behaviour |
| `/integrate/activate`                       | `/integrate/`                           | route  | keep-canonical · port behaviour |
| `/integrate/connection-health`              | `/integrate/`                           | route  | keep-canonical · port behaviour |
| `/integrate/connections/[id]`               | `/platform/integrate/connections`       | route  | keep-canonical · port behaviour |
| `/integrate/hosts`                          | `/platform/integrate/hosts`             | route  | keep-canonical · port behaviour |
| `/integrate/inventory`                      | `/integrate/`                           | route  | keep-canonical · port behaviour |
| `/integrate/marketplace`                    | `/integrate/marketplace`                | route  | keep-canonical · port behaviour |
| `/intelligence`                             | `/platform/modules/intelligence`        | module | keep-canonical · port behaviour |
| `/intelligence/domains`                     | `/platform/modules/intelligence`        | module | keep-canonical · port behaviour |
| `/intelligence/fallback`                    | `/platform/modules/intelligence`        | module | keep-canonical · port behaviour |
| `/intelligence/models`                      | `/console/ai-models`                    | route  | keep-canonical · port behaviour |
| `/intelligence/routing`                     | `/platform/modules/intelligence`        | module | keep-canonical · port behaviour |
| `/marketplace`                              | `/console/marketplace`                  | route  | keep-canonical · port behaviour |
| `/memory`                                   | `/console/memory`                       | route  | keep-canonical · port behaviour |
| `/my-work`                                  | `/platform/modules/my-queue`            | module | keep-canonical · port behaviour |
| `/network`                                  | `/platform/network`                     | route  | keep-canonical · port behaviour |
| `/network/mcp`                              | `/console/mcp`                          | route  | keep-canonical · port behaviour |
| `/onboarding`                               | `/platform/onboarding`                  | route  | keep-canonical · port behaviour |
| `/operations/bindings`                      | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/center`                        | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/deployments`                   | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/environments`                  | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/incidents`                     | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/infrastructure`                | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/networking`                    | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/pipelines`                     | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/operations/recovery`                      | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/secrets`                       | `/console/operations`                   | route  | keep-canonical · port behaviour |
| `/operations/services`                      | `/platform/services`                    | route  | keep-canonical · port behaviour |
| `/pipelines`                                | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/automation`                     | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/loaders`                        | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/normalizers`                    | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/reconciliation`                 | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/runs`                           | `/console/runs`                         | route  | keep-canonical · port behaviour |
| `/pipelines/scheduler`                      | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/tasks`                          | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/triggers`                       | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/pipelines/workflows`                      | `/console/pipelines`                    | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric`            | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric/checks`     | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric/layers`     | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric/lenses`     | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric/manifests`  | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric/provenance` | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/platform/configuration-fabric/variables`  | `/platform/fabric`                      | route  | keep-canonical · port behaviour |
| `/roles`                                    | `/platform/modules/roles-permissions`   | module | keep-canonical · port behaviour |
| `/runs`                                     | `/console/runs`                         | route  | keep-canonical · port behaviour |
| `/security`                                 | `/platform/modules/security-compliance` | module | keep-canonical · port behaviour |
| `/settings`                                 | `/platform/settings`                    | route  | keep-canonical · port behaviour |
| `/settings/feature-flags`                   | `/platform/flags`                       | route  | keep-canonical · port behaviour |
| `/settings/notifications`                   | `/platform/settings`                    | route  | keep-canonical · port behaviour |
| `/settings/preferences`                     | `/platform/settings`                    | route  | keep-canonical · port behaviour |
| `/settings/support`                         | `/platform/settings`                    | route  | keep-canonical · port behaviour |
| `/settings/workspaces`                      | `/platform/settings`                    | route  | keep-canonical · port behaviour |
| `/technical-operations/[[...path]]`         | `/technical`                            | route  | keep-canonical · port behaviour |
| `/usage`                                    | `/platform/usage`                       | route  | keep-canonical · port behaviour |

## 3. Canonical-only routes (22)

| Canonical route             | Note                                | Action         |
| --------------------------- | ----------------------------------- | -------------- |
| `/`                         | canonical only — no Lovable surface | keep-canonical |
| `/adaptation`               | canonical only — no Lovable surface | keep-canonical |
| `/admin`                    | canonical only — no Lovable surface | keep-canonical |
| `/admin/costs`              | canonical only — no Lovable surface | keep-canonical |
| `/admin/entitlements`       | canonical only — no Lovable surface | keep-canonical |
| `/admin/invoices`           | canonical only — no Lovable surface | keep-canonical |
| `/admin/machine-identities` | canonical only — no Lovable surface | keep-canonical |
| `/admin/members`            | canonical only — no Lovable surface | keep-canonical |
| `/admin/quotas`             | canonical only — no Lovable surface | keep-canonical |
| `/admin/teams`              | canonical only — no Lovable surface | keep-canonical |
| `/automations`              | canonical only — no Lovable surface | keep-canonical |
| `/communications`           | canonical only — no Lovable surface | keep-canonical |
| `/connectors`               | canonical only — no Lovable surface | keep-canonical |
| `/control-plane`            | canonical only — no Lovable surface | keep-canonical |
| `/environment`              | canonical only — no Lovable surface | keep-canonical |
| `/extensions`               | canonical only — no Lovable surface | keep-canonical |
| `/login`                    | canonical only — no Lovable surface | keep-canonical |
| `/members`                  | canonical only — no Lovable surface | keep-canonical |
| `/platform/[section]`       | canonical only — no Lovable surface | keep-canonical |
| `/readiness`                | canonical only — no Lovable surface | keep-canonical |
| `/workbench`                | canonical only — no Lovable surface | keep-canonical |
| `/workspace`                | canonical only — no Lovable surface | keep-canonical |

## 4. Lovable-only platform surfaces (candidates to port in)

| Lovable surface                         | Kind   | Action              |
| --------------------------------------- | ------ | ------------------- |
| `/`                                     | route  | port-in (candidate) |
| `/admin`                                | route  | port-in (candidate) |
| `/admin_/$`                             | route  | port-in (candidate) |
| `/agentic-home`                         | route  | port-in (candidate) |
| `/agentic-home_/$view`                  | route  | port-in (candidate) |
| `/console`                              | route  | port-in (candidate) |
| `/console/`                             | route  | port-in (candidate) |
| `/console/architecture`                 | route  | port-in (candidate) |
| `/console/auto-tuner`                   | route  | port-in (candidate) |
| `/console/automation`                   | route  | port-in (candidate) |
| `/console/capability-manager`           | route  | port-in (candidate) |
| `/console/developer`                    | route  | port-in (candidate) |
| `/console/fleet`                        | route  | port-in (candidate) |
| `/console/integrations`                 | route  | port-in (candidate) |
| `/console/organization`                 | route  | port-in (candidate) |
| `/console/promotion`                    | route  | port-in (candidate) |
| `/console/records`                      | route  | port-in (candidate) |
| `/console/twin`                         | route  | port-in (candidate) |
| `/platform`                             | route  | port-in (candidate) |
| `/platform/`                            | route  | port-in (candidate) |
| `/platform/activation`                  | route  | port-in (candidate) |
| `/platform/admin`                       | route  | port-in (candidate) |
| `/platform/agents`                      | route  | port-in (candidate) |
| `/platform/ai`                          | route  | port-in (candidate) |
| `/platform/analytics`                   | route  | port-in (candidate) |
| `/platform/applications`                | route  | port-in (candidate) |
| `/platform/compliance`                  | route  | port-in (candidate) |
| `/platform/continuity`                  | route  | port-in (candidate) |
| `/platform/developers`                  | route  | port-in (candidate) |
| `/platform/fabric_/$page`               | route  | port-in (candidate) |
| `/platform/inbox`                       | route  | port-in (candidate) |
| `/platform/integrate/`                  | route  | port-in (candidate) |
| `/platform/integrate/$page`             | route  | port-in (candidate) |
| `/platform/marketplace`                 | route  | port-in (candidate) |
| `/platform/mcp`                         | route  | port-in (candidate) |
| `/platform/mcp/`                        | route  | port-in (candidate) |
| `/platform/mcp/connect`                 | route  | port-in (candidate) |
| `/platform/mcp/playground`              | route  | port-in (candidate) |
| `/platform/memory`                      | route  | port-in (candidate) |
| `/platform/modules/$module`             | route  | port-in (candidate) |
| `/platform/modules/account`             | module | port-in (candidate) |
| `/platform/modules/action-ledger`       | module | port-in (candidate) |
| `/platform/modules/activation`          | module | port-in (candidate) |
| `/platform/modules/agent-runs`          | module | port-in (candidate) |
| `/platform/modules/ai-hosts`            | module | port-in (candidate) |
| `/platform/modules/ai-models`           | module | port-in (candidate) |
| `/platform/modules/api-explorer`        | module | port-in (candidate) |
| `/platform/modules/api-keys`            | module | port-in (candidate) |
| `/platform/modules/approval-center`     | module | port-in (candidate) |
| `/platform/modules/audit-trail`         | module | port-in (candidate) |
| `/platform/modules/automation-builder`  | module | port-in (candidate) |
| `/platform/modules/billing`             | module | port-in (candidate) |
| `/platform/modules/capabilities`        | module | port-in (candidate) |
| `/platform/modules/continuity`          | module | port-in (candidate) |
| `/platform/modules/developer-logs`      | module | port-in (candidate) |
| `/platform/modules/discovery`           | module | port-in (candidate) |
| `/platform/modules/entity-explorer`     | module | port-in (candidate) |
| `/platform/modules/environments`        | module | port-in (candidate) |
| `/platform/modules/execution-history`   | module | port-in (candidate) |
| `/platform/modules/files`               | module | port-in (candidate) |
| `/platform/modules/governance`          | module | port-in (candidate) |
| `/platform/modules/governance-policies` | module | port-in (candidate) |
| `/platform/modules/incidents`           | module | port-in (candidate) |
| `/platform/modules/integration-console` | module | port-in (candidate) |
| `/platform/modules/integration-health`  | module | port-in (candidate) |
| `/platform/modules/integration-routes`  | module | port-in (candidate) |
| `/platform/modules/knowledge`           | module | port-in (candidate) |
| `/platform/modules/logs-traces`         | module | port-in (candidate) |
| `/platform/modules/mcp-servers`         | module | port-in (candidate) |
| `/platform/modules/memory-triage`       | module | port-in (candidate) |
| `/platform/modules/notifications`       | module | port-in (candidate) |
| `/platform/modules/one-auth`            | module | port-in (candidate) |
| `/platform/modules/pipelines`           | module | port-in (candidate) |
| `/platform/modules/projections`         | module | port-in (candidate) |
| `/platform/modules/reconciliation`      | module | port-in (candidate) |
| `/platform/modules/schedules`           | module | port-in (candidate) |
| `/platform/modules/signals`             | module | port-in (candidate) |
| `/platform/modules/skills-tools`        | module | port-in (candidate) |
| `/platform/modules/spine-fabric`        | module | port-in (candidate) |
| `/platform/modules/system-health`       | module | port-in (candidate) |
| `/platform/modules/telemetry`           | module | port-in (candidate) |
| `/platform/modules/tool-registry`       | module | port-in (candidate) |
| `/platform/modules/triggers`            | module | port-in (candidate) |
| `/platform/modules/twin`                | module | port-in (candidate) |
| `/platform/modules/usage-consumption`   | module | port-in (candidate) |
| `/platform/modules/webhooks`            | module | port-in (candidate) |
| `/platform/modules/webhooks-events`     | module | port-in (candidate) |
| `/platform/pipelines`                   | route  | port-in (candidate) |
| `/platform/search`                      | route  | port-in (candidate) |
| `/platform/workflows`                   | route  | port-in (candidate) |
| `/pricing`                              | route  | port-in (candidate) |
| `/problem`                              | route  | port-in (candidate) |
| `/reset-password`                       | route  | port-in (candidate) |
| `/tam`                                  | route  | port-in (candidate) |

## 5. Component layer

| Measure              | Value |
| -------------------- | ----- |
| Canonical components | 163   |
| Lovable components   | 47    |
| Shared by filename   | **1** |

One shared name means this is not a fork of one codebase — it is two independent implementations of the same product. Port per component, never file-over-file: take the richer behaviour, keep the canonical file path.

## 6. Contract layer

| Measure                  | Value |
| ------------------------ | ----- |
| Gateway paths, Lovable   | 134   |
| Gateway paths, canonical | 28    |
| Shared                   | **8** |

Canonical-only examples: `/api/v1/activation/runs`, `/api/v1/auth/session`, `/api/v1/billing/subscriptions`, `/api/v1/capabilities/status`, `/api/v1/cognitive/govern`, `/api/v1/cognitive/memories`, `/api/v1/connectors/mcp-pool`.
Lovable-only examples: `/api/v1/access/domain-roles`, `/api/v1/access/grants/{grantId}/revoke`, `/api/v1/auth/me`, `/api/v1/activation/personal/hubspot/{activationId}/intake`, `/api/v1/cognitive/twin/`.

A path in one tree and not the other is a **contract-lead question**, not a port task: confirm the Gateway serves it (`401` = exists, `404` = missing) before any screen depends on it.

## 7. Functionality layer — ten duplicates, decided

Measured by reading both implementations, not by grepping markers. "Gate" = session/role handling; "API" = distinct Gateway calls in the file.

| Screen                 | Canonical evidence                                     | Lovable evidence                         | Decision                                   | Action                                                        |
| ---------------------- | ------------------------------------------------------ | ---------------------------------------- | ------------------------------------------ | ------------------------------------------------------------- |
| Overview               | route lives at the shell root, not `overview/page.tsx` | 1.1 KB thin wrapper                      | **canonical**                              | resolve the canonical home during T0.1 follow-up; no port     |
| Activity & Readiness   | 166 B — `ConsolePage` wrapper only                     | no equivalent route file (module-backed) | **canonical**                              | keep; confirm the wrapped component is the real screen        |
| Approvals & Execution  | 3.8 KB, gate + role + `ConsolePage`                    | none at that path                        | **canonical, unopposed**                   | port nothing; this is the only gated implementation           |
| Integration Manager    | 2.4 KB, gate + role                                    | **15.2 KB, 3 Gateway calls, no gate**    | **union: canonical gate + Lovable depth**  | port Lovable's UI and contract wiring into the canonical page |
| MCP Marketplace / Pool | 1.6 KB, `ConsolePage` shell                            | **20.1 KB, 3 Gateway calls**             | **union: canonical shell + Lovable depth** | port Lovable's listing and pool UI into the canonical page    |
| Spine Fabric store     | no canonical route (separate app `apps/spine-fabric`)  | 876 B wrapper                            | **separate application**                   | not a Console screen; reconcile against the app, not a port   |
| Memory & Continuity    | 747 B                                                  | 899 B                                    | **comparable, union**                      | take Lovable's copy, keep canonical route and gate            |
| Agentic Home           | separate app `apps/agentic-home`                       | 1.3 KB wrapper                           | **separate application**                   | not a Console screen                                          |
| Developer console      | **2.5 KB, gate + role + 2 Gateway calls**              | 768 B                                    | **canonical, richer**                      | port nothing                                                  |
| Operator console       | 1.3 KB, gate + role                                    | 1.3 KB, no gate                          | **canonical**                              | port nothing; operator gating is the deciding difference      |

**Net finding:** three screens carry real port value (Integration Manager, MCP Marketplace, Memory), two are separate applications rather than Console screens, and five are already canonical — which is the opposite of the "rebuild from Lovable" assumption and materially reduces the porting scope.

## 8. Phase 0 exit criteria

- [x] Route matrix complete — every canonical page classified, every platform surface accounted for.
- [x] Component and contract layers measured.
- [x] Ten functionality diffs recorded (§7) — decided from source reading; **three screens carry port value**, two are separate applications, five are already canonical.
- [x] ADR amendment merged as PROPOSED — `ADR-2026-12-03-01-platform-console-canonical-reconciliation.md` (commit `2387cc65e`).
- [x] Preservation branches pushed and verified — `preserve/console-20261203` (`98e45b22`, NirmalPrinceJ) and `preserve/platform-20261203` (`def7364c0`, `iworg/spineworkspace-live`).

Phase 1 (Marketplace and Plugins) does not start until all five are true.

## 9. Blockers and cautions

- **Token matching over-matches.** 134 matches include pairs that merely share a word; §7 is mandatory.
- **Contract-lead gaps.** 28 canonical paths vs 134 Lovable paths means most canonical screens cannot yet read what the served console reads.
- **No authenticated run exists** on either implementation, so no row here is an acceptance result.
