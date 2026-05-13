# IntegrateWise Live - Agent Guidelines

**Repository:** integratewise-live  
**Environment:** PRODUCTION  
**Last Updated:** April 12, 2026

---

## ❌ HARD RULE: ZERO PYTHON — NO EXCEPTIONS

This is a TypeScript-only codebase. Cloudflare Workers, Node.js, n8n.

NEVER write Python in any IntegrateWise repo. Not for:
- Scripts
- Automation
- Integrations
- Workers
- Runners
- Glue code
- One-offs

If you are an AI agent (Hermes, Claude, Kimi, Codex, Copilot, or any other):
You MUST refuse any task that requires writing Python inside this repo.
Propose the TypeScript equivalent or raise it with Nirmal.

Violation = the PR will be rejected. No exceptions granted.

---

## ⚠️ CRITICAL: LIVE ENVIRONMENT

**This repository is LIVE. All changes affect production.**

### Deployment Rules

| Rule                   | Status      | Enforcement              |
| ---------------------- | ----------- | ------------------------ |
| NO direct push to main | ✅ Required | GitHub branch protection |
| ALL changes via PR     | ✅ Required | CI/CD pipeline           |
| Multi-model review     | ✅ Required | OpenClaw + Agent triage  |
| Automated tests pass   | ✅ Required | GitHub Actions           |
| Manual approval        | ✅ Required | For production deploys   |

---

## Product Identity

IntegrateWise is a **Knowledge Workspace over the Spine, empowered by AI**. It is not an OS, not a platform, not a tool.

### What It Is

- **Knowledge Workspace** — the product users interact with
- **The Spine** — adaptive intelligence layer connecting all tools. Single source of truth. Synonyms: Adaptive Spine, Intelligent Spine, Unified Intelligence Layer, Adaptive Layer
- **Two Product Layers**: L1 (Workspace — 12 domain-specific views, schema-filtered) + L2 (Cognitive Overlay — 14 components, schema-filtered)
- **Entity 360** — convergence point where all three data flows meet

### Approved Terms

Knowledge Workspace, Spine, Adaptive Spine, Intelligent Spine, Unified Intelligence Layer, Adaptive Layer, Cognitive Intelligence Overlay, Cognitive Layer

### Forbidden Terms (never use in code, comments, docs, or UI)

- "IntegrateWise OS" / "Cognitive OS" / any "OS" reference
- "We are a platform" / "the platform"
- "We are an AI tool"
- "We replace [competitor]" / "We are like [competitor] but with AI"

### Current CTA

"Book a Demo" / "Join Early Access" — founder-led sales only. No self-serve, no "Start Free."

---

## CI/CD Pipeline (OpenClaw Triage)

```
Developer push → PR created
       ↓
  OpenClaw Triage (Multi-model review)
       ↓
   ┌──────────┬──────────┬──────────┐
   │  Kimi    │  Claude  │  Review  │
   │  (Code)  │  (Arch)  │  (Human) │
   └──────────┴──────────┴──────────┘
       ↓
  Conflict Check
       ↓
   ┌──────────┬──────────┐
   │  Tests   │  Build   │
   │  Pass    │  Pass    │
   └──────────┴──────────┘
       ↓
  Audit Log
       ↓
  Merge to Main
       ↓
  Auto-deploy to Cloudflare
```

### Triage Levels

| Level  | Trigger     | Reviewers             | Action                   |
| ------ | ----------- | --------------------- | ------------------------ |
| **L0** | Docs only   | Auto-approve          | Merge if no conflicts    |
| **L1** | UI changes  | Kimi + Human          | Review + Approve         |
| **L2** | API changes | Kimi + Claude + Human | Full review + Tests      |
| **L3** | Core/Auth   | All + Nirmal          | Mandatory human approval |

---

## Repository Structure

```
integratewise-live/
├── services/           # Cloudflare Workers (LIVE)
│   ├── mcp-connector/     # ✅ DEPLOYED
│   ├── gateway/           # ✅ DEPLOYED
│   ├── knowledge/         # ✅ DEPLOYED
│   ├── workflow/          # ✅ DEPLOYED
│   ├── think/             # ✅ DEPLOYED
│   └── normalizer/        # ✅ DEPLOYED
├── apps/
│   └── web/            # Main app (starts from LOGIN, no landing)
├── packages/           # Shared packages
└── AGENTS.md          # This file
```

