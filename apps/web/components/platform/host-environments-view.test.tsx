/** @vitest-environment jsdom */
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HostEnvironmentsView } from "./host-environments-view";

const mocks = vi.hoisted(() => ({ ecosystem: vi.fn(), propose: vi.fn(), approve: vi.fn(), verify: vi.fn() }));
vi.mock("@/lib/platform/connected-ecosystem-client", () => ({ useConnectedEcosystem: mocks.ecosystem }));
vi.mock("@/lib/workbench/governed-capability-flow", () => ({ proposeWorkbenchCapability: mocks.propose, approveWorkbenchCapabilityPlan: mocks.approve }));
vi.mock("@/lib/capability/receipt-client", () => ({ verifyReceiptViaServerBoundary: mocks.verify }));
vi.mock("./connect-host-drawer", () => ({ ConnectHostDrawer: () => null }));

function estate(routeStatus = "verified") {
  return { providers: [{ id: "salesforce", name: "Salesforce", accounts: [{ routes: [{ routeId: "actual-route", host: "Chosen host", accessSurface: "mcp", serverId: "actual-server", routeStatus, classification: "HOST_EXPOSED", evidenceCount: 1 }] }] }], bindings: [{ id: "binding-1", status: "verified" }, { id: "binding-2", status: "revoked" }] };
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.ecosystem.mockReturnValue({ data: { estate: estate() }, loading: false, error: null, refetch: vi.fn() });
  mocks.propose.mockResolvedValue({ status: "pending_approval", plan: { id: "actual-plan", capabilityId: "spine.proof.echo" } });
  mocks.approve.mockResolvedValue({ acknowledged: true, planId: "actual-plan", status: "verification_pending", reconciled: false });
});
afterEach(cleanup);

describe("Host environment evidence", () => {
  it("shows only observed routes and counts only verified bindings", () => {
    render(<HostEnvironmentsView />);
    expect(screen.getByText("Salesforce (mcp)")).toBeTruthy();
    expect(screen.getByText("1 Verified")).toBeTruthy();
    expect(screen.queryByText(/Web Browser & Search|Python Code Interpreter Sandbox|HubSpot Marketing Automation/)).toBeNull();
  });
  it("preserves an observed empty estate without fallback connections", () => {
    mocks.ecosystem.mockReturnValue({ data: { estate: { providers: [], bindings: [] } }, loading: false, error: null, refetch: vi.fn() });
    render(<HostEnvironmentsView />);
    expect(screen.getByText("0 Verified")).toBeTruthy();
    expect(screen.getByText("No host resources reported yet.")).toBeTruthy();
    expect(screen.queryByText("3 Verified")).toBeNull();
  });
  it("shows unavailable discovery instead of claiming an empty verified estate", () => {
    mocks.ecosystem.mockReturnValue({ data: {}, loading: false, error: new Error("unavailable"), refetch: vi.fn() });
    render(<HostEnvironmentsView />);
    expect(screen.getByRole("alert").textContent).toContain("Host discovery is unavailable");
    expect(screen.queryByText("0 Verified")).toBeNull();
    expect(screen.queryByText("3 Verified")).toBeNull();
  });
  it.each(["unknown", "executed", "denied"])("does not fabricate receipts for proposal status %s", async (status) => {
    mocks.propose.mockResolvedValue({ status });
    render(<HostEnvironmentsView />);
    fireEvent.click(screen.getByRole("button", { name: "Run Canary Probe" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(mocks.approve).not.toHaveBeenCalled();
    expect(screen.queryByText("Outcome verified")).toBeNull();
    expect(screen.queryByText(/Cross-Host Continuity Token|ctx_business_fabric_master/)).toBeNull();
  });
  it("keeps an acknowledged unsigned echo pending, without invented continuity identifiers", async () => {
    render(<HostEnvironmentsView />);
    fireEvent.click(screen.getByRole("button", { name: "Run Canary Probe" }));
    expect(await screen.findByText("Check acknowledged — awaiting verification")).toBeTruthy();
    expect(screen.getByText("Plan: actual-plan")).toBeTruthy();
    expect(mocks.verify).not.toHaveBeenCalled();
    expect(screen.queryByText(/Cross-Host Continuity Token|ctx_business_fabric_master|Outcome verified/)).toBeNull();
  });
  it("requires matching signed and reconciled receipt verification before showing verified", async () => {
    mocks.approve.mockResolvedValue({ acknowledged: true, planId: "actual-plan", receipt_id: "rcpt_actual_123", reconciled: true });
    mocks.verify.mockResolvedValue({ valid: true, receiptId: "rcpt_actual_123", cryptographicallyVerified: true, reconciled: true, verifiedAt: "2026-10-27T10:00:00Z" });
    render(<HostEnvironmentsView />);
    fireEvent.click(screen.getByRole("button", { name: "Run Canary Probe" }));
    expect(await screen.findByText("Outcome verified")).toBeTruthy();
    expect(screen.getByText("Receipt: rcpt_actual_123")).toBeTruthy();
    expect(screen.queryByText(/Cross-Host Continuity Token|ctx_business_fabric_master/)).toBeNull();
  });
  it.each([
    { valid: true, receiptId: "other", cryptographicallyVerified: true, reconciled: true },
    { valid: true, receiptId: "rcpt_actual_123", cryptographicallyVerified: false, reconciled: true },
    { valid: true, receiptId: "rcpt_actual_123", cryptographicallyVerified: true, reconciled: false },
  ])("does not certify an invalid receipt result %j", async (verification) => {
    mocks.approve.mockResolvedValue({ acknowledged: true, planId: "actual-plan", receipt_id: "rcpt_actual_123", reconciled: true });
    mocks.verify.mockResolvedValue(verification);
    render(<HostEnvironmentsView />);
    fireEvent.click(screen.getByRole("button", { name: "Run Canary Probe" }));
    expect(await screen.findByText("Check acknowledged — awaiting verification")).toBeTruthy();
    expect(screen.queryByText("Outcome verified")).toBeNull();
  });
  it("does not execute twice on a rapid probe click", async () => {
    render(<HostEnvironmentsView />);
    const button = screen.getByRole("button", { name: "Run Canary Probe" });
    fireEvent.click(button); fireEvent.click(button);
    await waitFor(() => expect(mocks.approve).toHaveBeenCalledTimes(1));
    expect(mocks.propose).toHaveBeenCalledTimes(1);
  });
});
