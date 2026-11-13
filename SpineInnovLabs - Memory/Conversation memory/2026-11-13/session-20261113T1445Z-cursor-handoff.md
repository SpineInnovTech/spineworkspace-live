# Handoff — 2026-11-13T1445Z — surfaces leave product main

**Agent:** Cursor
**Branch:** `cursor/extract-surfaces-df70` @ `7ce6eda8c94e121ecc1f768d69629df1f20b9aa1`
**Base:** `main`
**Snapshot:** `cursor/surfaces-snapshot-df70` @ `13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f`
**Profile:** Development Environment
**Deployed:** unchanged. No merge. No publish. No deploy.

## Declaration

I have read the Spine InnovTech constitutional documents.

## What closed

Founder instruction: latest `main` should not contain the portfolio, the public marketing site, or the domain workbench package. All three move together.

- Product Workbench stays in `apps/web`.
- Projection service keeps titles, subdomains, and public solution URLs in `services/projection/src/domain-workbench-map.ts`.
- Marketing leaves this repo's hard gate, Vercel services, and release inventory.
- `spineworkspace-marketing` stays an external route owner.
- Snapshot marketing suite: 23 files, 509 tests passed.

## Boundary

- Do not merge `cursor/surfaces-snapshot-df70` into `main`.
- Do not deploy or retarget DNS.
- `SpineInnovTech/spineworkspace-surfaces` was not created. The integration cannot create organization repositories. An owner creates the private repo and pushes `13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f` to its `main`.
- Platform center-panel work stays on `cursor/pixel-perfect-platform-df70` and is not part of this change.

## Next

1. Owner creates `SpineInnovTech/spineworkspace-surfaces` and publishes the snapshot.
2. Review the removal pull request into `main`.
3. A later, separate publication can retarget the public hosts. This change does not.
