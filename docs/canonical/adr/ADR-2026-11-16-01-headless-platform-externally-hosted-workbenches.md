# ADR-2026-11-16-01: Headless Platform; externally hosted Workbenches pair through the Gateway

**Status:** Accepted
**Date:** 2026-11-16
**Amended:** 2026-11-16, decision 9 (portable, customer-customizable Workbenches; frontend liberty),
founder direction; 2026-11-26 by [ADR-2026-11-26-01](ADR-2026-11-26-01-consolidation-and-final-state.md): AI hosts
(Claude, ChatGPT, Cursor, Grok) are Workbenches in their own right; hosts outside `spineworkspace.com` sign in
through One Auth OAuth, not a multi-issuer handoff; `apps/web` keeps the full Workbench
**Decider:** Founder (direction given in the Lovable frontend consolidation session, 2026-11-16)
**Supersedes in part:** ADR-2026-11-04-01 (which tool may host which frontend tier); the statement
"Figma and Lovable … are not production deployment authorities" in
`docs/evidence/2026-11-14/unified-monorepo-release-audit.md`
**Supersedes:** [ADR-2026-11-15-02](ADR-2026-11-15-02-platform-central-workbench-pairing.md)
(proposed 2026-11-15, the same decision; consolidated here, see § Relationship to ADR-2026-11-15-02)
**Keeps:** ADR-2026-11-03-01 (Neon Auth is product login), ADR-2026-10-08-02 (Dynamic Tenant
Binding Fabric), Canon §5 standing separations
**Contract:** [`contracts/frontend-pairing/`](../../../contracts/frontend-pairing/README.md)
**Evidence:** [`2026-11-15 inventory`](../../evidence/2026-11-15/lovable-frontend-consolidation-inventory.md),
[`2026-11-16 batch`](../../evidence/2026-11-16/frontend-pairing-foundation.md)

## Context

The 2026-11-15 inventory found the frontend estate split across this monorepo (Cloudflare Workers),
Lovable (four custom domains already live), Vercel and Figma Make. Twelve Lovable projects run their
own database and several hold organizations, roles, access decisions, connector connections,
approvals and business records. Five expose their own MCP server. Two sibling projects disagree on
how a user signs in. Earlier decisions answered "which tool may host which frontend"; none said
what a frontend must prove before the Platform treats it as connected.

## Decision

1. **The Platform is central, headless and authoritative, in this repository.** The Spine
   Intelligence Platform owns identity, authorization, organizations, tenants, workspaces, users and
   roles, connector identity and bindings, Integration Manager, Marketplace, Activation,
   Capabilities, Spine Network MCP, Spine Fabric, Entity360 and Business Context, knowledge, memory
   and continuity, the Twin runtime, governance, execution with readback and reconciliation, audit,
   and the contracts and registries that describe them. It depends on no frontend and no tool.

2. **Any compatible tool may develop and host a Workbench.** Lovable, Figma, Replit and comparable
   tools may build and host frontends, including production frontends. This lifts the earlier
   restriction on Lovable hosting. Hosting a frontend confers no Platform authority and no
   governance role.

3. **One Auth and One Access are the only identity and authorization authorities.** A hosting
   tool's own sign-in may be used only as an identity handoff that the Gateway validates: pinned
   issuer, audience and algorithm, verified signature, operator-managed binding. A token claim never
   selects tenant, role or host. A sign-in the Gateway has not accepted is not a Spine session.

4. **`twin.spineworkspace.com` stays the Twin orchestrator API.** The Twin frontend experience is
   hosted separately and connects to the same Twin runtime through the published Gateway
   operations. It is not a second Twin.

5. **Project bases.** Lovable project Business Intelligence (`fff269a2`) is the base for the Human
   and AI Workbench. Lovable project Platform Spine (`d407f1ea`) is the base for the Platform
   Console. Both are subject to compatibility verification; existing code is reused, not rebuilt.
   The first verification results are in the 2026-11-16 evidence.

