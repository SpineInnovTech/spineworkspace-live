// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AdminDashboardView } from "./admin-dashboard-view";

afterEach(cleanup);

describe("administration data truth", () => {
  it("reports unavailable metrics and identity when no canonical data was supplied", () => {
    render(<AdminDashboardView />);
    expect(screen.getAllByText("Not available")).toHaveLength(4);
    expect(screen.getByText("Identity details unavailable.")).toBeTruthy();
    expect(screen.queryByText("156")).toBeNull();
    expect(screen.queryByText("99.97%")).toBeNull();
  });

  it("shows only the verified organization and membership supplied by the server", () => {
    render(<AdminDashboardView identity={{ name: "Verified actor", email: null, tenantName: "Verified organization", membershipRole: "owner" }} />);
    expect(screen.getByText("Verified actor")).toBeTruthy();
    expect(screen.getByText("Verified organization")).toBeTruthy();
    expect(screen.getByText("owner")).toBeTruthy();
    expect(screen.getAllByText("Not available")).toHaveLength(4);
  });

  it("keeps governance and audit navigation without inventing policies or events", async () => {
    render(<AdminDashboardView />);
    await userEvent.click(screen.getByRole("tab", { name: "Governance" }));
    expect(screen.getByText("Governance records are not available on this page.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Governance" }).getAttribute("href")).toBe("/platform/governance");
    await userEvent.click(screen.getByRole("tab", { name: "Audit Logs" }));
    expect(screen.getByText("Audit records are not available on this page.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Audit Logs" }).getAttribute("href")).toBe("/admin/audit");
  });
});
