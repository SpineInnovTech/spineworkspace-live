# SpineWorkspace Design Language v1

> **Status: FROZEN (v1.0)** — 2026-09-02
> This document is the design-language contract for all SpineWorkspace / SpineWorkspace surfaces.
> It mirrors the frozen architecture: **Spine = context. Twin = cognition. Workbench = human experience.**
> Product: **SpineWorkspace**. Company/platform: **SpineWorkspace**.

---

## 1. Purpose

One conceptual system — one Twin carrying cognitive load, one Spine Fabric carrying integration and context-switching load, one loop returning reality to Spine — must be expressed as **one design language**, not several product brands.

This language replaces the previously competing visual systems (warm-copper spine theme, green marketing theme, emerald platform console, light CRM doc, forest paper One Access theme).

**One visual system. Multiple product surfaces. One interaction grammar. Different density — never different brands.**

---

## 2. Relationship to frozen contracts

This language is subordinate to [`ARCHITECTURE_LOCK.md`](../architecture/ARCHITECTURE_LOCK.md) and inherits its UI laws:

| Law                                                               | Design consequence                                                                                                                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Twin Law** — Twin is a capability of the Workbench, not a panel | Twin components are **contextual grammar** (proposal cards, approvals, verification receipts, invocation controls). No persistent Twin column, sidebar, or pane exists in this system. |
| **Silence Law** — Twin prefers silence                            | Twin surfacing is opt-in or result-driven ("proposals awaiting you"). Never ambient chatter.                                                                                           |
| **One surface** — no L1/L2/L4/L7 layers in UI                     | No layer names appear in navigation, components, or copy.                                                                                                                              |
| **Workbench is the role-specific projection**                     | Surfaces differ by projection and density, never by identity.                                                                                                                          |
| **Governance gates consequential action**                         | Approval components are first-class, visually distinct, and cannot be styled into ordinary buttons.                                                                                    |

---

## 3. Foundation

### 3.1 Color — Salesforce blue base on white

**Base identity: Salesforce blue and white.** Light surfaces are pure white (`--iw-bg-primary: #ffffff`); the primary action color is the Salesforce blue (Lightning palette: `#0176D3` light, `#00A1E0` dark). Neutral, professional, light-first with full dark mode. Brand color is **not** used to distinguish products; semantic tokens are.

Core tokens use the `--iw-*` namespace. shadcn-compatible aliases (`--background`, `--primary`, …) are provided so Tailwind utilities (`bg-background`, `text-muted-foreground`) resolve.

| Token                 | Light     | Dark      | Role                                             |
| --------------------- | --------- | --------- | ------------------------------------------------ |
| `--iw-bg-primary`     | `#ffffff` | `#0f1115` | App background                                   |
| `--iw-bg-secondary`   | `#f7f8fa` | `#131720` | Secondary surface                                |
| `--iw-bg-card`        | `#ffffff` | `#161a22` | Cards, panels                                    |
| `--iw-bg-elevated`    | `#ffffff` | `#1c212b` | Popovers, dialogs                                |
| `--iw-border`         | `#e4e7ec` | `#262b35` | Default border                                   |
| `--iw-border-strong`  | `#cdd2da` | `#343b47` | Emphasized border                                |
| `--iw-text-primary`   | `#111827` | `#e6e8ec` | Primary text                                     |
| `--iw-text-secondary` | `#4b5563` | `#9aa3b2` | Secondary text                                   |
| `--iw-text-muted`     | `#6b7280` | `#6e7686` | Muted text                                       |
| `--iw-primary`        | `#0176d3` | `#00a1e0` | Primary action — **Salesforce blue** (Lightning) |
| `--iw-primary-hover`  | `#014486` | `#4db8ec` | Primary hover                                    |
| `--iw-success`        | `#16a34a` | `#22c55e` | Success / healthy / verified                     |
| `--iw-warning`        | `#d97706` | `#f59e0b` | Warning / degraded / pending                     |
| `--iw-danger`         | `#dc2626` | `#ef4444` | Danger / denied / revoked                        |
| `--iw-info`           | `#0284c7` | `#38bdf8` | Informational states                             |
| `--iw-ring`           | `#0176d3` | `#00a1e0` | Focus ring                                       |

Rules:

1. Never hard-code hex values in components — only tokens.
2. Semantic colors carry meaning (`success` = verified/healthy, `warning` = degraded/pending, `danger` = blocked/denied). Never use them decoratively.
3. Evidence and governance states use the same semantic colors everywhere: a `verified` receipt and a `healthy` connector are the same green.

### 3.2 Typography

| Token                        | Value                                 |
| ---------------------------- | ------------------------------------- |
| `--iw-font-sans`             | Inter, system-ui stack                |
| `--iw-font-mono`             | IBM Plex Mono / ui-monospace stack    |
| Scale                        | 12 / 13 / 14 (body) / 16 / 20 / 24 px |
| Data (IDs, receipts, hashes) | Always mono                           |

### 3.3 Spacing, radius, elevation

- Spacing: 4px base grid (4/8/12/16/24/32/48).
- Radius: `--iw-radius: 8px`; sm 6px, lg 12px, full for pills.
- Elevation: layered surfaces, not glass. Shadows: `sm` (cards), `md` (popovers), `lg` (dialogs).
- **Density modes**: `comfortable` (default, Workbench) and `compact` (platform/console surfaces). Density changes spacing, never identity.

### 3.4 Motion

- 120–180ms ease-out for state changes; no decorative animation.
- Respect `prefers-reduced-motion` globally (provided by the token stylesheet).

---

## 4. Component layers

