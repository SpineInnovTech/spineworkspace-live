# SpineWorkspace Tenant Linked Views Schema

## Rule

Departmental tables and views remain intact. They are linked inside one tenant through:

- shared canonical anchor IDs;
- typed Spine relationships;
- a tenant-scoped View Registry;
- a server-side ViewLinkResolver;
- an Active Context Bundle;
- policy-filtered deep links with a return path.

## Runtime flow

```text
Selected departmental record
→ Active Context Bundle
→ Canonical anchor resolution
→ Spine relationship traversal
→ Role and policy evaluation
→ Eligible linked views
→ Target view with preserved tenant context
→ Return to original view state
```

## Shared anchors

Tenant, workspace, account, person, product/service, commercial record, project, work item, objective, document, conversation, decision, signal, risk, KPI, approval, event and user.

## Generated mapping

- Roles covered: 12
- Views registered: 192
- Shared anchors: 18
- Link rules: 822

## Key invariant

A linked view does not copy data and does not mutate a record merely because the user navigated. It resolves the same canonical tenant records through a different projection.
