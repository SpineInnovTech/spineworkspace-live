# Frontend ↔ Backend Mapping

Spine Workspace is one authenticated Workbench composed from contextual projections. It is not a collection of separate role applications, and no UI surface owns a canonical business database.

## The operational loop

```text
Workbench → Gateway → capability + policy → approval when required
→ provider execution → receipt → reconciliation → refreshed projection
```

The Workbench receives an identity-scoped discovery projection containing permitted navigation, capabilities, connector summaries, freshness metadata, sequence, and trace information. The browser renders those decisions; it does not invent authority.

The request crosses a same-origin backend-for-frontend route before the trusted Gateway dispatches it to the appropriate internal service. A user-visible action remains pending until the system records its outcome and a refreshed projection reflects the reconciled state.

## What users can do

| User interaction | Outcome |
| --- | --- |
| Store in Spine | Submit a candidate fact, decision, memory, or knowledge item for governed review and promotion. |
| Ask Twin | Receive a contextual, grounded answer from permitted organizational context. |
| Assign Twin | Delegate preparation work and receive a reviewable proposal. |
| Approve Twin Action | Explicitly authorize an eligible prepared plan; provider completion still requires a receipt and reconciliation. |

## Safety boundary

- Twin can retrieve context and prepare work; it cannot self-approve or hold provider credentials.
- Browsers never receive provider credentials.
- A successful UI request is not proof of a completed external action.
- A provider receipt plus re-ingestion/reconciliation is required before a projection represents an action as completed.

## Implementation references

The repository-facing mapping and evidence register are intentionally internal, because they include implementation status and unresolved decisions:

- `docs/architecture/FRONTEND_BACKEND_MAPPING.md`
- `docs/api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md`
- `docs/assessment/FRONTEND_BACKEND_EVIDENCE_REGISTER.md`
