# Services, Apps, No-Hallucination Library & Python Intelligence Check

**Date:** 2026-03-12  
**Scope:** Cross-reference of services list, apps directory, No-Hallucination Library, and Python intelligence.

---

## 1. Your services list vs repo

| In your list                 | In repo (`services/`)         | Notes                                  |
| ---------------------------- | ----------------------------- | -------------------------------------- |
| act                          | ✅ `services/act`             |                                        |
| admin                        | ✅ `services/admin`           |                                        |
| agents                       | ✅ `services/agents`          |                                        |
| billing                      | ✅ `services/billing`         |                                        |
| connector                    | ✅ `services/connector`       |                                        |
| connector-sync               | ✅ `services/connector-sync`  |                                        |
| gateway                      | ✅ `services/gateway`         |                                        |
| govern                       | ✅ `services/govern`          |                                        |
| intelligence                 | ✅ `services/intelligence`    |                                        |
| knowledge                    | ✅ `services/knowledge`       |                                        |
| L2                           | ✅ `services/l2`              |                                        |
| Loader                       | ✅ `services/loader`          |                                        |
| MCP Connector                | ✅ `services/mcp-connector`   |                                        |
| Normalizer                   | ✅ `services/normalizer`      |                                        |
| Pipeline                     | ✅ `services/pipeline`        |                                        |
| spine-v2                     | ✅ `services/spine-v2`        |                                        |
| Store                        | ✅ `services/store`           |                                        |
| Tenants                      | ✅ `services/tenants`         |                                        |
| Think                        | ✅ `services/think`           |                                        |
| Webhook Ingress              | ✅ `services/webhook-ingress` |                                        |
| **No-Hallucination Library** | Not a service                 | Static assets; see §2.                 |
| **Python Intelligence**      | Not in `services/`            | Lives under `apps/dev-portal`; see §3. |

---

## 2. No-Hallucination Library — not missing

The No-Hallucination Library **is in this repository**. It is not a Worker; it is static grounding files.

| What                             | Where                                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Canonical (repo root)**        | `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json`, `public/NO_HALLUCINATION_LIBRARY.md` |
| **Web app copy (for SPA build)** | `apps/web/public/llm.txt`, `apps/web/public/context.json`, `apps/web/public/.well-known/ai-context.json`            |
| **Doc**                          | `public/NO_HALLUCINATION_LIBRARY.md` — how to edit and serve                                                        |

**Canonical URLs (when deployed):**  
`https://integratewise.ai/llm.txt`, `https://integratewise.ai/context.json`, `https://integratewise.ai/.well-known/ai-context.json`

So the Library was **missing from your services list** as an item; the **files themselves are present** in the repo. If you meant “the Library is missing from the diagram/list of components,” adding “No-Hallucination Library (public/)” to that list fixes it.

---

## 3. Python Intelligence — in repo but not under `services/`

Python intelligence **is in this repository**, but only under the **dev-portal** app, not as a Cloudflare Worker in `services/`.

| What              | Where                                                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Code & config** | `apps/dev-portal/python-intelligence/` — `main.py` (FastAPI), `requirements.txt`, `README.md`                                    |
| **Purpose**       | ChurnShield, SuccessPilot, DataSentinel, ArchitectIQ; `/api/v1/analyze/*` and `/api/v1/generate/*` endpoints                     |
| **Wiring (doc)**  | `docs/INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md` — Normalizer, Think, Act, Intelligence may call `PYTHON_INTELLIGENCE_URL` |

So:

- **“Python intelligence is missing”** in the sense that there is **no** `services/python-intelligence` Worker; it is not a first-class service in `services/`.
- It **exists** as `apps/dev-portal/python-intelligence/` (FastAPI app, deployable via Fly.io / Vercel / Cloudflare Python Worker per README).

If you want Python intelligence as a **service** in this repo, options are: (1) add `services/python-intelligence` (e.g. a Worker that proxies to the FastAPI app or a Python Worker), or (2) keep it under dev-portal and only document it as “Python Intelligence (apps/dev-portal/python-intelligence)” in architecture diagrams and service lists.

---

## 4. What is inside `apps/`

| App            | package.json name           | Purpose                                                                                                                                      |
| -------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **web**        | `@integratewise/web`        | Main SPA (Vite + React 18). Landing, auth, workspace, app.integratewise.ai. Contains copy of No-Hallucination Library in `apps/web/public/`. |
| **dev-portal** | `@integratewise/dev-portal` | Ops Portal (Next.js). Internal ops dashboard; MCP server definitions; **Python Intelligence** lives here under `python-intelligence/`.       |
| **mobile**     | (in apps/mobile)            | Placeholder (has package.json).                                                                                                              |
| **desktop**    | (in apps/desktop)           | Placeholder (has package.json).                                                                                                              |

**Not in `apps/`:** marketing/landing — per CLAUDE.md the marketing site is in a separate repo (`integratewise-marketing`).

### Apps summary

- **web** — The frontend: landing, signup/login, workspace, domain modules. Serves `llm.txt`, `context.json`, `.well-known/ai-context.json` from `apps/web/public/`.
- **dev-portal** — Optional internal Ops Portal: MCP wiring docs, AI context files, and the **Python Intelligence** FastAPI app in `apps/dev-portal/python-intelligence/` (ChurnShield, SuccessPilot, DataSentinel, ArchitectIQ).
- **mobile** / **desktop** — Placeholders only.

---

## 5. One-line summary

- **Services:** All items in your list (act, admin, agents, billing, connector, connector-sync, gateway, govern, intelligence, knowledge, L2, Loader, MCP Connector, Normalizer, Pipeline, spine-v2, Store, Tenants, Think, Webhook Ingress) exist under `services/`.
- **No-Hallucination Library:** Present in `public/` and `apps/web/public/`; it was only missing from the **list** of components.
- **Python Intelligence:** Present in repo at `apps/dev-portal/python-intelligence/`; **missing** as a top-level entry under `services/`.
