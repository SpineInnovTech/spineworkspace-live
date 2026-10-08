# Handoff — 2026-10-08T1218Z — migration decision matrix + tenants shape tolerance

**Agent:** Cursor Grok 4.7
**Branch:** `fix/many-to-many-tenant-membership` — commits `9be5c642d`, `07590386b`, `a12b6a878`, plus this pass's commit
**Profile:** Development Environment
**Deployed:** unchanged. Cloudflare prod not deployed. Migrations 023/0011 unapplied.

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Done this pass

- Answered the re-review migration question with a verified matrix: Gateway and tenants bind the **same** D1 per environment (`spine-cache` prod, `spine-test` test). `023-then-0011` fails (avatar_url missing); `0011-then-023` silently drops avatar_url data. Exactly one rebuild per database, chosen by live `PRAGMA table_info`.
- Hardened the tenants user-list read to be shape-tolerant (`SELECT *`, stable `avatar_url` null fallback) with tests for both membership shapes.
- Evidence: `docs/evidence/2026-10-08/membership-migration-decision-matrix.md`.

## Proof

- tenants shape-tolerance: 2/2 pass
- store + token-authority + credential: 27/27 pass (re-run)
- platform connections DELETE + profile mapping: 10/10 pass (re-run)
- tenants `tsc --noEmit`: clean

## Not done

- No migration applied. No deploy. CircleCI gate still pending. T1–T3 NO-GO.
- The live TEST `tenant_users` shape is unread (`PRAGMA` needs D1 access).

## Next

1. CircleCI green → operator runs the decision-matrix procedure on TEST (backup, PRAGMA, one rebuild, post-conditions).
2. Deploy TEST Gateway/Store/app builds; run multi-tenant T1–T3.
3. Descope management health remains the T1 blocker.

**Invariant:** one membership table per environment; one rebuild per table, chosen by the live shape.