```text
IW Design System (@spineworkspace/design-system)
├── Foundation        tokens.css + typed tokens (this contract, machine-readable)
├── Core              Button, IconButton, Input, Textarea, Badge, Card, Dialog,
│                     Sheet, Table, CommandBar, Tabs, Select, Checkbox, Switch,
│                     Progress, Skeleton, Toast, Status
├── Spine             Entity, Field, Evidence, Event, Work, KPI
├── Twin              ContextAssembly, Proposal, Approval, Verification, Invocation
└── Platform          Connector badges, Banner, Panel, EmptyState, PageHeader,
                      OneAccess shell, access-context models
```

### 4.1 Core

Ordinary interactive primitives. No domain semantics.

### 4.2 Spine — Business Context as UI primitives

The fields, relationships, events, decisions, work and evidence of the Spine are **first-class components**, so any surface can render the same context the same way:

| Component                     | Renders                                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `EntityCard` / `EntityHeader` | A business entity (customer, deal, person) with identity, type, health and owner — plus its `ContextSection`, `WorkSection` slots |
| `Field`                       | A labeled factual field (label + value), e.g. `ARR $1.2M`                                                                         |
| `EvidenceRef`                 | Provenance pointer: source, timestamp, confidence                                                                                 |
| `EventItem` / `EventTimeline` | A dated business event; changes feed re-ingestion awareness                                                                       |
| `WorkItem` / `WorkList`       | Work as coordination unit — status, allocation (human/twin/agent), due                                                            |
| `KPI`                         | A named measurement with value, delta, target                                                                                     |

An entity view composed from these primitives always reads:

```text
ENTITY  →  CONTEXT (changes, commitments, relationships, decisions, evidence)
        →  WORK (open work, approvals, next actions)
```

### 4.3 Twin — contextual cognitive grammar

Twin never appears as a standing panel. It appears **in context**, through exactly five grammar elements:

| Component                 | Grammar                                                               | States                                    |
| ------------------------- | --------------------------------------------------------------------- | ----------------------------------------- |
| `TwinInvocation`          | "Ask your Twin" / "Assign your Twin" controls placed inside a context | invoke / assign                           |
| `TwinContextAssembly`     | What the Twin looked at ("Based on…") — bounded, inspectable          | collapsed / expanded                      |
| `TwinProposalCard`        | A recommendation with rationale and proposed work                     | proposed / accepted / dismissed           |
| `TwinApprovalCard`        | A consequential action awaiting governed approval                     | awaiting / approved / rejected            |
| `TwinVerificationReceipt` | Execution result with verification + reconciliation state             | executed / verified / reconciled / failed |

Rules:

1. Twin output is always **attributed** (Twin mark) and **bounded** (visible context assembly).
2. A proposal is not authority: acceptance routes through Governance; `TwinApprovalCard` is the only path to consequential execution.
3. Every executed action can be traced to a receipt (`executed → verified → reconciled`), mirroring the Spine loop.
4. No floating chatbot. No persistent assistant column. Invocation is contextual, response is a card in the flow.

### 4.4 Platform — integration and governance surfaces

Connector, capability, grant, lifecycle and matrix states; banners; empty states; page headers; the One Access shell. Ported from the One Access theme onto foundation tokens — same states, one identity.

---

## 5. Surfaces and density

| Surface                                                                                                     | Projection                 | Density     |
| ----------------------------------------------------------------------------------------------------------- | -------------------------- | ----------- |
| SpineWorkspace Workbench (`apps/web` — the only Workspace surface, including its `(workspace)` route group) | Human work experience      | comfortable |
| Marketing site (`apps/marketing`)                                                                           | Public communication       | comfortable |
| Platform console (`apps/platform-console`)                                                                  | Operator                   | compact     |
| One Access suite (`auth`, `activation`, `connector`, `one-access-console`)                                  | Access/activation journeys | compact     |
| Docs (`apps/docs`)                                                                                          | Reference                  | comfortable |

**`apps/workspace` is not a product surface.** The Workspace exists only inside `apps/web`. The standalone `apps/workspace` directory is a non-product placeholder and is out of scope for this language.

Surfaces select density and compose from the same layers. A surface may not ship its own token set, its own button, or its own brand color.

---

## 6. Package topology (frozen for v1)

- **Single package**: `@spineworkspace/design-system` (workspace `packages/design-system`).
- `@spineworkspace/ui` — **deprecated** (content merged here).
- `@spineworkspace/one-access-ui` — **deprecated** (platform components and access-context models moved here).
- `@spineworkspace/knowledge-bank-ui` — migrates in a later step.
- Consumers import: components from `@spineworkspace/design-system`, tokens via `@spineworkspace/design-system/styles.css`.

### Migration order

1. `apps/activation`, `apps/connector` (from `one-access-ui`) — **done in v1.0**
2. `packages/knowledge-bank-ui` — **done**
3. `apps/platform-console` (inline token objects → foundation) — **done**
4. `apps/marketing` — **done** (token remap; component-level hex cleanup and Twin-grammar re-expression of the landing mock are follow-ups)
5. `apps/web` (live product; hosts the only Workspace/Workbench surface; `spine-theme.css` retired after parity)

---

## 7. Acceptance rules (enforced in review)

1. No hex/rgb literals in app components — tokens only.
2. No new UI package may be created; extensions go into `@spineworkspace/design-system`.
3. Twin components follow §4.3 — any persistent Twin panel is a contract violation.
4. No layer names (L1/L2/…) in UI copy, routes, or component names.
5. Governance states (pending/approved/rejected) always use the approval grammar, never plain buttons.
6. Every consequential Twin action renders a verification receipt path.
7. Naming: **SpineWorkspace** (company/platform), **SpineWorkspace** (product), **One Access** (access network surface).
