# Onboarding — Design alignment (Figma vs implementation)

This doc aligns the **target onboarding design** (Figma + documented L0 flow) with the **current implementation** and lists what is missing or should change.

**Figma design:** [Untitled — node 1-2](https://www.figma.com/design/FmyB7wGeMXLiJ38upjK12N/Untitled?node-id=1-2&m=dev)  
**Current flow:** `apps/web/src/components/onboarding/onboarding-flow.tsx` (7 steps)  
**L0 spec (four stages):** [PRODUCT_ARCHITECTURE_FROM_CODE.md](architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md) § L0, [FEATURE_LIST.md](FEATURE_LIST.md) § L0

---

## 1. Target design — L0 four stages (from docs)

The documented L0 onboarding has **four stages** (value before commitment, “wow moments,” then signup and tool connect):

| Stage | Name                               | What happens (spec)                                                                                                                              |
| ----- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1** | **Entry + AI Insights**            | Name + DOB input; AI personality analysis → working style, strengths, growth areas. First “wow moment.”                                          |
| **2** | **AI Loader Demo**                 | Natural language input demo; AI transforms unstructured input into structured actions across tools. Second “wow moment.”                         |
| **3** | **Context Selection**              | Two paths: **Productivity Hub (OS)** for ICs/PMs/Team Leads, or **CS Platform** for CSMs/AMs/CS Leaders. **Signup (Google OAuth / email) here.** |
| **4** | **Tool Connect + First Hydration** | Connect 1–2 tools via OAuth or upload (CSV/JSON/PDF). Backfill sync through 8-stage pipeline. Onboarding Accelerator bootstraps workspace.       |

---

## 2. Current implementation — 7 steps

| Step | Id           | Label      | What the UI does                                                                   |
| ---- | ------------ | ---------- | ---------------------------------------------------------------------------------- |
| 0    | usage-type   | Type       | “How will you use IntegrateWise?” — Personal / Work / Business                     |
| 1    | industry     | Industry   | “What industry are you in?” — 11 industries                                        |
| 2    | department   | Department | “What departments do you work in?” — 12 departments (multi-select)                 |
| 3    | company-size | Size       | Company size (Solo → Enterprise)                                                   |
| 4    | tools        | Tools      | Connect tools — Structured (Flow A), Unstructured (Flow B), AI (Flow C)            |
| 5    | outcome      | Outcome    | “What do you want first?” — 6 outcomes (e.g. Pipeline visibility, Customer health) |
| 6    | workspace    | Workspace  | First name, Last name, Workspace name + setup summary                              |

**Routing:** App.tsx → if authenticated and `onboarding_complete` → workspace; else → OnboardingFlow. On complete: workspace.initialize + workspace.initializeSpine + set onboarding_complete → workspace.

---

## 3. Gap analysis — what’s missing to align with design

### 3.1 Missing: Stage 1 — Entry + AI Insights

- **Design:** First screen is **Entry + AI Insights**: name (+ DOB), then AI personality analysis → working style, strengths, growth areas (first “wow moment”).
- **Current:** No dedicated entry step. Name is collected only at step 6 (Workspace). No DOB. No AI personality / working-style step.
- **Alignment:** Add an **initial step** (before or merged with usage-type) that collects **name** (and optionally DOB), and either:
  - Calls an AI/personality endpoint and shows a short “working style / strengths” insight, or
  - Shows a placeholder “AI Insights” card that can be wired later.  
    Then keep or merge with “How will you use IntegrateWise?” so the flow starts with a light, value-first moment.

### 3.2 Missing: Stage 2 — AI Loader Demo

- **Design:** **AI Loader Demo** — user gives natural language input; AI turns it into structured actions across tools (second “wow moment”).
- **Current:** No AI Loader Demo step in onboarding.
- **Alignment:** Add a **demo step** (e.g. after Entry + AI Insights, before Context Selection) that:
  - Lets the user type a short natural-language intent (e.g. “Schedule a follow-up with my top 3 deals”),
  - Shows a mock or real “transformed” view (structured actions / tools),
  - Optionally wires to a backend demo endpoint.  
    If the Figma design has specific copy or layout for this step, match that.

### 3.3 Partial: Stage 3 — Context Selection

- **Design:** **Two paths:** Productivity Hub (OS) for ICs/PMs/Team Leads vs CS Platform for CSMs/AMs/CS Leaders. **Signup (Google OAuth / email) here.**
- **Current:** No explicit “Productivity Hub vs CS Platform” choice. We have Usage Type (Personal / Work / Business), then Industry, then Departments. Signup is typically before onboarding (auth in App).
- **Alignment options:**
  - **Option A:** Add an explicit **Context Selection** step: “Which path?” → **Productivity Hub (OS)** or **CS Platform**, then map to existing userType/domains (e.g. CS Platform → prefill CUSTOMER_SUCCESS + Support; Productivity Hub → broader departments). Keep Industry + Departments after that for refinement.
  - **Option B:** Reframe step 0 (Usage Type) into two paths: “Productivity Hub” (Personal/Work) vs “CS Platform” (Business or a dedicated “CS/AM” option), and document the mapping in this file.
  - **Signup:** If design shows signup inside onboarding (between demo and tool connect), consider moving “Sign up with Google / email” into the flow after AI Loader Demo and before Tool Connect; otherwise keep signup before onboarding and add a short “You’re signed in as …” in the flow.

### 3.4 Aligned: Stage 4 — Tool Connect + First Hydration

- **Design:** Connect 1–2 tools (OAuth or upload), backfill via 8-stage pipeline, workspace bootstrap.
- **Current:** Step 4 (tools) — Connect tools (catalog-driven, Flow A/B/C). On complete, App calls workspace.initialize + initializeSpine and triggers initial sync for connected apps. Largely aligned; ensure “1–2 tools” and “backfill via pipeline” are clear in UI and that initial sync runs for selected connectors.

---

## 4. Recommended sequence (alignment)

To align with the Figma/L0 design while keeping backend (Who/Why/Domain, tenant_spine_config) intact:

| Order | Step name                          | Purpose                                                         | Backend / notes                                                                        |
| ----- | ---------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1     | **Entry + AI Insights**            | Name (optional DOB); AI personality / working style (first wow) | No backend required for personality if placeholder; name used later in workspace step. |
| 2     | **AI Loader Demo**                 | Natural language → structured actions demo (second wow)         | Optional demo API or static mock.                                                      |
| 3     | **Context Selection**              | Productivity Hub vs CS Platform (then signup if in design)      | Maps to userType / initial domains; signup here or before.                             |
| 4     | **Who / Why / Domain**             | Industry, Departments, Company size, Desired outcome            | Same as current steps 1–3, 5; → tenant_spine_config.                                   |
| 5     | **Tool Connect + First Hydration** | Connect 1–2 tools; OAuth or upload; trigger sync                | Same as current step 4; → connected_connectors, initial sync.                          |
| 6     | **Workspace**                      | First/Last name, Workspace name, summary                        | Same as current step 6; → userName, workspaceName, initialize.                         |

This yields **6 high-level steps** with Entry + AI Insights and AI Loader Demo added and Context Selection reframed. Existing BFF payload (industry, departments, companySize, desiredOutcome, connectedApps, userName, workspaceName, userType, activeCtx) stays the same; only the order and framing of screens change.

---

## 5. Figma check (manual)

The Figma file at the link above may contain exact screens, copy, and components for:

- Entry + AI Insights (layout, fields, “working style” card)
- AI Loader Demo (input, result panel)
- Context Selection (Productivity Hub vs CS Platform, signup CTA)
- Tool Connect (tiles, OAuth vs upload)

**Action:** Open [Figma — node 1-2](https://www.figma.com/design/FmyB7wGeMXLiJ38upjK12N/Untitled?node-id=1-2&m=dev) and confirm:

1. Number and order of screens.
2. Exact labels and copy for each step.
3. Where signup (Google / email) appears.
4. Any missing elements in this alignment (e.g. DOB, specific personality fields).

Then update this doc and `onboarding-flow.tsx` to match the design (and keep [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md) and [ONBOARDING_QUESTIONS_CHECK.md](ONBOARDING_QUESTIONS_CHECK.md) in sync).

---

## 6. File reference

| File                                                     | Role                                                                                      |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `apps/web/src/components/onboarding/onboarding-flow.tsx` | Current 7-step onboarding UI.                                                             |
| `apps/web/src/App.tsx`                                   | Auth state, onboarding_complete, handleOnboardingComplete, handleOnboardingStepComplete.  |
| `docs/ONBOARDING_FLOW.md`                                | Steps, API, BFF, how onboarding drives Work.                                              |
| `docs/ONBOARDING_QUESTIONS_CHECK.md`                     | Questions, payload, backend usage.                                                        |
| `docs/FEATURE_LIST.md`                                   | L0 feature status (Entry + AI Insights, AI Loader Demo, Context Selection, Tool Connect). |
| `docs/architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md`    | L0 four-stage spec.                                                                       |
