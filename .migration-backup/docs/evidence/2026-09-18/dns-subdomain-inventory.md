# DNS Subdomain Inventory — spineworkspace.com + spineworkspace.com

**Classification:** EVIDENCE — observed DNS state, not canon.
**Zone exports dated:** 2026-09-17 (Cloudflare zone export, both zones on
`elly.ns.cloudflare.com` / `thomas.ns.cloudflare.com`).
**Reconciled against:** `docs/canonical/spineworkspace-information-architecture.md`.
**Maturity note:** a CNAME resolving is deployment-declared state, not
runtime-verified behavior — a record existing does not prove the app behind
it serves the projection correctly.

---

## spineworkspace.com (product surface)

### Resolution model

- `*.spineworkspace.com → cname.vercel-dns.com` (proxied) — **wildcard
  covers every projection subdomain**, including ones with no explicit
  record. The projection subdomain model works through a Vercel wildcard +
  `apps/web` middleware hints, not per-host Workers routes.
- Apex + `www` → Vercel. MX → Google Workspace. DMARC `p=none`.

### Explicit projection records (15)

`account-success`, `book-of-records`, `brandstore`, `business-intelligence`,
`campaigns`, `cs`, `engineering`, `finance`, `knowledge-management`,
`operations`, `product`, `revops`, `sales`, `support`,
`technical-account-success` — all → `cname.vercel-dns.com` (proxied).

### Wildcard-covered projections (no explicit record)

`marketing`, `content`, `founder`, `founderops`, `businessops`, `ops`,
`service`, `productengineering`, `humanresources`, `legal`, `personal` —
resolve via wildcard; middleware maps them per `HOST_TO_PROJECTION`.

### Platform/reserved labels — deployment state

| Label                                                                                                                                 | Expected per IA doc                                | DNS reality                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `platform`                                                                                                                            | distinct deploy                                    | ✅ Vercel (unproxied)                                                                                                                                                                                  |
| `aigateway`                                                                                                                           | —                                                  | ✅ `gateway.ai.cloudflare.com`                                                                                                                                                                         |
| `omniroute`                                                                                                                           | —                                                  | ✅ Cloudflare Tunnel                                                                                                                                                                                   |
| `auth`, `connector`, `mcp`, `marketplace`, `admin`, `onboarding`, `activation`, `docs`, `orgmemory`, `portfolio`, `changelog`, `blog` | linked external applications with distinct deploys | ⚠️ **no explicit record — fall through to the Vercel wildcard** → resolve inside `apps/web` as canonical hosts (no projection hint). Distinct deploys are not provisioned at DNS level on this domain. |

### Anomaly

- `omniroute.spineworkspace.com.spineworkspace.com` — a nested
  `spineworkspace.com` label inside the `spineworkspace.com` zone pointing at
  the OmniRoute tunnel. Almost certainly a mistaken record; flag for
  cleanup.

## spineworkspace.com (infrastructure/ops surface)

### Public product edge

- Apex, `app`, `www`, `preview` → `spineworkspace.pages.dev` (CF Pages).
- `auth`, `webhooks` → `spineworkspace-gateway.connect-a1b.workers.dev`
  (Workers) — One Access entry lives on this domain.
- `aigateway` → `gateway.ai.cloudflare.com`.
- `omniroute` → Cloudflare Tunnel `62ea46f6-…`.
- `ops` → Firebase (`spineworkspace-ops.web.app`); `stage` → Lovable;
  `iw-twin` → Railway open-webui; `twin`, `junior-twin`, `os`, `platform`,
  `zerocustomer`, `changelog`, `int-docs`, `docs`, `wisecenter`, `figma` →
  Vercel/Mintlify/Figma hosting.

### Internal operations plane (Cloudflare Tunnel `f8104fde-…`)

`operations.*` and `internal.*` trees terminate at a single tunnel:
`agent`, `auth`, `beszel`, `bookstack`, `couchdb.internal`, `hermes`,
`infisical` (×2), `litellm`, `n8n`, `openclaw`, `postgres.internal`,
`redis.internal`, `operations` — consistent with the founder ruling that
internal services are never directly internet-exposed (Cloudflare is the
front door).

### VPS plane (A → `187.127.166.105`, unproxied)

`agent-zero`, `appflowy-aeya`, `hermes`, `ollama`, `secrets` (Infisical),
`twin`, `workspace` under `operations.` — a single VPS hosts these;
consistent with the DigitalOcean agent-plane allocation in `ECOSYSTEM.md`.

### Mail/auth providers

Clerk (`accounts`, `clerk`, `clkmail`, DKIM), Microsoft 365 MX + DKIM,
Amazon SES (`send.`), Resend DKIM, DMARC `p=quarantine`. Domain
verifications present for OpenAI, Perplexity, Google, Microsoft, LinkedIn,
Figma, GitHub, Doppler, Vercel.

## Reconciliation vs the IA doc

1. **Confirmed:** subdomain→projection routing works for every documented
   projection (explicit records + wildcard). The middleware + resolver
   (commit `0c1330d4`) is the operative mechanism — Vercel wildcard means
   no per-subdomain deploy step is required for new projections.
2. **Gap:** IA doc §1 describes platform destinations as "linked external
   applications with distinct deploys" — on `spineworkspace.com` only
   `platform`, `aigateway`, `omniroute` have distinct records.
   `auth`/`connector`/`mcp`/`marketplace`/`admin`/internal labels currently
   fall through to the web app. Either those deploys live on
   `spineworkspace.com` instead (auth does: `auth.spineworkspace.com` →
   gateway worker) or they are unprovisioned.
3. **Gap:** `omniroute.spineworkspace.com.spineworkspace.com` looks like a
   zone error.
4. **Confirmed:** internal state plane (postgres, redis, couchdb,
   infisical) sits behind Cloudflare Tunnel — no direct internet exposure.
5. **Not proven by this evidence:** that any host actually serves its
   expected app. DNS presence ≠ runtime verification.
