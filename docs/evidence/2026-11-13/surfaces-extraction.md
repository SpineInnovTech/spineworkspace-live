# Surfaces extraction

Portfolio, the public marketing site, and the domain workbench package leave product `main`.

- Snapshot branch: `cursor/surfaces-snapshot-df70`
- Snapshot commit: `13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f`
- Source commit copied: `b92049e7b44d4e95f46b8f6e53db70e3ae9eba42`
- Marketing suite in the snapshot: 23 files, 509 tests passed
- Product Workbench (`apps/web`) stays in this repository
- No Worker was deployed
- Production DNS and `spineworkspace-marketing` were not retargeted

The organization repository `SpineInnovTech/spineworkspace-surfaces` was not created. The integration token cannot create organization repositories. The snapshot branch is the recoverable copy until an owner publishes it.

Follow-up on the same extraction:

- `config/governance/component-value-inventory.json` records the three trees as relocated. A clean checkout no longer fails `pnpm run audit:component-value` for missing directories.
- `scripts/capture-account-success-demo.mjs` defaults to `.tmp/account-success-capture`. The script still deletes only its temporary build directory.
- `vercel.json` ends with `/(.*)` → web, so a generated deployment URL has a service for `/`. The marketing service is not restored. Production DNS and `spineworkspace-marketing` stay where they are.
