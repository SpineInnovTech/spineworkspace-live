// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  ALL_WORKBENCH_TEMPLATES,
  SHARED_CROSS_DOMAIN_CANVASES,
  DOMAIN_DEDICATED_CANVASES,
} from "./canvas-templates-catalog";
import { CanvasSurface, WORKBENCH_TEMPLATES } from "./canvas-surface";
import { InteractiveCanvasSurface } from "@/components/canvas/interactive-canvas-surface";
import {
  TwinIntentComposer,
  CANONICAL_ACCOUNTS,
  CANONICAL_KPIS,
  CANONICAL_SPINE_ENTITIES,
} from "@/components/workbench/twin/twin-intent-composer";
import {
  TwinBrainTab,
  DEFAULT_METRICS,
  DEFAULT_JOBS,
} from "@/components/workbench/twin/platform-tabs/twin-brain-tab";
import {
  TwinApprovalQueueTab,
  DEFAULT_PROPOSALS,
} from "@/components/workbench/twin/platform-tabs/twin-approval-queue-tab";

afterEach(() => {
  cleanup();
});

const CANONICAL_13_DOMAINS = [
  "account-success",
  "technical-account-success",
  "sales",
  "revops",
  "marketing",
  "content",
  "service",
  "support",
  "productengineering",
  "finance",
  "humanresources",
  "legal",
  "founderops",
] as const;

const FICTIONAL_ENTITIES = [
  "Horizon Health",
  "Stark Industries",
  "Cyberdyne Systems",
  "Wayne Enterprises",
  "Umbrella Inc",
  "Acme Corp",
];

const FAKE_METRICS = [
  "$10.4M ARR",
  "$10.4M",
  "480ms",
  "3.2%",
  "99.4%",
  "48ms",
];

