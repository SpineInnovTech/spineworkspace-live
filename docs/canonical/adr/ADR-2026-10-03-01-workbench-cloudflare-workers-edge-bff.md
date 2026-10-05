# ADR-2026-10-03-01 — Workbench on Cloudflare Workers + Static Assets + Edge BFF

**Status:** ACCEPTED — 2026-10-03 (founder deploy-fabric decision)

**Supersedes (hosting layer only):** any remaining implication that
`apps/web` / Workbench delivery is a Vercel- or Netlify-owned product path.
Does **not** supersede `ADR-2026-09-04-18` (Cloudflare-native Spine stack);
this ADR narrows the **Workbench frontend delivery** plane to the same fabric.

**Related:** `ADR-2026-09-04-18` (holistic Cloudflare-native platform),
`docs/canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md` (substrate vs Spine layers),
Vercel product-path removal (TRACEABILITY 2026-10-02), domain estate Work hosts.

---

## Context

SpineWorkspace already runs Gateway, Govern, Context, Runtime, D1/KV/R2/DO,
Queues, and AI Gateway on Cloudflare. Hosting the Workbench on a separate
frontend platform (Vercel/Netlify) would create:

```text
Browser → third-party frontend fabric → public Internet → api.spineworkspace.com → Cloudflare
```

That splits the deployment fabric, invites a second backend (edge functions,
KV, cron, queues on the frontend host), and weakens the rule that consequential
work goes **Browser → Workbench Edge → Spine services**.

`apps/web` is currently **Next.js 16** (App Router, route handlers, middleware).
Cloudflare’s Workers path for Next (OpenNext / vinext-class adapters) and
Workers Static Assets + Git branch Previews are the evaluation baseline —
not an automatic move to Vercel because the app uses Next.

## Decision

**The Spine Workbench ships on Cloudflare Workers with Workers Static Assets
and a thin Edge BFF.**

Canonical topology:

```text
Browser
  → workbench.spineworkspace.com  (and Work host aliases)
  → Workbench Worker
       ├─ Static Assets  (compiled UI / shell)
       └─ Edge BFF       (auth/session bootstrap, /api proxy, headers, correlation)
            → Service Bindings → Gateway → Govern / Context / Runtime / …
```

### Binding rules

1. **Browser → Workbench Edge → Spine services.** The browser does not call
   internal Workers by public URL for product BFF traffic.
2. **Service Bindings** carry Gateway (and, as needed, Context / Govern)
   invocations from the Workbench Worker. Bindings are not a browser API.
3. **No second backend.** The Workbench Worker must not accumulate product
   authority that belongs to Gateway, Govern, Hermes, Spine, or capability
   resolution. No Vercel Functions / Vercel KV / frontend-host queues as
   product infrastructure.
4. **One Workbench runtime for Work hosts.**  
   `workbench`, `sales`, `finance`, `support`, `founderops`,
   `productengineering`, … resolve into the **same** Workbench Worker /
   projection architecture. Hostname is a projection hint only (estate SSOT);
   it never grants entitlements.
5. **Marketing / corporate** may remain separate static Workers or sites on
   Cloudflare; they are not Work projections.
6. **GitHub remains source of truth and CI trigger.** Cloudflare Workers
   Git deployments and branch Previews are the intended preview plane.

### Framework posture (Next.js today)

| Option | When |
| --- | --- |
| **Keep Next on Workers** (OpenNext / vinext-class) | Preferred while App Router, RSC, route handlers, and middleware remain load-bearing |
| **Vite + React SPA + Edge BFF** | Allowed if/when Next server semantics are no longer required and a deliberate migration lands |
| **Vercel** | Only if a **measured** Workers incompatibility blocks Customer Zero / release — and then as **frontend delivery only**, never a second backend |

## Consequences

- `services/workbench` is the Edge BFF + asset host entry (code present /
  deepening). Wrangler + Service Binding to Gateway; assets wired as the
  Next/Vite build output lands.
- DNS for Work + alias labels points at the Workbench Worker (or a single
  custom-domain set attached to it). Common-control hosts (`auth`, `platform`,
  `mcp`, …) stay distinct.
- Local Cloud Agent path may keep `next dev` + mock gateway; production /
  preview posture is Cloudflare.
- **No production DNS or Worker deploy** from this ADR alone — preview first;
  prod only on founder instruction.

## Explicit non-goals

- Migrating Neon / D1 / capability ownership.
- Making each department subdomain a separately hosted application.
- Reintroducing Vercel as product hosting.

## Evidence / follow-through

- Worker scaffold: `services/workbench/`
- Estate DNS readiness: `docs/evidence/2026-10-03/dns-deploy-readiness.md`
- Catalog row: `docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md`
- Trace: `SPINE-OPS` · `SPINE-UI` · `SPINE-DOC`
