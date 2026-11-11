# Shared Platform ownership model

Updated against the local source review on 2026-11-10. This describes ownership
and required boundaries; it is not a claim that every lifecycle is implemented.
See the [current review](../../../docs/evidence/2026-11-10/platform-deep-clean-review.md)
and [G01–G34 crosswalk](../../../docs/evidence/2026-11-10/platform-audit-crosswalk.md)
for evidence and remaining work.

## Platform and frontends

SpineWorkspace is the shared backend platform for independently built
Workbench frontends, including Account Success and TAM. The Platform Console
in `apps/platform` is its customer administration and configuration interface.
It consumes verified backend contracts. It does not become a second database,
identity provider, connector broker or governance authority.

The earlier description of the entire Platform as an “auth + MCP pool” display
layer was incomplete. Provider systems own their records and authorization;
Spine owns its admitted connection intents, grants, configuration, normalized
context, governed execution and continuity records through their backend owners.

## Ownership boundaries

| Concern | Owner boundary | Console responsibility |
| --- | --- | --- |
| Identity and workspace access | Verified product identity, Gateway authority and current tenant/workspace membership | Present the current verified scope; use supported sign-in and recovery flows |
| Connections | Connector broker and versioned, owner-scoped connection intents/grants | Discover tools, request authorization and independently read connection status |
| Provider credentials | Existing broker configuration, including Nango | Keep credentials out of frontend state, catalogue responses and documentation |
| Configuration | Versioned backend draft, validation, apply and independent readback owner | Review actual supported changes; never report an unsupported apply as complete |
| Intake and context | Loader/Pipeline and retained source, Knowledge and Context owners | Display source evidence, freshness, scope and unavailable states |
| Governance and execution | Saved immutable plans, authorized human decisions, dispatch and outcome owners | Show the exact authorized plan and independently read persisted outcomes |
| MCP | Registration, discovery, grants and the runtime that consumes them | Distinguish a saved registration from a discovered, authorized and usable capability |
| Continuity | Shared Work/runtime records and projections | Resume the same authorized Work item from any admitted frontend |
| Models | Configured and admitted model routing through the model owner | Present actual configuration and availability, without invented routing success |

Several boundaries are only partly implemented. Hosted Board configuration
persistence, complete MCP activation, durable human rejection/dispatch
arbitration, Platform session renewal and external frontend handoff still need
work. Process-local key stores and mock authentication cannot substitute for
those owners.

## Connection and data lifecycle

1. A verified user selects a tool from the catalogue. A catalogue entry alone
   does not prove its OAuth application or runtime is configured.
2. Spine creates or resumes an owner-scoped authorization intent. The broker
   hosts credentials and the user completes the normal provider consent flow.
3. Spine independently checks the broker result, its owner, integration and
   current intent version. A browser callback alone does not establish success.
4. Explicit grants determine which provider operations and data are admitted.
   Personal connections do not automatically become workspace-shared authority.
5. Supported intake produces normalized records and source evidence through
   the retained backend. Activation verifies those records and configuration.
6. Frontends read authorized projections. Actions use governed plans and
   independent outcome readback before the same Work item resumes.

The current HubSpot business proof uses company fixtures. It does not establish
live consent, complete synchronization, arbitrary provider support or production
readiness. Concurrent first-time authorization still needs durable coordination.

## Public contract and completion standard

The Gateway operation catalogue and `@spineworkspace/sdk` describe the public
entry points. See [frontend integration](FRONTEND-INTEGRATION.md). Endpoint names
in old mock adapters are not public API promises. Backend services must not rely
on `apps/web` being present; remaining imports are tracked for extraction.

A module is complete only when its authority, current scope, durable operation,
independent readback, useful UI and failure/retry behavior work together. Keep
local fixture checks, published source and authenticated live acceptance as
separate evidence. Never infer runtime readiness from a sidebar, registry row,
registration acknowledgement or a passing build.
