// @vitest-environment jsdom
/**
 * M3 Challenger Blank-First Workspace & Fallback Resolution Empirical Test Harness
 *
 * Mandatory Declaration: "I have read the Spine InnovTech constitutional documents"
 * Canonical Identity: Parent = Spine InnovTech Private Limited; Product = SpineWorkspace (spineworkspace.com).
 *
 * Empirically stress-tests:
 * 1. EditableDomainView blank-first workspace rendering, context slots (GOAL, EVIDENCE, CONTROL),
 *    empty table, row creation button, proposals slot, and localStorage persistence.
 * 2. Fallback resolution across ProjectionRouteRuntime, DomainViewAdapter, and DomainViewShell
 *    across 6 canonical domains (account-success, sales, productengineering, finance, legal, founderops)
 *    to verify elimination of unhandled dead-ends and crashes.
 * 3. Adversarial edge cases: corrupted storage, draft lifecycle, special characters, and zero mock fabrication.
 */

import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EditableDomainView } from "./editable-domain-view";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { DomainViewAdapter } from "@/components/domain-views/domain-view-adapter";
import { DomainViewShell } from "@/components/projections/domain-view-shell";
import type { ResolvedWorkView, ResolvedProjectionProfile } from "@spineworkspace/workbench-config";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

// ---------------------------------------------------------------------------
// Mocks & Test Fixtures
// ---------------------------------------------------------------------------

let mockHydrationState = {
  data: null as any,
  loading: false,
  error: null,
  status: {
    state: "empty",
    message: "Ready",
    isPreview: false,
  },
};

let mockAuthUserState = {
  user: {
    userId: "usr-challenger-1",
    email: "challenger@spineworkspace.com",
    name: "Empirical Challenger",
    tenantId: "tenant-challenger-alpha",
    tenantName: "Challenger Alpha",
    workspaceId: "ws-challenger-alpha",
    membershipRole: "admin",
    roles: ["admin"],
    workProfile: null,
    accessibleDomains: [
      "account-success",
      "sales",
      "productengineering",
      "finance",
      "legal",
      "founderops",
    ],
  },
  status: "authenticated",
  clearIdentity: vi.fn(),
  refreshIdentity: vi.fn(),
};

vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => mockHydrationState,
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => mockAuthUserState,
}));

const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
};

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  usePathname: () => "/workspace/work",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

vi.mock("@/lib/hooks/use-goals-context", () => ({
  useGoalsContext: () => ({ status: "idle" }),
}));

vi.mock("@/components/projections/work-region-slots", () => ({
  WorkRegionSlots: () => <div data-testid="mock-work-region-slots" />,
}));

// LocalStorage In-Memory Mock
let localStorageStore: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => localStorageStore[key] || null,
  setItem: (key: string, value: string) => {
    localStorageStore[key] = value.toString();
  },
  removeItem: (key: string) => {
    delete localStorageStore[key];
  },
  clear: () => {
    localStorageStore = {};
  },
};
Object.defineProperty(window, "localStorage", { value: localStorageMock, configurable: true });

const FIXED_DATE = new Date("2026-10-26T12:00:00.000Z");

function createMockView(overrides: Partial<ResolvedWorkView> = {}): ResolvedWorkView {
  return {
    id: "overview",
    label: "Domain Overview",
    path: "overview",
    kind: "dashboard",
    entity: "account",
    description: "Operational overview context",
    ...overrides,
  };
}

