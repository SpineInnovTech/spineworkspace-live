# Spine Workspace Platform Completeness Audit and Build Coverage

**Edition:** 5 November 2026, Asia/Kolkata  
**Scope:** customer Platform build documentation and its neighboring contracts  
**Result:** specification expanded to 42 page contracts in nine navigation groups  
**Implementation status:** current source/environment/runtime not verified in this revision

## Finding

The previous master Platform prompt had fourteen broad page groups and good shared architecture/security requirements. The supplied standalone Platform Board prompt was also a high-level implementation brief. They did not fully define the customer Platform page catalogue, action semantics, real operating-model configuration, complete service/return coverage or a release matrix that distinguishes a first vertical proof from completing all modules.

This is a documentation gap assessment. It does not establish that any feature is absent from current code or that a desired handler exists. Historical repository observations remain pinned to `94e93a1e124790dd3226dec4278fc0b074cb1b54`. The build must inspect the actual checkout and configured environment before filling the implementation ledger.

## Corrections made

| Gap or ambiguity | Concrete correction | Where specified |
|---|---|---|
| Fourteen broad groups left much UI behavior implicit | Forty-two page contracts with screen/data fields, controls, owner families, lifecycle/return, failure and acceptance evidence | PL01–PL42 in platform.md |
| Integration Manager appeared as an extension outside primary navigation | First-class connected-estate entry; all twelve IM views map to canonical records/pages | PL09–PL15 and IM crosswalk |
| AI/model/agent responsibilities largely implicit | Approved models/task routing, bounded specialist delegation, package lifecycle, observer signals and tuning | PL17–PL21 |
| Data/schema administration grouped under Business Context | Separate Base Spine/releases, mappings/identity, quality/provenance and source-backed metric definitions | PL22–PL25, PL39 |
| Knowledge, memory and continuity grouped together | Separate source/index/ACL lifecycle, scoped staging/promotion and boundary/delivery/checkpoint/resume contracts | PL26–PL28 |
| Product/service operating model only a profile field | Template → schema/source mapping → goal/metric → source-backed Workbench outcome | PL03, PL19, PL39; Journey I |
| Sparse financial/developer/lifecycle coverage | Trusted usage/budgets, billing lifecycle, data export/retention/offboarding, service identities/webhooks and support authorization | PL36–PL42 |
| Broad service groups insufficient per control | Target operation ledger with explicit unresolved actual routes, handlers, writers, bindings, grants and evidence | platform-page-manifest.json; service-map.md |
| Old one-app/monorepo instructions could conflict | Independent customer Platform and Workbench repositories/projects; legacy paths only reuse/extraction inputs | Platform ownership section; repository-structure.md |
| Tenant release UI could imply infrastructure deployment | Customer configuration/package/schema releases versus operator Worker/secret/deployment controls | PL08, PL23; Platform Console boundary |
| First proof could be mistaken for entire build completion | Separate vertical integration gate and full 42-page/per-operation closure gates; blocked is not pass | Implementation waves and full-catalogue closure |
| Old attachment fixed the domain count at thirteen | Extensible domain/industry/role model sharing Base Spine and one role-aware Twin | Product invariants; PL03/PL19 |

## Final application and service boundaries

| Boundary | Build allocation | Responsibility |
|---|---|---|
| Customer Workbench | Standalone Lovable workstream/repository | Daily human/Twin work, Application/Canvas, exact human review, business outcomes and resume |
| Customer Platform | Standalone Vercel project/repository | All PL01–PL42 administration/control experiences, including Integration Manager and customer marketplaces/activation |
| Smaller supporting apps | Bounded support-apps source; Vercel application projects as needed | One Auth, One Access, Platform Console, One Access Console, supporting docs; independent permissions remain |
| Shared authoritative services | Cloudflare backend source/runtime | Verified identity/grants, connections, configuration, canonical data, sole projection composition, governance, execution, public semantic MCP and continuity |

