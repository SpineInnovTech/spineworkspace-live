# ADR-2026-09-28-02 — First complete release: the renewal-risk Work vertical

**Status:** ACCEPTED — 2026-09-28 (founder direction, verbatim operating
contract recorded; `Business-Context-Integration.md` is the source
document and remains the target experience, not a claim that every part
is live today)

## Product promise (locked)

> Spine Workspace gives a human and their Twin the same authorised
> Business Context and a durable piece of Work. They can understand what
> matters, decide what to do, act through connected systems, and return
> to a verified outcome without reconstructing the story in each tool.
> **Context you own. Work that continues.**

*(Informal prose rendering "Spine Workspace" per ADR-2026-09-28-01; the
canonical identifier is `SpineWorkspace`.)*

## Boundary responsibilities (locked)

- The **host** retains its connections and native capabilities; Spine
  MCP and Spine Tools bring governed context into that environment.
- **One Access** binds the real user, tenant, host, consent and authority.
- **Spine Fabric** maintains the connected business account, goals, KPIs,
  evidence, relationships and Work.
- **Workbench and Twin** consume authorised projections of that context.
- **Governance** decides whether an action may proceed; **Hermes**
  coordinates its execution.
- A provider success message becomes completed business Work only after
  observation and reconciliation.

## Memory scopes (constitutional, restated)

- Business Context / Organisational Memory — organisation-owned,
  promotion-gated.
- Personal Contextual Memory — owner-scoped.
- AI Continuity Memory — session/task-scoped working state and
  candidates; never organisational fact by default.

## Discovery constraint

Connecting Spine MCP does not grant automatic visibility into every
skill, plugin or MCP in a host. The host must expose a supported
discovery mechanism or supply an explicit capability declaration.

## The first complete release

Prove the end product with **one renewal-risk Work item**:

1. A user enters through an authorised host (ChatGPT or equivalent) and
   can open the same Work in the SpineWorkspace web app.
2. Activation binds identity and consent. One CRM source and one support
   source contribute real, linked account evidence; one permitted
   communication artifact can add the reason behind the risk.
3. Spine shows the account goal, renewal KPI, current risk, provenance
   and missing-context gaps. Twin prepares a proposed follow-up in the
   same Work item.
4. The human approves the exact action. A confirmed host capability or
   approved standard connector creates the source-system task.
5. The system reads the task back, reconciles expected versus actual
   state, and updates both the human view and the host's next context.
   The Twin's working summary stays in AI continuity unless separately
   promoted.
6. A marketplace package can be the entry point through the first
   connection. Demonstrating the cross-system promise requires that
   second authorised source.

**Metrics:** time to the first useful linked insight, context coverage,
and verified Work outcomes — alongside installs.

## Consequences

- Every product decision, marketing claim and implementation priority
  maps against this vertical before breadth work.
- External narrative collapses to: One Access into any host → Spine
  becomes live with your Business Context → Human and Twin work on the
  same governed surface → goals move forward with continuity.
- External wording — the 60-second onboarding narrative, positioning
  line, audience descriptions and prohibited formulations — is locked
  in [`../32-SPINEWORKSPACE-NARRATIVE.md`](../32-SPINEWORKSPACE-NARRATIVE.md),
  which is normative for all surfaces including this vertical.
- Naming: technical identifiers use `SpineWorkspace`; "SpineWorkspace"
  appears only where its legal or legacy identity is required
  (ADR-2026-09-28-01).

## Release claims (vendor-neutral)

Approved wording while adapter fetch-to-ingest certification is in
flight:

> The connector and normalization contracts are vendor-neutral. Runtime
> fetch-to-ingest operation is being certified with one CRM adapter and
> one support adapter before the capability is generalized across the
> registered catalog.

Once certified for one adapter of each class:

> The first release accepts any authorized CRM-class and support-class
> source whose adapter emits account-linked records through the governed
> loader pipeline.
