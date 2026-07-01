# IW-CUSTOMER-ZERO — One Ecosystem Connection

> One workspace. One trust boundary. One Integration Manager. Everything else is a projection.

The user connects their **workspace** to IntegrateWise **once** (the
`EcosystemConnection`). They never "connect Salesforce to IW" and then "connect
Slack to IW" — they **enable** integrations inside the workspace, reusing that
single trust boundary. Integration Manager fans out to each app internally.

```
User / Org
  │
  ▼
EcosystemConnection            ← ONE trust boundary (auth into IW)
  │
  ▼
INTEGRATION MANAGER            ← registry · adapter router · health monitor
  │  (Nango / MCP / Native adapters reach external apps)
  ▼
SPINE (SSOT)                   ← the only truth; the ONLY write target
  │
  ├────────────┐
  ▼            ▼
8 FRONTENDS    ADK / TWIN      ← projections read FROM Spine; Loop A proposes
```

**Critical rule:** frontends never call Salesforce/Slack directly. They read
from the Spine. The Spine is hydrated by Integration Manager. Integration
Manager writes **to** the Spine; everyone else reads **from** it.

## Modules

| File | Role |
| --- | --- |
| `types.ts` | Exact data model — `Workspace`, `EcosystemConnection`, `ConnectionPolicy`, `Integration`, adapters, `SpineIngestionRecord`/`Sink` |
| `adapters.ts` | `IntegrationAdapter` contract + `AdapterRouter` + `resolveAdapterKind` (Nango vs MCP vs Native) |
| `integration-manager.ts` | The central hub: `IntegrationManager` (enable / sync / write-back / health) + `createEcosystemConnection` |
| `adapters/nango-adapter.ts` | Reference Nango adapter (transport-agnostic; inject a real Nango client) |
| `customer-zero.config.ts` | Acme Corp activation config (read-only policy, Salesforce + Slack) |

## Flow (Customer Zero)

1. **Workspace + EcosystemConnection** — one OAuth into IW; policy is read-only,
   approval-required, 90-day retention (`createEcosystemConnection`).
2. **Enable integrations** — `manager.enable({ provider: "salesforce", scopes })`
   reuses the stored identity token (no re-auth). Scopes are checked against the
   connection policy.
3. **Hydrate the Spine** — `manager.syncAll()` pulls via adapters, canonicalizes,
   and writes `SpineIngestionRecord`s through the injected `SpineIngestionSink`.
4. **Projections read Spine** — the CS Workbench and other lenses query the Spine
   (never the external apps).
5. **Twin proposes (Loop A)** — reads the Spine, proposes actions; on approval,
   `manager.executeApprovedWrite(...)` performs the write-back — and only if the
   policy has `allow_write: true`.

## What this layer does NOT do

- No frontend-to-app or frontend-to-Nango direct calls.
- No ADK-to-Salesforce direct calls.
- No write path that bypasses the Spine or Loop A approval.

## Not yet built (next slices)

- Spine ingestion pipeline binding the `SpineIngestionSink` to D1/Entity360.
- CS Workbench projection reading Entity360 from the Spine.
- ADK/Twin Loop A proposal + approval-modal data model.
- Persistence of the registry (currently in-memory / injectable) to D1.
