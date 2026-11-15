# Marketing account brief

**Status:** Proven locally  
**Trace:** SPINE-UI  
**Date:** 2026-10-01

## What changed

`apps/marketing` home now renders one account brief instead of the stacked
landing plus the gray continuity card grid.

The brief is a fixture. Switching who is looking rewrites the account sheet.
Accepting the proposed step marks that step accepted for the selected role
only. It does not call Twin, governance, or a provider.

## Design choices

- Harbor field `#173044` and blueprint sheet `#E4EEF2`. The renewal figure is
  the only brass element (`#6B3E0C`).
- Fraunces for the account name and the figure. Atkinson Hyperlegible for
  reading text.
- Left aligned. Ledger rules separate facts. No window chrome, numbered
  cards, or icon row.

## What this does not prove

- Live Business Context
- Deployment of the marketing app
- Visual review on the workbench (`apps/web`)
