# ADR-2026-11-13-05 — Role and cross-domain projection

**Status:** ACCEPTED — 2026-11-13
**Decider:** Founder (direction of 2026-11-13)
**Relates to:** ADR-2026-11-13-01 (Spine is the hub, projections are the
spokes), ADR-2026-10-07-02 (a Workbench route receives one assembled
projection), ADR-2026-10-08-02 (dynamic tenant binding),
ADR-2026-11-13-03 (Connection Fabric and Account/Entity Fabric),
[`PROJECTION-COVERAGE-CANON.md`](../PROJECTION-COVERAGE-CANON.md),
[`UI-DOCTRINE.md`](../UI-DOCTRINE.md) (the fixed sidebar; Work is the one dynamic area).

## Context

The Workbench already composes a projection from tenant, workspace, domain,
role, entity, Work, connection, capability, policy and continuity. In practice
the resolver maps one hostname to one domain manifest, and a role only filters
that domain's views. Work that touches another department sends the person to
another domain's workspace.

## Decision

1. Three projection concepts are frozen.
   - **Domain projection**: the business-area lens.
   - **Role projection**: the responsibility and authority lens.
   - **Cross-domain projection**: bounded context from other domains needed to
     complete the current Work.
2. The effective Workbench projection is BaseWorkbench + Tenant + Workspace +
   PrimaryDomain + Role + CrossDomain[] + Entity + Work + Connection +
   Capability + Governance + Continuity + UserPreferences.
3. A role projection has four layers: visibility, responsibility, capability
   and governance.
4. Cross-domain context is driven by the current Work and its participating
   domains, and capped by the role. It is named sections of another domain,
   never that domain's whole workspace.
5. Projections are declared in manifests and resolved on the server. The
   frontend renders the resolved contract and does not branch on a domain id.
6. A role contract and a manifest are ceilings. The authority boundary decides
   what is shown and what can be done. Approval can be added by any layer and
   removed by none.
7. A hostname is a projection entry point. It never implies separate data, a
   separate Account id, a separate Work id, separate memory, a separate
   connection or separate truth.
8. A cross-domain section is composed from the Spine hub. It is never read
   from another domain's projection: spokes are not authorities over each
   other (ADR-2026-11-13-01).

The full specification is
[`42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md`](../42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md).

## Consequences

- The contract is `packages/workbench-config/src/projection-composition.ts`. It
  is pure and tested against the worked examples in the founder direction.
- `ProjectionProfileResolver` still resolves one host to one domain manifest.
  Calling the composition from the resolver, authoring role contracts and
  manifests for every role, and removing domain-id branches from `apps/web` are
  recorded as gap `G-45`. No route, navigation or UI changed.
- The existing `ProjectionManifest` remains the domain lens. It is not replaced.
- Where role contracts and manifests are authored (beside the projection
  registry, or as Configuration Fabric YAML) is not decided here.
- The direction speaks of 15 domain identities and the repository's canon
  counts 13 domain solutions. This decision does not settle that number. The
  contract reads domains from the catalog.
