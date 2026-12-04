# ADR-2026-12-02-05: Integration engine boundary — absorb breadth, own depth

**Renumbered 2026-12-04** from ADR-2026-12-02-01, which an earlier ADR already held (first recorded 2026-12-02); content unchanged.
**Status:** Proposed (needs founder ratification; nothing here changes runtime behaviour)
**Date:** 2026-12-02
**Context owners:** Platform, Connectors, Pipeline, Projection

---

## Context

The question raised: does the Platform need a full integration engine, so that a customer's _existing_ tools — not only
Human Workbench — can be integrated and projected into a final dashboard?

Measured state of the estate, 2026-12-02:

| Capability                                 | Exists?     | Where                                                                   |
| ------------------------------------------ | ----------- | ----------------------------------------------------------------------- |
| Curated connectors                         | **191**     | `config/connectors/catalog-curation.json`                               |
| Host connectors (supported)                | **9**       | same, `aiHosts`                                                         |
| MCP servers (curated / registered)         | **15 / 94** | curation + `config/capabilities/mcp-global.json`                        |
| Managed OAuth provisioning                 | yes         | Composio-managed plane, `packages/connectors`                           |
| Ingestion, normalisation, schema inference | yes         | `services/{loader,pipeline,schema-ai}`                                  |
| Field mapping plane                        | yes         | `sql-migrations/085_spine_mapping_plane.sql`                            |
| Entity resolution, canonical write         | yes         | `CanonicalSpineWriter`, intake receipts                                 |
| Projection composition                     | yes         | `packages/projection-engine` (composer, assemblers, mappers, resolvers) |
| View specifications as configuration       | yes         | `config/fabric/views/{view.base, org.acme, user.analyst}.yaml`          |
| Activation                                 | yes         | `/api/v1/activation/sources`, `/activation/runs`                        |
| Dashboard authoring by a customer          | **no**      | views are hand-written YAML today                                       |
| Connector added without code               | **no**      | connectors are TypeScript modules in `packages/connectors`              |
| Per-view lineage and freshness             | **partial** | record-level exists; view-level does not                                |

So the engine largely exists. What does not exist is the **product surface** that lets a customer turn their own tools
into their own dashboard.

## Decision

1. **Do not build another integration engine, and do not build a general-purpose iPaaS.**
   Breadth is absorbed, not written: MCP is the universal protocol (any tool shipping an MCP server is integrable with
   no adapter), Composio covers managed OAuth, and native connectors are reserved for tools where data quality or write
   depth demands it.
2. **Own the depth: context, projection and governance.** The differentiator is not ETL breadth; it is that a projected
   dashboard is governed, lineage-carrying and role-scoped.
3. **Add three thin surfaces, not one large engine:**
   - **Connector manifest** — a declarative definition (auth class, objects, fields, identity keys, rate limits) that
     installs a connector without a code change; the existing TypeScript connectors become the reference implementation.
   - **View authoring** — a UI over the existing view-spec YAML: choose entities, metrics, filters, grouping, layout;
     produce the same artefact a developer writes by hand today (`config/fabric/views/*.yaml`).
   - **Renderer contract** — a documented view spec → screen renderer with governed binding, role filtering, the
     declared/observed/executed labels and the standard empty/denied/partial states.
4. **Every view carries its provenance:** which connectors feed it, when each last synced, which fields are mapped, and
   which entity-resolution decisions were applied. A dashboard that cannot answer "where did this number come from"
   is not shippable.
5. **Buy the long tail, don't staff it.** A customer tool with neither an MCP server nor a catalogue connector is
   onboarded through the manifest + a webhook/API-key path; it is not a bespoke adapter project.

## Consequences

- Positive: the Platform can serve customers who never adopt Human Workbench, without competing with MuleSoft on
  connector count or with Metabase on query power.
- Positive: new tools arrive through configuration (manifest, MCP) rather than releases.
- Negative: MCP-only integrations inherit the host's or server's quality; the UI must render `tool-verified` and
  `execution ready` honestly rather than implying a curated connector.
- Negative: view authoring is a real product surface with its own governance (who may publish a view, to which roles),
  and it must be built, not assumed.
- Guardrail: no per-customer dashboard code, no customer-specific schema fork, no second mapping store.

## Open questions for ratification

1. Is the view spec the customer-facing artefact, or is it always derived from a domain manifest?
2. May a customer publish a view to their whole organisation, or only to roles the Platform Console administrator
   approves?
3. Does a manifest-only connector get the same trust label as a curated one, or a distinct
   `community-verified` level?
