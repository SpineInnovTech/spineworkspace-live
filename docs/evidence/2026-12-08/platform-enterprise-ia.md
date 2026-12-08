# Platform enterprise IA tranche

Scope: review branch only. Marketing availability, Human and AI Workbench implementation,
backend authorization and deployment are unchanged.

## Route acceptance

| Surface                              | Evidence in source                                                                                                                                           | Work still open                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `/context/fabric`                    | `PLT-SFS-001`; existing scoped context-graph overview. `/fabric` redirects.                                                                                  | Storage telemetry and equivalence across all frame states.                          |
| `/context/graph`                     | Reachable from Fabric; retains canonical record payload, directed relationships and admission evidence. `PLT-SFS-004` and `PLT-SFS-005` belong to Screen 16. | Full lineage frame parity and interaction sweep.                                    |
| `/context/bundles`                   | Distinct page for bundle and projection states; no stock rows or execution buttons.                                                                          | Scoped inventory, assembly receipts and published projection version and freshness. |
| `/context/files`                     | Authorized excerpt search; no inferred object or media access.                                                                                               | File listing, authorized object metadata, previews, uploads and downloads.          |
| `/developers/playground`             | `PLT-DEV-001`; existing allowlisted checks, current-actor saved-receipt validation and response presentation.                                                | Browser proof of each allowed check outcome and visual parity.                      |
| `/agentic/playground`                | Distinct evaluation composition under `PLT-AIH-002`; no live API checks masquerading as evaluations.                                                         | Scoped bundle picker, governed run, suite results and traces.                       |
| `/agentic/prompts`                   | `PLT-AIH-003`; local draft, slash-command syntax and variable inspection, tool-inventory and binding links.                                                  | Prompt registry, versioned persistence and slash-command registration.              |
| `/organization/application-registry` | `PLT-APP-001`; Application Details, explicit entitlement and lifecycle model, separate eligibility preview and guarded access.                               | Authoritative organization client read and governed registration.                   |
| `/govern/evidence`                   | `PLT-EVD-001`; guarded bounded verification receipts, separate from telemetry.                                                                               | Compliance index, retention, export and full chain coverage.                        |

## Browser evidence

Run from the repository root:

```sh
corepack pnpm exec playwright test --config tests/playwright/platform-enterprise.config.ts
```

Use `PLAYWRIGHT_EXECUTABLE_PATH` if Chromium is installed outside the Playwright cache. The run
used headless Chrome with an isolated loopback Gateway and test tenant. Both cases passed:

- Eight URLs at 390 and 1440 pixels: eight headings per viewport, preserved destinations, Fabric
  compatibility redirect, keyboard focus on the binding link, and no document-width overflow.
- Desktop axe scan on the same URLs: zero violations after fixing the Console search contrast
  and Fabric quick-link target sizes.

The runner writes 16 rendered PNGs and attaches `axe-results.json` under ignored `test-results/`.
These are fixture captures, not an approved screenshot-diff baseline. The API Playground check
action, mobile axe, full keyboard paths and deployed accounts were not accepted by this run.

## Completion boundary

The 59-screen index has 57 approved references. Living Context & Memory and Continuity & Checkpoints
still need references. The catalogue has 118 destinations, 54 with mapped designs and 64 in design
backlog. The reconciliation report records 35 screen markers and 37 frame markers. These are not
counts of visually signed-off screens. The acceptance matrix records 69 `bound` and 49 `unbound`
navigation routes and leaves deployed verification false.
