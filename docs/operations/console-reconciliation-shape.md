# Platform Console reconciliation — measured shape (P5)

ADR-2026-12-05-01 makes `apps/platform` canonical and the Lovable console (`NirmalPrinceJ/archive-to-app-bridge-85`) transitional. This
records what reconciling them actually involves, measured rather than assumed.

**Method, and its limit:** route names were derived from the Lovable console's TanStack file routes (`src/routes/*.tsx`, dot-separated
segments) and from `apps/platform/app/**/page.tsx` (route groups stripped, `[param]` → `*`). The two naming schemes do not map one-to-one, so
the numbers below are **section-level indications**, not a screen-by-screen diff. Anything acted on should be re-derived per route.

## The shape

| | Count |
| --- | --- |
| Lovable console route files | 136 |
| `apps/platform` pages | 157 |
| Sections present in **both** | 4 |
| Sections only in the Lovable console | 17 |
| Sections only in `apps/platform` | 43 |

A four-section overlap means this is not a port. The two consoles are different information architectures that happen to share a hostname.

## Sections only in the Lovable console

`/` · `account-success` · `admin_` · `agentic-home` · `app` · `audience` · `console` · `docs` · `lovable` · `marketing` · `pricing` ·
`problem` · `reset-password` · `tam` · `technical` · `twin`

Several of these are **not Platform Console functions at all** and should not be reconciled into it:

| Section | Reading |
| --- | --- |
| `marketing`, `pricing`, `problem`, `audience` | public marketing surfaces — `apps/marketing` owns these |
| `docs` | `apps/docs` owns this |
| `twin` | AI Workbench surface — `apps/agentic-home` |
| `app`, `account-success`, `tam` | Human/domain Workbench entry points — external repositories |
| `lovable` | development scaffolding, not a product surface |
| `reset-password` | identity — Gateway owns it |
| `console`, `admin_`, `technical` | plausibly Platform Console |

That leaves **three or four sections** with a genuine reconciliation claim, against 43 platform sections that already exist. The bulk of the
Lovable console is either another application's surface or transitional scaffolding.

## What this means for P5

1. **Do not bulk-migrate.** Most of the divergence is ownership, not missing functionality.
2. **Establish parity per screen, not per repository.** For each of `console`, `admin_`, `technical`, decide: already covered by a platform
   section, genuinely missing, or obsolete.
3. **Production hostname transfer stays gated** on that parity list plus the acceptance gates in the ADR. `platform.spineworkspace.com`
   currently serves the Lovable build; switching it while 43 platform sections are unverified against real Gateway contracts would present a
   console nobody has exercised.
4. **The bigger risk is the reverse.** `apps/platform` has 157 pages and the route-security matrix shows many Gateway routes absent or
   delegated. Reconciling the console is cheap compared to making its screens truthful about what the Platform can actually do.

## Not established

No screen was compared by content, only by route name. No Lovable feature was verified as working or as valuable. No decision is made here
about which sections survive; that requires looking at each screen.
