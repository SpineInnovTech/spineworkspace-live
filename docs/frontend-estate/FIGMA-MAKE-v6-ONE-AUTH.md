# Figma Make — frontend estate prompt v6 (One Auth / Clerk)

**Authority:** Founder-authored prompt (external to this repo): `figma-make-prompt-frontend-estate.md` **v6**.

**Canonical ADR:** [ADR-2026-12-01-01](../canonical/adr/ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md)

## Make instructions (v6 summary)

1. Build **One Auth** UI against **Clerk** for the six-app estate (`apps/one-auth` target in export map).
2. **Do not remove** Neon Auth paths in the canonical repo during Make-only work — migration is ordered in the ADR (M1–M7).
3. **Show only sign-in methods enabled in Clerk production** as of the audit (2026-12-01): email code and password only — do not render Google / Microsoft / GitHub until Dashboard enables them.
4. Do not imply Clerk Organizations are tenancy; gateway `app.tenant_id` / membership remains authoritative.

## Repo agent duties

- Record Make bundle version + `SOURCE-PARITY.md` when v6 output is published.
- Block claiming “production-ready auth” until M2–M3 (Dashboard + membership cutover) are proven.
- Gateway default authorized parties must not include third-party preview hosts (see ADR §4).