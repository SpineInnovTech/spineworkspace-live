# Best Practices for a Solo Founder

> Operational and strategic guidance so one person can ship, stay sane, and avoid the confusion that comes with too many stacks or priorities.  
> **Context:** IntegrateWise OS — Nirmal Prince J (Founder & CEO).

---

## 1. Infrastructure and stack: one canonical path

- **Use one canonical stack.** Multiple DBs or runtimes (Neon + Supabase + extra clouds) create confusion and support burden. For IntegrateWise: **Supabase (data) + Cloudflare (run + ops)**. See **[INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md)**.
- **Point all “database” usage at that one DB.** Workers use `DATABASE_URL` → set it to Supabase. No second “primary” DB.
- **Secrets in one place.** Cloudflare (Pages env, Wrangler). Optional Doppler only for local dev. Document what lives where.

**Why it matters:** Solo founders lose time and context switching between providers and envs. One stack = less cognitive load and fewer failure modes.

---

## 2. Scope and focus: less surface, more impact

- **Spine-first, journey-first.** Value comes from one or two domains (e.g. CSM, RevOps) with real data and a full loop: connector → spine → Think → Govern → Act. Don’t map every possible field or connector; see hard rules (Spine ↔ UI basic-to-needed only; not a migration tool).
- **Flagship before breadth.** One end-to-end “hero” flow (e.g. REVOPS or CUSTOMER_SUCCESS) with real pipeline + approval + audit beats many half-wired modules.
- **Defer “nice to have.”** Ops portal, extra runbooks, and non-critical integrations can wait until the core journey converts and is stable.

**Why it matters:** Solo capacity is limited. Concentrating on one journey and one stack multiplies impact and reduces “where did I leave off?” confusion.

---

## 3. Code and quality: sustainable pace

- **Delete orphan and legacy code.** Unused packages, deprecated paths (e.g. legacy Neon wrappers), and duplicate logic add mental overhead. Prune as you go.
- **Single source of truth everywhere.** One place for pricing, one for API routes, one for infra (INFRASTRUCTURE_MAP), one for repo layout (REPO_STRUCTURE). Duplication = future confusion.
- **Docs as side effect of code.** Prefer updating code and key docs (CLAUDE.md, INFRASTRUCTURE_MAP, API_ROUTES) over long spec docs that drift. When you change behavior, update the doc that someone (or an agent) will read first.

**Why it matters:** Solo founders are the only maintainers. Less code and one truth per concept mean less to remember and fewer bugs.

---

## 4. Deployment and ops: boring and automatic

- **Deploy via one path.** Here: Cloudflare connected to GitHub; push to main → Pages and Workers Builds. No Doppler or custom CI for deploy. Fewer knobs = fewer “why didn’t it deploy?” moments.
- **Health and one place to look.** Critical Workers expose health; Gateway can aggregate. When something breaks, you should know in one dashboard or log stream.
- **Secrets and env.** All production secrets in Cloudflare. Document in INFRASTRUCTURE_MAP which var does what so you never hunt for “where is DATABASE_URL set?”

**Why it matters:** Solo means you are also on-call. Simple, automatic deploys and clear ownership of secrets reduce fire drills.

---

## 5. Product and distribution: one clear path to value

- **Onboarding drives Work.** Who/Why + domain → first domain, recommended connectors, first Work modules. “Getting Started” should end in a hydrated Work view, not a dead end.
- **Conversion and analytics for real.** One pricing source, clear CTAs, instrumented funnel. No mocked analytics; real events so you can decide what to fix first.
- **Marketing and SEO.** Every feature that touches users should have a matching story and basic SEO (meta, structure) where it matters. No orphan marketing code.

**Why it matters:** Solo founders need to see what actually converts. One funnel, one stack, one path to “first value” keeps strategy clear.

---

## 6. Energy and sustainability

- **Batch context switches.** Do “all infra” or “all connector” or “all docs” in blocks instead of mixing them every day. Reduces “what was I doing?” and re-reading.
- **Use the rules and docs you wrote.** CLAUDE.md, AGENTS.md, INFRASTRUCTURE_MAP, hard rules — they exist so you (and agents) don’t rediscover decisions. When something feels wrong, check the map first.
- **Default to “no” for new infra or new scope.** Add a new DB or new cloud only if the canonical stack truly can’t do it. Prefer “use Supabase/Cloudflare differently” over “add another provider.”

**Why it matters:** Confusion and context loss are expensive when you’re alone. Clear boundaries (one stack, one flagship journey, one deploy path) protect focus and energy.

---

## 7. Quick reference

| Area        | Do                                                       | Avoid                                                     |
| ----------- | -------------------------------------------------------- | --------------------------------------------------------- |
| **Infra**   | One stack: Supabase + Cloudflare; one DB for app data    | Neon as second primary DB; new clouds “just in case”      |
| **Scope**   | One flagship journey; Spine basic-to-needed only         | Mapping every spine field; building like a migration tool |
| **Code**    | Single source of truth; delete orphans; docs follow code | Duplicate configs; long specs that drift                  |
| **Deploy**  | GitHub → Cloudflare; secrets in Cloudflare only          | Multiple deploy paths; secrets in repo or many systems    |
| **Product** | Onboarding → first value; real analytics; one funnel     | Mock analytics; orphan features; no clear CTA path        |
| **Energy**  | Batch work; use INFRASTRUCTURE_MAP and rules             | Constant context switch; “yes” to every new option        |

---

\*Last updated: March 2026. Principle: **As a solo founder, reduce surface area (one stack, one journey, one truth) so you ship and stay clear.\***
