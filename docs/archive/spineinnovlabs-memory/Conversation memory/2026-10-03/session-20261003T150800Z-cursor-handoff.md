# Continuity handoff — founder hosts and common sidebar

**UTC:** 2026-10-03T15:08:00Z
**Branch:** `cursor/workbench-route-parity-a59a`
**Base:** `cursor/multi-domain-estate-6413`
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

1. Common sidebar items are one list (`COMMON_NAV_ITEMS`) rendered on every
   subdomain: Activity Feed, Documents Shared, Knowledge Base, Brainstorming
   Sessions, plus the rest of My Work / Communications / Personal.
2. Administration adds Admin and Paywall. Connected Ecosystem stays the
   sidebar name. Paywall opens the plan-usage ledger.
3. Founder external / common / internal hosts are machine-checked.
   `businessops` → operations, `service` → support. `brandstore` is
   founder-internal and still a Work projection.
4. Account 360 domain view renders the authorized compose ahead of any
   injected fixture. The deep-link API uses the same mapper.

## Proof

- workbench-config vitest domain-estate + sidebar-nav — 16/16
- apps/web sidebar/shell/account/slots — 18/18
- projection-engine mapper — 11/11

## Next agent

- Live session against gateway.spineworkspace.com is required before KPI
  route parity can be called proven. This environment got 403 not permitted.
- Sidebar section toggles did not hydrate in headless Chrome; vitest clicks do.
- Do not rename Connected Ecosystem to Connector Marketplace.
- No DNS or Worker deploy.
