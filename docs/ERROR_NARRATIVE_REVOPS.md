# Error Narrative: RevOps — "What Happens When Things Break"

> A single user-visible story of how errors surface for a RevOps leader, woven through their journey. Error behavior feels as intentional as the happy path.

---

## The RevOps Journey (Recap)

Signup → onboarding (Revenue Ops world, connect HubSpot/Salesforce) → workspace → Personal Today → RevOps Dashboard → Pending Review → approve recommendation → Decision Log → Audit.

---

## When Things Break: Layer by Layer

### 1. Signup & Onboarding

**Scenario:** Supabase auth fails mid-signup (network blip, provider timeout).

**What they see:** Calm inline message: "We couldn't sign you in. Try again or use email login." No raw error. If it persists, a link to Status or Support.

**Scenario:** They pick Revenue Ops, select HubSpot, click Connect—OAuth handshake fails.

**What they see:** They stay on the same "Connect tools" step. Message: "We couldn't connect to HubSpot. No data was imported. Try again or connect a different tool." Their world selection (Revenue Ops) is still there. B1/B2 hydration is not marked done. They can retry without losing context.

**Scenario:** They complete connector step, click Next—onboarding save fails (backend 500).

**What they see:** "We couldn't save this step. Your answers are still here—try again in a moment." Form state preserved. No redirect to login. They hit "Next" again when ready.

---

### 2. First Workspace Load

**Scenario:** Connector is down or rate-limited. HubSpot sync hasn't run in 2 hours.

**What they see:** Workspace loads. Dashboard shows cards. A soft warning on the HubSpot connection card: "We're having trouble reaching HubSpot. We'll keep retrying; your workspace is still available." Yellow state, not red. They can still navigate, see cached data, use L2. Freshness degrades; access does not.

**Scenario:** Pipeline has messages stuck in DLQ. Some entities are missing.

**What they see:** Info banner at top of Dashboard: "Some data might be missing while we resync your tools." Pipeline totals might be partial. A specific widget (e.g., "Forecast by stage") shows "We couldn't compute this metric right now." The rest of the dashboard works. No blank screen.

---

### 3. Personal Today & L2 Insights

**Scenario:** L2 worker is down or KV binding misconfigured.

**What they see:** Personal Today loads. The "Suggested by IntegrateWise" card simply doesn't appear. No error, no spinner. They see the rest of Today (calendar, tasks, etc.). L2 is optional frosting; when it fails, it disappears quietly.

**Scenario:** They click Dismiss on an insight—POST to `/api/v1/l2/events` fails.

**What they see:** Optimistic update: the card disappears immediately. In the background, the write fails. A small toast: "We couldn't save this decision. It may reappear later." The UI stays as is. No double-dismiss, no infinite loading.

---

### 4. Pending Review & Approvals

**Scenario:** L2 recommendations read fails (KV error, worker timeout).

**What they see:** Pending Review loads. The recommendations section shows baseline content (e.g., empty state or fallback copy). No "Suggested by IntegrateWise" cards. No thrown error. They can still use the rest of the view.

**Scenario:** They approve a recommendation—POST decision succeeds, but Act worker fails to create the CRM task.

**What they see:** Decision is recorded (they see it in Decision Log). A separate message: "We couldn't complete this action in HubSpot. Nothing was changed. Try again or do this directly in HubSpot." The approval stands; the downstream action didn't. Clear, non-scary.

**Scenario:** They approve an action that Govern rules block (e.g., "no auto-actions without approval" but the rule is misconfigured).

**What they see:** "This action doesn't meet your organization's safety rules, so we didn't run it." Option to "View policy" for admins. The decision is still logged as "approved" but the action was blocked. Audit trail intact.

---

### 5. Decision Log & Audit

**Scenario:** Audit log query times out (too large date range).

**What they see:** Banner inside Audit view: "We couldn't load all history right now. Try a shorter date range." If partial results were already loaded, they stay. They can narrow the filter and retry.

**Scenario:** They click "View evidence" on an old decision—the underlying tool was disconnected, evidence is gone.

**What they see:** "We can't show all of the original evidence (e.g., the tool was disconnected), but here's what we still have." The decision row is still visible: who approved what, when. The evidence panel shows what's left (e.g., L2 signals, timestamps). The action happened; some context is missing. Clear, not hidden.

---

### 6. Knowledge & Search (If They Use It)

**Scenario:** They search "Acme renewal" in Knowledge—worker unavailable.

**What they see:** "We couldn't search everything right now. Try again or narrow your search." Recent content or cached results shown instead of empty screen.

**Scenario:** AI session fails (LLM timeout).

**What they see:** "I couldn't get an answer from the AI right now. Your data is safe—try again in a bit." No stack trace. No crash.

---

## Summary: RevOps Error Principles

| Principle | Behavior |
|-----------|----------|
| **Never lose input** | Form state, selections, and context preserved on save failure. |
| **Degrade, don't block** | Connector/pipeline issues → partial data, info banners. Workspace stays usable. |
| **L2 is optional** | When L2 fails, cards disappear; baseline UI remains. No errors thrown. |
| **Optimistic + toast** | Dismiss/decision: update UI first; if write fails, toast and keep state. |
| **Action failure ≠ decision failure** | Approval can succeed while Act fails; show both outcomes clearly. |
| **Audit survives** | Even when evidence is missing, the decision is visible. "What we still have." |
| **No raw errors** | User-facing copy is calm and actionable; technical details logged server-side. |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Error Handling by Layer](./ERROR_HANDLING_BY_LAYER.md) | Error families across all personas |
| [Product Happy Path](./PRODUCT_HAPPY_PATH.md) | RevOps happy path |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
