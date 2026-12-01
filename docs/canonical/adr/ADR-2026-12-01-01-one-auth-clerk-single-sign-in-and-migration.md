# ADR-2026-12-01-01: One Auth is Clerk — single sign-in and Neon Auth retirement (migration)

**Status:** Accepted (founder direction, 2026-12-01)
**Date:** 2026-12-01
**Decider:** Founder (Spine / product)

**Supersedes (sign-in authority only):**

- [ADR-2026-11-27-01](ADR-2026-11-27-01-neon-auth-and-one-tenant-setting.md) — decision 1 (*Neon Auth is the canonical sign-in*)
- [ADR-2026-11-03-01](ADR-2026-11-03-01-neon-auth-is-product-login.md) — decision 1 (*Neon Auth is the product login authority*)

**Retains (unchanged):**

- [ADR-2026-11-27-01](ADR-2026-11-27-01-neon-auth-and-one-tenant-setting.md) — decision 2 (`app.tenant_id` as the one Postgres tenant setting via `spine.current_tenant_id()`)
- [ADR-2026-11-03-01](ADR-2026-11-03-01-neon-auth-is-product-login.md) — decision 2 (*Descope remains host-credential scope only* until re-issued as gateway-native service tokens)

**Related:** ADR-2026-11-20-01 (Platform Console administrator sign-in), ADR-2026-11-02-01 (onboarding — no email-domain tenancy), `skills/spine-network/SKILL.md`, `docs/frontend-estate/`, Make prompt **frontend-estate v6** (external to this repo)

## Context

1. **Four sign-in directions in ~10 weeks** (Descope → Neon Auth → Clerk code → Neon Auth again → Clerk). Without a single superseding ADR, implementation and estate docs will keep flipping.

2. **ADR-2026-11-27-01 is in force today** and names Neon Auth as canonical for people and AI-host consent. Estate documentation that cites only ADR-2026-11-03-01 or ADR-2026-11-20-01 is stale relative to that decision.

3. **Founder direction (2026-12-01):** *One Auth* is the product name for the single sign-in authority; **Clerk** (`clerk.spineworkspace.com`, OAuth authorization server `auth.spineworkspace.com`) is the implementation. This is a **migration**, not a documentation tweak. Running Clerk UI while Neon continues to issue sessions elsewhere would create two identity stores and duplicate accounts — forbidden by onboarding / membership design.

4. **Production Clerk instance state (observed 2026-12-01):** email code and password only; Google, Microsoft, GitHub, SSO, MFA, and passkeys off; Organizations on with automatic creation and email-domain suggestions — conflicting with gateway `app.tenant_id` and onboarding rules; Clerk branding still visible.

5. **Gateway risk:** `clerk-auth.ts` previously listed third-party Lovable preview origins in the default authorized-party list, so Clerk session tokens minted for those hosts could be accepted by production Gateway. Only Spine-owned hosts may appear in the production default list; external workbench hosts use explicit env allowlists in non-production only.

6. **Downstream bindings:** Customer Zero memberships and operator roles are keyed to Neon user IDs today; AI-host consent paths expect Neon Auth sessions until migrated.

7. **Make / Figma:** Prompt **v6** builds One Auth UI against Clerk for the six-app estate, **does not remove Neon paths yet**, and shows only sign-in methods Clerk production actually enables.

## Decision

### 1. Target state — one sign-in authority

1. **Clerk is the sole sign-in authority** for:
   - people (browser sessions across `*.spineworkspace.com` product hosts), and
   - **AI-host consent** (MCP / host-first journeys), once migrated.
2. **One Auth** names the product surface (`apps/one-auth`, `auth.spineworkspace.com`) that hosts Clerk components and pairing entry; it is not a second identity store.
3. **Neon Auth** enters **retirement**: no new product features may depend on Neon-issued end-user sessions after migration completes. A concrete **retirement date** is set in the migration plan below (default: **90 days from first Customer Zero membership cutover**, unless founder moves it in a follow-up ADR).

### 2. Transition state — dual path allowed, single user identity not

