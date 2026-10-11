# Handoff — Marketplace-primary entry (founder 2026-10-10)

**Agent:** Cursor Cloud  
**Branch:** `cursor/unified-ascii-architecture-workover-8287`  
**Scope:** Product direction alignment (docs); no runtime deploy.

## What was requested

Founder confirmed SpineWorkspace ships as a **host plugin + MCP marketplace**
product: publish IW Spine MCP and IW Continuity Bridge; federated auth on install;
backend provisioning (warm tenant); UI on host (ChatGPT / Perplexity / Claude /
cloud); HCE for host-connected apps; Spine/A2A/ADK for gaps; monorepo =
operational memory + continuity; platform repo = identity/connectors/registries;
operational → canonical via governed Pipeline only.

## What changed

- `docs/canon/HOST_DISTRIBUTION_MODEL.md` — entry priority + host vs web lane table (Oct 10).

## Canon alignment

- `08-SPINEWORKSPACE-FULL-UNIFIED-ASCII-ARCHITECTURE-MAP.md` §02–03 already matches (two paths, install/onboard, My Work immediate, background HCE).
- `HOST_DISTRIBUTION_MODEL.md` now states marketplace-primary explicitly.
- ADR-2026-10-08-04 names the two published interfaces.

## Tensions to close (implementation + ADR)

1. `apps/web` onboarding wizard still blocks shell — conflicts with host-lane “no wizard gate”.
2. `marketplace-installation` state machine exists; E2E install → `active` → host UI unproven.
3. `07` §16 EffectiveConfig consumer count vs G-22 verified gateway boot — doc drift.

## Next agent priorities (E2E-first)

1. Prove one channel vertical slice: marketplace install → One Access → `iw-spine` active → first useful host turn with labeled context.
2. Wire Approvals UI for governed execute on TEST (API already proven).
3. Host plugin package manifests per channel in repo (reuse `config/capabilities/mcp-global.json`).

## Proof

- Proof: docs-only — `HOST_DISTRIBUTION_MODEL.md` table + entry priority paragraph.

## Boundary

No deployment; no marketplace listing publish; PR #432 may need base `dev` per branch policy.
