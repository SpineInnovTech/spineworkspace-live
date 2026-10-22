# Marketing forms → existing contact inbox (batch 5 · Task 6)

**Date:** 2026-10-22
**Scope:** `apps/marketing` only (+ `docs/`). No `services/*`, no `apps/web`.
**Branch:** `feat/marketing-content-master-refined` · **PR:** #656 → `dev` (updated, not new)
**Content source:** *SpineWorkspace Product Website Content Master — Refined (22 Oct 2026)*, §§23–25, §26.G.

## What changed

The `/get-started` (evaluation) and `/contact` forms now submit to the **existing
public contact endpoint** — the same endpoint the corporate site
(`spinemarketing/components/lead-form.tsx`) uses. No new backend, no email
provider, no invented address. The endpoint is **wired for real**; a network /
CORS failure degrades to an honest fallback so deploy order cannot break the form.

- **`apps/marketing/lib/inquiry-submit.ts`** (new) — pure, testable submit core:
  endpoint resolution, field mapping to the handler contract, response
  interpretation, the master's §25 copy, and `presentResult()` — the UI
  presentation mapper (success / honest_fallback / error / silent). The POST is
  **credential-free** (`credentials: "omit"`, only `Content-Type: application/json`)
  so it matches the narrow, no-credentials CORS allow.
