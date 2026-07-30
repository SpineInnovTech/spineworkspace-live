# Codebase File Map — 2026-07-30

> **This is a map, not a plan.** It records what exists at **individual file**
> level, derived from the real import graph — not from `package.json`, not from
> route tables. It proposes no deletions and makes no cleanup decisions.
>
> Reproduce with `pnpm map:codebase` (`scripts/map-codebase.mjs`).
>
> **Read "orphaned" carefully.** It means _no resolvable static or literal
> dynamic import_. Literal `import("./x")` calls **are** counted, so the
> `domain-view-registry` lazy loads register correctly. A file reached only via a
> runtime-constructed path (string-keyed registry, template literal) will show as
> orphaned but may be live. **Every row needs a dynamic-reference pass before
> anyone acts on it.**
>
> **Correction (2026-07-30):** the first run did not resolve `@integratewise/*`
> workspace imports, so package-internal files were over-reported. Fixed; the
> resolver now maps workspace package names to their directories. Effect was
> smaller than expected — 416 → 414 orphans, `packages/types` 31 → 29 — because
> those files are reached through relative imports inside the package, which
> were already counted. Residual limitation: `export * from` re-export chains
> are not always followed, so a re-exported file may still appear orphaned.
>
> Scope: `apps/web/src`, `services`, `packages`. Excludes `node_modules`, build
> output, and the `web-backup*` / `web.old` / `web-frontend-reference` trees.

---

## 1. Totals

| Measure                                                | Value       |
| ------------------------------------------------------ | ----------- |
| Source files                                           | **1,713**   |
| Total lines                                            | **438,451** |
| Files with **zero inbound imports** (not entry points) | **414**     |
| Lines in those files                                   | **117,233** |
| Share of codebase unreachable by static analysis       | **26.7%**   |

Entry points are excluded from the orphan count: `index.*`, `main.*`, `App.tsx`,
tests, `middleware.ts`, and App Router `page/layout/route/loading/error/template`.

## 2. Orphans by area

| Files | Lines  | Area                                                       |
| ----- | ------ | ---------------------------------------------------------- |
| 214   | 50,339 | `apps/web/src`                                             |
| 44    | 15,816 | `packages/ui/src`                                          |
| 1     | 13,202 | `services/knowledge/worker-configuration.d.ts` (generated) |
| 29    | 9,321  | `packages/types/src`                                       |
| 21    | 3,434  | `services/loader/src`                                      |
| 5     | 2,438  | `services/twin-orchestrator/src`                           |
| 8     | 2,293  | `services/mcp-connector/src`                               |
| 6     | 2,141  | `services/pipeline/src`                                    |
| 6     | 2,136  | `services/gateway/src`                                     |
| 2     | 1,375  | `services/workflow/src`                                    |
| 3     | 1,203  | `services/knowledge/src`                                   |
| 3     | 1,026  | `services/connector/src`                                   |
| 1     | 996    | `services/spine/src` (`canonical-store.ts`)                |
| 4     | 905    | `packages/hermes-spine-memory/src`                         |
| 6     | 899    | `services/intelligence/src`                                |
| 4     | 688    | `services/schema-ai/src`                                   |

## 3. Largest orphaned files

| Lines  | File                                                                  |
| ------ | --------------------------------------------------------------------- |
| 13,202 | `services/knowledge/worker-configuration.d.ts` _(generated types)_    |
| 2,647  | `apps/web/src/components/l2/spine/domain-data-registry.ts`            |
| 1,496  | `apps/web/src/legacy-pages/work/accounts/account-detail.tsx`          |
| 1,231  | `apps/web/src/components/_deprecated/l2-components/l2-drawer.tsx`     |
| 1,214  | `packages/types/src/unified-connector-registry.ts`                    |
| 1,021  | `apps/web/src/lib/ui-audit-manifest.ts`                               |
| 1,017  | `apps/web/src/components/shells/UnifiedShell.tsx`                     |
| 996    | `services/spine/src/canonical-store.ts`                               |
| 977    | `services/pipeline/src/canonical/operational-definitions.ts`          |
| 922    | `packages/webhooks/src/worker.ts`                                     |
| 909    | `apps/web/src/components/l1/l1-module-content.tsx`                    |
| 909    | `packages/types/src/event-bus.ts`                                     |
| 905    | `services/workflow/src/views.ts`                                      |
| 867    | `apps/web/src/components/_deprecated/l1-views/os-home-view-wired.tsx` |
| 856    | `packages/ui/src/views/client-detail-view.tsx`                        |