6. **Existing Lovable databases are preserved during migration.** Their records and dependencies
   are inventoried first. A competing store is migrated or retired only after readback verification
   against the Platform, under a separate approval. No frontend creates new platform-owned data.
   Frontend-only state (UI preferences, unsent drafts) may stay local when its ownership is
   documented in the frontend's environment manifest.

7. **Frontends pair through the Beacon sequence.** Frontend discovery → public Platform ACK →
   One Auth → One Access → authorized connection manifest carrying Gateway paths, capabilities,
   projections, Twin and governance contracts. Discovery and ACK are public and grant nothing. The
   contract is `spineworkspace-frontend-pairing.v1`. It is a profile over operations the platform
   contract already publishes; additions to the Gateway are listed there as proposals.

8. **Contracts synchronize from GitHub.** This repository is canonical for contracts, versioned and
   hashed. Each frontend carries a lock on the contract version it was built against, and drift
   fails a check. Each deployment target keeps its native pipeline; every pipeline runs the shared
   contract check, the lock check and a secret scan before promotion. On conflict in a
   contract-derived file, the GitHub contract wins.

9. **Workbenches are portable, extensible and customer-customizable.** Founder principle,
   verbatim:

   > SpineWorkspace Workbenches are portable, extensible and customer-customizable. Figma Make
   > provides the initial experience, while Workbench Developer Studio and compatible external
   > development tools enable independent frontend customization and deployment. The Spine
   > Intelligence Platform remains the sole authority for identity, permissions, business context,
   > capabilities and governed execution.
   - **The Workbench definition is separate from its implementation.** The Platform publishes a
     versioned definition of the authorized capabilities, context contracts, views and permissions.
     Today its nearest form is the connection manifest
     (`spineworkspace-frontend-connection-manifest.v1`) with the projection profile it carries; the
     proposed `GET /api/v1/frontends/pairing/manifest` would serve it as one versioned Gateway
     response. A frontend renders and extends the definition in any framework or tool. A customer
     may keep the default Figma-built Workbench, customize it in Developer Studio, or build their
     own frontend.
   - **Three levels of customization**, all over the same Platform, One Auth, One Access, Twin and
     governed business context:

     | Level     | What can change                                                                            | Who                         |
     | --------- | ------------------------------------------------------------------------------------------ | --------------------------- |
     | Personal  | Themes, layout, widgets, favourites, dashboard arrangement                                 | The individual user         |
     | Workspace | Navigation, domain views, shared templates, Canvas layouts                                 | Authorized workspace admins |
     | Developer | Custom components, frontend code, new experiences, integrations through Platform contracts | Authorized developers       |

   - **Customization never changes authority.** It cannot change authorization rules, create
     competing business truth or bypass governance. Personal settings stay inside the user's
     personal-context boundary and never become Business Context. Workspace changes are governed
     Platform records, not frontend state.
   - **Frontend liberty.** Teams use, modify or replace frontends as they are comfortable: the
     default Workbench as delivered, a customized or forked copy, an independently built frontend,
     or the applications they already use, through the Gateway or Spine Network MCP. Existing
     applications join through the Discovery Agent
     ([ADR-2026-11-16-04](ADR-2026-11-16-04-discovery-agent-first-for-existing-applications.md)).
     The liberty covers presentation, navigation, layout, framework and tool. It never moves
     identity, permissions, business context, capabilities or governed execution out of the
     Platform.
   - **The fixed grammar governs the default Workbench.** Workspace-level navigation in the default
     SpineWorkspace Workbench changes the Work projection, domain views, templates and visibility
     inside the fixed sidebar (`docs/canonical/UI-DOCTRINE.md`); changing that sidebar's primary
     structure needs an explicit amendment of the locked statement. A customer-built or forked
     frontend chooses its own navigation.
   - **Source sync is never assumed.** Changes made in Lovable, Replit or v0 do not flow back into
     Figma Make unless a verified source-sync path exists for that pair of tools.
   - Developer Studio is specified by the proposed ADR-2026-11-15-06 (domain-embedded Developer
     Studio) and ADR-2026-11-15-07 (visual-first Developer Studio), in the 2026-11-15 canonical
     update pack that has not yet landed in this repository. The delivery path is proposed in
     [ADR-2026-11-16-02](ADR-2026-11-16-02-workbench-delivery-through-one-deployment-bridge.md).

