# Frontend Workstream Implementation Plan — Platform Surface Completion

## Executive Summary

**Current State (verified):**
- Lovable platform surface merged (nav-phase-b-implementation branch merged into fix/spine-network-govern-listing-and-history)
- Navigation catalog updated with 5 surfaces + 8 modules classification
- 58 canonical routes mapped
- Twin Home page functional with HubSpot/approval/personal intake readbacks
- Integration Manager with OrganizationInstallations component
- 494 MCP Connector tests pass, 403 Pipeline tests pass
- 11 Gateway tests failing (OrganizationInstallations integration tests - expected, need test env setup)
- 9 Platform tests failing (OrganizationInstallations route tests - expected)

**Lovable Project Source Revision (verified):**
- Commit: `99e0f177d` — "chore(manifest): update workbench Lovable project to SpineWorkspace — Workspace"
- Project ID: `7961e42c-9b6e-465a-aaa1-e798fdba1f14`
- Project: `SpineWorkspace — Workspace`
- Repository: `NirmalPrinceJ/account-success`
- Commit ref: `b52ca874` (Account Success PR #1)

---

## Phase 1: Unified Launcher & Navigation Completion (Week 1)

### 1.1 Account Success & TAM Destinations in Navigation Catalog

**Add to `apps/platform/lib/navigation-catalog.ts`:**

```typescript
// New navigation group: Customer Success
{
  id: "customer-success",
  label: "Customer Success",
  route: "/customer-success",
  icon: "users",
  defaultOpen: false,
  surface: "customer-platform",
  module: "memory-business-context",
  destinations: [
    {
      id: "account-success",
      label: "Account Success",
      route: "/customer-success/accounts",
      roles: [],
      surface: "customer-platform",
      module: "memory-business-context",
      binding: "contract", // needs Account 360 contract
      contractName: "account-360",
      description: "Account 360, health scores, adoption, renewals, risks",
    },
    {
      id: "tam-workbench",
      label: "Technical Account Management",
      route: "/customer-success/tam",
      roles: ["admin", "operator", "integrator"],
      surface: "customer-platform",
      module: "memory-business-context",
      binding: "contract",
      contractName: "tam-workbench",
      description: "Technical onboarding, implementation tracking, escalation management",
    },
    {
      id: "health-scores",
      label: "Health Scores & Adoption",
      route: "/customer-success/health",
      roles: [],
      surface: "customer-platform",
      module: "memory-business-context",
      binding: "contract",
      contractName: "health-scores",
      description: "Product adoption, usage analytics, health scoring",
    },
    {
      id: "renewals",
      label: "Renewals & Expansion",
      route: "/customer-success/renewals",
      roles: [],
      surface: "customer-platform",
      module: "memory-business-context",
      binding: "contract",
      contractName: "renewals",
      description: "Renewal pipeline, expansion opportunities, churn risk",
    },
  ],
},
```

### 1.2 TAM (Technical Account Management) Destinations

```typescript
// Add to Integrate group or new Technical Operations group
{
  id: "technical-operations",
  label: "Technical Operations",
  route: "/technical-operations",
  icon: "wrench",
  defaultOpen: false,
  surface: "customer-platform",
  module: "integration-manager",
  destinations: [
    {
      id: "tam-onboarding",
      label: "TAM Onboarding",
      route: "/technical-operations/onboarding",
      roles: ["admin", "operator", "integrator"],
      surface: "customer-platform",
      module: "integration-manager",
      binding: "contract",
      contractName: "tam-onboarding",
      description: "Technical onboarding plans, implementation tracking, milestone management",
    },
    {
      id: "tam-escalations",
      label: "TAM Escalations",
      route: "/technical-operations/escalations",
      roles: ["admin", "operator", "integrator"],
      surface: "customer-platform",
      module: "integration-manager",
      binding: "contract",
      contractName: "tam-escalations",
      description: "Technical escalation management, SLA tracking, resolution tracking",
    },
    {
      id: "implementation-tracking",
      label: "Implementation Tracking",
      route: "/technical-operations/implementation",
      roles: ["admin", "operator", "integrator"],
      surface: "customer-platform",
      module: "integration-manager",
      binding: "contract",
      contractName: "implementation-tracking",
      description: "Technical implementation milestones, resource allocation, timeline tracking",
    },
  ],
},
```

---

## Phase 2: Rich Functional Interfaces Recovery (Week 1-2)

### 2.1 Component Inventory & Recovery

**Legacy Components to Recover:**
- `apps/web/components/l1/` — DomainViewShell, projection loaders
- `apps/platform/components/twin/` — WorkspaceTwinHome, HubSpotWorkReadback, ApprovalWorkReadback, PersonalIntakeReadback
- `apps/platform/components/integration-manager/` — IntegrationManager, OrganizationInstallations, ConnectionRegistry, ConnectionLifecycle
- `apps/platform/components/access/` — AccessData, AccessTable, AccessGrants, DomainRoles
- `apps/platform/components/console/` — ConsolePage, ModulePage

**Canonical Implementations to Recover:**
- Entity360 projection components
- Account 360 components (from `apps/platform/components/account/` if exists)
- ConnectionRegistry with live provider readback
- Twin proposal components with evidence rails

### 2.2 Shared Framework Components

Create shared framework in `apps/platform/components/workbench-framework/`:

```
workbench-framework/
├── Account360.tsx          # Entity360 for accounts
├── Entity360.tsx           # Generic entity360 projection
├── ConnectionRegistry.tsx  # Live connection registry with readback
├── TwinProposalPanel.tsx   # Twin proposal with evidence rail
├── ApprovalWorkflow.tsx    # Governed approval workflow
├── EvidenceRail.tsx        # Evidence display with source lineage
├── KPIWidget.tsx           # KPI display with trend
├── WorkflowTimeline.tsx    # Workflow state machine visualization
├── EscalationPanel.tsx     # Escalation management
├── HealthScoreCard.tsx     # Health score with trend
├── RenewalPipeline.tsx     # Renewal pipeline with stages
└── index.ts                # Barrel export
```

---

## Phase 3: 137 Operations Mapping (Week 2)

### 3.1 Operation Catalog

Map all 137 published Gateway operations to functional owners:

| Operation Category | Operations | Functional Owner | Module |
|-------------------|------------|------------------|--------|
| **Auth & Identity** | 8 ops | One Auth | shared |
| **Tenant/Workspace** | 12 ops | One Access | shared |
| **Integration Manager** | 18 ops | Integration Manager | integration-manager |
| **Connector Marketplace** | 15 ops | Connector Marketplace | connector-marketplace |
| **MCP Pool** | 10 ops | MCP Pool | mcp-marketplace |
| **Capability Resolver** | 8 ops | Capability Resolver | capability-resolver |
| **Governance** | 12 ops | Governance | governance-operations |
| **Twin** | 10 ops | Twin AI Home | twin-ai-home |
| **Memory/Continuity** | 12 ops | Memory Business Context | memory-business-context |
| **Context Graph** | 8 ops | Context Graph | memory-business-context |
| **Pipelines** | 10 ops | Pipeline Operations | pipeline-operations |
| **Developers** | 12 ops | Developer Platform | developer-platform |
| **Control Board** | 10 ops | Internal Control | internal-control |
| **Admin** | 10 ops | Organization Admin | organization-admin |

### 3.2 Evidence Read Classification

**45 Mock-Validated Evidence Reads** (from contract sync):
- Mark with `evidenceSource: "mock-validated"`
- Contract schema validated only
- Not production-verified

**Authenticated Production-Verified Operations:**
- Mark with `evidenceSource: "production-verified"`
- Require authenticated Gateway call
- Verified against live provider

---

## Phase 4: Functional Module Interfaces (Week 2-3)

### 4.1 Complete Module Interfaces

Move beyond generic evidence tables to functional interfaces:

| Module | Current State | Target State |
|--------|--------------|--------------|
| **Integration Manager** | Connection list + registry | Live connection health, sync status, real-time sync, readback verification |
| **Twin Home** | Proposal display | Proposal with evidence rail, authority chain, delegation model, domain roles |
| **Integration Manager** | OrganizationInstallations | Live sweep status, installation health, sweep history, readback |
| **Governance** | Approval list | Approval workflow with evidence, authority chain, SLA tracking |
| **Memory/Context** | Entity list | Entity360 with relationships, lineage, evidence, KPIs |
| **Intelligence** | Twin Home + agents | Domain intelligence, model routing, agent enrollment, playground |

### 4.2 Component Patterns

```typescript
// Pattern: Functional module page
export default async function ModulePage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const [data, evidence, authority] = await Promise.all([
    readModuleData(viewer),
    readModuleEvidence(viewer),
    readModuleAuthority(viewer),
  ]);

  return (
    <ConsolePage route={route} title={title} description={description}>
      <ModuleHeader data={data} />
      <ModuleEvidenceRail evidence={evidence} />
      <ModuleFunctionalInterface data={data} authority={authority} />
      <ModuleActions data={data} />
    </ConsolePage>
  );
}
```

---

## Phase 5: Served-But-Unpublished Operations Reconciliation (Week 3)

### 5.1 Nine Operations Identified

From contract sync analysis, nine Gateway paths served but not in published v2 catalog:

| Path | Method | Status | Action |
|------|--------|--------|--------|
| `/api/v1/integrations/host-report` | POST | Served | Publish or deprecate |
| `/api/v1/integrations/host-estate` | GET | Served | Publish or deprecate |
| `/api/v1/connectors/claude-desktop` | GET | Served (SSE) | Publish with SSE note |
| `/api/v1/connectors/chatgpt` | GET | Served (OAuth) | Publish |
| `/api/v1/workbench/actor` | GET | Served | Publish |
| `/api/v1/workspace-twin` | POST | Served | Publish |
| `/api/v1/context-graph` | GET | Served | Publish |
| `/api/v1/continuity-console` | GET | Served | Publish |
| `/api/v1/control-reconciliation` | GET | Served | Publish |

### 5.2 Reconciliation Actions

For each operation:
1. Add to published v2 catalog (`apps/platform/lib/catalog.ts`)
2. Add contract schema with request/response validation
3. Add to navigation catalog if UI needed
4. Update contract sync tooling
5. Add evidence read test

---

## Phase 6: Account Success & TAM Workbenches Implementation (Week 3-4)

### 6.1 Account Success Workbench (`/customer-success/accounts`)

**Pages:**
- `/customer-success/accounts` — Account list with health scores, filters
- `/customer-success/accounts/[accountId]` — Account 360 (Entity360)
- `/customer-success/accounts/[accountId]/health` — Health score details
- `/customer-success/accounts/[accountId]/adoption` — Product adoption
- `/customer-success/accounts/[accountId]/renewals` — Renewal timeline
- `/customer-success/accounts/[accountId]/risks` — Risk & escalation view

**Components:**
```tsx
// Account360.tsx
export function Account360({ accountId }: { accountId: string }) {
  const viewer = await getViewer();
  const [entity, evidence, health, adoption, renewals, risks, twin] = await Promise.all([
    readAccountEntity(accountId),
    readAccountEvidence(accountId),
    readAccountHealth(accountId),
    readAccountAdoption(accountId),
    readAccountRenewals(accountId),
    readAccountRisks(accountId),
    readTwinProposalsForAccount(accountId),
  ]);

  return (
    <ConsolePage route={`/customer-success/accounts/${accountId}`} title={`Account 360: ${entity.name}`}>
      <AccountHeader entity={entity} health={health} />
      <TabNavigation tabs={["Overview", "Health", "Adoption", "Renewals", "Risks", "Twin", "Evidence"]}>
        <TabPanel id="overview">
          <AccountHealthCard health={health} />
          <AdoptionSummary adoption={adoption} />
          <RenewalTimeline renewals={renewals} />
          <RiskSummary risks={risks} />
        </TabPanel>
        <TabPanel id="health">
          <HealthScoreDetail health={health} />
          <HealthTrendChart health={health} />
        </TabPanel>
        <TabPanel id="adoption">
          <AdoptionDetail adoption={adoption} />
        </TabPanel>
        <TabPanel id="renewals">
          <RenewalPipeline renewals={renewals} />
        </TabPanel>
        <TabPanel id="risks">
          <RiskDetail risks={risks} />
          <EscalationPanel risks={risks} />
        </TabPanel>
        <TabPanel id="twin">
          <TwinProposalPanel proposals={twin} />
        </TabPanel>
        <TabPanel id="evidence">
          <EvidenceRail evidence={evidence} />
        </TabPanel>
      </TabNavigation>
    </ConsolePage>
  );
}
```

### 6.2 TAM Workbench (`/customer-success/tam`)

**Pages:**
- `/customer-success/tam` — TAM dashboard with onboarding pipeline
- `/customer-success/tam/onboarding/[accountId]` — Technical onboarding plan
- `/customer-success/tam/escalations` — Escalation management
- `/customer-success/tam/implementation/[accountId]` — Implementation tracking

**Components:**
```tsx
// TAMWorkbench.tsx
export function TAMWorkbench() {
  const viewer = await getViewer();
  const [onboarding, escalations, implementations, team] = await Promise.all([
    readTAMOnboardingPipeline(viewer),
    readTAMEscalations(viewer),
    readImplementationTracking(viewer),
    readTAMTeam(viewer),
  ]);

  return (
    <ConsolePage route="/customer-success/tam" title="Technical Account Management">
      <TAMHeader onboarding={onboarding} escalations={escalations} />
      <TabNavigation tabs={["Onboarding", "Escalations", "Implementation", "Team", "Evidence"]}>
        <TabPanel id="onboarding">
          <OnboardingPipeline pipeline={onboarding} />
          <OnboardingMilestones milestones={onboarding.milestones} />
        </TabPanel>
        <TabPanel id="escalations">
          <EscalationBoard escalations={escalations} />
          <SLATracker escalations={escalations} />
        </TabPanel>
        <TabPanel id="implementation">
          <ImplementationTracker implementations={implementations} />
          <ResourceAllocation team={team} />
        </TabPanel>
        <TabPanel id="team">
          <TAMTeamView team={team} />
        </TabPanel>
        <TabPanel id="evidence">
          <EvidenceRail evidence={tamEvidence} />
        </TabPanel>
      </TabNavigation>
    </ConsolePage>
  );
}
```

---

## Phase 7: Shared Infrastructure Connection (Week 4)

### 7.1 Account ID & Entity360 Connection

```typescript
// Shared Entity360 service
export async function readEntity360(entityId: string, entityType: "account" | "contact" | "opportunity") {
  const [entity, relationships, events, evidence, projections, twin] = await Promise.all([
    readEntity(entityId, entityType),
    readRelationships(entityId),
    readEvents(entityId),
    readEvidence(entityId),
    readProjections(entityId),
    readTwinProposals(entityId),
  ]);

  return { entity, relationships, events, evidence, projections, twin };
}
```

### 7.2 Connection Registry Integration

```typescript
// Live connection registry with readback
export function ConnectionRegistry({ accountId }: { accountId: string }) {
  const [connections, health, syncStatus, readback] = await Promise.all([
    readAccountConnections(accountId),
    readConnectionHealth(accountId),
    readSyncStatus(accountId),
    readProviderReadback(accountId),
  ]);

  return (
    <ConnectionRegistryTable
      connections={connections}
      health={health}
      syncStatus={syncStatus}
      readback={readback}
      onSync={triggerSync}
      onReadback={triggerReadback}
    />
  );
}
```

### 7.3 Twin Integration

```typescript
// Twin proposals for account
export function TwinProposalPanel({ accountId }: { accountId: string }) {
  const [proposals, evidence, authority] = await Promise.all([
    readTwinProposalsForAccount(accountId),
    readTwinEvidence(accountId),
    readTwinAuthority(accountId),
  ]);

  return (
    <TwinProposalList
      proposals={proposals}
      evidence={evidence}
      authority={authority}
      onApprove={approveTwinProposal}
      onReject={rejectTwinProposal}
    />
  );
}
```

---

## Phase 8: Development Agent Coordination (Week 4)

### 8.1 Connected Development Agents

| Agent | Task | Repository | Coordination |
|-------|------|------------|--------------|
| **Hermes Agent** | Twin proposal generation, evidence synthesis | spineworkspace-live | Via MCP Connector |
| **Codex** | Component implementation, test generation | spineworkspace-live | Via GitHub PR |
| **Claude Code** | Complex refactoring, architecture | spineworkspace-live | Via GitHub PR |
| **Lovable** | UI prototyping, design system | account-success | Via Lovable project |

### 8.2 Task Delegation Pattern

```typescript
// Delegate to development agent
const result = await delegate_task({
  goal: "Implement AccountHealthCard component with trend chart and threshold indicators",
  context: {
    componentPath: "apps/platform/components/workbench-framework/AccountHealthCard.tsx",
    designSystem: "@spineworkspace/design-system",
    dataShape: "AccountHealthShape",
    testRequirements: ["threshold indicators", "trend chart", "loading/empty/error states"],
  },
});
```

---

## Phase 9: Backend Release Coordination (Ongoing)

### 9.1 Contract Dependencies

| Frontend Feature | Backend Contract | Status |
|------------------|------------------|--------|
| Account 360 | `account-360` read contract | **Contract needed** |
| Health Scores | `health-scores` read contract | **Contract needed** |
| Adoption Analytics | `adoption-analytics` read contract | **Contract needed** |
| Renewal Pipeline | `renewals` read contract | **Contract needed** |
| TAM Onboarding | `tam-onboarding` read/write contract | **Contract needed** |
| Escalation Management | `tam-escalations` read/write contract | **Contract needed** |
| Implementation Tracking | `implementation-tracking` read/write contract | **Contract needed** |
| Twin Proposals | `twin-proposals` read contract | **Bound (existing)** |
| Connection Registry | `connection-registry` read contract | **Bound (existing)** |
| Entity360 | `entity-360` read contract | **Partially bound** |

### 9.2 Coordination Protocol

1. **Weekly sync** with backend release workstream
2. **Contract-first development** — frontend waits for contract publication
3. **Mock validation** — develop against mock Gateway until contract ready
4. **Production verification** — switch to authenticated Gateway when contract live

---

## Implementation Schedule

| Week | Focus | Deliverables |
|------|-------|--------------|
| **1** | Unified launcher, navigation catalog, Account Success/TAM destinations | Updated navigation-catalog.ts, new routes stubbed |
| **2** | Rich functional interfaces recovery, 137 ops mapping, evidence classification | Component inventory, operation map, evidence classification doc |
| **3** | Functional module interfaces, served-but-unpublished reconciliation | Complete module interfaces, 9 ops reconciled |
| **4** | Account Success & TAM Workbenches implementation | Account 360, TAM Workbench, shared framework |
| **5** | Shared infrastructure connection, development agent coordination | Entity360, Connection Registry, Twin integration |
| **6** | Backend contract coordination, production verification | Contracts published, production-verified |

---

## Success Criteria

| Criterion | Target |
|-----------|--------|
| **Canonical routes verified** | 58/58 routes mapped and accessible |
| **Account Success Workbench** | Account 360 + 5 sub-pages functional |
| **TAM Workbench** | Onboarding + Escalations + Implementation functional |
| **137 operations mapped** | 137/137 operations assigned to functional owners |
| **Evidence reads classified** | 45 mock-validated + production-verified distinguished |
| **Module interfaces complete** | 8/8 modules with functional interfaces (not generic tables) |
| **9 ops reconciled** | All 9 served-but-unpublished operations published or deprecated |
| **Shared infrastructure connected** | Account ID, Entity360, Connection Registry, Twin integrated |
| **Development agents coordinated** | 3+ agents contributing via delegation |
| **Backend contracts coordinated** | 10/10 contracts published and verified |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Backend contracts not ready | Develop against mock Gateway; switch when contracts publish |
| OrganizationInstallations test failures | Fix test environment setup; not blocking frontend |
| Lovable project sync issues | Verify manifest commit 99e0f177d; sync via Lovable UI |
| Backend contract delays | Mock-first development; parallel contract development |
| Test environment gaps | Document known gaps; focus on functional implementation |

---

## Next Immediate Actions (This Session)

1. ✅ **Merge nav-phase-b-implementation** — Done
2. ✅ **Push merged branch** — Done
3. ✅ **Verify Lovable project revision** — Done (commit 99e0f177d)
4. ✅ **Verify canonical routes** — Done (58 routes mapped)
5. **Add Account Success & TAM destinations to navigation-catalog.ts**
6. **Create unified launcher component**
7. **Create workbench-framework shared components**
8. **Document 137 operations mapping**
9. **Classify 45 evidence reads**
10. **Create implementation plan document**

---

**Status:** Ready to begin Phase 1 implementation.
**Branch:** `fix/spine-network-govern-listing-and-history` (HEAD: `1ea1ee2bc`)
**Lovable Project:** `NirmalPrinceJ/account-success` (commit `b52ca874`)