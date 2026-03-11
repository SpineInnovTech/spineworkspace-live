# Architecture (from code)

**Source of truth:** `CLAUDE.md`, `apps/`, `services/`, `packages/` layout.

## Repo structure

```
integratewise/
├── apps/
│   ├── web/              # Vite + React 18 SPA (main frontend)
│   │   └── src/
│   │       ├── components/   # auth, domains, workspace, hydration, onboarding, spine, ui
│   │       ├── lib/         # api-client.ts, stream-client.ts
│   │       └── AppShell.tsx
│   ├── dev-portal/
│   ├── marketing/
│   ├── desktop/          # Placeholder
│   └── mobile/           # Placeholder
├── services/             # Cloudflare Workers
│   ├── gateway/          # API Gateway — routes all requests (see API_ROUTES.md)
│   ├── connector/        # CONNECTOR binding
│   ├── pipeline/         # PIPELINE (normalizer + spine-v2)
│   ├── intelligence/     # INTELLIGENCE (think, act, govern, agents)
│   ├── knowledge/        # KNOWLEDGE
│   ├── workflow/         # BFF (integratewise-bff)
│   ├── l2/               # L2
│   ├── loader/           # 8-stage pipeline
│   ├── normalizer/
│   ├── spine-v2/
│   ├── act/, think/, govern/
│   ├── admin/, billing/, tenants/   # In-process in gateway
│   └── webhook-ingress/
├── packages/             # Shared (types, config, rbac, supabase, connectors, …)
├── sql-migrations/       # Supabase PostgreSQL
├── scripts/
├── configs/
├── doppler.yaml
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

## Layers (v3.6)

- **L0** — Onboarding
- **L1** — Workspace (15 modules)
- **L2** — Cognitive components
- **L3** — Backend engine (Spine, pipeline, intelligence)

**Engine loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT

**Data flows:** Flow A (structured), Flow B (unstructured docs), Flow C (AI/MCP, HITL).

**8-stage pipeline (Loader):** Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer

**Govern:** Hard gate — no token, no execution.

## Key files (for agents)

| Area | File |
|------|------|
| App lifecycle | `apps/web/src/AppShell.tsx` |
| API client | `apps/web/src/lib/api-client.ts` |
| Real-time | `apps/web/src/lib/stream-client.ts` |
| Spine client | `apps/web/src/components/spine/spine-client.tsx` |
| Hydration | `apps/web/src/components/hydration/fabric-engine.tsx` |
| Gateway | `services/gateway/src/index.ts` |
| Gateway bindings | `services/gateway/wrangler.toml` |

## Infrastructure

- **DB:** Supabase (auth, profiles, spine, actions, audit, etc.)
- **Edge:** Cloudflare Workers, KV, D1, R2, Queues
- **Secrets:** Cloudflare (Wrangler/Pages); optional Doppler for local

For full navigation and quick start, see **CLAUDE.md** in the repo root.
