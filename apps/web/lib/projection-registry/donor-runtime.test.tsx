/** @vitest-environment jsdom */

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DONOR_ADAPTER_COMPONENTS } from "@/components/domain-views/domain-view-adapter";
import { SalesPipelineAdapter } from "@/components/domain-views/sales/pipeline-adapter";
import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";
import { DONOR_RUNTIME_ADAPTER_IDS } from "@/lib/projection-registry/adapter-contract";
import { projectionEntityPlural } from "@/lib/hooks/use-hydrate-projection";
import { getProjection } from "@/lib/projection-registry/registry";
import {
  REVIEWED_SALES_VIEW_IDS,
  SALES_DONOR_RUNTIME_BINDINGS,
  compileDonorRuntimeBindings,
  donorRuntimeBindingKey,
  getDonorRuntimeBinding,
} from "@/lib/projection-registry/view-bindings";

const provenance: AuthorizedWorkbenchProvenance = {
  spine_read_at: "2026-08-09T08:00:00.000Z",
  knowledge_read_at: "2026-08-09T08:00:00.000Z",
  signals_read_at: "2026-08-09T08:00:00.000Z",
  composed_at: "2026-08-09T08:00:01.000Z",
  projection_version: "projection.v1",
  source_tenants: ["tenant-1"],
  entity_counts: { opportunity: 2 },
  signal_counts: { opportunity: 1 },
  knowledge_topics: 0,
  compose_duration_ms: 12,
  cache_hits: [],
  cache_misses: [],
};

function entity(
  id: string,
  name: string,
  metadata: Record<string, unknown>
): AuthorizedSpineEntity {
  return {
    id,
    entity_type: "opportunity",
    name,
    status: typeof metadata.stage === "string" ? metadata.stage : undefined,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  };
}

const opportunities = [
  entity("opp-1", "Acme renewal", {
    stage: "proposal",
    amount: 120000,
    currency: "USD",
    probability: 65,
    owner: "Maya",
    accountName: "Acme",
  }),
  entity("opp-2", "Globex expansion", {
    stage: "negotiation",
    amount: 450000,
    currency: "USD",
    probability: 85,
    owner: "Lee",
    accountName: "Globex",
  }),
];

const signal: AuthorizedSignal = {
  id: "signal-1",
  type: "engagement",
  severity: "high",
  entity_id: "opp-1",
  entity_type: "opportunity",
  title: "Champion engagement dropped",
  description: "No verified champion interaction in eight days.",
  data: {},
  created_at: "2026-08-09T07:50:00.000Z",
  acknowledged: false,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("explicit donor runtime bindings", () => {
  it("binds the complete accepted set to an exact pinned adapter", () => {
    const expected = REVIEWED_SALES_VIEW_IDS.map((viewId) => ({
      projectionId: "sales" as const,
      viewId,
    }));
    const compiled = compileDonorRuntimeBindings(SALES_DONOR_RUNTIME_BINDINGS, expected);
    expect([...compiled.keys()]).toEqual(expected.map(donorRuntimeBindingKey));
    expect(Object.keys(DONOR_ADAPTER_COMPONENTS)).toEqual([...DONOR_RUNTIME_ADAPTER_IDS]);
    expect(compiled.get("sales/pipeline")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "board",
        viewEntity: "opportunity",
        donor: expect.objectContaining({ commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb" }),
        receivingAdapter: "sales.pipeline",
      })
    );
  });

  it("fails closed for an unreviewed view and rejects incomplete or dishonest bindings", () => {
    expect(getDonorRuntimeBinding("sales", "dashboard")).toBeNull();
    const binding = SALES_DONOR_RUNTIME_BINDINGS[0]!;
    const expected = [
      {
        projectionId: "sales" as const,
        viewId: "pipeline",
        host: "sales.spineworkspace.com",
        viewKind: "board" as const,
        viewEntity: "opportunity",
      },
    ];
    expect(() => compileDonorRuntimeBindings([], expected)).toThrow(/missing/i);
    expect(() =>
      compileDonorRuntimeBindings(
        [{ ...binding, donor: { ...binding.donor, commit: "main" } }],
        expected
      )
    ).toThrow(/40-character/i);
    expect(() =>
      compileDonorRuntimeBindings([{ ...binding, host: "finance.spineworkspace.com" }], expected)
    ).toThrow(/host/i);
  });

  it("does not fabricate donor provenance for unmatched manifest views", () => {
    const sales = getProjection("sales");
    const unmatched = sales.views.find((view) => view.id === "opportunities");
    expect(unmatched?.source).toBeUndefined();
    expect(unmatched?.metrics).toBeUndefined();
    expect(sales.views.some((view) => view.id === "playbooks")).toBe(false);
  });

  it("contains no donor hydration, network, auth, storage, or direct client", () => {
    const source = readFileSync(
      resolve(process.cwd(), "components/domain-views/sales/pipeline-adapter.tsx"),
      "utf8"
    );
    expect(source).not.toMatch(
      /useHydrateProjection|useSWR|fetch\s*\(|axios|supabase|localStorage|sessionStorage|provider/i
    );
  });

  it("uses canonical irregular plurals for donor hydration compatibility", () => {
    expect(projectionEntityPlural("opportunity")).toBe("opportunities");
    expect(projectionEntityPlural("activity")).toBe("activities");
    expect(projectionEntityPlural("account")).toBe("accounts");
  });
});

describe("SalesPipelineAdapter", () => {
  function renderPipeline(records: AuthorizedSpineEntity[] = opportunities, onSelect = vi.fn()) {
    render(
      <SalesPipelineAdapter
        entities={records}
        signals={[signal]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders only real authorized records and supports keyboard selection", async () => {
    const user = userEvent.setup();
    const onSelect = renderPipeline();
    expect(screen.getByText("Acme renewal")).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.queryByText(/GlobalRetail|TechFlow|Q4 Expansion/i)).toBeNull();
    const button = screen.getByRole("button", { name: "Select Acme renewal" });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("opp-1");
  });

  it("normalizes reviewed stage aliases and honestly exposes unmapped data", () => {
    renderPipeline([
      entity("opp-a", "Prospect", { stage: "prospect" }),
      entity("opp-b", "Closed won", { stage: "closed-won" }),
      entity("opp-c", "Mystery", { stage: "unknown" }),
    ]);
    expect(
      within(screen.getByRole("region", { name: "Discovery stage" })).getByText("Prospect")
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "Won stage" })).getByText("Closed won")
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "Unmapped stage" })).getByText("Mystery")
    ).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <SalesPipelineAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Sales pipeline" })).toBeTruthy();
    rerender(
      <SalesPipelineAdapter
        entities={[{ ...opportunities[0]!, entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Sales pipeline unavailable" })).toBeTruthy();
  });
});