function createMockProfile(domainId: string): ResolvedProjectionProfile {
  const v = createMockView();
  return {
    status: "configured",
    projectionId: domainId,
    dimensions: {
      tenantId: "tenant-challenger-alpha",
      workspaceId: "ws-challenger-alpha",
      principalId: "usr-challenger-1",
      hostname: `${domainId}.spineworkspace.com`,
      roleIds: ["admin"],
      departmentIds: [domainId],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "policy-test-1",
    },
    navigation: { common: [], work: [v], ecosystem: [], platform: [] },
    selectedView: v,
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 10,
      maxRelationships: 10,
      relationshipDepth: 1,
      maxFields: 10,
      maxContextBytes: 131_072,
    },
    capabilities: ["twin.ask", "twin.assign"],
    skills: [],
    agents: [],
    workflows: [],
    pipelines: [],
    interactionPolicy: {
      placement: "contextual",
      globalSticky: false,
      twinState: "silent",
      controls: [
        { id: "ask-twin", label: "Ask your Twin" },
        { id: "assign-twin", label: "Assign your Twin" },
      ],
    },
  };
}

function createMockPayload(profile: ResolvedProjectionProfile): AuthorizedProjectionPayload {
  return {
    workbench: {
      tenant_id: profile.dimensions.tenantId,
      workspace_id: profile.dimensions.workspaceId,
      projection_id: profile.projectionId,
      department: profile.dimensions.departmentIds[0] || profile.projectionId,
      domain: profile.projectionId,
      profile,
      readiness: {
        overall_state: "live",
        storage_authority: "neon_and_d1",
        live_capabilities_count: 2,
        degraded_capabilities_count: 0,
        unavailable_capabilities_count: 0,
        unseeded_projections: [],
        missing_authorities: [],
        cache_state: "warm",
      },
      entities: {},
      signals: [],
      knowledge: { topic_summaries: [], external_evidence: [] },
      timeline: [],
      capabilities: [],
      relationships: [],
      actions: [],
      twinContext: {
        recent_proposals: [],
        entities: [],
        continuity_threads: [],
      },
    },
    metadata: {
      projection_id: profile.projectionId,
      view_id: profile.selectedView.id,
      authority_key: "verified",
      tenant_id: profile.dimensions.tenantId,
      workspace_id: profile.dimensions.workspaceId,
      cache_hit: true,
      cache_misses: [],
      spine_read_at: FIXED_DATE.toISOString(),
      knowledge_read_at: FIXED_DATE.toISOString(),
      signals_read_at: FIXED_DATE.toISOString(),
      evaluated_at: FIXED_DATE.toISOString(),
      source_tenants: [profile.dimensions.tenantId],
    },
  };
}

// ---------------------------------------------------------------------------
// TEST HARNESS SUITE
// ---------------------------------------------------------------------------

