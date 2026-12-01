# OPEN decisions (O1–O6)

**Do not resolve in port PRs** — flag for founder.

| ID | Topic | Flag |
|---|---|---|
| **O1** | Department subdomains vs `/solutions/*` | Build `/solutions/*`; keep existing subdomain routes until confirmed |
| **O2** | Identity provider for the six-app estate | **Decided:** [ADR-2026-12-01-01](../canonical/adr/ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md) — Clerk / One Auth migration (M1–M7). Clerk Dashboard config changes require founder approval (dry run first). |
| **O3** | Frontend Beacon pairing package placement | SDK vs new package — undecided |
| **O4** | Gateway control-console admits tenant owner/admin vs `operator-auth` | Backend question; Admin uses `operator-auth` regardless |
| **O5** | `admin.` and `docs.` hostnames | Confirm in wrangler / DNS |
| **O6** | Pricing / metering model | Billing UI stays `unavailable` |
| **O8** | Sign-in **screens** in `apps/web` ([ADR-2026-11-26-01](../canonical/adr/ADR-2026-11-26-01-consolidation-and-final-state.md)) vs **One Auth** deployable on `auth.` ([ADR-2026-12-01-01](../canonical/adr/ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md)) | Publish boundary for auth is locked in [ADR-2026-12-02-01](../canonical/adr/ADR-2026-12-02-01-estate-unified-frontend-deployable.md); carve-out routing still open |