describe("Empirical Challenger M3: 77 Canvas Templates Catalog & Zero Mock Data Fabrication", () => {
  // ===========================================================================
  // SECTION 1: Canvas Templates Catalog Structure, Counts, and Zero Mock Metrics
  // ===========================================================================
  describe("1. Canvas Templates Catalog & Surface Integration", () => {
    it("exports exactly 77 blueprints in WORKBENCH_TEMPLATES and ALL_WORKBENCH_TEMPLATES", () => {
      expect(WORKBENCH_TEMPLATES).toHaveLength(77);
      expect(ALL_WORKBENCH_TEMPLATES).toHaveLength(77);
      expect(WORKBENCH_TEMPLATES).toBe(ALL_WORKBENCH_TEMPLATES);
    });

    it("verifies the blueprint composition: exactly 12 shared + 65 dedicated domain templates", () => {
      expect(SHARED_CROSS_DOMAIN_CANVASES).toHaveLength(12);
      expect(DOMAIN_DEDICATED_CANVASES).toHaveLength(65);
      expect(SHARED_CROSS_DOMAIN_CANVASES.length + DOMAIN_DEDICATED_CANVASES.length).toBe(77);

      // Verify all shared have category === 'shared' and valid properties
      for (const t of SHARED_CROSS_DOMAIN_CANVASES) {
        expect(t.category).toBe("shared");
        expect(t.id).toBeDefined();
        expect(t.id.length).toBeGreaterThan(0);
        expect(t.name).toBeDefined();
        expect(t.description).toBeDefined();
        expect(t.icon).toBeDefined();
        expect(typeof t.createBlocks).toBe("function");
      }

      // Verify all domain have category === 'domain' and belong to canonical 13 domains
      for (const t of DOMAIN_DEDICATED_CANVASES) {
        expect(t.category).toBe("domain");
        expect(t.domain).toBeDefined();
        expect(CANONICAL_13_DOMAINS).toContain(t.domain);
        expect(t.id).toBeDefined();
        expect(t.id.length).toBeGreaterThan(0);
        expect(t.name).toBeDefined();
        expect(t.description).toBeDefined();
        expect(t.icon).toBeDefined();
        expect(typeof t.createBlocks).toBe("function");
      }
    });

    it("ensures every one of the 13 canonical domains has exactly 5 dedicated blueprints", () => {
      const countsByDomain: Record<string, number> = {};
      for (const d of CANONICAL_13_DOMAINS) {
        countsByDomain[d] = 0;
      }

      for (const t of DOMAIN_DEDICATED_CANVASES) {
        expect(t.domain).toBeDefined();
        countsByDomain[t.domain!] = (countsByDomain[t.domain!] || 0) + 1;
      }

      for (const d of CANONICAL_13_DOMAINS) {
        expect(
          countsByDomain[d],
          `Domain ${d} must have exactly 5 dedicated blueprints`
        ).toBe(5);
      }
    });

    it("ensures all 77 blueprint IDs are strictly unique", () => {
      const ids = WORKBENCH_TEMPLATES.map((t) => t.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(77);
      expect(ids).toHaveLength(77);
    });

    it("strictly verifies zero hardcoded mock metrics across all 77 template block generators", () => {
      for (const template of WORKBENCH_TEMPLATES) {
        const blocks = template.createBlocks([], "Verification Anchor");
        expect(blocks.length).toBeGreaterThan(0);

        for (const block of blocks) {
          const blockJson = JSON.stringify(block);
          for (const metric of ["480ms", "3.2%", "$10.4M ARR"]) {
            expect(blockJson).not.toContain(metric);
          }
          for (const entity of FICTIONAL_ENTITIES) {
            expect(blockJson).not.toContain(entity);
          }

          // If block is a kpi_strip, strictly check every kpi entry
          if (block.type === "kpi_strip" && block.properties?.kpis) {
            const kpis = block.properties.kpis as Array<{
              label: string;
              value: string;
              trend: string;
              status: string;
              metricKey?: string;
            }>;
            expect(kpis.length).toBeGreaterThan(0);
            for (const kpi of kpis) {
              expect(kpi.value).toBe("—");
              expect(kpi.status).toBe("unbound");
              expect(kpi.trend).toBe("unbound");
              expect(kpi.metricKey).toBeDefined();
            }
          }
        }
      }
    });

    it("verifies category tabs and search filtering in the CanvasSurface template drawer", () => {
      render(
        <CanvasSurface
          pageTitle="Operational Surface"
          breadcrumbs={["Domain", "Subdomain"]}
          intro="Canvas testing surface"
          subpages={[]}
          onSelect={() => {}}
          initialBlocks={[
            {
              id: "blk-test-init",
              type: "paragraph",
              content: "Active testing operational surface",
              properties: {},
            },
          ]}
        />
      );

      // Open templates drawer
      const templatesBtn = screen.getByRole("button", { name: /Templates/i });
      fireEvent.click(templatesBtn);

      // Verify drawer header and counts
      expect(screen.getByText("Workbench Template Presets")).toBeDefined();
      const allTab = screen.getByRole("button", { name: /All \(77\)/i });
      const sharedTab = screen.getByRole("button", { name: /Shared \(12\)/i });
      const domainTab = screen.getByRole("button", { name: /Domain \(65\)/i });

      expect(allTab).toBeDefined();
      expect(sharedTab).toBeDefined();
      expect(domainTab).toBeDefined();

      // Click Shared tab and verify only shared templates appear
      fireEvent.click(sharedTab);
      expect(screen.getByText("Freeform Workspace Canvas")).toBeDefined();
      expect(screen.getByText("Brainstorming & Ideation")).toBeDefined();
      // Ensure dedicated domain templates do NOT appear in shared tab
      expect(screen.queryByText("Customer Health Canvas")).toBeNull();
      expect(screen.queryByText("API Health & Latency Canvas")).toBeNull();

      // Click Domain tab and verify domain templates appear and shared templates disappear
      fireEvent.click(domainTab);
      expect(screen.getByText("Customer Health Canvas")).toBeDefined();
      expect(screen.queryByText("Freeform Workspace Canvas")).toBeNull();

      // Search filtering test: search for a specific blueprint across All
      fireEvent.click(allTab);
      const searchInput = screen.getByPlaceholderText("Search 77 blueprints...");
      fireEvent.change(searchInput, { target: { value: "Executive / QBR" } });

      expect(screen.getByText("Executive / QBR Prep")).toBeDefined();
      expect(screen.queryByText("Customer Health Canvas")).toBeNull();

      // Adversarial search: search for non-existent blueprint
      fireEvent.change(searchInput, { target: { value: "Cyberdyne Systems Blueprint" } });
      expect(screen.queryByText("Executive / QBR Prep")).toBeNull();
      expect(screen.queryByText("Freeform Workspace Canvas")).toBeNull();
    });
  });

  // ===========================================================================
  // SECTION 2: InteractiveCanvasSurface Clean Default Initialization
  // ===========================================================================
  describe("2. InteractiveCanvasSurface Zero-State Invariant", () => {
    it("initializes with initialNodes = undefined and defaults to 0 nodes in DOM", () => {
      render(<InteractiveCanvasSurface initialNodes={undefined} />);

      // Watermark must be present
      const watermark = screen.getByTestId("canvas-empty-watermark");
      expect(watermark).toBeDefined();
      expect(within(watermark).getByText("Clean canvas workspace")).toBeDefined();
      expect(
        within(watermark).getByText(
          /Clean canvas workspace\. Drag cards, connect Spine entities, or select a canvas blueprint above\./i
        )
      ).toBeDefined();

      // Zero node cards rendered in DOM
      expect(screen.queryAllByTitle("Store in Spine (Digital Memory)")).toHaveLength(0);
      expect(screen.queryAllByTitle("Ask Your Twin (Ground in context)")).toHaveLength(0);
      expect(screen.queryAllByTitle("Assign to Twin (Delegate goal)")).toHaveLength(0);
    });

    it("initializes with zero props <InteractiveCanvasSurface /> and renders clean watermark", () => {
      render(<InteractiveCanvasSurface />);

      expect(screen.getByTestId("canvas-empty-watermark")).toBeDefined();
      expect(screen.queryAllByTitle("Store in Spine (Digital Memory)")).toHaveLength(0);
    });

    it("initializes with initialNodes = [] explicitly and renders clean watermark", () => {
      render(<InteractiveCanvasSurface initialNodes={[]} />);

      expect(screen.getByTestId("canvas-empty-watermark")).toBeDefined();
      expect(screen.queryAllByTitle("Store in Spine (Digital Memory)")).toHaveLength(0);
    });

    it("renders nodes and hides watermark when valid initialNodes are supplied", () => {
      render(
        <InteractiveCanvasSurface
          initialNodes={[
            {
              id: "node-challenger-1",
              type: "initiative",
              title: "Verified Operational Initiative",
              description: "Evidence-backed initiative description",
              x: 100,
              y: 100,
              status: "active",
            },
          ]}
        />
      );

      // Watermark must NOT be present
      expect(screen.queryByTestId("canvas-empty-watermark")).toBeNull();

      // Node card must be present with title and 4-button action bar
      expect(screen.getByText("Verified Operational Initiative")).toBeDefined();
      expect(screen.getByTitle("Store in Spine (Digital Memory)")).toBeDefined();
      expect(screen.getByTitle("Ask Your Twin (Ground in context)")).toBeDefined();
    });
  });

  // ===========================================================================
  // SECTION 3: Twin Components Zero Mock Data Fabrication (Rule R11)
  // ===========================================================================
  describe("3. Twin Components Zero Mock Data Fabrication (Rule R11)", () => {
    describe("TwinIntentComposer", () => {
      it("exports empty canonical attachment arrays", () => {
        expect(CANONICAL_ACCOUNTS).toEqual([]);
        expect(CANONICAL_KPIS).toEqual([]);
        expect(CANONICAL_SPINE_ENTITIES).toEqual([]);
      });

      it("renders with default props and contains zero fictional entities or fake metrics in DOM", () => {
        const { container } = render(<TwinIntentComposer />);
        const html = container.innerHTML;

        for (const entity of FICTIONAL_ENTITIES) {
          expect(html).not.toContain(entity);
        }
        for (const metric of FAKE_METRICS) {
          expect(html).not.toContain(metric);
        }
      });

      it("renders clean zero-state messages when popovers are opened with default props", () => {
        render(<TwinIntentComposer />);

        // Open Accounts popover
        const accountBtn = screen.getByTestId("attach-account-btn");
        fireEvent.click(accountBtn);
        expect(screen.getByText("No accounts found in Spine Context.")).toBeDefined();

        // Open KPIs popover
        const kpiBtn = screen.getByTestId("attach-kpi-btn");
        fireEvent.click(kpiBtn);
        expect(screen.getByText("No KPIs found matching query.")).toBeDefined();

        // Open Entities popover
        const entityBtn = screen.getByTestId("attach-entity-btn");
        fireEvent.click(entityBtn);
        expect(screen.getByText("No operational entities bound to context.")).toBeDefined();
      });

      it("accepts injected genuine accounts/KPIs via props without relying on hardcoded mocks", () => {
        render(
          <TwinIntentComposer
            availableAccounts={[
              {
                id: "acc_live_1",
                label: "Genuine Account A",
                secondary: "ARR: $500,000",
                category: "account",
                tag: "account:acc_live_1",
              },
            ]}
          />
        );

        const accountBtn = screen.getByTestId("attach-account-btn");
        fireEvent.click(accountBtn);
        expect(screen.getByText("Genuine Account A")).toBeDefined();
        expect(screen.queryByText("No accounts found in Spine Context.")).toBeNull();
      });
    });

    describe("TwinBrainTab", () => {
      it("exports clean defaults: DEFAULT_JOBS = [] and unbound metric values '—'", () => {
        expect(DEFAULT_JOBS).toEqual([]);
        expect(DEFAULT_METRICS).toHaveLength(4);
        for (const m of DEFAULT_METRICS) {
          expect(m.value).toBe("—");
        }
      });

      it("renders 4 metric cards with '—' and empty indexing pipeline table", () => {
        const { container } = render(<TwinBrainTab />);
        const html = container.innerHTML;

        for (const entity of FICTIONAL_ENTITIES) {
          expect(html).not.toContain(entity);
        }
        for (const metric of FAKE_METRICS) {
          expect(html).not.toContain(metric);
        }

        // All 4 metric values are '—'
        const dashes = screen.getAllByText("—");
        expect(dashes.length).toBe(4);

        // Empty jobs table state
        expect(
          screen.getByText("0 pending jobs · No active memory ingestion in progress.")
        ).toBeDefined();
      });
    });

    describe("TwinApprovalQueueTab", () => {
      it("exports clean defaults: DEFAULT_PROPOSALS = []", () => {
        expect(DEFAULT_PROPOSALS).toEqual([]);
      });

      it("renders clean queue-clear-state by default with zero fictional entities or fake metrics", () => {
        const { container } = render(<TwinApprovalQueueTab />);
        const html = container.innerHTML;

        for (const entity of FICTIONAL_ENTITIES) {
          expect(html).not.toContain(entity);
        }
        for (const metric of FAKE_METRICS) {
          expect(html).not.toContain(metric);
        }

        // Clear queue confirmation
        expect(screen.getByTestId("queue-clear-state")).toBeDefined();
        expect(screen.getByText("Queue is clear")).toBeDefined();
        expect(
          screen.getByText(
            "Nothing waiting on your decision. Consequential actions proposed by AI agents will appear here for review."
          )
        ).toBeDefined();

        // No proposal items rendered
        expect(screen.queryByTestId("approval-list")).toBeNull();
      });
    });
  });
});
