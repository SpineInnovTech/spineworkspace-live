# Master Design Freeze (UX Pilot)

The frozen screen designs for the SpineWorkspace frontend applications: UX Pilot page
"Spine Intelligence Platform — Master Design Freeze" (`Pm8OPC1phTS2h0BRASEg`), exported 2026-12-02.
They are the visual reference for `docs/plans/2026-12-02-pure-platform-completion.md`. The page contracts
(actions, owners, acceptance) are in `docs/build-prompts/`; where a design and a contract differ, the contract
decides behaviour and the design decides presentation.

Scope, from the page's own context: `apps/platform`, `apps/admin`, `apps/agentic-home`, `apps/marketing` and
`apps/docs`. It excludes `apps/web` and every domain Human Workbench. The Spine Fabric Store (`PLT-SFS-*`) is a
module of `apps/platform`, not a separate application. Frame names follow `<APP>-<MODULE>-<NNN> — <Module> — <Screen>`.

Each file in `screens/` is UX Pilot's static HTML export (Tailwind and Font Awesome from public CDNs). It is a
design reference, not product code: rebuild screens with `@spineworkspace/design-system` and the app's own data
contracts. All data in them is sample data.

Not copied: the 20 archived `ARC-*` frames (earlier versions, superseded in the freeze) and a second, identical
copy of `PLT-SFS-007` (`Iq98K3G0RRRc16tfrp0B`).

