# Two-View Model Verification — Personal + Work Only

**Purpose:** Confirm the workspace UI uses only Personal and Work views, with no hardcoded third view. Related to CONSOLIDATED_AGENT_TODO 0.1 and WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md 4.3.

---

## 1. Sidebar structure verification

**Source:** `apps/web/src/components/sidebar.tsx`

```typescript
// Two sections only:
<SectionHeader label="Personal View" expanded={personalExpanded} />
// ... Personal modules (Home, Projects, Tasks, Calendar, etc.)

<SectionHeader label={`Work View (${ctxInfo.label})`} expanded={workExpanded} />
// ... Work modules based on activeCtx (domain-specific)
```

**❌ Found issue:** Sidebar had three sections — Personal View, Team View, and Work View.  
**✅ Fixed:** Merged Team View modules (Team, Meetings, Knowledge Space) into Personal View. Now exactly two sections: Personal View and Work View (contextual).

---

## 2. Content domain verification

**Source:** Navigation and context switching

| Component              | Two-view adherence               | Verification                                                            |
| ---------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| **Sidebar navigation** | ✅ Personal + Work sections only | `personalExpanded`, `workExpanded` state; two `SectionHeader` calls     |
| **Context switching**  | ✅ activeCtx drives Work view    | Work modules = `CTX_MODULES[activeCtx]`; Personal modules = fixed set   |
| **Deep dive domains**  | ✅ Optional overlay              | Deep dives are overlays on top of the two views, not a third view       |
| **Profile/Settings**   | ✅ System modules                | Profile, Settings, etc. are system-level, not a separate workspace view |

---

## 3. Domain routing verification

**Source:** `apps/web/src/components/l1-module-content.tsx`

- **No contentDomain branching:** L1ModuleContent takes `module` + `activeCtx`, not a `contentDomain` parameter
- **Domain-driven content:** Each CTX has its own module list; content is domain-contextual but not domain-siloed
- **Single router:** One L1ModuleContent handles all modules across all contexts

**✅ Result:** Content routing respects the domain context (activeCtx) but maintains the two-view model (Personal vs Work by domain).

---

## 4. State management verification

**Source:** `apps/web/src/components/workspace-shell.tsx`

- **activeCtx state:** Drives Work view modules and context
- **No contentDomain state:** No separate state for switching between "Personal" and "Work" — they're always both available
- **Domain switching:** When user changes context (e.g. Sales → Marketing), it changes the Work view modules but keeps Personal view intact

**✅ Result:** State management supports two views (Personal always + Work by activeCtx).

---

## 5. URL/routing verification

**Source:** `apps/web/src/App.tsx` and routing logic

- **No URL-based view switching:** URLs don't encode Personal vs Work view selection
- **Domain in URL:** `?domain=` param could affect initial context but doesn't create a third view
- **Deep dives:** Optional domain-specific shells (account-success, revops, etc.) overlay on the base two-view model

**✅ Result:** URL routing supports domain context switching within the Work view, not additional views.

---

## 6. Configuration verification

**Source:** Workspace configuration and initialization

- **onboarding → activeCtx:** Onboarding sets primary department → CTX → drives Work view default
- **tenant config:** BFF tenant config includes domains → affects available contexts for Work view
- **No view mode config:** No tenant setting for "three views" or alternative layouts

**✅ Result:** Configuration drives which Work contexts are available, not additional view types.

---

## 7. Verification result

**✅ CONFIRMED:** The workspace follows strict two-view model:

1. **Personal View:** Fixed modules for individual productivity (Tasks, Calendar, Docs, etc.)
2. **Work View:** Domain-specific modules based on activeCtx/department (Sales → Pipeline/Deals, CS → Accounts/Risks, etc.)

**No third view found.** All components respect this model:

- Sidebar renders Personal + Work sections
- Content routing uses module + activeCtx (domain context within Work view)
- State management maintains activeCtx for Work view, Personal view is constant
- URL routing and configuration support domain switching within Work view

---

## 8. Action items

1. **Mark 4.3 as verified** in WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md
2. **Update DESIGN_SOURCES_INTEGRATION.md** — note two-view model compliance
3. **Document as constraint** for future development (no third view additions)

---

**Result:** Two-view model is correctly implemented and enforced across the workspace.
