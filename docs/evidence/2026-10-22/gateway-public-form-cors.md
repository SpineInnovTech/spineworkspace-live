# Gateway public-form CORS — route-scoped, credential-less

**Date:** 2026-10-22
**Trace:** SPINE-SEC · SPINE-OPS
**Blast radius:** L3 (CORS policy change)
**Branch:** `fix/gateway-public-form-cors`
**PR:** https://github.com/SpineInnovTech/spineworkspace-live/pull/661 (into `dev`)

## What changed and why

The marketing website's contact and newsletter forms (PR #656) POST to the
gateway's existing public contact pipeline
(`POST /api/v1/public/contact`, `POST /api/v1/public/newsletter` →
`routeSupportRequest` → admin service). Before this change the gateway's only
CORS allowlist was `ALLOWED_ORIGINS` (app origins, credentialed, every route),
which did **not** include the website hosts `https://spineworkspace.com` /
`https://www.spineworkspace.com` — so a browser on the website could not read
the gateway's response, and the form could not confirm submission.

The user approved exactly the narrow option on 2026-10-22 19:06 — **"Open it
narrowly, forms only"**. This change opens that and nothing more:

- A new route-scoped var **`PUBLIC_FORM_ORIGINS`**, separate from
  `ALLOWED_ORIGINS` and never merged into it.
- On **only** the two public form routes, and **only** for an exact-match
  website origin, the gateway returns a **credential-less** CORS grant
  (no `Access-Control-Allow-Credentials`).
- Every other route gives a website origin no CORS allowance. App origins keep
  today's credentialed behaviour on every route. Auth is untouched. The
  forwarding to the admin service is unchanged; `services/admin` was not
  touched.

The website's real production hosts were confirmed (read-only) from
`apps/marketing/wrangler.jsonc` `env.prod.routes`: `spineworkspace.com` and
`www.spineworkspace.com` (apex + www only). `env.test` is
`marketing-site.test.spineworkspace.com`.

## CORS behaviour table

| Origin | Route | Method | `Access-Control-Allow-Origin` | `Allow-Credentials` | Notes |
|---|---|---|---|---|---|
| `https://spineworkspace.com` (PUBLIC_FORM_ORIGINS) | `/api/v1/public/contact` | POST | reflected | **absent** | `Vary: Origin` |
| `https://www.spineworkspace.com` | `/api/v1/public/newsletter` | POST | reflected | **absent** | `Vary: Origin` |
| website origin | both form routes | OPTIONS | reflected | **absent** | `Allow-Methods: POST, OPTIONS`; `Allow-Headers: Content-Type`; `Max-Age: 600` |
| website origin | any non-form route (e.g. `/api/v1/connector/list`) | any | **absent** | absent | no allowance |
| app origin `https://app.spineworkspace.com` (ALLOWED_ORIGINS) | form route | POST | reflected | **true** | unchanged behaviour |
| unknown / near-miss (`http://spineworkspace.com`, `https://evil-spineworkspace.com`, `https://spineworkspace.com.evil.com`) | form route | POST | **absent** | absent | exact-match only; the route itself still returns 200 to non-browser clients |

Exact-match is enforced by `resolveCorsOrigin` (trailing slash normalised, no
substring/suffix matching), so scheme, prefix and suffix lookalikes never match.

## Configured values (`services/gateway/wrangler.toml`)

| Env | `PUBLIC_FORM_ORIGINS` |
|---|---|
| prod (`[env.prod.vars]`) | `https://spineworkspace.com,https://www.spineworkspace.com` |
| test (`[env.test.vars]`) | `http://localhost:3000` (local dev only) |
| local (`[vars]`) | `http://localhost:3000` |

No localhost origin is in the prod value. Per the founder directive of
2026-10-22 ("use the live gateway URL, not test"), **no test-lane website host**
(e.g. `marketing-site.test.spineworkspace.com`) is listed in any env.
`ALLOWED_ORIGINS` was not changed in any env.

## Files changed

- `services/gateway/src/cors-policy.ts` — new helpers `PUBLIC_FORM_PATHS`,
  `isPublicFormPath`, `resolvePublicFormOrigin`, `applyPublicFormCors`,
  `publicFormPreflight` (credential-less).
