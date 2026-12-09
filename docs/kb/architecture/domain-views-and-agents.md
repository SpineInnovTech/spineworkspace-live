# Domain views, workbenches, agents, and the projection registry

[Back to index](../README.md)

All of this lives in the Spine Workspace Next.js app, `.migration-backup/apps/web`.

## The fixed sidebar

`.migration-backup/apps/web/lib/ia-navigation.ts` defines a three-zone sidebar:

- **Common zone** — Home, My Work, Communications, Personal, and other `/workspace/*` pages every authorized user gets.
- **Work zone** — the only dynamic area. It shows the user's domain projection, resolved by role × department × industry × workspace policy.
- **Platform zone** — `/platform/*` capability pages and `/admin/*` administration.

The canonical statement is in `.migration-backup/docs/canonical/UI-DOCTRINE.md`. "Fixed" means fixed navigation grammar; what is visible still depends on permissions. The IW shell's own section config is `.migration-backup/apps/web/components/iw/config/nav.ts`.

## Domain views (L1)

`.migration-backup/apps/web/components/l1` holds the L1 domain views, one folder per domain: `account-success`, `bizops`, `content`, `finance`, `founderops`, `humanresources`, `it-admin`, `leads`, `legal`, `marketing`, `ops`, `personal`, `procurement`, `product-engineering`, and others. They are registered in `.migration-backup/apps/web/components/l1/domain-view-registry.tsx` and resolved at runtime by `domain-view-runtime-registry.tsx`. The route `/domains/[domain]` renders them. Domain aliases are in `domain-aliases.ts`.

Domains must come from server-resolved manifests, not hardcoded frontend switches.

## Lenses

`.migration-backup/apps/web/lib/lens/lens-config.ts` defines three lenses — `cs`, `bs`, and `os` — that change navigation, visible fields, metrics, and labels for the same components. Lenses are an older UI layer ("v11.0 master lock"); the fixed sidebar and L1 domain views are the current model.

## Projection registry and donor views

`.migration-backup/apps/web/lib/projection-registry` maps projections to views. `view-bindings.ts` binds **donor views** (existing UI implementations being reused) to canonical projections:

- Each binding records a migration decision: **Keep**, **Merge**, or **Adapt**.
- A view without a binding carries a **disposition**: `bind`, `preserve` (the existing surface is better than the donor), `platform-link` (belongs in the Platform), `synthesis` (multi-entity view), or `defer`.
- Synthesis bindings receive only records of allowed entity kinds. Access to evidence is not permission to infer canonical state.

## Agents

`.migration-backup/apps/web/lib/agents/agent-registry.ts` lists:

- **Core agents**: Triage Bot, Silent Twin, Hermes Cognition, Governed Executor, Discovery, Schema AI, Adaptive Autotuner.
- **Domain twins**: 18 domain-specific twins.
- **Subagents** that the core agents call.

The golden rule is "AI proposes, human approves". Agents produce proposals; execution goes through Govern and Hermes after approval. In the Platform, agents are managed under `agents/*` (registry, runtime, executions, schedules, twin, autotuner).

## Workbenches

Workbench configuration is shared through the `workbench-config` and `workbenches` packages in `.migration-backup/packages`. The plan is one Workbench application with domain experiences composed dynamically, not one app per domain. See [Product and roadmap](../product/roadmap.md).
