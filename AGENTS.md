# IntegrateWise — Agent Instructions

> **Knowledge Workspace over the Spine, empowered by AI**  
> **Tagline**: "AI thinks in context — and works for approvals"  
> **Architecture v4.1** — March 23, 2026  
> **Founder & CEO:** Nirmal Prince J | IntegrateWise LLP | Bengaluru, India

---

## 🔄 AGENT SESSION PROTOCOL (MANDATORY)

### At Session START → READ This File

**You MUST read `AGENTS.md` at the beginning of every session.**

This file contains:
- Current architecture state
- What to refer / what NOT to refer
- Execution rules and constraints
- Next priority tasks

**Failure to read this file = working with outdated context.**

### At Session END (Compacting) → UPDATE This File

**Before context compaction, you MUST update `AGENTS.md` with:**

1. **What was completed** — Mark done items in "Next Agent Prompt" section
2. **What was learned** — Add new patterns, gotchas, or discoveries
3. **What changed** — Update rules, constraints, or architecture decisions
4. **Next priority** — Update the "Next Agent Prompt" section for the next session

**Format for updates:**
```markdown
<!-- Session Update: March 24, 2026 -->
- Completed: Polished App UI: Updated WorkspaceShellNew to conditionally render Personal vs Business context switcher based on onboarding `useCase` metadata. Refined `WelcomeStep` in OnboardingFlow to match visual guidelines. Restructured Customer Success workspace-config mapping to precisely match sidebar designs, rendering actual section headers like "WORKSPACE" and "CONNECT" directly in WorkspaceShellNew instead of flattening.
- Learned: Tailwind v4 handles variables gracefully without `[var(--...)]` escaping. `OnboardingMetadata` correctly bridges L0 OnboardingFlow to L1 WorkspaceShell via `AppShell`. 
- Changed: Enhanced WelcomeStep component styling, refactored WorkspaceShellNew drop-down context switcher and section mappings, introduced `useCase` property into native user metadata, and resolved scattered tailwind gradient lints.
- Next: Focus on 1.1 Signals Ingestion Pipeline, wiring sectorize() to send event updates to SIGNAL_QUEUE.
