# IntegrateWise Live - Agent Guidelines

**Repository:** integratewise-live  
**Environment:** PRODUCTION  
**Last Updated:** March 29, 2026

---

## ⚠️ CRITICAL: LIVE ENVIRONMENT

**This repository is LIVE. All changes affect production.**

### Deployment Rules

| Rule | Status | Enforcement |
|------|--------|-------------|
| NO direct push to main | ✅ Required | GitHub branch protection |
| ALL changes via PR | ✅ Required | CI/CD pipeline |
| Multi-model review | ✅ Required | OpenClaw + Agent triage |
| Automated tests pass | ✅ Required | GitHub Actions |
| Manual approval | ✅ Required | For production deploys |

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

| Level | Trigger | Reviewers | Action |
|-------|---------|-----------|--------|
| **L0** | Docs only | Auto-approve | Merge if no conflicts |
| **L1** | UI changes | Kimi + Human | Review + Approve |
| **L2** | API changes | Kimi + Claude + Human | Full review + Tests |
| **L3** | Core/Auth | All + Nirmal | Mandatory human approval |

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

| Service | Endpoint | Status |
|---------|----------|--------|
| MCP | /health | ✅ Live |
| Gateway | /health | ✅ Live |
| Knowledge | / | ✅ Live |
| Workflow | / | ✅ Live |
| Think | / | ⚠️ Check config |
| Normalizer | / | ✅ Live |

---

## Emergency Contacts

| Issue | Contact | Escalation |
|-------|---------|------------|
| Service down | OpenClaw triage | Nirmal |
| Security issue | Immediate lock | Nirmal + Team |
| Data loss | Stop all deploys | Nirmal |

---

## Audit Trail

All changes logged to:
- GitHub Actions logs
- OpenClaw decision logs
- ACTIVITY_LOG.md (manual)
- Feature Status Tracker (BrandDocumentations)

---

**Remember: This is LIVE. Be careful. Verify everything.**
