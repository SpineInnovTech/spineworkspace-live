# IntegrateWise OS

**Universal Cognitive Operating System** — Connect your tools, data, and AI in one place. The **Spine** is the single source of truth; AI thinks in context and waits for your approval before acting.

**IntegrateWise LLP** · Bengaluru, India · [integratewise.ai](https://integratewise.ai)

---

## What it is

IntegrateWise is a **knowledge workspace** built on the **Spine** — an adaptive, universal intelligence layer that connects your full tech stack (CRM, support, productivity, docs, chat) into **one living graph**. On top of that:

- **Structured + unstructured + AI** — Flow A (tools), Flow B (documents), Flow C (AI chat via MCP), all feeding the same Spine.
- **Governed AI** — Think → propose actions → **Govern** (hard gate) → Act only after approval. No execution without a token.
- **Value from day one** — Onboarding picks schema and connectors; pipeline loads real data so the workspace is populated on first load.

Not another integration platform. Not another AI wrapper. The **context layer** where tools, data, and AI meet — with you in control.

---

## Live

| Service         | URL                                                          |
| --------------- | ------------------------------------------------------------ |
| **App**         | [app.integratewise.ai](https://app.integratewise.ai)         |
| **Marketing**   | [integratewise.ai](https://integratewise.ai)                 |
| **API Gateway** | [gateway.integratewise.ai](https://gateway.integratewise.ai) |

---

## Architecture at a glance

- **Four layers:** L0 (Onboarding) → L1 (Workspace) → L2 (Cognitive) → L3 (Backend).
- **Engine loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT.
- **Three flows:** Flow A (structured tools), Flow B (unstructured docs), Flow C (AI chat, always human-in-the-loop).
- **8-stage pipeline:** Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer → Spine.
- **Govern = hard gate:** No approval token ⇒ no execution.

**Stack:** Supabase (Auth, PostgreSQL, pgVector) · Cloudflare (Workers, Pages, Queues, D1, R2). **Deploy:** Cloudflare only — repo connected to GitHub; push to `main` triggers Pages + Workers. No GitHub Actions; secrets in Cloudflare Dashboard. See [docs/SECRETS_CHECKLIST.md](docs/SECRETS_CHECKLIST.md).

---

## Repo structure

```
├── apps/web/          # Main SPA (Vite + React 18) — landing, auth, workspace
├── services/          # Cloudflare Workers (gateway, connector, pipeline, intelligence, knowledge, workflow/BFF)
├── packages/          # Shared TypeScript (types, db, rbac, connectors, lib, …)
├── sql-migrations/    # Supabase PostgreSQL
├── docs/              # Architecture, API, local dev, instruction manual
└── scripts/           # Deploy, sync env, utilities
```

**Where to put new code:** [docs/REPO_STRUCTURE.md](docs/REPO_STRUCTURE.md).

---

## Quick start

```bash
pnpm install
pnpm --filter @integratewise/web dev
```

Open [http://localhost:3000](http://localhost:3000). For auth and live backend, set env (see below).

**Full setup (env, Cursor, Workers):** [docs/INSTRUCTION_MANUAL.md](docs/INSTRUCTION_MANUAL.md)  
**Install, build, deploy:** [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)

---

## Docs

| Doc                                                                | Purpose                                                              |
| ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| [CLAUDE.md](CLAUDE.md)                                             | Agent navigation, codebase layout, quick start                       |
| [AGENTS.md](AGENTS.md)                                             | Cursor/agent rules, next-phase priorities                            |
| [docs/README.md](docs/README.md)                                   | Doc index, architecture, reference                                   |
| [docs/INSTRUCTION_MANUAL.md](docs/INSTRUCTION_MANUAL.md)           | **Follow this** — one-time setup, env wiring, run local, git, Cursor |
| [docs/INTEGRATEWISE_PORTFOLIO.md](docs/INTEGRATEWISE_PORTFOLIO.md) | Product & company overview, problem, solution, Spine                 |
| [docs/API_ROUTES.md](docs/API_ROUTES.md)                           | Route table (Gateway → Workers)                                      |
| [docs/REPO_STRUCTURE.md](docs/REPO_STRUCTURE.md)                   | Monorepo layout, where to add code                                   |
| [docs/SECRETS_CHECKLIST.md](docs/SECRETS_CHECKLIST.md)             | Cloudflare-only deploy — Pages + Workers secrets                     |

---

## License & company

**IntegrateWise LLP** · Founder & CEO: Nirmal Prince J · Bengaluru, India.

See [docs/INTEGRATEWISE_PORTFOLIO.md](docs/INTEGRATEWISE_PORTFOLIO.md) for product vision, terminology, and integrations.
