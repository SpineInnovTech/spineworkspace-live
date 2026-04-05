# Flow Architecture - Clean Structure

**Concept:** Cognitive Layer is the foundation. Flows (A, B, C) are modes. Domains are views.

---

## 🧠 Cognitive Layer (Foundation)

```
components/cognitive/          # Core cognitive system (all flows use this)
├── CognitiveLayer.tsx         # Main cognitive provider
├── cognitive-panel-provider.tsx
├── cognitive-triggers.tsx
├── panels/                    # L2 Context Panels
│   ├── context-panel.tsx
│   ├── think-panel.tsx
│   ├── trust-dashboard-panel.tsx
│   ├── spine-panel.tsx
│   ├── policy-panel.tsx
│   ├── workflows-panel.tsx
│   ├── simulation-panel.tsx
│   ├── proactive-twin-panel.tsx
│   ├── drift-detection-panel.tsx
│   ├── decision-memory-panel.tsx
│   └── correct-redo-panel.tsx
├── l2-drawer.tsx              # L2 Drawer container
├── l2-redirect.tsx            # L2 routing logic
└── domain-happy-path/         # Domain-specific happy paths
```

---

## 🌊 Flows (Modes of Operation)

```
components/flows/              # Different flow modes (all use cognitive layer)
├── flow-a/                    # Simple Mode (Minimal context)
│   ├── shell.tsx
│   └── workspace.tsx
│
├── flow-b/                    # Standard Mode (Moderate context)
│   ├── shell.tsx
│   └── workspace.tsx
│
└── flow-c/                    # Context-First Mode (Full cognitive)
    ├── shell.tsx              # L1 Shell
    ├── workspace/             # L1 Workspace
    │   ├── workspace-shell-new.tsx
    │   └── feature-bag-sidebar.tsx
    ├── module-content.tsx     # L1 Module content
    └── domains/               # Domain views under Flow C
        ├── marketing/
        ├── sales/
        ├── bizops/
        ├── account-success/
        ├── revops/
        ├── salesops/
        ├── finance/
        ├── it-admin/
        ├── procurement/
        ├── product-engineering/
        ├── service/
        ├── student-teacher/
        └── personal/
```

---

## 🎯 Alternative: Flatter Structure

```
components/
├── cognitive/                 # Cognitive layer (shared)
│   ├── panels/
│   └── ...
│
├── shell/                     # L1 Shell (unified)
│   ├── UnifiedShell.tsx
│   ├── MainSidebar.tsx
│   └── TopBar.tsx
│
├── workspace/                 # L1 Workspace
│   ├── workspace-shell-new.tsx
│   └── feature-bag-sidebar.tsx
│
├── l1-content/                # L1 Content
│   └── module-content.tsx
│
└── domains/                   # Domain views (L1 level)
    ├── marketing/
    ├── sales/
    └── ...
```

---

## 🔑 Key Principle

**Cognitive Layer ≠ Flow C**

- Cognitive Layer is the **brain** (available to all flows)
- Flow C is one **mode** (context-first, full cognitive)
- Flow A might be **simple mode** (minimal cognitive)
- Flow B might be **standard mode** (moderate cognitive)

All flows can access the cognitive layer — they just use different amounts of it.

---

## 📁 Recommended Cleanup

**Current Confusion:**
```
components/
├── marketing/          ← Top-level (wrong - should be under domains/)
├── sales/              ← Top-level (wrong)
├── business-ops/       ← Top-level (wrong)
├── website/            ← Top-level (unused)
├── cognitive/          ← Correct (shared layer)
├── shell/              ← Correct (L1)
├── workspace/          ← Correct (L1)
└── domains/            ← Correct but incomplete
```

**Target Structure:**
```
components/
├── cognitive/          # Shared cognitive layer
├── shell/              # L1 Shell
├── workspace/          # L1 Workspace
├── l1-content/         # L1 Content modules
├── domains/            # All domain views
│   ├── marketing/
│   ├── sales/
│   ├── bizops/
│   └── ...
└── l0/                 # Onboarding (separate)
    └── onboarding/
```

---

## ✅ Action Plan

1. **Move** `marketing/` → `domains/marketing/` (merge with existing)
2. **Move** `sales/` → `domains/sales/` (merge with existing)
3. **Move** `business-ops/` → `domains/bizops/` (or rename to business-ops/)
4. **Delete** `website/` (unused)
5. **Keep** `cognitive/` at top level (shared)
6. **Keep** `shell/`, `workspace/` at top level (L1)