`domain-data-registry.ts` (2,647 lines) is the largest non-generated orphan in
the repository.

## 4. `packages/ui` — two independent signals agree

| Signal                                           | Result                |
| ------------------------------------------------ | --------------------- |
| `@integratewise/ui` imported from `apps/web/src` | **0 occurrences**     |
| Files in `packages/ui/src`                       | 67                    |
| Of those, orphaned                               | **44** (15,816 lines) |
| Other `package.json` files depending on it       | **0**                 |

Meanwhile `apps/web` maintains its own `components/ui` (58 `.tsx`). Three UI
layers exist in total (`packages/ui`, `packages/design-system`,
`apps/web/src/components/ui`). **Mapped, not judged.**

## 5. Competing implementations — 153 basenames appear in more than one place

Selected, ordered by total lines. `in:` = inbound import count.

**`dashboard` — 12 copies** (≈3,400 lines), one per domain:
`bizops` (589, in:3) · `account-success` (576, in:3) · `personal` (370, in:2) ·
`salesops` (316, in:2) · `revops` (295, in:2) · `student-teacher` (249, in:2) ·
`procurement` (243, in:2) · `marketing` (238, in:2) · `service` (236, in:2) ·
`finance` (235, in:2) · `product-engineering` (232, in:2) · `it-admin` (230, in:2)

**`razorpay` — 3 copies in 3 different packages:**

| Lines | in: | File                                                 |
| ----- | --- | ---------------------------------------------------- |
| 389   | 0   | `packages/connectors/src/adapters/razorpay.ts`       |
| 350   | 2   | `packages/connectors/src/payments/razorpay.ts`       |
| 320   | 2   | `packages/tenancy/src/billing/providers/razorpay.ts` |

**`tasks-view` — 4 copies:** `l1/domains/bizops` (436, in:5) ·
`packages/ui/src/views` (358, **in:0**) · `l1/domains/account-success` (347, in:2) ·
`l1/domains/product-engineering` (8, in:1)

**`strategic-hub-view` — 3 copies:** `packages/ui/src/views` (763, **in:0**) ·
`l1/domains/bizops` (281, in:2) · `_deprecated/l1-views` (11, in:0)

**`tools` — 2 copies:** `services/mcp-connector/src/handlers/tools.ts` (3,368, in:5)
· `services/loader/src/handlers/tools.ts` (130, in:0)

**`schema` — 4 copies:** `packages/types` (2,613, in:1) ·
`packages/spine-entities` (61, in:1) · `services/loader/src/lib` (23, in:0) · …

## 6. Shell surfaces — 27 files, 14 with zero references

| Lines  | Refs  | File                                                  |
| ------ | ----- | ----------------------------------------------------- |
| 1,436  | 3     | `components/l1/workspace/workspace-shell-new.tsx`     |
| 1,016  | **0** | `components/shells/UnifiedShell.tsx`                  |
| 594    | 17    | `AppShell.tsx` ← most referenced                      |
| 591    | **0** | `_deprecated/domain-shells/personal-shell.tsx`        |
| 499    | 2     | `OnboardingShell.tsx`                                 |
| 486    | **0** | `_deprecated/domain-shells/account-success-shell.tsx` |
| 386    | 4     | `config/os-shell-registry.ts`                         |
| 364    | **0** | `components/common/shared/analytics-shell.tsx`        |
| 350    | 1     | `components/l1/admin/admin-shell.tsx`                 |
| 253    | 1     | `components/capability-shell/capability-shell.tsx`    |
| 222    | 1     | `components/shells/WorkShell.tsx`                     |
| 214    | 2     | `components/l1/domains/domain-route-shell.tsx`        |
| 208    | 2     | `components/shells/PersonalShell.tsx`                 |
| 206    | 2     | `components/workbench/primitives/WorkbenchShell.tsx`  |
| 149    | **0** | `components/shells/memory-shell.tsx`                  |
| 146    | 5     | `components/layers/layer-shell.tsx`                   |
| 111    | **0** | `components/platform/PlatformShell.tsx`               |
| ~1,200 | **0** | 9 further `_deprecated/domain-shells/*`               |

