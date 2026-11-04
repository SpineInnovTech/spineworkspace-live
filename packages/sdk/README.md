# @spineworkspace/sdk

The supported client for any SpineWorkspace workbench, mobile app, or partner
frontend. A workbench builds only its screens; session, Work, Twin, governed
execution, connectors, MCP and continuity come from this package.

It connects only to the Gateway. Internal services, provider URLs,
credentials, and tenant identity are never exposed to or accepted from the
caller — the Gateway derives them from the session.

```ts
import { createPlatformClient } from "@spineworkspace/sdk";
import { decisionStep } from "@spineworkspace/sdk/rules";

const spine = createPlatformClient({
  baseUrl: "https://gateway.spineworkspace.com",
  getAccessToken: () => session.getToken(),
});
```

## Modules

| Module | Calls | Use it for |
|---|---|---|
| `session` | `me()`, `actor()` | Signed-in user, tenant, work profile, execution authority |
| `work` | `list()`, `create()` | The Work record that every workbench and Twin anchors on |
| `twin` | `ask()`, `plan()`, `signals()`, `propose(workId)`, `handoff()` | Twin observes, orients and proposes. It never executes. |
| `execution` | `prepare(proposal)`, `approve(id)`, `reject(id)`, `state(id)` | Governed execution of a Twin proposal, with approval and verification |
| `capability` | `resolve()`, `prepare()`, `approve()` | Server-owned capability manifest and plans |
| `connectors` | `catalog()`, `list()`, `syncStatus()` | Connectors the tenant can use |
| `mcp` | `pool()` | MCP servers available to the workbench (read-only evidence) |
| `continuity` | `status()` | The caller's active Work anchor |
| `platform` | `catalogue()`, `endpoints()`, `openApi()` | Public, unauthenticated contract discovery |

## Twin → approval → verified outcome

```ts
const { proposal } = await spine.twin.propose(workId);

decisionStep({ proposal });               // "proposed" or "not_executable"
if (!proposal.executable) return;         // show proposal.governance.note

const pkg = await spine.execution.prepare(proposal);
// Read-class packages are auto-approved by Gateway policy.
// Write-class packages wait for an explicit human decision:
if (pkg.state === "PROPOSED") await spine.execution.approve(pkg.package_id);

const { state } = await spine.execution.state(pkg.package_id);
decisionStep({ handoffState: state });    // "verified" only after the Gateway verifies the outcome
```

`execution.prepare` accepts only a proposal the Gateway marked executable, and
sends its `prepare_body` unchanged, so a workbench cannot invent a capability,
target, or route.

## Rules (`@spineworkspace/sdk/rules`)

Pure functions with no network access, so every workbench shows the same
decision ladder: `decisionStep`, `canPrepare`, `requiresHumanApproval`.

| Gateway state | Step |
|---|---|
| (proposal, not executable) | Not executable |
| (proposal) | Proposed |
| `PROPOSED` | Awaiting approval |
| `APPROVED` | Approved |
| `EXECUTING` | In progress |
| `AWAITING_OUTCOME` | Awaiting verification |
| `COMPLETED` | Verified |
| `FAILED` | Failed |
| `CANCELLED` | Dismissed |

## Errors

Every failed call rejects with `ApiError` (`status`, `code`, `details`).
Calls without a session token reject with `401 unauthorized` before any
request is sent. Optional response fields are optional because the Gateway
omits them; don't substitute defaults such as a confidence score.
