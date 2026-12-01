# OPEN decisions (O1–O6)

**Do not resolve in port PRs** — flag for founder.

| ID | Topic | Flag |
|---|---|---|
| **O1** | Department subdomains vs `/solutions/*` | Build `/solutions/*`; keep existing subdomain routes until confirmed |
| **O2** | Identity provider for the six-app estate | **Founder (2026-12-01): One Auth is Clerk** — product name *One Auth*; hosted Clerk (`clerk.spineworkspace.com`) and OAuth AS (`auth.spineworkspace.com`) per `skills/spine-network/SKILL.md`. Port Clerk session paths only; Descope/host legacy cookies stay in gap register (G-LEGACY-ID). Reconcile text in ADR-2026-11-03-01 / ADR-2026-11-27-01 separately if they still say Neon-only product login. |
| **O3** | Frontend Beacon pairing package placement | SDK vs new package — undecided |
| **O4** | Gateway control-console admits tenant owner/admin vs `operator-auth` | Backend question; Admin uses `operator-auth` regardless |
| **O5** | `admin.` and `docs.` hostnames | Confirm in wrangler / DNS |
| **O6** | Pricing / metering model | Billing UI stays `unavailable` |