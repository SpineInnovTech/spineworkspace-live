# Deployable Catalog Reconciliation Report

**Target:** `SpineInnovTech/spineworkspace-live`  
**Base Commit:** `2f9f1f1fdf2ff0dc8ee4aa537df4bb54e5562860` (`dev`)  
**Catalog Manifest:** `config/deployments/deployable-catalog.json`  
**Validator:** `scripts/validate/check-deployable-catalog.mjs`  
**Automated Tests:** `scripts/validate/check-deployable-catalog.test.mjs`  

---

## 1. Executive Summary

This catalog establishes an operational inventory of every application, domain composition, platform service, operator interface, public site, paired frontend, and tooling package in `spineworkspace-live`.

It addresses the fundamental separation between:
1. **What exists in the repository** (`apps/*`, `services/*`, `packages/*`).
2. **What is deployed and running** (Cloudflare Workers, Vercel frontends, Mintlify docs).
3. **What customers consume** (Human Workbench, domain workbenches, Twin, Platform Console).
4. **What the release process actually manages** (`product-release-topology.json` and CircleCI).

The catalog validator verifies 100% classification coverage across all 15 `apps/*` directories and 44 `services/*` directories, reconciles against registered release targets, and surfaces unmanaged live deployments and architecture gaps.

---

## 2. Classification Architecture (8 Approved Classes)

| Class | Count | Description |
|---|:---:|---|
| `product-runtime` | 8 | Core deployable runtime applications (`web`, `platform`, `auth`, `activation`, `connector`, `one-access`, `portfolio`, `vercel-gateway`) |
| `domain-app` | 13 | Business domain applications delivered via the `web` runtime |
| `platform-service` | 44 | Headless backend Workers of the Spine Intelligence Platform (12 functional groups) |
| `operator-app` | 2 | Internal Spine InnovTech administrative surfaces (`platform-console`, `one-access-console`) |
| `public-site` | 3 | Public marketing, documentation, and corporate web properties |
| `paired-frontend` | 4 | External frontends pairing via Gateway contracts (ADR-2026-11-16-01) |
| `client-app` | 2 | Desktop (Electron) and Mobile (Expo) client wrappers |
| `tooling` | 6 | Conformance checks, local dev harnesses, and package-level tooling |
| **Total Units** | **82** | **100% repository inventory classified** |

---

## 3. Platform Services Inventory (12 Groups)

All 44 platform services under `services/*` are mapped to exactly one of the 12 platform groups:

1. **Spine Fabric / Gateway**:
   - *Registered:* `gateway` (`gateway.spineworkspace.com`), `spine`, `signals`, `mcp-pool`
   - *Not registered:* `capability`, `projection`, `core-engine`, `workbench` (backend-for-frontend)
2. **One Auth / One Access**:
   - *Registered:* `tenants`
   - *Not registered:* `one-access`, `provider-management-mcp`
3. **Integration Manager**:
   - *Registered:* `connector`, `connector-sync`, `loader`
   - *Not registered:* `integration-management-mcp`, `marketplace-installation`, `webhook-ingress`, `store`
4. **Spine Network MCP**:
   - *Registered:* `mcp-connector`, `mcp-gateway` (`mcp.spineworkspace.com`)
   - *Not registered:* `deployment-mcp`
5. **Governance / Hermes**:
   - *Registered:* `govern`, `hermes`
   - *Not registered:* none
6. **Memory & Continuity**:
   - *Registered:* `continuity`, `knowledge`, `context-fetch`
   - *Not registered:* `context`
7. **Automation / Pipelines**:
   - *Registered:* `pipeline`, `workflow`
   - *Not registered:* `task-management`, `normalizer`
   - *Live-unmanaged:* `folder-watcher` (`watcher.spineworkspace.com`)
8. **Intelligence & models**:
   - *Registered:* `intelligence`
   - *Not registered:* `ai-provider-mcp`, `huggingface-inference`, `schema-ai`
9. **Agents & Twin**:
   - *Registered:* `iw-agent-runtime`
   - *Not registered:* `agent-registry`
   - *Live-unmanaged:* `twin-orchestrator` (`twin.spineworkspace.com`)
10. **Administration**:
    - *Registered:* none
    - *Live-unmanaged:* `admin` (`admin.spineworkspace.com`)
11. **Billing**:
    - *Registered:* none
    - *Not registered:* `billing`
12. **Observability**:
    - *Registered:* none
    - *Not registered:* `telemetry`, `session-logs`

---

## 4. Domain Applications Composition

All 13 domain applications map to the canonical `web` runtime (`apps/web`), sharing the Workbench shell, Application/Canvas modes, and Twin integration:

- **Executive & Strategy**: `domain-executive-strategy`
- **Sales & Revenue**: `domain-sales-pipeline`, `domain-revenue-operations`
- **Customer Success & Support**: `domain-customer-success` (reference app), `domain-customer-support`
- **Product & Engineering**: `domain-product-adoption`, `domain-engineering-delivery`
- **Finance & Billing**: `domain-finance-billing`
- **Operations, People & Compliance**: `domain-operations-process`, `domain-people-talent`, `domain-legal-compliance`
- **Marketing & Growth**: `domain-marketing-demand`
- **Platform Administration**: `domain-platform-administration`

---

## 5. Reconciled Operational Findings

1. **Live-Unmanaged Workers**:
   - `services/folder-watcher` is live at `watcher.spineworkspace.com`.
   - `services/twin-orchestrator` is live at `twin.spineworkspace.com`.
   - `services/admin` is live at `admin.spineworkspace.com`.
   *Action:* Retained under lifecycle `live-unmanaged` to ensure visibility without breaking active environments until release registration is scheduled.

2. **Retire-Candidates**:
   - `apps/activation`: Hostname `activation.spineworkspace.com` is already served by `apps/web`.
   - `apps/connector`: Hostname `connector.spineworkspace.com` is already served by `apps/web`.
   *Action:* Classified as `retire-candidate` to prepare for deprecation.

3. **Gaps**:
   - `apps/platform-console`: Host `console.spineworkspace.com` lacks DNS record.
   - `apps/auth`: Host `auth.spineworkspace.com` returns 404; login currently routes through `app.spineworkspace.com/login`.

4. **Decision-Pending**:
   - Independent worker configs in `packages/api`, `packages/webhooks`, `packages/spineworkspace-mcp-tool-connector`.
   - Client wrappers `apps/desktop` (Electron) and `apps/mobile` (Expo).

---

## 6. Verification and Validation Results

- **Validator Execution:** `node scripts/validate/check-deployable-catalog.mjs` → **PASSED** (82 entries valid).
- **Unit Tests Execution:** `node --test scripts/validate/check-deployable-catalog.test.mjs` → **PASSED** (4/4 tests passed).
- **Topology Integrity:** All registered release targets in `config/deployments/product-release-topology.json` and `deployment-ownership.json` match catalog entries.