- **`apps/marketing/components/inquiry-form.tsx`** — calls `submitInquiry` then
  `presentResult`: a `sending` state; success **only** on an accepted 2xx (then
  `router.push("/thank-you")`); the master's §25 **error copy** on a REAL
  4xx/5xx/429 (and client validation) with the visitor's input kept; the **honest
  fallback** (today's notice **plus** the company-contact pointer, input kept) on
  a network / CORS failure (`fetch` rejects, no response) OR an unconfigured
  endpoint; a hidden honeypot; and a no-double-submit guard. §26.G query
  preselection (`?workflow=`/`?topic=`) preserved. Accessible labels and a
  `role=status` / `aria-live=polite` region kept.
- **`apps/marketing/lib/inquiry-submit.test.ts`** (new) — 23 unit + contract tests
  (incl. the network/CORS fallback and the full `presentResult` mapping).
- **`apps/marketing/next.config.mjs`** — sets `NEXT_PUBLIC_CONTACT_FORM_ACTION`
  at build (the production value, default
  `https://gateway.spineworkspace.com/api/v1/public/contact`, overridable by an
  explicit env or derived from `GATEWAY_URL`). Verified **inlined** into the
  client bundle by `next build`.
- **`apps/marketing/wrangler.jsonc`** — documents the public, build-time
  `NEXT_PUBLIC_CONTACT_FORM_ACTION` and records the gateway-CORS blocker below.

### Why the honest fallback covers the CORS gap (deploy order cannot break it)

To a browser, a CORS block rejects `fetch` with a `TypeError` — exactly like a
network outage — and **no `Response` is ever seen**. `submitInquiry` returns
`kind: "network"`, which `presentResult` maps to `honest_fallback`: the visitor
sees the honest "not available right now" notice and the Spine InnovTech contact
pointer, with their input kept — never a fake success, and never a dead "try
again" for something that cannot yet succeed. So the endpoint can ship enabled
now; before the gateway CORS change lands, visitors get the honest pointer; after
it lands, the same code path succeeds and routes to `/thank-you`. No second
deploy of the marketing app is required to flip it on.

## Endpoint chain

```
form (inquiry-form.tsx → lib/inquiry-submit.ts)
  → POST {NEXT_PUBLIC_CONTACT_FORM_ACTION}            (e.g. https://gateway.spineworkspace.com/api/v1/public/contact)
  → gateway  services/gateway/src/index.ts            POST /api/v1/public/contact
             routeSupportRequest() rewrites path       (index.ts:494-519) → /v1/public/contact
             CORS via resolveCorsOrigin(ALLOWED_ORIGINS) (index.ts:2181-2190; cors-policy.ts:12)
  → admin    services/admin/src/index.ts               contactSubmissionHandler (index.ts:1211-1319)
             on POST /v1/public/contact (index.ts:1321)
  → store    INSERT INTO contact_submissions (Neon)    + createZendeskTicketIfConfigured() when ZENDESK_* set
  → read     GET /v1/contact-submissions → apps/web Admin view
             (apps/web/components/l1/service/fabric-admin-view.tsx via apps/web/lib/api-client.ts)
```

## Field mapping (handler contract: `services/admin/src/index.ts:1211-1319`, verified)

Handler **requires** `name`, `email` (valid), `message`; **reads** `company`,
`request_kind`|`type`, `source_surface`, `priority`, `metadata`; **ignores**
unknown body keys; **validates BEFORE any write**.

| Form field (master §23/§24) | Payload key | Notes |
| --- | --- | --- |
| Your name | `name` | required |
| Work email / Email address | `email` | required, validated client + server |
| Company or organization | `company` | omitted when blank (contact variant optional) |
| Goal (eval) / Your question (contact) | `message` | required; preselection + role + env prepended as readable lines |
| Workflow (eval) / Topic (contact) | `metadata.workflow` / `metadata.topic` **and** in `message` | never dropped silently |
| Your role or responsibility (eval) | `metadata.responsibility` **and** in `message` | — |
| Tools or environments (eval) | `metadata.environment` **and** in `message` | — |
| — | `request_kind` | `product_evaluation` (eval) / `general_contact` (contact) |
| — | `source_surface` | `marketing_get_started` / `marketing_contact` |
| (hidden honeypot `company_website`) | — | not sent; filled → client blocks the submit entirely |

Extra visitor input the handler has no column for is preserved in **both** the
human-readable `message` and structured `metadata` — nothing typed is dropped.

## /security "report a concern"

Already wired correctly, no change needed:
`apps/marketing/components/pages/security-page.tsx:100` links
`Report a concern` → `/contact?topic=security-report`, which the form maps to the
"Security report" topic (`inquiry-form.tsx` `TOPIC_FROM_QUERY["security-report"]`).
Same endpoint, clear topic, no invented security address.

## Probe results (NO data written)

- **Endpoint host policy:** the forms use the **live** gateway only —
  `https://gateway.spineworkspace.com/api/v1/public/contact`. The test gateway
  (`gateway-test.connect-a1b.workers.dev`) and any `*.test` host are **never**
  used for the forms, in config, docs or probes.
- **Live-gateway reachability (checked read-only, 2026-10-22 19:15):**
  - `gateway.spineworkspace.com` has **no public DNS record** (confirmed against
    both `1.1.1.1` and `8.8.8.8`).
  - The prod `workers.dev` address `spineworkspace-gateway.connect-a1b.workers.dev`
    returns **Cloudflare error 1042** (`workers.dev` is off for prod).
  - **Only the test gateway answers today** — and it is deliberately not used.
  - So until the live gateway is reachable in DNS **and** the narrow CORS fix
    (branch `fix/gateway-public-form-cors`) is deployed, the form shows the honest
    fallback. **No code change is needed to switch on later** — the inlined live
    URL and the credential-free fetch are already correct.
- **CORS preflight against production gateway:** could **not** be run — from this
  host `gateway.spineworkspace.com`, `app.spineworkspace.com` and
  `api.spineworkspace.com` resolve **NXDOMAIN** (curl `http=000`). Only the
  marketing apex `spineworkspace.com` resolves (`http=200`). The production
  gateway host is not reachable from the build host, so no live preflight or
  invalid-payload POST was performed. **No real-looking submission was ever
  POSTed to production.**
- **CORS allowlist (authoritative, from code):** production `ALLOWED_ORIGINS`
  (`services/gateway/wrangler.toml` `[env.prod]`, line 587) =
  `app.spineworkspace.com, app.spineworkspace.com, preview.spineworkspace.com,
  gateway.spineworkspace.com, localhost:3099/5173/8786`. It does **not** include
  `https://spineworkspace.com` or `https://www.spineworkspace.com`.
  `resolveCorsOrigin` (`cors-policy.ts:12`) returns `""` for any origin not on the
  list, so a browser POST from the marketing apex is CORS-blocked today.

## Test results

- **Unit + contract (mocked fetch):** `apps/marketing/lib/inquiry-submit.test.ts`
  — **23/23** pass. Covers: 2xx → `{ok,id}` (→ /thank-you); unreadable 2xx body →
  ok, id null; 400 → rejected (submission-failure copy), no success; 429 →
  rate-limit copy; 500 → server-failure copy; `fetch` throws → network
  (connection-failure copy); filled honeypot → sends nothing; missing endpoint →
  unconfigured, sends nothing; invalid input → validation error, sends nothing.
  Plus a contract test asserting every payload key is a subset of what the
  handler reads (citing `services/admin/src/index.ts:1211-1319`), a
  **network/CORS fallback** test (a CORS-blocked preflight rejects `fetch` with a
  `TypeError` → `kind: "network"` → `presentResult` → `honest_fallback`), and the
  full **`presentResult` mapping** (success→thank-you, network+unconfigured→
  honest_fallback, real 4xx/5xx/429+validation→error copy, honeypot→silent).
- **Full marketing suite:** `pnpm test` → **105/105** pass (12 files).
- **Typecheck:** `pnpm typecheck` (`tsc --noEmit`) → clean, exit 0.
- **Route probe:** dev server (`next dev --webpack`) with `Host: spineworkspace.com`
  — all **28** static routes return **200**, including `/get-started`, `/contact`,
  `/thank-you`.
- **Production build:** `pnpm build` (`next build --webpack`) → clean; all 33 app
  entries compile; `/get-started`, `/contact`, `/thank-you` static-prerendered.
  The endpoint `https://gateway.spineworkspace.com/api/v1/public/contact` is
  confirmed **inlined** into a client chunk under `.next/static/chunks/`.
- **Runtime submit behaviour (Playwright, installed Chrome, mocked endpoint on
  `127.0.0.1`):**
  - 2xx → navigates to `/thank-you`.
  - **Real 500** → stays on page, input kept (`name="Dana Reviewer"`), error copy
    "Your request could not be sent. Please try again."
  - **`fetch` aborted (CORS/network)** → stays on page, input kept, the honest
    fallback notice renders with the company-contact pointer
    (`a href` → `…/contact`). This is the state a visitor sees today until the
    gateway CORS change lands.
  Note: screenshots were taken via `127.0.0.1` because the `--host-resolver-rules`
  MAP breaks dev-mode HMR/hydration (WebSocket handshake fails), leaving the client
  inert and falling back to a native GET; that is a dev-tooling artifact of
  host-mapping, **not** a form defect — on `127.0.0.1` and in the production build
  hydration and `preventDefault` work correctly.
- **Screenshots (1440 + 390):** `docs/evidence/2026-10-22/forms-screenshots/`
  `get-started-sending-{1440,390}.png` ("Sending your request…"),
  `get-started-error-{1440,390}.png` (real 5xx: input kept + master error copy),
  and `get-started-fallback-{1440,390}.png` (network/CORS: input kept + honest
  notice + company-contact pointer).
- `git diff --check` clean; first-line scan of changed `.ts/.tsx` clean.

## Going live — the chosen fix (one gateway deploy away)

The website side is complete, the endpoint is wired and inlined, and the fetch is
**credential-free** (`credentials: "omit"`, only `Content-Type: application/json`)
so it fits a narrow, no-credentials CORS allow. One change remains, and it is
**not in this PR** (it touches `services/*`, out of this worker's scope):

**The user chose the narrow fix.** Another worker (Task 7, branch
**`fix/gateway-public-form-cors`**) is adding a **route-scoped** allow for
`https://spineworkspace.com` and `https://www.spineworkspace.com` on **only**
`/api/v1/public/contact` and `/api/v1/public/newsletter`, **without credentials**.
This gives the apex origins no access to any authenticated gateway surface.

Today, prod `ALLOWED_ORIGINS` (`services/gateway/wrangler.toml:587`, `[env.prod]`)
still omits the marketing apex, so a browser POST is CORS-blocked and the form
shows the honest fallback by design. In addition, the **live gateway is not yet
reachable**: `gateway.spineworkspace.com` has no public DNS record (checked
2026-10-22 19:15 against `1.1.1.1` and `8.8.8.8`), and the prod `workers.dev`
address `spineworkspace-gateway.connect-a1b.workers.dev` returns Cloudflare error
1042 (`workers.dev` off for prod); only the test gateway answers today, and the
test gateway is deliberately not used for the forms.

**The forms go live once BOTH hold:** the live gateway
`https://gateway.spineworkspace.com` is reachable in DNS, **and** the
`fix/gateway-public-form-cors` gateway PR (the narrow, no-credentials allow) is
deployed. **No marketing redeploy is needed** — the same client code path that
shows the fallback today will reach a 2xx and route to `/thank-you` once both are
in place. The inlined live URL and the credential-free fetch are already correct.

The earlier "global vs scoped" options are now resolved in favour of the scoped
allow; this worker made no `services/*` change and never points the form at a
test host.

## Risks

- **No rate limit / bot check on the public endpoint.** The gateway path for
  `/api/v1/public/contact` has no rate limiter or bot gate in code. Mitigation
  shipped without credentials: a hidden honeypot (`company_website`) that blocks
  the submit client-side, and a no-double-submit guard. Turnstile was **not**
  added (it needs keys — outside this no-credential scope). **Gap:** an automated
  client can still POST directly to the endpoint; a server-side rate limit / bot
  check remains needed and is unowned here.
- **Who watches the inbox.** Submissions land in `contact_submissions` (Neon) and
  are read in the apps/web Service → Admin view (`GET /v1/contact-submissions`).
  A Zendesk ticket is opened **only** when `ZENDESK_SUBDOMAIN`, `ZENDESK_EMAIL`
  and `ZENDESK_API_TOKEN` are configured on the admin service (config names only —
  values not inspected); otherwise `external_status` is recorded as
  `pending_config` and the row still stores. **Gap:** confirm an owner actually
  monitors the Admin view and/or that `ZENDESK_*` is configured before announcing
  the forms as live.
- **Email reply.** No outbound email is sent by this flow; follow-up is manual
  from the Admin view / Zendesk. The thank-you copy ("Any follow-up will go to
  your email address") depends on that manual follow-up happening.

## Changed files

- `apps/marketing/lib/inquiry-submit.ts` (new)
- `apps/marketing/lib/inquiry-submit.test.ts` (new)
- `apps/marketing/components/inquiry-form.tsx`
- `apps/marketing/next.config.mjs`
- `apps/marketing/wrangler.jsonc`
- `docs/CHANGELOG.md`
- `docs/evidence/2026-10-22/marketing-content-master-batch-5-forms.md` (this file)
- `docs/evidence/2026-10-22/forms-screenshots/*.png` (sending · error · fallback, at 1440 + 390)
