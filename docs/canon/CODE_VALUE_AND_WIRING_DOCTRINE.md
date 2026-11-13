# Code value, connectivity, and continuity doctrine

**Authority:** Founder directive, 2026-10-11. This is an implementation doctrine downstream of the canonical architecture. **No implementation is disposable solely because its imports, references or deployment are currently incomplete.**

## Definition of done: value realized, not code present

Every capability should have traceable evidence for the following chain:

```
Founder/product goal or customer need
  → canonical business capability and ownership
  → app/service/package implementation
  → entrypoint / manifest / provider-or-host binding
  → authorized tenant/workspace/host context
  → Spine Fabric truth, relationships, memory or continuity
  → Workbench/Twin/Spine Network authorized projection
  → proposed action / approval / Hermes execution when applicable
  → provider readback / reconciliation
  → verified user or business outcome
```

Not every UI element requires an external provider action. Read-only capabilities must still have an authorized source, user path and verified effect. Infrastructure components are measured by the protected service or capability they support.

## Classification — never infer "dead" from absence of static imports

| Classification | Meaning | Required next step |
| --- | --- | --- |
| **Wired and verified** | Named tenant/environment proof covers the intended capability and result | Retain and monitor |
| **Implemented but unwired** | Code exists; entry, registry, route, binding, consumer or outcome edge is missing | Complete the smallest authorized integration and its tests |
| **Staged or capability-dormant** | Future phase / optional host or provider module has a documented activation condition | Preserve; record the trigger, owner, dependency and planned test |
| **Duplicate or superseded** | Two pieces serve overlapping concerns | Reconcile valuable behavior and contracts; retire only after explicit review and downstream proof |
| **Unknown** | Evidence insufficient to classify | Investigate; do not delete or silently suppress |

Static references are **not runtime proof**. Conversely, static non-use is **not proof of dead code**: Workers and Durable Objects, queue consumers, SQL writers, plugin tools, MCP manifests, optional host providers, dynamic routes, external package consumers and migration artifacts may be invoked indirectly.

## Preserve-first governance

1. Maintain an explicit top-level baseline in `config/governance/component-value-inventory.json`. As of 2026-11-01, it recorded **15 apps + 44 services + 60 packages = 119 components**, including the deferred private `apps/vercel-gateway`. On 2026-11-13 the founder moved `apps/marketing`, `apps/portfolio`, and `packages/workbenches` to the surfaces repository, so the baseline in this repository is **13 apps + 44 services + 59 packages = 116 components**. Registration preserves source; it does not add a Cloudflare release target. These counts cover primary directories, not every code file.
2. Run `pnpm run audit:component-value`: inspect presence, package dependencies, declared Cloudflare Workers Builds mappings, possible entrypoints and references in the service catalog / wiring backlog. Emit read-only JSON and Markdown under `.tmp/component-value-audit/`.
3. **Zero unmatched components is not the same as 100% runtime wiring.** The report's `runtimeVerified` and `businessOutcomeVerified` remain false until separately established in authoritative test evidence.
4. Triage unconnected candidates against `docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md` and `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`. For each, record purpose, owner, missing graph edge, authority boundary, activation condition, test, and user or platform outcome in the wiring backlog.
5. Integrate without fake data or authority fallback. Preserve source-owned connector credentials, tenant isolation, approved promotion, Hermes gate and reconciliation. A successful 202 ingestion acknowledgement or deployed Worker is not a completed value flow.
6. Obtain **explicit** agreement before removing or consolidating a capability. Do not use `knip --fix`, `--allow-remove-files`, bulk manifest pruning, or auto-generated deletion PRs. Keep historic architectural rationale and evidence, even when implementations are superseded.
7. Validate any approved change with tests, build/typechecks, Cloudflare TEST evidence and an end-to-end route; promotion to `main` stays under guarded release policy.

## High-value closure order

- **Host ingestion and Loader:** accepted host events → canonical persistence in Neon/D1 → authorized Canvas readback; reconcile original Gmail/Calendar proof records.
- **OneAuth / tenant and host bindings:** verified identity → dynamic tenant/membership → role/industry organization projection → persistent authorized Workbench, including returning users.
- **Spine Network:** 29-tool catalog/source → host runtime `tools/list` → authority-bound invocation → context and continuity; preserve unratified extensions as planned capabilities.
- **Workbench + Twin + Shared Work:** real source truth → signals / goals / KPIs → context → proposed work / HITL.
- **Hermes / continuity:** authorized provider write → receipt → readback → reconciliation / promotion; no execution-success shortcuts.
- **Adaptive Evolution / Autotuner:** future capability; connect only after the core proof. Keep the opportunity and evidence model, not a speculative autonomous code-edit loop.

## Existing code-analysis tools

Knip remains valuable as a **discovery tool**. Its 2026-09-17 report of 1,444 candidate findings is historical; not a deletion list or current verdict. A fresh `pnpm run check:dead-code` is report-oriented input to classification; no automatic change is authorized. The scheduled autofix workflow is retired as a source mutation path, not deleted from history.

This doctrine records intent and a static inventory. **It does not certify that the 116 components still in this repository are already connected or that the repo has zero unused lines.** The next closure is to transform static references into measured runtime evidence across every relevant capability.