These are target roles, not evidence that repositories, projects or deployments were created. Managed hosts/providers retain provider credentials; existing configured identity/data/model dependencies are not migrated by a frontend allocation decision.

## Complete navigation

| Navigation group | Required page contracts |
|---|---|
| Overview | PL01 Platform Overview; PL02 Administrative Activity & Notifications |
| Organization & Access | PL03 Organization & Operating Model; PL04 Workspaces & Business-Account Scopes; PL05 Teams, Members & Invitations; PL06 Roles & Effective Access; PL07 Security & Enterprise Access |
| Connections & Hosts | PL09 Integration Manager; PL10 AI Hosts & Connected Estate; PL11 Connections, Provider Accounts & Consumer Bindings; PL12 Connector Marketplace; PL13 MCP Marketplace; PL14 Activation Hub; PL15 MCP Pool & Capability Routing |
| Capabilities & AI | PL16 Capability Manager; PL17 AI Models & Model Routing; PL18 Agents & Delegation; PL19 Skills, Plugins & Domain Packages; PL20 Sentinel Signals & Monitoring Rules; PL21 Adaptive Tuning |
| Data & Continuity | PL22 Business Context & Coverage; PL23 Base Spine & Schema Releases; PL24 Mappings & Identity Resolution; PL25 Data Quality & Provenance; PL26 Knowledge & Retrieval; PL27 Memory & Review; PL28 Continuity & Handoffs; PL39 Goals, Objectives & Metric Definitions |
| Automation | PL29 Automations & Workflows; PL30 Pipelines & Hydration; PL31 Schedules, Events & Run History |
| Governance | PL32 Policies & Controls; PL33 Administrative Changes & Approvals; PL34 Audit & Evidence |
| Operations & Commercial | PL35 Health & Observability; PL36 Usage, Budgets & Limits; PL37 Billing & Subscription; PL38 Data Lifecycle, Export & Retention |
| Developer & Configuration | PL08 Environments & Configuration Releases; PL40 APIs, Service Identities & Webhooks; PL41 Spine Tools & Host Publication; PL42 Application Settings & Support |

## Legacy requirement continuity

The previous B01–B14 identifiers and source-section coverage remain valid as broad coverage labels. Use the following explicit expansion rather than renaming those requirements out of existence.

| Legacy group | Expanded canonical pages |
|---|---|
| B01 Overview | PL01, PL02 |
| B02 Organization & Access | PL03, PL04, PL05, PL06, PL07, PL38, PL39, PL40 |
| B03 Connected Environment | PL09, PL10, PL11, PL12, PL13, PL15, PL24, PL41 |
| B04 Configuration | PL08, PL17, PL33 |
| B05 Activation Hub | PL14 |
| B06 Capabilities & Extensions | PL12, PL13, PL15, PL16, PL17, PL18, PL19, PL20, PL23 |
| B07 Business Context | PL03, PL04, PL22, PL23, PL24, PL25, PL30, PL39 |
| B08 Knowledge & Memory | PL26, PL27, PL28, PL38 |
| B09 Automation & Pipelines | PL18, PL28, PL29, PL30, PL31 |
| B10 Governance | PL06, PL32, PL33, PL34 |
| B11 Adaptation | PL20, PL21 |
| B12 Health & Usage | PL02, PL20, PL25, PL31, PL34, PL35, PL36 |
| B13 Billing & Settings | PL08, PL36, PL37, PL38, PL42 |
| B14 Developer Access | PL07, PL10, PL13, PL15, PL28, PL40, PL41, PL42 |

## What a complete page means

A complete page has meaningful authorized list/summary/detail content; its specified actions; current versioned read and command contracts; one actual authoritative writer per transition; current grant/policy checks; correct durable state and downstream evidence; empty, partial, stale, denied, failed and unresolved states; usable recovery; and evidence that the relevant Workbench/context sees the result. A polished empty shell, mocked catalog, process-local persistence, declared binding or a generic successful response is insufficient.

