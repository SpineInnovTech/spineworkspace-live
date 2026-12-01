# §13 Progress report — frontend estate

**Report date:** 2026-12-01
**Phase completed this run:** **P0** + partial **P3/P4** + **hosting:** Netlify estate configs (ADR-2026-12-01-02)
**Make / Figma:** not accessed on this run — no UI port, no Make compile.

| App | UI implemented | Backend connected | Build verified (Make / CI) | Deployed URL | Live auth verification | Blocked |
|---|---|---|---|---|---|---|
| platform | canonical routes exist; Make 25 screens not merged | partial (billing/usage no fake upstream) | not run this pass | prod worker configured | not tested | One Auth gate; Make UI ingest |
| admin | README surfaces; minimal UI vs 14 groups | partial | not run | operator host O5 | not tested | surface build-out |
| agentic-home | minimal canonical | twin ops contract-bound | not run | ai host | not tested | P1 scope |
| marketing | canonical + MARKETING_CANON | public static | not run | CF worker routes | n/a public | copy frozen — layout port |
| docs | canonical | public + contract JSON | not run | docs host O5 | n/a public | archive excluded in tsconfig; API ref from `platform-contract.json` |
| one-auth | **missing** | session still on `apps/web` | n/a | redirect to app | not tested | P2 carve-out |

## Deliverables checklist (this run)

| Artifact | Path | Status |
|---|---|---|
| SOURCE-PARITY.md | `docs/frontend-estate/SOURCE-PARITY.md` | placeholder (Make-owned) |
| EXPORT-MAP.md | `docs/frontend-estate/EXPORT-MAP.md` | canonical targets listed |
| Gap register | `docs/frontend-estate/GAP-REGISTER.md` | initial |
| D1–D6 | `docs/frontend-estate/DEFECT-STATUS.md` | initial |
| O1–O6 | `docs/frontend-estate/OPEN-DECISIONS.md` | listed |
| §14.3 table | `docs/frontend-estate/SCREEN-OPERATION-BINDINGS.md` | reconciled counts; no production probes |

## Next steps (per §12)

1. **P0 parity:** Make agent publishes bundle + `SOURCE-PARITY.md` sha256 table; repo agent verifies before any app PR.
2. **P1:** `feat/frontend-estate-admin-*` and `feat/frontend-estate-agentic-home-*` branches (one PR each).
3. Do **not** delete `apps/platform/login` or `apps/web` auth routes until §8.6 acceptance on deployed preview.