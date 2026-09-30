# ADR-2026-09-04-04 — SpineWorkspace and SpineWorkspace separation

**Status:** SUPERSEDED by `ADR-2026-09-28-01` (2026-09-28) — the two-brand
separation below was collapsed: **Spine Workspace** is now the single
canonical identity for company, brand, product, and platform;
"IntegrateWise" survives only as the legal/historical entity reference (superseded by ADR-2026-09-28-01; entity now Spine InnovLabs).
Preserved here for history.

## Context

The platform and the product were historically conflated ("SpineWorkspace Workbench" as the daily
product name). Users buy a working environment, not infrastructure; agents and docs frequently
used the company name as the product name, corrupting positioning and vocabulary.

## Decision

- **SpineWorkspace** is the product and the daily working experience (`spineworkspace.com`).
- **SpineWorkspace** is the company and the infrastructure platform (`spineworkspace.com`) that
  connects the organization's software ecosystem, preserves governed business context and
  continuity, composes SpineWorkspace for humans and AI, and coordinates authorized execution.
- SpineWorkspace is not the daily destination for most users; it is the substrate that makes the
  SpineWorkspace experience possible. Public-facing complexity is hidden unless the user is an
  authorized platform operator.

## Alternatives considered

- One brand for company and product — rejected: it forces infrastructure vocabulary into the user
  experience and product vocabulary into platform contracts.
- Product named after the Spine ("Spine DB as the product") — rejected: the Spine is the logical
  context substrate, not the product surface.

## Consequences

All user-facing language, decks, docs and UI use SpineWorkspace; all platform/infrastructure
language uses SpineWorkspace. The canonical glossary (`18-CANONICAL-GLOSSARY.md`) enforces the
dual-domain rule (`spineworkspace.com` / `spineworkspace.com`).
