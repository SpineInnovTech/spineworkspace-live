# @spineworkspace/governance-ui

Shared governed-execution experiences for every customer application: approval queue, decision card, execution plan, readback and audit trail.

Experience package (ADR-2026-12-02-03): proprietary, private, published only to the private `@integratewise` npm
registry once release builds exist. Created as a boundary on 2026-12-02 (founder decision); its components move here
from **apps/platform** (Platform Console (Approvals, Hermes, Audit)) as that application builds them.

## Components

| Component            | Moved from                                       | Contract                                                                                                                                                                                       |
| -------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ApprovalQueuePanel` | `apps/platform` `/govern/approvals` (2026-12-04) | `ApprovalQueueResult` from `@spineworkspace/contracts`; the host reads `GET /api/v1/govern/approvals` and passes the result, its review and Workbench destinations, and its own link component |

Still to move (Pure Platform step 8b): the decision card (`apps/platform/components/approvals/approval-decision.tsx`) and
the audit trail. The SDK does not yet have methods for `/api/v1/govern/approvals*`, so today the host reads the queue
itself.

## Rules

- Exports SDK-bound slices for use in context: panels, cards, inspectors, lists. Whole applications stay deployed
  once and are reached through the shared shell's application switcher.
- The host application passes the `@spineworkspace/sdk` client and the verified context. Nothing here reads a
  session, holds credentials or calls a URL the SDK does not own.
- Presentation comes from `@spineworkspace/design-system` tokens and primitives (the `workspace` appearance).
- Never imports from `apps/*` or Platform Admin, and never re-implements a Platform capability; activation and
  administration hand off to the Platform Console.
