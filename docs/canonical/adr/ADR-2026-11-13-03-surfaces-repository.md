# ADR-2026-11-13-03 — Portfolio, marketing, and domain workbenches leave product main

**Status:** ACCEPTED — 2026-11-13 (founder instruction)

**Related:**

- [ADR-2026-11-13-01](./ADR-2026-11-13-01-spine-hub-projection-spokes.md) — the product Workbench reads projections
- `docs/operations/surfaces-repo.md` — snapshot location and the follow-up repository create

---

## Context

`main` carried three surfaces that are not the product Workbench:

- `apps/portfolio`
- `apps/marketing`, the public site and solution doors
- `packages/workbenches`, the domain workbench definitions

The product Workbench stays in `apps/web`. Platform, gateway, and the runtime services stay in this repository.

## Decision

Those three trees leave this repository together. They share design-system, config, and workbench-config, so they move as one surfaces snapshot rather than three unrelated copies.

`packages/design-system`, `packages/config`, `packages/workbench-config`, and `packages/contracts` remain the authority here. The snapshot carries copies of design-system, config, and workbench-config so the site can install. The snapshot inlines the small platform-surface binding type and does not copy `packages/contracts`.

The projection service keeps a local domain registry of titles, subdomains, and public solution URLs. Full view and KPI definitions leave with `packages/workbenches`.

This repository no longer builds or releases the marketing site. The existing Cloudflare worker `spineworkspace-marketing` remains an external route owner. Production DNS is not retargeted by this change.

## Consequences

A recoverable snapshot is on `cursor/surfaces-snapshot-df70` at `13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f`. Creating `SpineInnovTech/spineworkspace-surfaces` and pushing that snapshot to it is a separate owner action. This change does not deploy.