The JSON ledger starts as a specification with unresolved actual handler fields. It must not be presented as a verified deployment map. The supplied operation IDs are target traceability keys and may expand when one UI intent maps to several real handlers. Additional UI controls require additional records or an explicit local-presentation classification.

## Required end-to-end coverage

1. Organization/workspace/access → managed connection/account binding → configuration → activation → canonical context/projection → useful authorized Workbench.
2. Operating model → compatible package/schema → mapped sources → versioned goal/metric → accurate source-backed outcome.
3. Exact proposal → current policy → verified human approval → approved execution → source readback → reconciliation → canonical publication.
4. Candidate memory → scope/evidence review → decision → canonical promotion → authorized retrieval.
5. Model/agent/package change → dependency/policy validation → activation → bounded delegated Work and cost/outcome evidence.
6. Failure/unknown effect → original-attempt diagnosis → permitted recovery/reconciliation → truthful returned state.
7. One-host context/action/checkpoint → same-Work resume under current authority; then supported cross-host delivery with receipt.
8. Revocation/scope change → immediate eligibility/disclosure fencing → in-flight handling and preserved lineage.
9. Export/retention/offboarding → exact scope/holds/approval → per-owner fulfillment → verified deletion or explicit retained/blocked classes.

## Release gates and evidence matrix

Use one row per PL page and one row per actual operation. Record separate statuses for UI, read handler, command handler, authority/writer ownership, environment, positive outcome, denial/revocation, failure/recovery, cross-app return and release. Each is passed with dated evidence, failed, blocked or not tested. No status in this document certifies an implementation pass.

The first vertical proof is required early to establish that the contracts actually work together. It does not close the remaining catalogue. Delivery waves prioritize dependencies while retaining full scope. Any reduced delivery must enumerate excluded pages/operations and receive an explicit product-owner scope decision before being described as complete.

Verification should cover consequential differences, not repeat every table label. Prove direct-route/API/event/download/cache isolation, concurrent version conflict, current-authority revocation, idempotent duplicate handling, unknown-effect reconciliation, accurate freshness/coverage, source-backed metrics, ACL/deletion propagation and independent project builds. Existing CircleCI and production release controls remain in force.

## Documentation validation performed

The generation/validation process checks unique complete PL01–PL42 IDs, nine navigation groups, valid page dependencies and logical owner keys, every control’s target operation record, complete B01–B14 and IM01–IM12 crosswalks, local document links, inclusion in the ZIP and unresolved runtime fields labelled honestly. This validates the documentation structure, not live products or service behavior.

## Sources and precedence

- Latest user decisions on Lovable/Vercel/Cloudflare and independent Platform/Workbench projects: reflected in [final-stack.md](final-stack.md) and [repository-structure.md](repository-structure.md).
- Previous master prompt: [platform.md](https://chatgpt.com/library?file_id=libfile_51f8733295488191ab47d78fae61127f&account_id=personal); updated in place, previous versions retained.
- Supplied standalone baseline: [01-platform-board(1).md](https://chatgpt.com/library?file_id=libfile_e8a91961448c8191a25847f0d7f853cc&account_id=personal).
- Existing detailed service/source evidence and original section provenance: [service-map.md](service-map.md), [coverage-map.md](coverage-map.md).
- Detailed connected-estate/public-tools/continuity contracts: [integration-manager.md](integration-manager.md), [spine-tools-mcp.md](spine-tools-mcp.md), [continuity-bridge-mcp.md](continuity-bridge-mcp.md).

User decisions supersede older allocation/domain-limit wording. Source evidence establishes only what was inspected at its pinned revision. Proposed contracts are implementation requirements. No repositories, DNS, credentials, live services or production releases were changed by this documentation revision.

The exact four-project build list, including each UI module and its backend owner, is maintained in [repository-structure.md](repository-structure.md).