1. During migration, **Neon verification code may remain** in Gateway for existing sessions and host consent until cutover steps are proven.
2. **Do not** present Clerk and Neon as parallel *product* login choices on the same host. New UI (Make v6, `apps/one-auth`) uses **Clerk only**.
3. **Membership and operator data** must be **re-keyed or linked** to Clerk `userId` before Neon session paths are disabled for that cohort (starting with Customer Zero).

### 3. Tenancy — gateway wins over Clerk Organizations

1. **Tenant membership and `app.tenant_id`** remain authoritative in the Platform / Gateway — not Clerk Organizations auto-created from email domain.
2. **Clerk Organizations** must be **disabled or neutered** (no auto-create, no domain matching, no forced org picker) so they do not compete with gateway tenancy. Clerk `org_id` must not become `tenantId` in production principal mapping except where explicitly mapped through gateway membership tables (migration work item).
3. **Clerk instance configuration** (founder-approved changes only): enable providers shown in design when ready; enable MFA and passkeys per security policy; add logo and legal-consent step; align branding to SpineWorkspace.

### 4. Gateway — authorized parties

1. **Production default** `DEFAULT_CLERK_AUTHORIZED_PARTIES` contains **only** `https://` origins on Spine InnovTech–controlled product hosts (`*.spineworkspace.com` and documented aliases in `config/`).
2. **External / Lovable / preview** origins are allowed **only** via explicit `CLERK_AUTHORIZED_PARTIES` (or equivalent) env configuration in **non-production** profiles, never in the committed production default.

### 5. Documentation and skills

1. This ADR is the **sign-in supersession record** for Nov–Dec 2026. Update conflicting lines in `44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md`, implementation matrix, and estate docs in follow-up PRs — do not contradict this ADR.
2. `skills/spine-network/SKILL.md` is **aligned** with this ADR (Clerk as One Auth). Where ADR-2026-11-27-01 text disagrees, **this ADR wins**.

## Migration plan (ordered)

| Step | Work | Proof required |
| --- | --- | --- |
| M1 | **This ADR accepted**; estate docs reference migration not “wording only” | ADR + gap register |
| M2 | **Clerk Dashboard** changes (dry-run documented; apply only after founder approval) | Checklist + screenshots in `docs/evidence/` |
| M3 | **Membership cutover:** map Neon user → Clerk user by **verified email** with explicit user confirmation; Customer Zero first | Gateway membership readback; no `tenant required` for migrated users |
| M4 | **Operator roles:** move Admin `operator_*` off Neon Auth user table to Clerk private metadata or platform table; wire `operator-auth` | Admin operator surface accepts migrated principal |
| M5 | **AI-host consent:** rewire MCP consent to Clerk session requirement | Host-first journey smoke |
| M6 | **Remove Neon product sign-in** paths; deprecate Neon JWT verification for people | CI + live acceptance on `auth.` |
| M7 | **Neon Auth retirement date** reached; delete or gate dead code | Audit in `17-` gap register |

**Make v6 (parallel, non-destructive):** build One Auth Clerk UI; do not delete Neon paths in canonical repo until M6.

## Consequences

- ADR-2026-11-20-01 Platform Console sign-in must be **reinterpreted**: identity verification targets **Clerk / One Auth**, not Neon Auth UI, when Console `/login` is retired to `auth.` (Console session cookie rules unchanged).
- Estate **P2** (`apps/one-auth`) is a **Clerk host app**, blocked on M2–M3 for production truth, not blocked on Make UI prototypes.
- **Clerk connector / Dashboard changes** are founder-gated; agents document dry runs, never apply silently.
- Register item **G-28** and identity rows in `17-` gap register move to **“migration in progress”**.

## Not decided here

- Exact Clerk Dashboard API automation (manual vs connector) — operational choice.
- Whether any Neon Auth subsystem remains for **non-session** infrastructure after M7 — requires evidence if proposed.

## Verification

- Gateway unit tests: unauthorized `azp` rejected; default parties exclude non-Spine hosts.
- Post-M3: Customer Zero user signs in via Clerk and resolves existing tenant membership.
- Evidence path: `docs/evidence/2026-12-01/one-auth-clerk-migration/`