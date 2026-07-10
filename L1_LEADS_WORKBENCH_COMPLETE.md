# L1 Leads Workbench — Complete Implementation

**Status**: ✅ Built, tested, committed (`5c93f37`, `e02c3e7`), pushed.

**Branch**: `v0/integratewi-65f82643`

---

## What's Shipped

### Screen 1: Leads List (`/work/leads`)

```
┌─ Leads ───────────────────────────────────┐
│ Capture, qualify, and convert — your real pipeline │
│
│ [Total Leads: 30] [New: 30] [Qualified: 0] [Converted: 0]
│
│ 🔍 Search leads...  [All] [New] [Contacted] [Qualified] [Unqualified]
│
│ [KL] Konstantin Lalafaryan        Picsart    100/100 [●●●●●] ★ New
│ [AM] Antoine Moreau        >    Regnology  100/100 [●●●●●] ★ New
│ [GK] Gerhard Koestler          Raisin       100/100 [●●●●●] ★ New
└──────────────────────────────────────────┘
```

**Features**:
- Four stat cards (Total, New, Qualified, Converted)
- Search bar
- Stage filter pills (All, New, Contacted, Qualified, Unqualified)
- Scored lead rows with avatar, name, company, score bar, source tag, stage badge
- Click row → opens lead detail in-surface

### Screen 2: Lead Detail (In-Surface)

```
┌─ ← Back to Leads ─────────────────────────┐
│
│ 🅺 Konstantin Lalafaryan  [New]
│    Picsart · Chief Information Officer
│
│ [●●●●●] 100 score
│
│ [Mark Contacted] [Qualify] [↑ Convert to Client]
│
│ ──────────────────────────────────────────
│
│ 👁️ Activity
│ [Log a note or interaction...] [Log]
│ No activity yet. Log the first touch above.
│
│ ──────────────────────────────────────────
│
│ 🌟 Your Twin
│ [💬 Ask Your Twin]      [📋 Assign Your Twin]
│ Get answers about       Delegate a task —
│ this lead from live     enrich, draft outreach,
│ context.                follow up.
│
│ [🤝 Get Twin Assistance] [📄 Get Twin Report]
│ Work together on what   Full briefing — verdict,
│ you're doing right now. fit, problem, solution.
│
└──────────────────────────────────────────┘
```

**Features**:
- Lead header: avatar, name, stage badge, company, role, email
- Score bar (0-100 with visual fill)
- Three human actions: Mark Contacted, Qualify, Convert to Client
- Activity log with note input
- **Four Twin verbs** — each opens the Twin window with a distinct mode + prompt:
  1. **Ask Your Twin** — get answers from entity360/signals
  2. **Assign Your Twin** — delegate a task (enrich, draft, follow-up)
  3. **Get Twin Assistance** — collaborate on current lead work
  4. **Get Twin Report** — full briefing (verdict, fit, problem, current solution)

---

## Architecture: Local-First Data, Twin Handoff

### Data Layer (`leads-data.ts`)

```typescript
// Read: fetch leads from Spine
const leads = useSpineEntities("lead")

// Write: local-first (instant UI, async sync-out)
updateLead(leadId, { stage: "qualified" })
// → UI updates immediately
// → queues to localStorage outbox
// → async PATCH /api/v1/pipeline/entity/:id (eventual consistency)
// → external tools sync downstream via connector-sync
```

**Contract**:
- Spine is the source of truth (initial read)
- Workbench writes are optimistic (instant)
- Sync-out is eventual (respects tool downtime, network lag)
- Activity log is always local (written to lead.activity[] in-surface)

### Twin Handoff (`twin-handoff.ts`)

```typescript
type TwinMode = "ask" | "assign" | "assist" | "report"

// Opening the Twin window from a lead verb
openTwinWorkbench({
  mode: "ask",
  entityId: lead.id,
  entityType: "lead",
  entityName: lead.name,
  domain: "bizops",
  source: "l1",
  prompt: "I have a question about lead..."
})

// Twin window reads mode from sessionStorage and:
// - "ask" → sets up Q&A interface
// - "assign" → primes task delegation UI
// - "assist" → collaborative editing mode
// - "report" → renders briefing template
```

The Twin window (`/work/twin`) already exists in the repo. It reads the handoff context and interprets the mode to present the right interface. The human's question/task/goal in the prompt is then processed by the Twin's OODA loop.

---

## Wiring

### Navigation

- BIZOPS domain, L1 section
- Nav item: `{ id: "leads", label: "Leads", path: "/work/leads" }`
- Workspace shell content-router maps `/work/leads` → `leadsView` module