describe("M3 Challenger: Blank-First Workspace & Fallback Resolution Harness", () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
    mockHydrationState = {
      data: null,
      loading: false,
      error: null,
      status: {
        state: "empty",
        message: "Ready",
        isPreview: false,
      },
    };
  });

  afterEach(() => {
    cleanup();
  });

  // =========================================================================
  // SECTION 1: EditableDomainView Blank-First Rendering & Context Slots
  // =========================================================================

  describe("1. EditableDomainView Blank-First Workspace Verification", () => {
    it("renders context-slot-goal, context-slot-evidence, and context-slot-control with correct default texts", () => {
      render(
        <EditableDomainView
          domainId="account-success"
          domainLabel="Account Success"
          viewId="at-risk"
          viewTitle="At-Risk Accounts"
          viewDescription="Triage accounts showing churn signals and renewal risk"
        />
      );

      // Verify Empty Workspace 3-Slots Container
      expect(screen.getByTestId("empty-workspace-3-slots")).toBeTruthy();
      expect(screen.getByText("Shared Workbench Context")).toBeTruthy();
      expect(screen.getByText("No items in At-Risk Accounts")).toBeTruthy();
      expect(
        screen.getByText("Clean default workspace ready for operational charter, evidence feeds, and governance policies.")
      ).toBeTruthy();

      // Verify GOAL Slot
      const goalSlot = screen.getByTestId("context-slot-goal");
      expect(goalSlot).toBeTruthy();
      expect(within(goalSlot).getByText("GOAL Slot")).toBeTruthy();
      expect(within(goalSlot).getByText("Operational intent, domain objective, target outcome.")).toBeTruthy();
      expect(within(goalSlot).getByText("Triage accounts showing churn signals and renewal risk")).toBeTruthy();
      expect(within(goalSlot).getByText("Status: Operational Charter")).toBeTruthy();
      expect(within(goalSlot).getByText("Active")).toBeTruthy();

      // Verify EVIDENCE Slot
      const evidenceSlot = screen.getByTestId("context-slot-evidence");
      expect(evidenceSlot).toBeTruthy();
      expect(within(evidenceSlot).getByText("EVIDENCE Slot")).toBeTruthy();
      expect(within(evidenceSlot).getByText("Spine entity anchors, telemetry feeds, or capability sources.")).toBeTruthy();
      expect(
        within(evidenceSlot).getByText("No evidence sources bound yet. Attach an authorized capability or record.")
      ).toBeTruthy();
      expect(within(evidenceSlot).getByRole("button", { name: /Attach Evidence/i })).toBeTruthy();
      expect(within(evidenceSlot).getByText("Telemetry Feeds: 0")).toBeTruthy();
      expect(within(evidenceSlot).getByText("Unbound")).toBeTruthy();

      // Verify CONTROL Slot
      const controlSlot = screen.getByTestId("context-slot-control");
      expect(controlSlot).toBeTruthy();
      expect(within(controlSlot).getByText("CONTROL Slot")).toBeTruthy();
      expect(within(controlSlot).getByText("Rule R12")).toBeTruthy();
      expect(within(controlSlot).getByText("Governance policies, SLA alerts, and execution approvals.")).toBeTruthy();
      expect(within(controlSlot).getByText("Default: Consequential actions require explicit approval.")).toBeTruthy();
      expect(within(controlSlot).getByText("Policy Gate: Human-in-the-Loop")).toBeTruthy();
      expect(within(controlSlot).getByText("Enforced")).toBeTruthy();
    });

    it("renders empty editable table with column headers and row creation button [Add new {viewTitle} record]", () => {
      render(
        <EditableDomainView
          domainId="sales"
          domainLabel="Sales Operations"
          viewId="pipeline"
          viewTitle="Enterprise Deals"
          viewDescription="Track enterprise pipeline opportunities"
        />
      );

      // Verify Column Headers in Table
      expect(screen.getByRole("columnheader", { name: /ID/i })).toBeTruthy();
      expect(screen.getByRole("columnheader", { name: /Name \/ Title/i })).toBeTruthy();
      expect(screen.getByRole("columnheader", { name: /Status/i })).toBeTruthy();
      expect(screen.getByRole("columnheader", { name: /Owner/i })).toBeTruthy();
      expect(screen.getByRole("columnheader", { name: /Due \/ Date/i })).toBeTruthy();
      expect(screen.getByRole("columnheader", { name: /Actions/i })).toBeTruthy();

      // Verify Empty State Table Message
      expect(screen.getByText("No items recorded for Enterprise Deals.")).toBeTruthy();

      // Verify Row Creation Button inside empty table
      const addRowButton = screen.getByRole("button", { name: "Add new Enterprise Deals record" });
      expect(addRowButton).toBeTruthy();

      // Verify Header Action also offers creation
      expect(screen.getByRole("button", { name: "New Enterprise Deal" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Create draft Enterprise Deals" })).toBeTruthy();
    });

    it("renders contextual Spine Twin · Pending Proposals slot", () => {
      render(
        <EditableDomainView
          domainId="finance"
          domainLabel="Finance"
          viewId="invoices"
          viewTitle="Invoices"
          viewDescription="Review accounts payable"
        />
      );

      // Query proposals slot (supports twin-pending-proposals-slot or context-slot-proposals)
      const proposalsSlot =
        screen.queryByTestId("context-slot-proposals") ??
        screen.queryByTestId("twin-pending-proposals-slot");

      expect(proposalsSlot).toBeTruthy();
      expect(within(proposalsSlot!).getByText("Spine Twin · Pending Proposals")).toBeTruthy();
      expect(within(proposalsSlot!).getByText("0 pending proposals")).toBeTruthy();
      expect(
        within(proposalsSlot!).getByText(
          /Your AI Twin formulates reviewable action proposals here as operational signals drift/i
        )
      ).toBeTruthy();
      expect(
        within(proposalsSlot!).getByText(
          /All consequential write actions require explicit human verification and minted execution tokens/i
        )
      ).toBeTruthy();
    });

    it("adding a draft row updates local storage without crashing", async () => {
      render(
        <EditableDomainView
          domainId="legal"
          domainLabel="Legal"
          viewId="contracts"
          viewTitle="Vendor Contracts"
          viewDescription="Review and approve active vendor agreements"
        />
      );

      // Click "Add new Vendor Contracts record" button
      const addBtn = screen.getByRole("button", { name: "Add new Vendor Contracts record" });
      fireEvent.click(addBtn);

      // Creation dialog opens
      expect(screen.getByText("Create New Vendor Contracts Draft")).toBeTruthy();

      // Fill in draft inputs
      const titleInput = screen.getByPlaceholderText("Enter title...");
      fireEvent.change(titleInput, { target: { value: "Cloud Infrastructure MSA 2026" } });

      const amountInput = screen.getByPlaceholderText("e.g. £10,000 or $12,500");
      fireEvent.change(amountInput, { target: { value: "$120,000" } });

      // Save local draft
      const saveBtn = screen.getByRole("button", { name: "Save Local Draft" });
      fireEvent.click(saveBtn);

      // Verify draft item appears in the table
      await waitFor(() => {
        expect(screen.getAllByText("Cloud Infrastructure MSA 2026").length).toBeGreaterThan(0);
        expect(screen.getAllByText("$120,000").length).toBeGreaterThan(0);
      });

      // Verify "Local Draft" / "Draft" indicators are rendered
      expect(screen.getAllByText(/Draft/i).length).toBeGreaterThan(0);

      // Verify localStorage was updated under tenant-scoped key
      const expectedStorageKey =
        "iw_draft_v1_tenant-challenger-alpha_ws-challenger-alpha_usr-challenger-1_legal_contracts";
      const storedData = localStorage.getItem(expectedStorageKey);
      expect(storedData).toBeTruthy();
      const parsedDrafts = JSON.parse(storedData!);
      expect(Array.isArray(parsedDrafts)).toBe(true);
      expect(parsedDrafts.length).toBe(1);
      expect(parsedDrafts[0].title).toBe("Cloud Infrastructure MSA 2026");
      expect(parsedDrafts[0].amount).toBe("$120,000");
      expect(parsedDrafts[0].status).toBe("Needs your review");
      expect(parsedDrafts[0].isDraft).toBe(true);
    });

    it("persists inline goal modifications to localStorage without crashing", () => {
      render(
        <EditableDomainView
          domainId="productengineering"
          domainLabel="Product Engineering"
          viewId="deployments"
          viewTitle="Production Deployments"
          viewDescription="Monitor zero-downtime deployment pipelines"
        />
      );

      const goalSlot = screen.getByTestId("context-slot-goal");
      const editBtn = within(goalSlot).getByText("Edit");
      fireEvent.click(editBtn);

      const textarea = within(goalSlot).getByRole("textbox");
      fireEvent.change(textarea, {
        target: { value: "Maintain 99.99% availability and verify all production canary receipts." },
      });

      const doneBtn = within(goalSlot).getByText("Done");
      fireEvent.click(doneBtn);

      // Verify updated goal rendered in DOM
      expect(
        within(goalSlot).getByText("Maintain 99.99% availability and verify all production canary receipts.")
      ).toBeTruthy();

      // Verify saved to localStorage under metadata key
      const metaKey =
        "iw_draft_v1_tenant-challenger-alpha_ws-challenger-alpha_usr-challenger-1_productengineering_deployments_meta";
      const storedMeta = localStorage.getItem(metaKey);
      expect(storedMeta).toBeTruthy();
      const parsedMeta = JSON.parse(storedMeta!);
      expect(parsedMeta.goal).toBe("Maintain 99.99% availability and verify all production canary receipts.");
      expect(parsedMeta.updatedAt).toBeDefined();
    });

    it("handles multiple drafts and deletion cleanly", async () => {
      render(
        <EditableDomainView
          domainId="founderops"
          domainLabel="Founder Operations"
          viewId="okrs"
          viewTitle="Quarterly OKRs"
          viewDescription="Track strategic company objectives"
        />
      );

      // Create Draft 1
      fireEvent.click(screen.getByRole("button", { name: "Add new Quarterly OKRs record" }));
      fireEvent.change(screen.getByPlaceholderText("Enter title..."), { target: { value: "OKR 1: 100K ARR" } });
      fireEvent.click(screen.getByRole("button", { name: "Save Local Draft" }));

      // Create Draft 2
      fireEvent.click(screen.getByRole("button", { name: "New Quarterly OKR" }));
      fireEvent.change(screen.getByPlaceholderText("Enter title..."), { target: { value: "OKR 2: Zero Bugs" } });
      fireEvent.click(screen.getByRole("button", { name: "Save Local Draft" }));

      await waitFor(() => {
        expect(screen.getAllByText("OKR 1: 100K ARR").length).toBeGreaterThan(0);
        expect(screen.getAllByText("OKR 2: Zero Bugs").length).toBeGreaterThan(0);
      });

      // Verify 2 items in footer
      expect(screen.getByText("Showing 2 of 2 items")).toBeTruthy();

      // Delete Draft 1
      const deleteButtons = screen.getAllByTitle("Delete draft");
      expect(deleteButtons.length).toBe(2);
      fireEvent.click(deleteButtons[0]);

      // Verify only 1 draft remains
      await waitFor(() => {
        expect(screen.getByText("Showing 1 of 1 items")).toBeTruthy();
      });
    });

    it("resiliently recovers when localStorage contains corrupted JSON data", () => {
      const corruptKey = "iw_draft_v1_tenant-challenger-alpha_ws-challenger-alpha_usr-challenger-1_finance_invoices";
      localStorage.setItem(corruptKey, "{ this is invalid json syntax !!! }");

      expect(() => {
        render(
          <EditableDomainView
            domainId="finance"
            domainLabel="Finance"
            viewId="invoices"
            viewTitle="Invoices"
            viewDescription="Invoice monitoring"
          />
        );
      }).not.toThrow();

      // Must cleanly fall back to empty state
      expect(screen.getByTestId("empty-workspace-3-slots")).toBeTruthy();
      expect(screen.getByText("No items recorded for Invoices.")).toBeTruthy();
    });
  });

  // =========================================================================
  // SECTION 2: Fallback Resolution Across Canonical Domains
  // =========================================================================

  describe("2. Fallback Resolution Across Canonical Domains", () => {
    const CANONICAL_DOMAINS = [
      { id: "account-success", label: "ACCOUNT SUCCESS", unmappedView: "unmapped-csm-lifecycle" },
      { id: "sales", label: "SALES", unmappedView: "unmapped-lead-qualification" },
      { id: "productengineering", label: "PRODUCTENGINEERING", unmappedView: "unmapped-backlog-triage" },
      { id: "finance", label: "FINANCE", unmappedView: "unmapped-tax-compliance" },
      { id: "legal", label: "LEGAL", unmappedView: "unmapped-regulatory-reporting" },
      { id: "founderops", label: "FOUNDEROPS", unmappedView: "unmapped-board-deck" },
    ];

    describe("Probe A: ProjectionRouteRuntime Error Fallback Resolution", () => {
      CANONICAL_DOMAINS.forEach(({ id, label, unmappedView }) => {
        it(`resolves error fallback to EditableDomainView with mode bar for domain '${id}'`, () => {
          render(
            <ProjectionRouteRuntime
              requestedViewPath={`${id}/${unmappedView}`}
              result={{
                status: "error",
                message: `Failed to resolve view ${unmappedView} in domain ${id}`,
              }}
            />
          );

          // 1. Must render accessible status banner with Retry button
          expect(screen.getByRole("status", { name: "Workspace view unavailable" })).toBeTruthy();
          expect(screen.getByRole("button", { name: "Retry loading" })).toBeTruthy();
          expect(screen.getByText(`Failed to resolve view ${unmappedView} in domain ${id}`)).toBeTruthy();

          // 2. Must render BlueprintModeBar
          expect(screen.getByRole("tablist", { name: "Workbench modes" })).toBeTruthy();

          // 3. Must resolve to EditableDomainView with 3-slots and Add Record button
          expect(screen.getByTestId("empty-workspace-3-slots")).toBeTruthy();
          expect(screen.getByTestId("context-slot-goal")).toBeTruthy();
          expect(screen.getByTestId("context-slot-evidence")).toBeTruthy();
          expect(screen.getByTestId("context-slot-control")).toBeTruthy();

          // View title derived cleanly from path
          const expectedTitle = unmappedView.replace(/-/g, " ");
          expect(screen.getByRole("button", { name: `Add new ${expectedTitle} record` })).toBeTruthy();
        });
      });
    });

    describe("Probe B: DomainViewAdapter Unreviewed/Unmapped Adapter Fallback", () => {
      CANONICAL_DOMAINS.forEach(({ id, unmappedView }) => {
        it(`resolves unreviewed donor adapter to EditableDomainView for domain '${id}'`, () => {
          render(
            <DomainViewAdapter
              binding={{
                host: id,
                viewKind: unmappedView,
                viewEntity: "record",
                entityKinds: ["record"],
                receivingAdapter: "NonExistentUnreviewedAdapter",
              }}
              viewLabel={`Unreviewed ${unmappedView}`}
              entities={[]}
              signals={[]}
              provenance={{
                projection_id: id,
                view_id: unmappedView,
                authority_key: "verified",
                tenant_id: "tenant-challenger-alpha",
                workspace_id: "ws-challenger-alpha",
                cache_hit: false,
                cache_misses: [],
                spine_read_at: FIXED_DATE.toISOString(),
                knowledge_read_at: FIXED_DATE.toISOString(),
                signals_read_at: FIXED_DATE.toISOString(),
                evaluated_at: FIXED_DATE.toISOString(),
                source_tenants: ["tenant-challenger-alpha"],
              }}
              now={FIXED_DATE}
            />
          );

          // 1. Must render donor adapter fallback status wrapper
          expect(screen.getByRole("status", { name: "Donor adapter fallback" })).toBeTruthy();

          // 2. Must render EditableDomainView with 3 slots
          expect(screen.getByTestId("empty-workspace-3-slots")).toBeTruthy();
          expect(screen.getByTestId("context-slot-goal")).toBeTruthy();
          expect(screen.getByTestId("context-slot-evidence")).toBeTruthy();
          expect(screen.getByTestId("context-slot-control")).toBeTruthy();

          // 3. Must render row creation button for the unreviewed view
          expect(
            screen.getByRole("button", { name: `Add new Unreviewed ${unmappedView} record` })
          ).toBeTruthy();
        });
      });
    });

    describe("Probe C: DomainViewShell Unreviewed/Founder Fallback Resolution", () => {
      it("resolves Founder company-overview without exact donor binding to EditableDomainView", () => {
        const founderOverview: ResolvedWorkView = {
          id: "company-overview",
          label: "Company Overview",
          path: "company-overview",
          kind: "dashboard",
          entity: "workspace",
          description: "Founder company metrics and executive health",
        };
        const founderProfile = createMockProfile("founder");
        founderProfile.selectedView = founderOverview;

        render(
          <DomainViewShell
            status="ready"
            requestedViewPath="company-overview"
            view={founderOverview}
            authorizedPayload={createMockPayload(founderProfile)}
            activeContext={null}
            now={FIXED_DATE}
          />
        );

        // 1. Must render Founder overview unavailable wrapper
        expect(screen.getByRole("status", { name: "Founder overview unavailable" })).toBeTruthy();
        expect(
          screen.getByText(
            "This view needs an authorized company overview contract before it can show Business Context and Work. Rendering clean blank workspace with structured context slots."
          )
        ).toBeTruthy();

        // 2. Must render EditableDomainView with 3 slots
        expect(screen.getByTestId("empty-workspace-3-slots")).toBeTruthy();
        expect(screen.getByTestId("context-slot-goal")).toBeTruthy();
        expect(screen.getByTestId("context-slot-evidence")).toBeTruthy();
        expect(screen.getByTestId("context-slot-control")).toBeTruthy();

        // 3. Add row button is accessible
        expect(screen.getByRole("button", { name: "Add new Company Overview record" })).toBeTruthy();
      });

      CANONICAL_DOMAINS.forEach(({ id }) => {
        it(`resolves 'Not yet accepted' unreviewed donor view to EditableDomainView for domain '${id}'`, () => {
          const unreviewedView: ResolvedWorkView = {
            id: `unreviewed-${id}-view`,
            label: `Unreviewed ${id}`,
            path: `unreviewed-${id}-view`,
            kind: "dashboard",
            entity: "metric",
            description: "Not yet accepted",
          };
          const domainProfile = createMockProfile(id);
          domainProfile.selectedView = unreviewedView;

          render(
            <DomainViewShell
              status="ready"
              requestedViewPath={unreviewedView.path}
              view={unreviewedView}
              authorizedPayload={createMockPayload(domainProfile)}
              activeContext={null}
              now={FIXED_DATE}
            />
          );

          // 1. Must render Authorized donor adapter unavailable wrapper
          expect(
            screen.getByRole("status", { name: "Authorized donor adapter unavailable" })
          ).toBeTruthy();
          expect(
            screen.getByText(
              "This authorized view has no exact reviewed runtime adapter. Rendering clean blank workspace with structured context slots."
            )
          ).toBeTruthy();

          // 2. Must render EditableDomainView with 3 context slots
          expect(screen.getByTestId("empty-workspace-3-slots")).toBeTruthy();
          expect(screen.getByTestId("context-slot-goal")).toBeTruthy();
          expect(screen.getByTestId("context-slot-evidence")).toBeTruthy();
          expect(screen.getByTestId("context-slot-control")).toBeTruthy();

          // 3. Must render record creation button
          expect(
            screen.getByRole("button", { name: `Add new Unreviewed ${id} record` })
          ).toBeTruthy();
        });
      });
    });
  });

  // =========================================================================
  // SECTION 3: Zero Mock Data Fabrication Empirical Audit
  // =========================================================================

  describe("3. Zero Mock Data Fabrication Empirical Audit", () => {
    it("asserts zero fabricated customer names or fake metrics appear on clean blank view", () => {
      render(
        <EditableDomainView
          domainId="account-success"
          domainLabel="Account Success"
          viewId="portfolio"
          viewTitle="Customer Portfolio"
          viewDescription="Track customer accounts"
        />
      );

      // Verify absence of fabricated accounts from past prototypes
      expect(screen.queryByText("Stark Industries")).toBeNull();
      expect(screen.queryByText("Cyberdyne Systems")).toBeNull();
      expect(screen.queryByText("Acme Corporation")).toBeNull();
      expect(screen.queryByText("Wayne Enterprises")).toBeNull();
      expect(screen.queryByText("Pied Piper")).toBeNull();

      // Verify absence of fabricated confidence or telemetry scores
      expect(screen.queryByText(/confidence: 0\.9/i)).toBeNull();
      expect(screen.queryByText(/P99 Latency: 480ms/i)).toBeNull();

      // Table displays zero rows
      expect(screen.getByText("Showing 0 of 0 items")).toBeTruthy();
    });
  });
});
