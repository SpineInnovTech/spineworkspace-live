# L2 Happy Path Transcript

End-to-end flow: insight → dismiss, recommendation → approve → KV → UI. Use this as a debugging reference and to explain how L2 works.

> **Mental model:** See [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md). **Full product flow:** [Product Happy Path](./PRODUCT_HAPPY_PATH.md).

---

## Prerequisites

- L2 Worker deployed with `L2_INSIGHTS` KV binding (namespace `7a963c65b18941839f832c8fd7c4866a`)
- Gateway routing `/api/v1/l2/*` → L2
- Test user: `test-user` (or your Supabase user ID when logged in)

**Run the flow:** `./scripts/verify-l2-happy-path.sh` or `BASE_URL=https://gateway.integratewise.ai ./scripts/verify-l2-happy-path.sh`

---

## Flow 1: Personal Today — Insight + Dismiss

### 1.1 Initial KV state (optional seed)

| Key | Value |
|-----|-------|
| `insights:test-user:personal-today` | `[{"id":"demo-personal-today-1","type":"nudge","title":"Morning focus block","priority":"high"}]` |
| `dismissed:test-user` | `[]` |

### 1.2 GET insights

```bash
curl -s "https://gateway.integratewise.ai/api/v1/l2/insights?domain=PERSONAL&viewId=personal-today&userId=test-user"
```

**Response:** Array with one insight (L2 normalizes partial objects, fills `body`/`createdAt`).

### 1.3 User dismisses insight (UI: "Dismiss" on Suggested by IntegrateWise card)

```bash
curl -X POST "https://gateway.integratewise.ai/api/v1/l2/events" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "user_action",
    "source": "hub-today",
    "payload": {
      "action": "dismiss",
      "insightId": "demo-personal-today-1",
      "userId": "test-user"
    }
  }'
```

**KV after:** `dismissed:test-user` = `["demo-personal-today-1"]`

### 1.4 GET insights again

Same request as 1.2. **Response:** `[]` (dismissed insights filtered out).

---

## Flow 2: REVOPS Pending Review — Approve recommendation

### 2.1 Initial KV state (optional seed)

| Key | Value |
|-----|-------|
| `recs:test-user:pending-review` | `{}` (empty decision map) or omit (backend returns demo recs) |
| `recs:test-user:personal-today` | `{"demo-rec-1":{"decision":"approve","actor":"test-user","ts":1741392000000}}` (if pre-seeded) |

Without KV for `recs:test-user:pending-review`, L2 returns `DEMO_RECOMMENDATIONS` (demo-rec-1, demo-rec-2).

### 2.2 GET recommendations (pending)

```bash
curl -s "https://gateway.integratewise.ai/api/v1/l2/recommendations?domain=REVOPS&viewId=pending-review&userId=test-user&status=pending"
```

**Response:** `[{"id":"demo-rec-1",...},{"id":"demo-rec-2",...}]` (or merged with decision map if KV exists).

### 2.3 User approves demo-rec-1 (UI: Approve in ApprovalModal)

```bash
curl -X POST "https://gateway.integratewise.ai/api/v1/l2/recommendations/demo-rec-1/decision" \
  -H "Content-Type: application/json" \
  -d '{
    "decision": "approve",
    "reason": "Scheduling exec sync",
    "actor": "test-user",
    "viewId": "pending-review"
  }'
```

**Backend behavior:**
- When `viewId` is provided: creates or updates `recs:{userId}:{viewId}` with the decision map
- When no `viewId`: iterates over existing keys (legacy)
- If no KV: stores in in-memory fallback (per-worker, lost on cold start)

**KV after (when key exists):**
```json
{
  "demo-rec-1": {
    "decision": "approve",
    "actor": "test-user",
    "ts": 1741392000000,
    "reason": "Scheduling exec sync"
  }
}
```

### 2.4 GET recommendations (approved) — Decision log view

```bash
curl -s "https://gateway.integratewise.ai/api/v1/l2/recommendations?domain=REVOPS&viewId=decision-log&userId=test-user&status=approved,rejected"
```

**Response:** Includes `demo-rec-1` with `status: "approved"`, `decidedAt`, `decidedBy`, `reason`.

---

## Flow 3: UI reflection

| View | Hook | What user sees |
|------|------|----------------|
| **Personal Today** | `useL2Insights`, `useL2DismissInsight` | "Suggested by IntegrateWise" card; Dismiss removes it |
| **REVOPS Pending Review** | `useL2Recommendations(status: "pending")`, `useL2Decide` | PendingApprovalsCard; Approve/Reject opens ApprovalModal |
| **REVOPS Decision Log** | `useL2Decisions` → `listDecisions` | List of approved/rejected with actor, timestamp, reason |

---

## KV key patterns (reference)

| Key | Format | Purpose |
|-----|--------|---------|
| `insights:{userId}:{viewId}` | `L2Insight[]` or partial `{id, title, type?, priority?}` | Stored insights |
| `recs:{userId}:{viewId}` | `L2Recommendation[]` or `{recId: {decision, actor, ts, reason?}}` | Recommendations or decision map |
| `dismissed:{userId}` | `string[]` | Dismissed insight IDs (30-day TTL) |

---

## Verification commands

```bash
# Health
curl -s https://gateway.integratewise.ai/api/v1/l2/health

# Smoke test (health + read)
./scripts/verify-deployment.sh

# Full happy path (insight → dismiss, rec → approve → decision log)
./scripts/verify-l2-happy-path.sh
# Or: BASE_URL=https://gateway-staging.integratewise.ai ./scripts/verify-l2-happy-path.sh
```

---

## Frontend → Backend mapping

| Frontend | API |
|----------|-----|
| `getInsights(ctx)` | `GET /api/v1/l2/insights?domain=&viewId=&userId=` |
| `getRecommendations(ctx, {status})` | `GET /api/v1/l2/recommendations?domain=&viewId=&userId=&status=` |
| `listDecisions(ctx)` | `GET /api/v1/l2/recommendations?domain=&viewId=&userId=&status=approved,rejected` |
| `decideOnRecommendation(ctx, id, {decision, reason})` | `POST /api/v1/l2/recommendations/:id/decision` with `actor`, `viewId` from ctx |
| `recordEvent({payload: {action:"dismiss", insightId, userId}})` | `POST /api/v1/l2/events` |
