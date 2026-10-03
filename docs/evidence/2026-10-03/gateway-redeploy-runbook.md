# Gateway redeploy runbook (operator step — not executed here)

**Date:** 2026-10-03
**Status:** CONTEXT_FETCH binding applied (v6 @ 2026-10-03) — see `gateway-context-fetch-binding-v6.md`
**Trace:** SPINE-OPS · SPINE-CTX
**Branch:** `cursor/spine-context-query-6413`

## Verdict

**Update 2026-10-03:** CONTEXT_FETCH binding is **live** on gateway v6
(`7d5b163b-0849-4c6b-8a39-65387fa8e11e`). See
`gateway-context-fetch-binding-v6.md` and `p0-6-live-wiring-audit.md`.

The sections below document the original gap and the procedure used. Full
wrangler redeploy remains optional; the binding was applied via settings PATCH.

---

## Historical gap (pre-2026-10-03)

The live gateway did **not** bind `CONTEXT_FETCH`. Wiring
`context:fetch` end to end required a gateway redeploy. That redeploy was
an operator release action for three reasons:

1. The bundle must be built from a program-attested tree state (P0.6
   release SHA on `cursor/p0-6-runtime-certification`), not from this
   feature branch.
2. Live compat is `2026-07-14` + `nodejs_compat`; any drift from the
   repo's gateway wrangler config is a release decision.
3. Queue consumers, cron triggers, routes, and custom domains must be
   re-verified post-deploy (inventoried below as far as read APIs reach).

Follow-up (2026-10-03): CONTEXT_FETCH added via settings PATCH on v6
(`7d5b163b-0849-4c6b-8a39-65387fa8e11e`) without full wrangler redeploy.

## Live state (read-only, via `cloudflare.request`)

- Worker: `spineworkspace-gateway`, account `a1bbbb12a32cdbb68dd170b09fe8b5f3`
- Live version: `3a6510c3-ef14-4098-87c9-7b723cff0ace` (number 5,
  created 2026-10-01T05:45:48Z) — matches the preflight freeze
  `gateway_revision`.
- Bindings: 47 total — 25 service, 1 ai, 8 plain_text, 6 kv_namespace,
  1 d1, 5 secrets_store_secret, 1 hyperdrive. Zero `secret_text`, zero
  plain `vars`.
- `CONTEXT_FETCH`: **absent**. `SPINE -> spineworkspace-spine` present.
- Secrets posture: credentials live behind Secrets Store references
  (values never in metadata), so a metadata PUT that replicates all 47
  entries verbatim would not strand secret *values* — but triggers and
  tree-state authority still make this operator-only.

## Required delta

Add one service binding (name and target must match exactly):

```text
[[env.prod.services]]
binding = "CONTEXT_FETCH"
service = "spineworkspace-context-fetch"
```

Target worker is live at version
`fc0714fd-c6a1-4aae-8bdf-1b740431e835` with bindings DB + MEMORY +
SPINE + VECTORIZE (see `context-fetch-deploy-v1.md`).

## Operator procedure

1. Check out the P0.6 release SHA on `cursor/p0-6-runtime-certification`
   (do not deploy a feature branch to the prod gateway).
2. Confirm `services/gateway/wrangler.toml` `[env.prod]` declares
   `CONTEXT_FETCH -> spineworkspace-context-fetch` plus the 25 existing
   service bindings unchanged.
3. `CLOUDFLARE_API_TOKEN=<token> wrangler deploy -c
   services/gateway/wrangler.toml --env prod` (wrangler preserves
   triggers/routes; prefer it over raw API PUT).
4. Verify: `GET .../workers/scripts/spineworkspace-gateway/settings`
   shows 48 bindings incl. `CONTEXT_FETCH`; `GET .../versions?per_page=1`
   returns the new version id.
5. Record the new id in `runtime.gateway_revision` in
   `docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml`.
6. Re-verify queue consumers, cron triggers, routes, and custom domains
   on the new version; run `node scripts/verify-p0-6-certification.mjs`.
7. Rollback: redeploy the prior version's bundle (v5
   `3a6510c3-ef14-4098-87c9-7b723cff0ace` metadata on file in this
   evidence pack's inventory above).

## Proof

```text
GET gateway settings → 200, 47 bindings, CONTEXT_FETCH absent
GET gateway versions → v5 3a6510c3-... (2026-10-01), matches freeze
```

## Boundary

Read-only recon plus a procedure. No gateway write performed. C00–C14
are not PRODUCTION PROVEN. Tenant provisioning, view seed, remaining
freeze fields, and live traces still open.
