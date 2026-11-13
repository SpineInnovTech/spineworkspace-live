# Work loop and Spine Agent contract

Date: 2026-11-13

## What this proves

The sixteen-stage loop is mapped onto the nine ContinuityRun stages. The Spine Agent
contract is rejected when it is missing, disabled, retired, cross-tenant, or outside its
capability grant and memory namespace.

The mapped fixture is the existing sales scenario `work-q4-deal` on account
`acc-globaltech` (`services/twin-orchestrator/src/universal-9-step-loop.test.ts`). This
file records where each loop stage would land on a ContinuityRun. It does not perform a
new connector read, source write, or readback.

| Loop stage | ContinuityRun stage | `work-q4-deal` |
| --- | --- | --- |
| 1 Connect | ingress | CRM capability `crm.opportunity.update` is the intent's source, not a run stage |
| 2 Ingest / Discover | ingress | Account `acc-globaltech` is already the fixture entity |
| 3 Pre-process | ingress | Signal text is the fixture label |
| 4 Spine Fabric | ingress | Account remains the anchor |
| 5 Projection / Context Assembly | `context_assembly` | Twin context for the account executive |
| 6 Workspaces | `context_assembly` | Human home `/workspace/home`; Twin AI home `/intelligence/twin` |
| 7 Work allocation | `intent` | Work id `work-q4-deal` |
| 8 Governance | `governance` | Proposal stays unexecuted until approval |
| 9 Communication bridge | `capability_selection` | Domain agent `domain:revenue` |
| 10 Execution fabric | `execution` | Hermes accepts only an authorized command |
| 11 Action on source | `execution` | Provider acknowledgement would stay in `execution` |
| 12 Result / readback | `outcome` | Separate from the provider acknowledgement |
| 13 Reconciliation | `reconciliation` | Source and Spine compared |
| 14 Loop state | `canonical_refresh` | Projection invalidated after reconciliation |
| 15 Memory | `verification` | AI-origin memory stays staged until review |
| 16 Next work | next `intent` | Rehydrates at `/intelligence/twin` |

## Surfaces left in place

`/intelligence/twin` already mounts the Twin home over the Twin API. A parallel session
is reshaping that page into the three-pane Open WebUI layout and had not pushed a branch
when this note was written. This change does not edit that page or `/workspace/home`.

## Not proven

No live connector round trip. No production registry backfill. The registration store and
the context-boundary store are still two tables; a contract saved at registration is not
automatically the row the boundary reads. `x-tenant-id` is the registry's tenant scope;
this note does not prove that the gateway authenticated that header.
