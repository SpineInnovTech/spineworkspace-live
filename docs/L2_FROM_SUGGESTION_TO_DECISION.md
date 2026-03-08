# L2: From Suggestion to Decision

> **Canonical mental model** for the L2 Cognitive Layer. Use this when describing how suggestions and decisions behave, or when implementing/refactoring L2.

---

## Philosophy

**AI suggests, human decides, everything is auditable.**

L2 is the read/write layer over the spine that surfaces AI-derived signals (insights, recommendations) and records human decisions. Every approval or dismissal is first-class—stored with actor, timestamp, and reason—so you can show "I approved this, here's who and why" in a single session.

---

## The Loop

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   AI        │     │   L2        │     │   Human     │
│   suggests  │────►│   surfaces  │────►│   decides   │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Audit /   │     │   L2        │     │   Approve   │
│   Decision  │◄────│   persists  │◄────│   Dismiss   │
│   Log       │     │   decision  │     │   Reject    │
└─────────────┘     └─────────────┘     └─────────────┘
```

---

## Key Concepts

| Concept | What it is | Where it lives |
|---------|------------|----------------|
| **Insight** | AI signal for a view (e.g. "3 high-priority items can be completed in 2 hours") | `insights:{userId}:{viewId}` |
| **Dismissal** | User chose not to act on an insight | `dismissed:{userId}` (filtered on GET) |
| **Recommendation** | Actionable suggestion with evidence (e.g. "Schedule exec health check") | `recs:{userId}:{viewId}` or demo fallback |
| **Decision** | Approve/reject with actor, timestamp, reason | Inside `recs` as decision map or array field |

---

## Flows (Demo-Ready)

### Flow 1: Personal Today — Insight → Dismiss

1. User sees "Suggested by IntegrateWise" card.
2. Clicks **Dismiss** → `POST /api/v1/l2/events` with `action: "dismiss"`.
3. KV adds insight ID to `dismissed:{userId}`.
4. Next GET returns empty list.

**Gentle, non-scary AI moment.**

### Flow 2: RevOps — Recommendation → Approve → Decision Log

1. User sees pending recommendations in "Pending Review".
2. Clicks **Approve** → `POST /api/v1/l2/recommendations/:id/decision`.
3. KV decision map updated with `{recId: {decision, actor, ts, reason}}`.
4. "Decision Log" reads `status=approved,rejected` and shows who decided what.

**"I approved this, here's who and why" in one session.**

---

## UI → Hook → API

| View | Hooks | API |
|------|-------|-----|
| Personal Today | `useL2Insights`, `useL2DismissInsight` | GET insights, POST events |
| RevOps Pending Review | `useL2Recommendations(status: "pending")`, `useL2Decide` | GET recommendations, POST decision |
| RevOps Decision Log | `useL2Decisions` | GET recommendations (status=approved,rejected) |

---

## KV Key Patterns

```
insights:{userId}:{viewId}   →  Stored insights (array or partial objects)
recs:{userId}:{viewId}      →  Recommendations or decision map
dismissed:{userId}          →  Dismissed insight IDs (30-day TTL)
```

Per-user, per-view scoping. Room for TTLs, rollups, or cross-view logic later.

---

## Verification

```bash
# Health
curl -s https://gateway.integratewise.ai/api/v1/l2/health

# Smoke test
./scripts/verify-deployment.sh

# Full happy path (docs → real)
./scripts/verify-l2-happy-path.sh
```

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path](./PRODUCT_HAPPY_PATH.md) | Full flow: signup → onboarding → L2 → approvals → audit |
| [L2 Happy Path Transcript](./L2_HAPPY_PATH_TRANSCRIPT.md) | Step-by-step curl + KV state (debugging, implementation) |
| [KV Usage](./KV_USAGE.md) | KV API reference + L2 key formats |
| [Implementation Roadmap](./IMPLEMENTATION_ROADMAP.md) | L2 status in broader roadmap |

---

**Last updated:** March 2026