## What does not change

- No production DNS change, publication, disabling of an existing service or database migration
  happens without a separate, explicit approval. This ADR authorizes none of them.
- `config/runtime-ownership.json` and `config/deployments/product-release-topology.json` keep
  describing what serves each host today. They change at an approved cutover, one frontend at a time.
- CircleCI remains the release authority for every artifact built from this repository, including
  the Gateway and all Platform services.
- Canon §5: Capability Fabric → Governance → Hermes stay separate. MCP is a capability transport;
  the Projection API is the Workbench data plane.
- The Gateway stays the only entry. A frontend never receives database, R2, Durable Object or
  internal service access.

## Consequences

- ADR-2026-11-04-01 keeps its Gateway contract table and its "gateway is the only coupling" rule.
  Its split of tiers by tool (workbenches in Lovable, control apps in v0 and Vercel) no longer
  binds: the Platform Console may also be developed and hosted externally.
- `apps/web`, `apps/platform` and `apps/marketing` remain the serving implementations and the
  rollback targets until each cutover is approved and verified.
- A frontend that keeps its own user, tenant, connector-binding or business-record authority does
  not conform, whatever it renders.
- The session cookie `iw_session` is scoped to `spineworkspace.com`. Every host under that domain
  receives the session credential, including hosts served by third parties. A host under the
  product domain must therefore be a registered, conforming frontend, and dangling records under
  the domain are a security defect, not housekeeping. See the 2026-11-16 evidence.

## Relationship to ADR-2026-11-15-02

ADR-2026-11-15-02 proposed the same Platform-central decision a day earlier, on `dev`, while this
record was drafted from `main`. This record is the accepted decision. The earlier one is marked
superseded and kept as history.

- **Carried forward unchanged.** `config/deployments/deployment-ownership.json` and
  `check:deployment-ownership` (run inside `check:deployment-policy`) implement decisions 2 and 8: a
  frontend tool never deploys a Platform unit, and the Platform keeps one governed release path.
- **Replaced by the contract.** Its Beacon sequence is decision 7. Its discovery document at
  `/.well-known/spine-platform` is not adopted: the served `GET /api/v1/platform` and
  `GET /api/v1/platform/endpoints` are the beacon and the ACK.
- **Still proposed.** Persistent, versioned frontend registration and registration-fed CORS are the
  contract's proposed `POST /api/v1/frontends/pairings` and `GET /api/v1/frontends/registry`. None
  is served.
- **Open questions carried here:** who approves a pairing (tenant admin, platform operator or
  both); how a frontend proves control of an origin; how the beacon and registration endpoints
  resist enumeration and abuse; how the existing Lovable binding migrates. Contract version
  negotiation is reduced to a lock check: a frontend reports `incompatible` when the live contract
  differs from its lock.

## Not decided here

- **Vocabulary.** Canon §3 retired "Twin Workbench" in favour of "AI Workbench", with Twin as an
  actor inside it (ADR-2026-08-31-01). The founder's brief says "Twin Workbench". This ADR changes
  no canonical term; the frontend surface is the AI Workbench, with a first-class Twin Home.
- ~~The identity handoff for hosts outside `spineworkspace.com`~~: settled 2026-11-26 by ADR-2026-11-26-01,
  decision 5: workbench-audience OAuth at One Auth.
- Production hosts for each externally hosted frontend, and their Gateway CORS admission.
- The disposition of each legacy Lovable data store, record class by record class.
- ~~Whether `apps/web` keeps a full Workbench after cutover~~: settled 2026-11-26 by ADR-2026-11-26-01,
  decision 7: it keeps the full Workbench as the default one.
- Where Personal-level settings persist and how they travel between frontends without leaving the
  personal-context boundary.
- How Developer-level code is reviewed and published: Developer Studio's advanced mode, a reviewed
  repository change, or the hosting tool's pipeline under the shared checks of decision 8.
