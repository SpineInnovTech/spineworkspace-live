# Final delivery reconciliation — subdomain-based domain Workbenches

Trace: SPINE-UI → SPINE-OPS

Reconciles the 2026-12-02 master prompt ("13 complete domain Workbenches on their own subdomains over one
shared Platform") against measured repository, DNS and Cloudflare state. Measured 2026-12-02; read-only —
no DNS record, Worker, deployment or identity configuration was changed.

## Already true (measured, not assumed)

| Prompt requirement | Measured state |
| --- | --- |
| Canonical model: 13 domain Workbenches, shared surfaces, one Platform | `docs/architecture/product-surface-model.md` records the founder decision; `DOMAIN_APPS` in `packages/workbench-config` is test-enforced at 13 (`domain-apps.test.ts`) |
| "Not 13 copies of the backend" | The 41 `spineworkspace.com` custom domains map to ~15 distinct Workers; no per-domain backend exists |
| Shared frontend framework, not 13 copies | `packages/sdk`, `app-shell`, `design-system`, `workbench-ui`, `workbench-config` exist; domain implementations live as packages |
| Recover existing complete Workbenches | `packages/workbenches/src/` holds 19 recovered domain implementations: `account-success`, `cs`, `technical-account-success`, `sales`, `revops`, `support`, `finance`, `operations`, `ops`, `marketing`, `product`, `engineering`, `knowledge-management`, `business-intelligence`, `campaigns`, `brandstore`, `founder`, `book-of-records` |
| Spine Fabric 28 modules / 9 areas | `apps/spine-fabric/src/lib/modules.ts` declares 28 modules; host itself is still unprovisioned (below) |
| Internal Admin separate | `admin.spineworkspace.com` → `spineworkspace-admin` (production) |
| One Auth, Twin, Gateway, MCP at named hosts | `auth` → gateway, `twin` → twin-orchestrator, `gateway`, `mcp` → mcp-connector, `mcp-gateway` — all live Workers |

## Subdomain reconciliation (Cloudflare custom-domain readback + public DNS)

The proposal's 13 names meet an estate that already uses **different names**, and most existing "domain"
hosts currently serve the marketing Worker as placeholders:

| Domain | Proposed host | Existing host | Serving Worker today | Disposition |
| --- | --- | --- | --- | --- |
| Executive & Strategy | `executive` (no DNS) | `businessops` | marketing (placeholder) | decide name; replace worker |
| Sales & Pipeline | `sales` | `sales` | marketing (placeholder) | keep name; replace worker |
| Revenue Operations | `revops` | `revops` | marketing (placeholder) | keep name; replace worker |
| Customer Success | `account-success` | `cs` | **`cs` → `spineworkspace-account-success` (real app)**; `account-success` → marketing | keep `cs`; do **not** rename `account-success` away from marketing |
| Customer Support | `support` | `support` | marketing (placeholder) | keep name; replace worker |
| Marketing Workbench | `marketing-workbench` (no DNS) | `marketing` | **`marketing` is the public marketing site** — name collision | workbench needs a distinct host |
| Finance & Billing | `finance` | `finance` | marketing (placeholder) | keep name; replace worker |
| Operations & Process | `operations` (no DNS) | `ops` | marketing (placeholder) | adopt `ops` or provision |
| Product & Adoption | `product` (no DNS) | `productengineering` | marketing (placeholder) | adopt or provision |
| Engineering & Delivery | `engineering` (no DNS) | `productengineering` | marketing (placeholder) | adopt or provision |
| People & Talent | `people` (no DNS) | `humanresources` | marketing (placeholder) | adopt or provision |
| Legal & Compliance | `legal` | `legal` | marketing (placeholder) | keep name; replace worker |
| Platform & Administration | `platform` | `platform` | `spineworkspace-platform` (frozen Lovable console, ADR-2026-11-26-02) | reconcile frozen console first |

Shared surfaces: `fabric.spineworkspace.com` resolves publicly but has **no Worker custom domain** — it is
the model's recorded open decision, still open. `govern.spineworkspace.com` (prompt's Governance API host)
does not resolve and has no Worker. 15 additional domain-named hosts (`personal`, `founderops`, `service`,
`content`, `ops`, `onboarding`, …) serve the marketing Worker.

## Founder decisions required before wiring (blockers)

1. **Identity authority contradicts itself.** The master prompt Goal 6 says "Clerk as the canonical
   customer-facing identity authority". The repository's corrected UX Pilot notes and
   ADR-2026-11-03-01 say One Auth runs on Neon Auth/Better Auth with Clerk superseded, while
   `product-surface-model.md` (committed the same day) says "Clerk-backed", and the production Gateway
   still ships both Clerk and Neon Auth variables. Goals 6 and 7 cannot be wired until one authority is
   named and the other's variables are removed on a tested path.
2. **Subdomain naming.** Adopt the estate's existing names (`cs`, `businessops`, `humanresources`,
   `productengineering`, `ops`) or provision the proposal's (`executive`, `people`, `engineering`,
   `operations`, `product`, `marketing-workbench`). Six proposed names have no DNS at all; per the
   prompt's own rule, existing verified destinations are not renamed — but only `cs`, `platform`,
   `admin` and `twin` currently serve their real applications.

## What this does not prove

Structural counts (13 domains, 28 Fabric modules, 121 Console views, 19 workbench packages) are registry
evidence. No domain Workbench has authenticated production acceptance; the completion criteria's
runtime and end-to-end rows are unmet. `cs.spineworkspace.com` → `spineworkspace-account-success` is the
only deployed domain application and the correct Goal 16 acceptance target.

## Next actions (ordered)

1. Founder ruling on identity authority (Clerk vs Neon Auth) — blocks all authenticated journeys.
2. Founder ruling on the subdomain naming table above.
3. Goal 16 acceptance run against `cs.spineworkspace.com` (Account Success first), per the availability
   ladder: authenticated session → actor/tenant → canonical Account context → governed action → provider
   readback → reconciliation → continuity.
4. Provision `fabric.spineworkspace.com` onto the Fabric Worker once its host decision lands.
5. Replace marketing placeholders per domain only after that domain's workbench passes acceptance.

Boundary: readback only — no DNS, Worker, deployment or identity change. No secret value read.
Evidence: Cloudflare `GET /accounts/{account}/workers/domains` (46 custom domains); public DNS
resolution probe; repository registries cited above.
