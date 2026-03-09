# Figma Workspace-Live — Project Structure (Design Reference)

> Copied from Figma Make project structure. Last updated in design: Feb 2026.

## Workspace Components

- **workspace-shell.tsx** — Main container: Sidebar + TopBar + L1 content, CTX switcher, Deep Dive shells, Intelligence overlay, Command palette
- **sidebar.tsx** — Context switcher (10 CTXs), Workspace / Connect / Deep Dive / System nav, Intelligence ⌘J, user, Back to Site
- **top-bar.tsx** — Breadcrumb, search (⌘K), notifications, RBAC role, user avatar
- **l1-module-content.tsx** — Routes module + activeCtx to dashboard/view components
- **command-palette.tsx** — ⌘K: Quick actions, Deep Dives, core modules, search
- **intelligence-overlay-new.tsx** — Bottom-up overlay: Think, Spine, HITL, Act, Govern, Digital Twin, etc.
- **DashboardShell.tsx** — Architecture dashboard (L0–L3 layers, LayerAudit) — separate from main app workspace

## 10 Switchable Contexts (CTX)

CTX_CS, CTX_SALES, CTX_SUPPORT, CTX_PM, CTX_MARKETING, CTX_BIZOPS, CTX_TECH, CTX_HR, CTX_FINANCE, CTX_LEGAL

## 4 Deep Dive Domains

Account Success, Personal, RevOps, SalesOps — each has its own shell and views.

## Color System (Figma design)

- Primary: `#0EA5E9` / Sky
- Dark base: `#0C1222`
- Sidebar border: `#1E293B`

## Repo Mapping

- Implementation: `apps/web/src/components/workspace/`, `apps/web/src/components/domains/`, `apps/web/src/components/spine/`
