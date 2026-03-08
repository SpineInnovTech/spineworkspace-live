# Error Handling by Layer

> **Error families** that apply across all personas and flows. Same few families, different UI labels. Rule: **never lose what the user typed or selected; failures are recoverable, not destructive.**

---

## 1. Auth & Onboarding Errors

### What can go wrong

- Supabase auth fails (network, wrong config, provider issues)
- Invite token expired or invalid
- Onboarding step fails to save (tenant/world selection, connector step)

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Auth error** | Calm inline message: "We couldn't sign you in. Try again or use email login." Log error, link to Status/Support if persistent. Never dump raw error text. |
| **Expired invite** | "This invite link has expired. Ask your admin for a fresh invite." + link to generic sign-in. |
| **Onboarding save failure** | Keep form state. Inline: "We couldn't save this step. Your answers are still here—try again in a moment." Don't kick back to login. |

**Rule:** Never lose what the user typed or selected; failures are recoverable, not destructive.

---

## 2. Connector & Ingest Errors (Tools)

### What can go wrong

- OAuth handshake fails or is cancelled
- Scopes incomplete (user grants fewer permissions than expected)
- Connector service down or rate-limited
- Webhooks misconfigured or 4xx/5xx from source tools

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **OAuth failure** | Stay in "Connect tools" step. "We couldn't connect to X. No data was imported. Try again or connect a different tool." Don't mark B1/B2 hydration as done. |
| **Insufficient scopes** | "We have access to basic data from X, but not Y/Z. Some features may be limited." Offer "Fix permissions" link with clear scopes list. |
| **Connector down** | Soft warning, not blocker: "We're having trouble reaching X. We'll keep retrying; your workspace is still available." Annotate tool with yellow state. |
| **Webhook/ingest errors** | Ingest errors → DLQ/ops views. UI: "Last sync failed, retrying" + gentle CTA to contact support if persistent. |

**Pattern:** Connector issues degrade freshness, not access to the workspace.

---

## 3. Pipeline / Normalizer / Spine Errors

### What can go wrong

- Messages stuck in `pipeline.process` or DLQ
- Schema drift / unparseable events
- Spine or entity lookups failing

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Partial data** | Info banner on affected views: "Some data might be missing while we resync your tools." View still loads with whatever is available. |
| **Segment/metric unavailable** | Replace specific widget with inline "We couldn't compute this metric right now." Don't break the entire dashboard. |
| **Entity missing** | On click-through to unresolved entity: 1-card "We couldn't find this item" state with "View underlying tool" link. |

**Pattern:** Pipeline issues never produce a blank screen; they produce "degraded but understandable" views.

---

## 4. L2 / Insights / Recommendations Errors

### What can go wrong

- L2 worker down or KV binding misconfigured
- KV read/write failures
- Inconsistent or unexpected KV shape
- POST decision or events failing

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Health failure** | `useL2*` hooks treat L2 as optional frosting. If `/health` or core calls fail: hide L2 cards, fall back to baseline UI copy (existing Today/Dashboard content). |
| **Read failure** | Log error, return `[]` to UI. "Suggested by IntegrateWise" section quietly disappears instead of throwing errors. |
| **Write failure (dismiss/decision)** | Optimistic UI update with background write. If write fails: toast "We couldn't save this decision. It may reappear later." Keep UI as is. No double-actions or infinite spinners. |

**Pattern:** L2 failure never blocks the main work; it just removes "smart suggestions" until it's back.

---

## 5. Intelligence / Act / Governance Errors

### What can go wrong

- `govern` rules misconfigured or reject actions unexpectedly
- `act` worker fails to execute (feature flag change, CRM update)
- MCP tool errors (internal tools returning 4xx/5xx)

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Govern rejection** | "This action doesn't meet your organization's safety rules, so we didn't run it." Offer "View policy" for admins. |
| **Act failure** | "We couldn't complete this action in X. Nothing was changed. Try again or do this directly in X." Log error event tied to decision ID. |
| **MCP tool error** | In action details: "The connected tool returned an error. We didn't change anything." Include diagnostics snippet for admins, not end users. |

**Pattern:** For IT/DevOps: fails safe, leaves audit logs. For others: clear, non-scary message.

---

## 6. Knowledge / Search / AI Session Errors

### What can go wrong

- Knowledge worker unavailable
- Search index incomplete or out of sync
- AI session fails (LLM error, timeout, quota)

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Search failure** | "We couldn't search everything right now. Try again or narrow your search." Show recent content or cached results instead of empty screen. |
| **Partial search** | "Results may be incomplete while we catch up with your latest changes." |
| **AI session failure** | "I couldn't get an answer from the AI right now. Your data is safe—try again in a bit." Never show raw stack traces; log server-side. |

**Pattern:** "Occasional dumbness," not "the page crashed."

---

## 7. Audit / Evidence / Admin Errors

### What can go wrong

- Audit log query too large / times out
- Evidence link broken (entity deleted, tool disconnected)
- Admin routes gated incorrectly

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Audit query failure** | Banner in Audit view: "We couldn't load all history right now. Try a shorter date range." Keep partial results if loaded. |
| **Missing evidence** | "We can't show all of the original evidence (e.g., the tool was disconnected), but here's what we still have." Don't hide the decision—always show that the action happened. |
| **Unauthorized access** | Clear 403 UI: "You don't have access to this section. Ask your admin if you think this is a mistake." |

**Pattern:** IT/Finance/Security must see some history and know exactly what's missing and why.

---

## 8. Infra / Deploy / Version Skew Errors

### What can go wrong

- Worker deployments partially succeed; gateway routes to old/new versions
- Queues missing or mis-bound (e.g., `connector.inbound`)
- pnpm lockfile / CI issues

### Product behavior

| Scenario | Behavior |
|----------|----------|
| **Health checks** | `verify-deployment.sh` + worker `/health` endpoints block promotion of broken deploy. User never sees half-wired environment. |
| **Feature flags** | New features (especially L2-heavy) behind flags. If deploy regresses, turn off flags without rolling back everything. |
| **Version skew** | Clients tolerate older response shapes (extra fields, missing optional fields) so they don't explode when one worker is ahead. |

**Pattern:** If deploys are bad, we don't ship them; if partial features misbehave, we hide them and fall back.

---

## Implementation Checklist

| Layer | Hooks / Components | Fallback |
|-------|--------------------|----------|
| Auth | AuthProvider, AppShell | Inline message, retry |
| Connectors | Connector UI, hydration | Yellow state, "retrying" |
| Pipeline | BFF, dashboard widgets | Partial data, "metric unavailable" |
| L2 | useL2Insights, useL2Recommendations, useL2Decide | `[]`, hide cards, optimistic + toast |
| Govern/Act | Approval flow, action panel | "Didn't run", "View policy" |
| Knowledge | Search, AI session | Cached results, "try again" |
| Audit | AuditLogsView, evidence drawer | Partial results, "what we still have" |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path](./PRODUCT_HAPPY_PATH.md) | RevOps happy path |
| [Error Narrative: RevOps](./ERROR_NARRATIVE_REVOPS.md) | "What happens when things break" for RevOps |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
