# What later decisions supersede in this build-prompt pack

The component build documents and `platform-page-manifest.json` in this folder (edition 2026-11-05, checked
against commit `94e93a1e`) remain the page and operation contracts: actions, owners, failure contracts and
acceptance evidence. Three of their allocations were decided again later. Where they conflict, the later
decision wins. The pack's own files are kept unchanged.

| Pack says | Decided since | Source |
| --- | --- | --- |
| Separate repositories (`spineworkspace-workbench`, `spineworkspace-platform`, `spineworkspace-support-apps`, `spineworkspace-services`) | One canonical monorepo, `SpineInnovTech/spineworkspace-live`, with independently deployable apps | ADR-2026-11-25-01 |
| Platform and other web apps delivered on Vercel (`final-stack.md`) | Web apps build and deploy on Cloudflare; backend services stay on Cloudflare | commit `6b62e1ea` (2026-12-02), `config/deployments/` |
| Five applications | Six applications, adding `apps/agentic-home` for Twin conversations, agents and models | ADR-2026-11-26-05 |
| PL17 AI Models & Model Routing and PL18 Agents & Delegation are Platform pages | They belong to `apps/agentic-home`; the Platform Console links to them | ADR-2026-11-26-05 |
| Platform sign-in for organization owners and admins only | Every organization member reads; owners and admins change; people, money, credentials and compiled configuration stay admin-only | ADR-2026-12-02-01 |

## Names

| In this pack | In the repository |
| --- | --- |
| Platform (customer, PL01–PL42) | `apps/platform`, the **Platform Console**, `platform.spineworkspace.com` |
| Platform Console (internal operations) | `apps/admin`, the **Admin** console, `admin.spineworkspace.com` |
| Twin Workbench | `apps/web` (Human Workbench) and `apps/agentic-home` (Agentic Home) |

The sidebar the Console builds to, and how each PL page maps onto today's routes, is in
`docs/plans/2026-12-02-pure-platform-completion.md`.
