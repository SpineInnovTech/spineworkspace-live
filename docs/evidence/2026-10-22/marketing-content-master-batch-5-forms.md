# Marketing forms → existing contact inbox (batch 5 · Task 6)

**Date:** 2026-10-22
**Scope:** `apps/marketing` only (+ `docs/`). No `services/*`, no `apps/web`.
**Branch:** `feat/marketing-content-master-refined` · **PR:** #656 → `dev` (updated, not new)
**Content source:** *SpineWorkspace Product Website Content Master — Refined (22 Oct 2026)*, §§23–25, §26.G.

## What changed

The `/get-started` (evaluation) and `/contact` forms now submit to the **existing
public contact endpoint** — the same endpoint the corporate site
(`spinemarketing/components/lead-form.tsx`) uses. No new backend, no email
provider, no invented address.

- **`apps/marketing/lib/inquiry-submit.ts`** (new) — pure, testable submit core:
  endpoint resolution, field mapping to the handler contract, response
  interpretation, and the master's §25 copy.
- **`apps/marketing/components/inquiry-form.tsx`** — now calls `submitInquiry`:
  a `sending` state, success **only** on an accepted 2xx (then `router.push("/thank-you")`),
  error copy on 4xx/5xx/network with the visitor's input kept, a hidden honeypot,
  and a no-double-submit guard. §26.G query preselection (`?workflow=`/`?topic=`)
  preserved. Accessible labels and a `role=status` / `aria-live=polite` region kept.
- **`apps/marketing/lib/inquiry-submit.test.ts`** (new) — 18 unit + contract tests.
- **`apps/marketing/wrangler.jsonc`** — documents `NEXT_PUBLIC_CONTACT_FORM_ACTION`
  (public, build-time) and records why it is **intentionally unset** until the
  CORS change below lands.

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
  — 18/18 pass. Covers: 2xx → `{ok,id}` (→ /thank-you); unreadable 2xx body → ok,
  id null; 400 → rejected (submission-failure copy), no success; 429 → rate-limit
  copy; 500 → server-failure copy; network throw → connection-failure copy; filled
  honeypot → sends nothing; missing endpoint → unconfigured (honest notice), sends
  nothing; invalid input → validation error, sends nothing. Plus the contract test
  asserting every payload key is a subset of what the handler reads, citing
  `services/admin/src/index.ts:1211-1319`.
- **Full marketing suite:** `pnpm test` → **100/100** pass (12 files).
- **Typecheck:** `pnpm typecheck` (`tsc --noEmit`) → clean, exit 0.
- **Route probe:** dev server (`next dev --webpack`) with `Host: spineworkspace.com`
  — all **28** static routes return **200**, including `/get-started`, `/contact`,
  `/thank-you`.
- **Production build:** `pnpm build` (`next build --webpack`) → clean; all 33 app
  entries compile; `/get-started`, `/contact`, `/thank-you` static-prerendered.
- **Runtime submit behaviour (Playwright, installed Chrome, mocked endpoint on
  `127.0.0.1`):** 2xx → navigates to `/thank-you`; 500 → stays on page, input kept
  (`name="Dana Reviewer"`), error copy "Your request could not be sent. Please try
  again." Note: the state screenshots were taken via `127.0.0.1` because the
  `--host-resolver-rules` MAP breaks dev-mode HMR/hydration (WebSocket handshake
  fails), which leaves the client inert and falls back to a native GET; that is a
  dev-tooling artifact of host-mapping, **not** a form defect — on `127.0.0.1` (and
  in the production build) hydration and `preventDefault` work correctly.
- **Screenshots (1440 + 390):** `docs/evidence/2026-10-22/forms-screenshots/`
  `get-started-sending-{1440,390}.png` ("Sending your request…") and
  `get-started-error-{1440,390}.png` (input kept + error copy).
- `git diff --check` clean; first-line scan of changed `.ts/.tsx` clean.

## What still needs a deploy to go live

The code ships in this PR, but the forms stay in **honest-notice mode** (post
nothing, show "online submission is not active yet") until BOTH of these land —
neither is in this PR's scope:

1. **Backend CORS (owner: a `services/gateway` change — NOT this worker):** add
   `https://spineworkspace.com` and `https://www.spineworkspace.com` to
   `ALLOWED_ORIGINS` in `services/gateway/wrangler.toml` `[env.prod]`, then
   redeploy the gateway. One-line change:
   append `,https://spineworkspace.com,https://www.spineworkspace.com` to the
   `[env.prod]` `ALLOWED_ORIGINS` value (line 587).
2. **Marketing build config:** set
   `NEXT_PUBLIC_CONTACT_FORM_ACTION=https://gateway.spineworkspace.com/api/v1/public/contact`
   in the marketing build environment and redeploy `apps/marketing`.

Until #1 is deployed, enabling #2 would make the browser POST fail CORS — worse
than the honest notice — so #2 must follow #1.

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
- `apps/marketing/wrangler.jsonc`
- `docs/CHANGELOG.md`
- `docs/evidence/2026-10-22/marketing-content-master-batch-5-forms.md` (this file)
- `docs/evidence/2026-10-22/forms-screenshots/*.png`
