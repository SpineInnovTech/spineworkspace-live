# Reach Roadmap — UX, Architecture, Go-to-Market

> Coordinated pass across three layers to improve adoption and how people talk about IntegrateWise.

## 1. L2 from stub → visible superpower ✅ (Phase 2 done)

- **Backend:** L2 returns demo insight for `viewId=personal-today`; POST /events accepts user actions (dismiss); POST /decision accepts approve/reject.
- **Frontend:** "Suggested by IntegrateWise" card with What it found + Why it matters + Approve/Dismiss.
- **Next:** Add KV binding (`L2_INSIGHTS`) for persistence; wire Flow A/B/C → recordEvent.

## 2. Infra blocker fixed ✅

- **Gateway:** Removed unused `connector.inbound` queue binding. Deploy no longer blocked.
- **To re-enable:** When connector webhook ingestion needs a queue, create `connector.inbound` and add binding back.

## 3. Audit logs (pending)

- Ensure `/api/v1/cognitive/audit` and BFF `getAuditLog` return real entries (who/what/when/evidence).
- UI: Status indicators, filterable (actor, date, tool, decision), "Export audit trail" / "Share with compliance".

## 4. Cognitive routes (pending)

- Pick one vertical: e.g. RevOps `health-score` + `churn` under `/api/v1/intelligence/accelerator/*`.
- Make `/api/v1/cognitive/evidence/:id` return live evidence for "View Evidence" panel.
- Hide or mark "Coming soon" for unimplemented surfaces.

## 5. Landing page alignment (pending)

- Lead with: connected pipeline, approval-first AI, search/memory.
- De-prioritize jargon (MCP internals, colony orchestration) unless visible in UI.

## 6. Five-minute demo (pending)

1. Connector → link one tool (Gmail/HubSpot).
2. Pipeline → normalize small dataset.
3. Show: Dashboard, one L2 insight in Personal Today, Approve/Dismiss + audit entry.
4. Record video; align Home page to this flow.

---

**Core move:** One vertical slice (Personal Today + L2 + audit + one accelerator) coherent across backend, UX, and website.
