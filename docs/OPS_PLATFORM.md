# SpineWorkspace Ops Platform

The SpineWorkspace operations platform is maintained in a separate repository:

**Repository**: `/Users/nirmal/Github/spineworkspace-ops-main`

## Purpose

The ops platform provides:

- **Vue 3 Dashboard** — Operational monitoring and management interface
- **Cloudflare Workers** — 3 deployed workers for memory pipeline, AI bridge, and agent runtime
- **VPS Operations Stack** — Infrastructure operations and monitoring

## Key Components

### Cloudflare Workers

- **ops-memory-pipeline** — Triage writer, sole path to conversational_memory
- **ops-ai-bridge** — AI Gateway + AI Search routing
- **iw-agent-runtime** — TwinAgent (Cloudflare Agent, per-user stateful)

## Integration with Main Repository

The ops platform integrates with the business-context-first memory architecture:

### KPI Tracking

- Real-time KPI monitoring with causal evidence chains
- Business context integration (goals, objectives, impact)
- Evidence-based operational monitoring

### Memory Pipeline

- Triage governed memory writes
- No direct Supabase/D1 access by tools
- Canonical operational truth in D1 spine_vault

## Session Management

### Session Start

```bash
cd /Users/nirmal/Github/spineworkspace-ops-main
pnpm session:prep
```

### Session End

```bash
cd /Users/nirmal/Github/spineworkspace-ops-main
pnpm session:end -- --handoff <path> --connector cursor --repo spineworkspace-ops
```

## Architecture Alignment

The ops platform follows the same architectural principles:

- **Business Context First** — Measurable business state over metadata
- **Causal Chain Support** — Evidence → KPI → Risk/Forecast → Work → Action → Outcome
- **Founder Canon Alignment** — Triage governed memory writes
- **TypeScript Only** — No Python (except known violation in hermes-runner)

## Ecosystem Position

```
spineworkspace-live (Backend Engine)
    ↓
spineworkspace-ops (Ops Platform)
    ↓
Business Intelligence (BI Hub)
    ↓
Account Success & TAM (Frontend)
```

## Known Issues

- **hermes-runner/main.py** — Python violation that must be rewritten as TypeScript Cloudflare Worker

## Documentation

See the ops repository for complete documentation:

- **ECOSYSTEM.md** — Full ecosystem map
- **README.md** — Ops platform specific documentation
- **AGENTS.md** — Agent guidelines and session management