## 7. Data-access surfaces — 12 client/adapter files

| Lines | File                                                                  |
| ----- | --------------------------------------------------------------------- |
| 951   | `components/l1/domains/account-success/views/product-client-view.tsx` |
| 628   | `components/l2/spine/spine-client.tsx`                                |
| 604   | `lib/platform/mock-adapter.ts`                                        |
| 563   | `utils/spine/gateway-adapter.ts`                                      |
| 456   | `lib/sse-client.ts`                                                   |
| 422   | `lib/gateway-client.ts`                                               |
| 377   | `utils/spine/client.ts` ← decodes Base64 table names at runtime       |
| 349   | `lib/l2-client.ts`                                                    |
| 325   | `lib/billing-client.ts`                                               |
| 291   | `lib/stream-client.ts`                                                |
| 278   | `lib/api-client.ts`                                                   |

## 8. Synthetic / unfinished markers (files containing)

| Marker                          | Files   |
| ------------------------------- | ------- |
| `placeholder`                   | **208** |
| `mock`                          | **74**  |
| `hardcoded`                     | 25      |
| `stub`                          | 22      |
| `TODO` / `FIXME` / `HACK`       | 18      |
| "not implemented" / "not wired" | 4       |

## 9. Complexity hotspots (largest files, any status)

| Lines  | in:   | File                                                         |
| ------ | ----- | ------------------------------------------------------------ |
| 13,202 | 0     | `services/knowledge/worker-configuration.d.ts` _(generated)_ |
| 3,427  | 2     | `packages/connectors/src/sync-adapters.ts`                   |
| 3,368  | 5     | `services/mcp-connector/src/handlers/tools.ts`               |
| 2,798  | 13    | `services/gateway/src/index.ts`                              |
| 2,661  | 2     | `services/intelligence/src/think/cognitive-brain.ts`         |
| 2,647  | **0** | `apps/web/src/components/l2/spine/domain-data-registry.ts`   |
| 2,613  | 1     | `packages/types/src/schema.ts`                               |
| 2,514  | 1     | `apps/web/src/lib/spine/workbenchData.ts`                    |
| 2,325  | 1     | `services/workflow/src/stream-gateway.ts`                    |
| 2,292  | 1     | `services/workflow/src/index.ts`                             |
| 2,238  | 1     | `services/knowledge/src/index.ts`                            |
| 2,057  | 1     | `services/admin/src/index.ts`                                |
| 2,042  | 1     | `services/pipeline/src/index.ts`                             |

---

## 10. What this map does and does not establish

**Establishes:** exact file counts and line counts; which individual files have
no resolvable importer; where one concept has multiple implementations, with the
inbound-reference count of each; the spread of synthetic-state markers; where
complexity is concentrated.

**Does not establish:** that any file should be deleted, merged, or kept; which
of several competing implementations is canonical; whether an orphan is truly
dead or dynamically reached.

**Required before any file is touched:** a dynamic-reference pass (string-keyed
registries, template-literal imports, config-driven module maps), and an owner
decision on which implementation is canonical for each duplicated concept.

Companion maps: service/package-level wiring in
[`COMPONENT_WIRING_LEDGER_2026-07-29.md`](COMPONENT_WIRING_LEDGER_2026-07-29.md);
intended flow in [`../LOGICAL_VIEW.md`](../LOGICAL_VIEW.md).
