// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  ALL_WORKBENCH_TEMPLATES,
  SHARED_CROSS_DOMAIN_CANVASES,
  DOMAIN_DEDICATED_CANVASES,
} from "./canvas-templates-catalog";
import { WORKBENCH_TEMPLATES } from "./canvas-surface";
import { InteractiveCanvasSurface } from "@/components/canvas/interactive-canvas-surface";

describe("Canvas Templates Catalog (77 Master Blueprints)", () => {
  it("exports exactly 77 templates in WORKBENCH_TEMPLATES and ALL_WORKBENCH_TEMPLATES", () => {
    expect(WORKBENCH_TEMPLATES).toHaveLength(77);
    expect(ALL_WORKBENCH_TEMPLATES).toHaveLength(77);
  });

  it("exports exactly 12 Shared Cross-Domain Canvases", () => {
    expect(SHARED_CROSS_DOMAIN_CANVASES).toHaveLength(12);
    for (const template of SHARED_CROSS_DOMAIN_CANVASES) {
      expect(template.category).toBe("shared");
      expect(template.id).toBeTruthy();
      expect(template.name).toBeTruthy();
      expect(template.description).toBeTruthy();
      expect(template.icon).toBeDefined();
      expect(typeof template.createBlocks).toBe("function");
    }
  });

  it("exports exactly 65 Dedicated Domain Canvases (5 per each of the 13 canonical domains)", () => {
    expect(DOMAIN_DEDICATED_CANVASES).toHaveLength(65);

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
    ];

    const domainCounts: Record<string, number> = {};
    for (const template of DOMAIN_DEDICATED_CANVASES) {
      expect(template.category).toBe("domain");
      expect(template.domain).toBeDefined();
      const domain = template.domain!;
      expect(CANONICAL_13_DOMAINS).toContain(domain);
      domainCounts[domain] = (domainCounts[domain] || 0) + 1;
    }

    for (const domain of CANONICAL_13_DOMAINS) {
      expect(domainCounts[domain]).toBe(5);
    }
  });

  it("ensures all 77 templates have unique IDs", () => {
    const ids = WORKBENCH_TEMPLATES.map((t) => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(77);
  });

  it("contains zero hardcoded fake metrics (P99 480ms, 3.2%, 18m) across all templates", () => {
    for (const template of WORKBENCH_TEMPLATES) {
      const blocks = template.createBlocks([], "Test Entity");
      for (const block of blocks) {
        if (block.type === "kpi_strip" && block.properties?.kpis) {
          const kpis = block.properties.kpis as Array<{
            label: string;
            value: string;
            trend: string;
            status: string;
            metricKey?: string;
          }>;
          for (const kpi of kpis) {
            expect(kpi.value).toBe("—");
            expect(kpi.status).toBe("unbound");
            expect(kpi.trend).toBe("unbound");
            expect(kpi.value).not.toBe("480ms");
            expect(kpi.value).not.toBe("3.2%");
            expect(kpi.value).not.toBe("18m");
          }
        }
      }
    }
  });

  it("InteractiveCanvasSurface renders clean watermark when nodes array is empty", () => {
    render(<InteractiveCanvasSurface initialNodes={[]} />);

    expect(
      screen.getByText(/Clean canvas workspace. Drag cards, connect Spine entities, or select a canvas blueprint above./i)
    ).toBeDefined();
  });
});
