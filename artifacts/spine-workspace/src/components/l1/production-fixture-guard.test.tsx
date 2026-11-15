// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TwinSignalFeed } from "@/components/workbench/twin-signal-feed";
import { SalesWorkbench } from "@/components/workbench/sales-workbench";
import { LeadsView } from "@/components/views/marketing/views/leads-view";
import { CanvasSurface } from "@/components/projections/canvas-surface";
import { CommandCenterView } from "@/components/views/command-center-view";
import { CSAccountsView } from "@/components/l1/account-success/views/cs-accounts-view";
import { CockpitView } from "@/components/l1/bizops/views/cockpit-view";
import { InsightsView as PersonalInsightsView } from "@/components/l1/personal/views/insights-view";
import { ReleaseControlView } from "@/components/l1/product-engineering/views/releases-view";
import { GovernanceView } from "@/components/l1/bizops/views/governance-view";
import { AdminView } from "@/components/l1/it-admin/views/admin-view";
import { GovernanceView as DomainGovernanceView } from "@/components/domain-views/bizops/views/governance-view";

vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({
    data: undefined,
    status: {
      state: "empty",
      message: "No data",
      isPreview: false,
    },
  }),
}));

afterEach(() => cleanup());

describe("production fixture guard", () => {
  it("TwinSignalFeed never renders Acme fixture copy", () => {
    render(<TwinSignalFeed maxSignals={5} />);
    expect(screen.getByText("Live signals appear when a projection is authorized.")).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });

  it("SalesWorkbench never renders Acme fixture copy", () => {
    const view = render(<SalesWorkbench />);
    expect(view.container.textContent ?? "").not.toMatch(/Acme|TechCorp|StartUp Labs/);
  });

  it("LeadsView never renders hardcoded Acme lead rows when projection is empty", () => {
    render(<LeadsView />);
    expect(screen.getByText(/No data yet/)).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });

  it("CommandCenterView never renders Acme fixture copy", () => {
    const view = render(<CommandCenterView />);
    expect(view.container.textContent ?? "").not.toMatch(/Acme|TechCorp|StartUp Labs/);
  });

  it("CSAccountsView never renders TechCorp fixture copy when projection is empty", () => {
    render(<CSAccountsView />);
    expect(screen.getByText(/No data yet|empty|unavailable/i)).toBeTruthy();
    expect(screen.queryByText(/TechCorp/)).toBeNull();
    expect(screen.queryByText(/DataFlow Inc/)).toBeNull();
  });

  it("CockpitView never renders TechCorp or fake MRR fallbacks when projection is empty", () => {
    const view = render(<CockpitView />);
    expect(view.container.textContent ?? "").not.toMatch(/TechCorp|Nirmal's Cockpit|540000|12800000/);
    expect(screen.getByText(/No data yet/)).toBeTruthy();
  });

  it("Personal InsightsView never renders fixture MRR or HubSpot churn copy when projection is empty", () => {
    const view = render(<PersonalInsightsView />);
    expect(view.container.textContent ?? "").not.toMatch(/\$124,500|Churn Risk|HubSpot|48/);
    expect(screen.getByText(/Personal insights|No data yet|empty|unavailable/i)).toBeTruthy();
  });

  it("ReleaseControlView never renders mock v2.4.1 release rows when projection is empty", () => {
    const view = render(<ReleaseControlView />);
    expect(view.container.textContent ?? "").not.toMatch(/v2\.4\.1|Nirmal|staging\.spineworkspace/);
    expect(screen.getByText(/No data yet|empty|unavailable/i)).toBeTruthy();
  });

  it("GovernanceView never renders Sarah Kim or TechCorp fixture audit rows when projection is empty", () => {
    const view = render(<GovernanceView />);
    expect(view.container.textContent ?? "").not.toMatch(/Sarah Kim|TechCorp|HubSpot Contact|audit-001/);
    expect(screen.getByText(/No data yet/)).toBeTruthy();
  });

  it("domain-views GovernanceView re-export matches L1 (no fixture audit rows)", () => {
    const view = render(<DomainGovernanceView />);
    expect(view.container.textContent ?? "").not.toMatch(/Sarah Kim|TechCorp|audit-001/);
    expect(screen.getByText(/No data yet/)).toBeTruthy();
  });

  it("AdminView never renders Nirmal or spineworkspace fixture user rows when directory is empty", () => {
    const view = render(<AdminView />);
    expect(view.container.textContent ?? "").not.toMatch(/Nirmal|sarah@spineworkspace|Mike Lee/);
    expect(screen.getByText(/Admin Panel|One Access|empty|unavailable|bound/i)).toBeTruthy();
  });

  it("CanvasSurface never renders demo account card grid when records are empty", () => {
    render(
      <CanvasSurface
        pageTitle="Company Wiki"
        breadcrumbs={["Company", "Wiki"]}
        intro="Intro"
        subpages={[]}
        onSelect={() => {}}
        records={[]}
      />
    );
    expect(screen.getByText(/No entities in this canvas projection yet/)).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });

  it("Finance Invoices and Banking presets never render synthetic invoices or bank balances", async () => {
    const { getDomainViewPreset } = await import("@/components/l1/shared/domain-view-presets");
    const invoicesPreset = getDomainViewPreset("finance", "invoices");
    expect(JSON.stringify(invoicesPreset)).not.toMatch(/£42,850|£14,500|INV-2026-089/);
    expect(invoicesPreset.initialRecords).toEqual([]);

    const bankingPreset = getDomainViewPreset("finance", "banking");
    expect(JSON.stringify(bankingPreset)).not.toMatch(/£324,190|£480,000|TR-2026-012/);
    expect(bankingPreset.initialRecords).toEqual([]);
  });

  it("EditableDomainView never renders fabricated confidence scores or correlation claims", async () => {
    const { EditableDomainView } = await import("@/components/l1/shared/editable-domain-view");
    const view = render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice monitoring"
      />
    );
    expect(view.container.textContent ?? "").not.toMatch(/confidence: 0\.94|correlated across 3 source events|£42,850/);
  });
});