| Code | Screen | Application | UX Pilot design | File |
| --- | --- | --- | --- | --- |
| IDN-AUTH-001 | One Auth — Sign In and Sign Up | apps/web (One Auth) · apps/platform `/login` | `0sjSK0rFw1N3IVMzlXSJ` | [`idn-auth-001-one-auth-sign-in-and-sign-up.html`](screens/idn-auth-001-one-auth-sign-in-and-sign-up.html) |
| IDN-ONB-001 | Workspace Onboarding — Wizard | apps/web (One Auth) · apps/platform `/login` | `6IGp3OpSQzL6ko0qpmX8` | [`idn-onb-001-workspace-onboarding-wizard.html`](screens/idn-onb-001-workspace-onboarding-wizard.html) |
| PLT-ACT-001 | Activation Manager — Overview | apps/platform | `zQSzCJQrneoMwZ0bPDno` | [`plt-act-001-activation-manager-overview.html`](screens/plt-act-001-activation-manager-overview.html) |
| PLT-CAP-001 | Capability Fabric & MCP Pool — Overview | apps/platform | `dDjDdWc4w3lnRem2onPK` | [`plt-cap-001-capability-fabric-mcp-pool-overview.html`](screens/plt-cap-001-capability-fabric-mcp-pool-overview.html) |
| PLT-CFG-001 | Configuration Manager — Overview | apps/platform | `VoS7fLbTdrMtiC4U4soj` | [`plt-cfg-001-configuration-manager-overview.html`](screens/plt-cfg-001-configuration-manager-overview.html) |
| PLT-CON-001 | Connector Marketplace — Overview | apps/platform | `EzvVM145i75FivIm4OUL` | [`plt-con-001-connector-marketplace-overview.html`](screens/plt-con-001-connector-marketplace-overview.html) |
| PLT-HOME-001 | Platform Overview — Overview | apps/platform | `y8BtcakoF4sJaw1l0mcH` | [`plt-home-001-platform-overview-overview.html`](screens/plt-home-001-platform-overview-overview.html) |
| PLT-HOME-002 | Activity & Readiness — Overview | apps/platform | `ll30NWpaPI9P1vVmaneu` | [`plt-home-002-activity-readiness-overview.html`](screens/plt-home-002-activity-readiness-overview.html) |
| PLT-HOME-003 | Platform Console — Application Overview | apps/platform | `0NNTW1L2QaZhI52QeD98` | [`plt-home-003-platform-console-application-overview.html`](screens/plt-home-003-platform-console-application-overview.html) |
| PLT-HST-001 | Connected AI Hosts — Overview | apps/platform | `gPSE6hk3j1Gw8Y6rdB3h` | [`plt-hst-001-connected-ai-hosts-overview.html`](screens/plt-hst-001-connected-ai-hosts-overview.html) |
| PLT-INT-001 | Integration Manager — Overview | apps/platform | `TRzIMGrJYMMfU61SqIkx` | [`plt-int-001-integration-manager-overview.html`](screens/plt-int-001-integration-manager-overview.html) |
| PLT-MCP-001 | MCP Marketplace — Overview | apps/platform | `zMa7JZ4yKRGQ97QZE8Xn` | [`plt-mcp-001-mcp-marketplace-overview.html`](screens/plt-mcp-001-mcp-marketplace-overview.html) |
| PLT-ORG-001 | Organization and Workspaces — Overview | apps/platform | `h7DNGwmTnHmhXqpqwuHC` | [`plt-org-001-organization-and-workspaces-overview.html`](screens/plt-org-001-organization-and-workspaces-overview.html) |
| PLT-PKG-001 | Plugins, Skills & Accelerators — Overview | apps/platform | `3qsSERxtyG3Ci18n0yCa` | [`plt-pkg-001-plugins-skills-accelerators-overview.html`](screens/plt-pkg-001-plugins-skills-accelerators-overview.html) |
| PLT-RTE-001 | Integration Routes & Mapping — Overview | apps/platform | `2L6HPJdQ2poJ3OE9nHtY` | [`plt-rte-001-integration-routes-mapping-overview.html`](screens/plt-rte-001-integration-routes-mapping-overview.html) |
| PLT-SFS-001 | Spine Fabric Store — Store Overview | apps/platform | `Kv4zxpCn72D1GUn0lNLh` | [`plt-sfs-001-spine-fabric-store-store-overview.html`](screens/plt-sfs-001-spine-fabric-store-store-overview.html) |
| PLT-SFS-002 | JSONB Store — Collection Explorer | apps/platform | `QpnNBf0UXkzfn6EdzypB` | [`plt-sfs-002-jsonb-store-collection-explorer.html`](screens/plt-sfs-002-jsonb-store-collection-explorer.html) |
| PLT-SFS-003 | JSONB Store — Record Inspector | apps/platform | `785uZkJjeeINOQOjkf6I` | [`plt-sfs-003-jsonb-store-record-inspector.html`](screens/plt-sfs-003-jsonb-store-record-inspector.html) |
| PLT-SFS-004 | Entity Store — Canonical Entity Explorer | apps/platform | `YEK2WhRt3ZPW3jujUroW` | [`plt-sfs-004-entity-store-canonical-entity-explorer.html`](screens/plt-sfs-004-entity-store-canonical-entity-explorer.html) |
| PLT-SFS-005 | Relationship Store — Relationship and Lineage Explorer | apps/platform | `e5SIYng9EuiNXC9Ewhpy` | [`plt-sfs-005-relationship-store-relationship-and-lineage-explorer.html`](screens/plt-sfs-005-relationship-store-relationship-and-lineage-explorer.html) |
| PLT-SFS-007 | Adaptive Schema Registry — Overview | apps/platform | `4YDqIi9rrgDrRdbZ4bVl` | [`plt-sfs-007-adaptive-schema-registry-overview.html`](screens/plt-sfs-007-adaptive-schema-registry-overview.html) |
| PLT-SFS-008 | Adaptive Schema Registry — Schema Evolution Review | apps/platform | `mUPOXOJ4rRGXpkMbtkNJ` | [`plt-sfs-008-adaptive-schema-registry-schema-evolution-review.html`](screens/plt-sfs-008-adaptive-schema-registry-schema-evolution-review.html) |
| PLT-SFS-009 | Projection Store — Overview | apps/platform | `uALi4uYaDCXkt4axt2mg` | [`plt-sfs-009-projection-store-overview.html`](screens/plt-sfs-009-projection-store-overview.html) |
| PLT-SFS-010 | Object Storage — Overview | apps/platform | `3uPO9vqYf1nZVRsbNIXD` | [`plt-sfs-010-object-storage-overview.html`](screens/plt-sfs-010-object-storage-overview.html) |
| PLT-SFS-011 | Bucket Manager — Bucket Explorer | apps/platform | `qU5lZfejBzBWTnElGXJk` | [`plt-sfs-011-bucket-manager-bucket-explorer.html`](screens/plt-sfs-011-bucket-manager-bucket-explorer.html) |
| PLT-SFS-012 | Bucket Manager — Object Inspector | apps/platform | `TSW1Tim4c3mS8DuXN8yV` | [`plt-sfs-012-bucket-manager-object-inspector.html`](screens/plt-sfs-012-bucket-manager-object-inspector.html) |
| PLT-SFS-015 | Vector Indexes — Registry | apps/platform | `ID920uIP8LrorCTFEncs` | [`plt-sfs-015-vector-indexes-registry.html`](screens/plt-sfs-015-vector-indexes-registry.html) |
| PLT-SFS-016 | Semantic Search — Retrieval Playground | apps/platform | `BbRaGVlGBFSXVBdZA6g4` | [`plt-sfs-016-semantic-search-retrieval-playground.html`](screens/plt-sfs-016-semantic-search-retrieval-playground.html) |
| PLT-SFS-022 | Storage Policies — Overview | apps/platform | `bI8GDByNzm4CB2QrVqPA` | [`plt-sfs-022-storage-policies-overview.html`](screens/plt-sfs-022-storage-policies-overview.html) |
| PLT-SFS-023 | Usage & Health — Overview | apps/platform | `Ix5EqfdkEgi259DNJ8O5` | [`plt-sfs-023-usage-health-overview.html`](screens/plt-sfs-023-usage-health-overview.html) |
| ADM-CT-001 | Control Tower — Overview | apps/admin | `zn1YZUo4hdCD1LXnTrZf` | [`adm-ct-001-control-tower-overview.html`](screens/adm-ct-001-control-tower-overview.html) |
| AI-AGT-001 | Agents — Registry | apps/agentic-home | `OQXNxKVY2ixB7rhYdOyp` | [`ai-agt-001-agents-registry.html`](screens/ai-agt-001-agents-registry.html) |
| AI-AGT-002 | Agents — Detail | apps/agentic-home | `u1FQr1SalOumhyadwZPG` | [`ai-agt-002-agents-detail.html`](screens/ai-agt-002-agents-detail.html) |
| AI-CNV-001 | Conversations — AI Conversation Workspace | apps/agentic-home | `ZjL7m8ZdM6rAPCrFvThN` | [`ai-cnv-001-conversations-ai-conversation-workspace.html`](screens/ai-cnv-001-conversations-ai-conversation-workspace.html) |
| AI-CNV-002 | Conversations — Interaction States | apps/agentic-home | `7OF5p5hCVQmN6NqPgZPO` | [`ai-cnv-002-conversations-interaction-states.html`](screens/ai-cnv-002-conversations-interaction-states.html) |
| AI-TWN-001 | Twin Home — Overview | apps/agentic-home | `K7RJVGjASb4Bf3uQrE6t` | [`ai-twn-001-twin-home-overview.html`](screens/ai-twn-001-twin-home-overview.html) |
| AI-TWN-002 | Twin Home — Application Overview | apps/agentic-home | `0T3tXvUkgfUT7vGNWFaN` | [`ai-twn-002-twin-home-application-overview.html`](screens/ai-twn-002-twin-home-application-overview.html) |
| MKT-DOM-001 | Domain Solutions — Executive | apps/marketing | `ayCc3QcFvQTZpHRlAu68` | [`mkt-dom-001-domain-solutions-executive.html`](screens/mkt-dom-001-domain-solutions-executive.html) |
| MKT-DOM-002 | Domain Solutions — Account Success | apps/marketing | `Y06m0tnL1csKwbftTJKC` | [`mkt-dom-002-domain-solutions-account-success.html`](screens/mkt-dom-002-domain-solutions-account-success.html) |
| MKT-DOM-003 | Domain Solutions — Engineering | apps/marketing | `ttZlsEyJqZp35NbvqCpj` | [`mkt-dom-003-domain-solutions-engineering.html`](screens/mkt-dom-003-domain-solutions-engineering.html) |
| MKT-DOM-004 | Domain Solutions — Legal | apps/marketing | `HdwCSMrKUgysZ2tzvvbp` | [`mkt-dom-004-domain-solutions-legal.html`](screens/mkt-dom-004-domain-solutions-legal.html) |
| MKT-DOM-005 | Domain Solutions — Product | apps/marketing | `3xo3gBpo004WTFUCtaHZ` | [`mkt-dom-005-domain-solutions-product.html`](screens/mkt-dom-005-domain-solutions-product.html) |
| MKT-DOM-006 | Domain Solutions — Marketing | apps/marketing | `DETDijDDO0nYnkTh8xMR` | [`mkt-dom-006-domain-solutions-marketing.html`](screens/mkt-dom-006-domain-solutions-marketing.html) |
| MKT-DOM-007 | Domain Solutions — People | apps/marketing | `YPReIGeQkwt5v9LdTYIp` | [`mkt-dom-007-domain-solutions-people.html`](screens/mkt-dom-007-domain-solutions-people.html) |
| MKT-DOM-008 | Domain Solutions — Finance | apps/marketing | `evJPmcZswYVawoF6Ad9r` | [`mkt-dom-008-domain-solutions-finance.html`](screens/mkt-dom-008-domain-solutions-finance.html) |
| MKT-DOM-009 | Domain Solutions — Sales | apps/marketing | `9fMVtUwl4hKLsjdUXD2e` | [`mkt-dom-009-domain-solutions-sales.html`](screens/mkt-dom-009-domain-solutions-sales.html) |
| MKT-DOM-010 | Domain Solutions — RevOps | apps/marketing | `yIIhkmv4FjZQZD8eMezG` | [`mkt-dom-010-domain-solutions-revops.html`](screens/mkt-dom-010-domain-solutions-revops.html) |
| MKT-DOM-011 | Domain Solutions — Operations | apps/marketing | `IQG3qVA7nLGH8156oN9g` | [`mkt-dom-011-domain-solutions-operations.html`](screens/mkt-dom-011-domain-solutions-operations.html) |
| MKT-DOM-012 | Domain Solutions — Support | apps/marketing | `F49WyBgw8b6bAV1lLu6t` | [`mkt-dom-012-domain-solutions-support.html`](screens/mkt-dom-012-domain-solutions-support.html) |
| MKT-HOME-001 | Product Homepage | apps/marketing | `R7rVdCItnt2qs6rUMFMi` | [`mkt-home-001-product-homepage.html`](screens/mkt-home-001-product-homepage.html) |
| DOC-PAIR-001 | Frontend Beacon Pairing — Article | apps/docs | `vbsWSL1XOmvr5hJtRhK7` | [`doc-pair-001-frontend-beacon-pairing-article.html`](screens/doc-pair-001-frontend-beacon-pairing-article.html) |