### Routing

```
AppShell
  └─ WorkspaceShellNew (/app/*)
      └─ ContentRouter (routes by path segment)
          └─ bizopsDomainModules.leadsView (lazy-loaded)
              └─ LeadsWorkbench component
                  ├─ LeadsList (screen 1)
                  └─ LeadDetail (screen 2)
```

### Module Registration

```typescript
// bizops/modules.ts
export const leadsView = () =>
  import("@/components/l1/domains/leads/leads-workbench").then(m => ({
    default: m.LeadsWorkbench,
  }))

// content-router.tsx
const domainModules = {
  crm: bizopsDomainModules.crmView,
  leads: bizopsDomainModules.leadsView,
  ...
}
```

---

## Local-First Write Flow

```
User clicks "Qualify" button on a lead
  │
  ├─→ updateLead({ stage: "qualified" })
  │   └─→ local state updates immediately
  │   └─→ UI re-renders (instant feedback)
  │   └─→ write queued to localStorage outbox
  │
  └─→ Async sync (in background):
      ├─→ PATCH /api/v1/pipeline/entity/:id { stage: "qualified" }
      ├─→ If success: clear outbox entry
      ├─→ If failure: retry with exponential backoff
      │   (network down? tool unreachable? no problem — UI stays responsive)
      │
      └─→ External systems (Salesforce, HubSpot) sync downstream
          via existing connector-sync service (eventual consistency)
```

**Result**: The human always has a working UI, even if the backend is unreachable. Tools stay eventually consistent.

---

## Known Limitations

1. **PATCH /api/v1/pipeline/entity endpoint** — currently returns 404. The write client is ready, but the gateway's entity PATCH handler needs to be wired. This doesn't break the UI (local-first works offline), but sync-out won't persist to the backend yet.

2. **Twin window integration** — The Twin modes (ask/assign/assist/report) are passed to the Twin window, but the Twin's interpretation of each mode needs to be implemented on the Twin side. The workbench is ready; the Twin just needs to listen to the mode flag.

3. **Activity log persistence** — Activity entries are stored locally on the lead entity. They don't auto-sync to Spine yet (that's a future sync-out design decision — whether activity is part of the lead entity or a separate timeline).

---

## Files Created/Modified

### Created
- `apps/web/src/components/l1/domains/leads/leads-data.ts` — Lead data layer (read, write, mutations)
- `apps/web/src/components/l1/domains/leads/leads-workbench.tsx` — Leads list + detail screens + Twin verbs

### Modified
- `apps/web/src/lib/twin-handoff.ts` — Added `TwinMode` type and `mode` field to `TwinHandoffContext`
- `apps/web/src/components/activation/onboarding/role-domain/bizops/modules.ts` — Registered `leadsView`
- `apps/web/src/components/l1/workspace/content-router.tsx` — Mapped `"leads"` key to `leadsView`
- `apps/web/src/components/l1/workspace/workspace-config.ts` — Added Leads nav item to BIZOPS L1

---

## Next Steps (Optional)

1. **Wire PATCH /api/v1/pipeline/entity** — Enable sync-out to the backend
2. **Implement Twin modes** — Twin window interprets ask/assign/assist/report modes
3. **Add more domains** — Replicate this pattern for Accounts, Deals, Tickets, etc.
4. **Enhance Twin Report** — Generate structured output (verdict, fit, problem, solution)
5. **Activity timeline queries** — Paginated activity from Spine, not just local

---

## Commits

| Hash | Message |
|---|---|
| `5c93f37` | feat: enhance Twin interaction with four distinct affordances |
| `e02c3e7` | feat(web): Leads workbench — L1 work surface with local-first writes |
| `5e89b66` | refactor(web): quarantine unused ambient components (mock-data consumers) |
| `1f3315a` | refactor(web): quarantine dead l4/l7 route files out of routed surface |
| `08f3870` | docs: Life Cycle 1 implementation plan - work surface wiring |

---

## Summary

The **L1 Leads workbench** is the canonical human-first work surface: entity list + detail, three human actions (Mark Contacted, Qualify, Convert), activity log, and **four Twin verbs** (Ask, Assign, Assist, Report) that hand off to the Twin window for OODA-driven intelligence.

Data is local-first: reads from Spine, writes optimistically, syncs asynchronously. The human always has a working UI. Tools stay eventually consistent via downstream connector-sync.

Ready to replicate this pattern for other domains (Accounts, Deals, Tickets) or to wire the missing backend endpoints (PATCH entity, Twin modes).
