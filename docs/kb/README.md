# SpineWorkspace Project Knowledge Base

This knowledge base explains how the SpineWorkspace project in this Replit workspace is put together: what each app does, how the apps connect, how to run and ship them, and where the product is heading.

Every article separates what the code does today from what is **planned**. If an article says "planned", the code in this workspace does not implement it yet.

## Start here

1. [Architecture and how the apps connect](architecture/overview.md) — the one-page map of the project.
2. [Developer operations](operations/dev-guide.md) — commands for running, type-checking, building, generating code, and pushing the database.
3. [Gotchas](operations/gotchas.md) — sharp edges that have already cost time.
4. [Glossary](glossary.md) — Spine, Gateway, Workbench, Lens, Customer Zero, IW, L1, projections, and other terms.
5. [Product and roadmap](product/roadmap.md) — what is built and what is planned.

## Apps (artifacts)

Each app in this workspace is an "artifact" with its own preview path.

| App | Preview path | Article |
| --- | --- | --- |
| Spine Workspace (Human and Twin Workbench) | `/` | [Spine Workspace](artifacts/spine-workspace.md) |
| Spine Platform (Platform Console) | `/platform-console/` | [Spine Platform](artifacts/spine-platform.md) |
| API Server | `/api` | [API Server](artifacts/api-server.md) |
| SpineWorkspace Mobile | `/mobile/` | [Mobile app](artifacts/spine-mobile.md) |
| Promo videos (16:9, 9:16, 1:1) | `/spineworkspace-promo/`, `/spineworkspace-promo-vertical/`, `/spineworkspace-promo-square/` | [Promo videos](artifacts/promo-videos.md) |
| Pitch deck | `/pitch-deck/` | [Pitch deck](artifacts/pitch-deck.md) |
| Canvas (mockup sandbox) | `/__mockup` | [Canvas and mockup sandbox](artifacts/mockup-sandbox.md) |

## Architecture (cross-cutting)

- [Architecture and how the apps connect](architecture/overview.md)
- [Shared libraries: api-spec, api-client-react, api-zod, db](architecture/shared-libs.md)
- [Data model and database workflow](architecture/data-model.md)
- [Authentication](architecture/auth.md)
- [Gateway, connectors, and integrations](architecture/gateway-and-integrations.md)
- [Push alerts and approvals](architecture/push-alerts-and-approvals.md)
- [Domain views, workbenches, agents, and the projection registry](architecture/domain-views-and-agents.md)
- [Design system and screen-reference rules](architecture/design-system.md)

## Operations

- [Developer operations](operations/dev-guide.md)
- [Publishing](operations/publishing.md)
- [Gotchas](operations/gotchas.md)

## Product

- [Product and roadmap](product/roadmap.md)
- [Glossary](glossary.md)

## Keeping this knowledge base accurate

- Cite real paths in backticks so they can be checked automatically.
- When you change an app's routes, commands, or ports, update its article in the same change.
- Mark anything that is not implemented as **planned**.