- `services/gateway/src/index.ts` — `PUBLIC_FORM_ORIGINS` added to the `Env`
  interface; public-form OPTIONS preflight intercepted before the generic
  credentialed preflight; public-form POST handler branches app-origin
  (credentialed, unchanged) vs website-origin (credential-less).
- `services/gateway/wrangler.toml` — `PUBLIC_FORM_ORIGINS` for local/test/prod.
- `services/gateway/src/cors-public-form.test.ts` — new unit tests (path
  scoping, exact-match matrix incl. near-misses, credential-less grant,
  preflight shape).
- `services/gateway/src/gateway.test.ts` — new integration tests (a–e below).
- `docs/CHANGELOG.md` — entry.

## Tests (real results)

Command: `node ../../node_modules/vitest/vitest.mjs run src/cors-public-form.test.ts src/gateway.test.ts` (run from `services/gateway`).

```
Test Files  2 passed (2)
     Tests  116 passed (116)
```

14 of those are new and cover the required matrix:

- **(a)** website origin, POST and OPTIONS on **both** form routes → allow-origin
  set, **no** Allow-Credentials.
- **(b)** website origin on a non-form route (`/api/v1/connector/list` OPTIONS) →
  **no** allow-origin.
- **(c)** app origin (`https://app.spineworkspace.com`) on a form route → allow-origin
  set and **credentials still true** (unchanged).
- **(d)** unknown origin on a form route → **nothing**.
- **(e)** near-miss origins `http://spineworkspace.com`,
  `https://evil-spineworkspace.com`, `https://spineworkspace.com.evil.com` →
  **rejected** (no allow-origin), both at the unit level and end-to-end.

Other gates:

```
tsc --noEmit (services/gateway)              — clean (0 errors)
node scripts/check-architecture-boundaries.mjs — all pass
git diff --check                              — clean
```

The existing gateway suite (102 tests) stayed green, including the existing
public-contact and CORS tests, so app-origin and auth behaviour is unchanged.

## Rollout

- Deploy the **gateway** before or together with the website. The website
  (PR #656) already fails honestly if the gateway call fails, so a gateway that
  ships first is safe; a website that ships first simply keeps showing the
  honest failure path until the gateway follows.
- No deploy was performed by this change; the prod `PUBLIC_FORM_ORIGINS`
  value takes effect only on the next gateway deploy.

### Live gateway not reachable today — no live preflight possible

Checked read-only on 2026-10-22 ~19:15:

- The live gateway custom domain `gateway.spineworkspace.com` has **no public
  DNS record**.
- Its workers.dev address `spineworkspace-gateway.connect-a1b.workers.dev`
  returns **Cloudflare error 1042** (workers.dev disabled for prod).

So a live CORS preflight against the production gateway is **not possible until
the live gateway is deployed and reachable**. This change is therefore proven at
the code and config level (unit + integration tests below); its live effect is
observable only after the live gateway is deployed. Per the founder directive,
the test gateway (`gateway-test.connect-a1b.workers.dev`) was **not** used for
probes or documentation.

## Rollback

- Revert this PR, **or**
- Set `PUBLIC_FORM_ORIGINS` to empty in the affected env. With it empty the
  public-form grant is disabled: website origins get no CORS allowance and the
  routes return to their prior behaviour. App origins, auth and the admin
  forwarding are unaffected either way.

## Risks

1. **No rate limit or bot check specific to the public form routes.** The
   routes already have the gateway's IP edge throttle (100 req/min per IP), but
   no form-specific rate limit or bot/captcha check. These routes were already
   reachable by non-browser clients before this change, so adding a CORS grant
   for the website does **not** widen that exposure — a browser was never the
   only way to reach them. Not built here per scope; recorded for follow-up.
2. **Prod `ALLOWED_ORIGINS` still lists localhost origins**
   (`http://localhost:3099`, `:5173`, `:8786`). Observed, out of scope for this
   task, **left unchanged**.

## Boundary

Git records intent and the proofs above. It does not record deployed-system
behaviour: the live gateway's CORS on these routes is only observable after a
gateway deploy, which this change did not perform.