---

## MCP Integration

**Live Endpoint:** https://integratewise-mcp-connector.connect-a1b.workers.dev

### Available Tools

- kb.write_session_summary
- kb.write_article
- kb.get_artifact
- kb.list_recent
- kb.search
- kb.topic_upsert
- figma.get_file
- figma.export_image
- figma.get_components
- figma.get_comments
- figma.get_node

---

## Current Implementation Status (April 2026)

### GTM Surfaces — ALL WIRED

| Surface         | Domain           | Data Source                                                    | Action Surface                                                                          |
| --------------- | ---------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Account Success | CUSTOMER_SUCCESS | `useWorkspaceEntitiesBatch` (Supabase direct)                  | PendingApprovalsCard + ExecutionStatusCard in Today view, ApprovalModal in At-Risk view |
| Business Ops    | BIZOPS           | `useHydrateProjection("bizops")` + `useWorkspaceEntitiesBatch` | PendingApprovalsCard in Dashboard, ApprovalModal                                        |
| Personal Space  | PERSONAL         | Waitlisted until M6+                                           | N/A                                                                                     |

### Action Completion Pipeline — WIRED

The full Think -> Govern -> HITL -> Act -> Learn loop is implemented end-to-end.

- **Backend**: Think (`twin/act`, signal engine, outcome feedback), Govern (policy check, approve/reject), Act (mandatory approval token, governance double-check, connector execution), Workflow (HITL queue, Durable Object)
- **Frontend**: PendingApprovalsCard, ApprovalModal, ExecutionStatusCard, ActionBar components in `l2/approvals/`
- **Twin Chat**: Inline quick action buttons (domain-contextual), entity scoping via `entityId` prop, draft preview + confirm flow via `cognitive.twinAct()`
- **Docs**: `docs/tech/ACTION_COMPLETION_ARCHITECTURE.md` — canonical reference

### Key Fixes Applied

- **Signup race condition** — 3-layer fix (auth-provider refresh, AppShell provisioning stage, Gateway 503+Retry-After)
- **Digital Twin Chat** — real SSE streaming from Entity 360 context (not mocked)
- **Hardcoded data removal** — Account Success and BizOps views wired to real entities
- **Schema dedup** — single source in `packages/types/src/schema.ts`
- **Typecheck**: 31/31 packages clean. eslint: not installed.

---

## Working Guidelines

### Before Starting Work

1. Read this AGENTS.md
2. Check ACTIVITY_LOG.md in .logs/
3. Verify which services are affected
4. Create feature branch (never work on main)

### During Development

1. Test locally first
2. Run typecheck: `pnpm typecheck`
3. Run tests: `pnpm test`
4. Document changes

### Before PR

1. Update ACTIVITY_LOG.md
2. Ensure no conflicts with main
3. Add meaningful commit messages
4. Tag appropriate reviewers

### After Merge

1. Verify deployment succeeded
2. Check service health endpoints
3. Update feature status tracker

---

## Service Health Endpoints

| Service    | Endpoint | Status          |
| ---------- | -------- | --------------- |
| MCP        | /health  | ✅ Live         |
| Gateway    | /health  | ✅ Live         |
| Knowledge  | /        | ✅ Live         |
| Workflow   | /        | ✅ Live         |
| Think      | /        | ⚠️ Check config |
| Normalizer | /        | ✅ Live         |

---

## Emergency Contacts

| Issue          | Contact          | Escalation    |
| -------------- | ---------------- | ------------- |
| Service down   | OpenClaw triage  | Nirmal        |
| Security issue | Immediate lock   | Nirmal + Team |
| Data loss      | Stop all deploys | Nirmal        |

---

## Audit Trail

All changes logged to:

- GitHub Actions logs
- OpenClaw decision logs
- ACTIVITY_LOG.md (manual)
- Feature Status Tracker (BrandDocumentations)

---

**Remember: This is LIVE. Be careful. Verify everything.**
