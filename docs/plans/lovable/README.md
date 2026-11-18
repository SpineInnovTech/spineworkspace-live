# Lovable workbench briefs

Status: **Proposed.** These briefs are the exact initial messages for building the
solution workbenches in Lovable. Plan:
[`2026-11-12-solutions-repo-split-plan.md`](../2026-11-12-solutions-repo-split-plan.md),
section 6A.

## Founder decisions (2026-11-12)

- Build the solution workbenches in Lovable, in the SpineInnovtech Lovable workspace,
  through the Lovable MCP connector.
- Leave the existing **Account Success & TAM** project (`7961e42c-…`) untouched. It
  already covers Account Success and Technical Account Success.
- Build the other **11**: Sales, RevOps, Marketing, Content, Services, Support,
  Product & Engineering, Finance, Human Resources, Legal, Founder & Operations.
- **Template first:** build Sales completely, have the founder review it, then copy it
  for the other ten with one tailoring prompt each.
- Every workbench uses the common One Auth session and the common Gateway. Lovable Cloud
  (Supabase) is never used for sign-in or business data.

## Status

| Workbench | Host | Brief | Lovable project |
| --- | --- | --- | --- |
| Sales (template) | `sales.spineworkspace.com` | [sales.md](sales.md) | Not created. On 2026-11-12, Lovable rejected `create_project` because the workspace is out of credits. |
| RevOps, Marketing, Content, Services, Support, Product & Engineering, Finance, Human Resources, Legal, Founder & Operations | `{solution}.spineworkspace.com` | After the Sales review | — |

## What every brief enforces

1. Sign-in and sign-out link to One Auth. There are no login forms in the app. The
   session is the httpOnly `iw_session` cookie on `.spineworkspace.com`.
2. A server route in the app (`/api/gateway/*`) reads that cookie and forwards it as a
   `Bearer` credential to `gateway.spineworkspace.com`. It handles only an allowlist of
   SDK routes and never forwards a tenant header.
3. A typed client mirrors `@spineworkspace/sdk` method names, so the npm package can
   replace it once it is published.
4. Data is honest: no invented figures, forecasts are labelled as forecasts, and gaps
   stay visible. Sample data appears only on non-`spineworkspace.com` preview hosts, under
   a banner.
5. The Twin proposes and people approve: Work → `twin.propose` → `execution.prepare` →
   approve or reject → `execution.state`.

## Known platform gaps these apps work around

- `@spineworkspace/sdk` is not on npm (404 on 2026-11-12), so the apps carry their own
  thin client until it is published.
- One Auth returns to `/workspace/...` on `app.spineworkspace.com` after sign-in, not to
  the solution host. A return handoff to solution hosts, like `/auth/platform`, is still
  to be built in the platform.
- The 16 solution hosts are still served by `apps/marketing`. The DNS and route move
  happens at cut-over (plan, phase 4).
