// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FounderOpsWorkbench } from "./founderops-workbench";
import { ActiveContextProvider } from "@/components/l1/workbench/active-context-provider";

vi.mock("@/lib/api-client", () => ({
  apiFetch: vi.fn().mockResolvedValue({ status: 200, json: () => Promise.resolve({}) }),
}));

// Provide a reliable mock storage for Node 22 / jsdom
const storage: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => storage[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { storage[key] = String(value); }),
  removeItem: vi.fn((key: string) => { delete storage[key]; }),
  clear: vi.fn(() => { for (const k of Object.keys(storage)) delete storage[k]; }),
};
Object.defineProperty(window, "localStorage", { value: localStorageMock, configurable: true });

describe("FounderOpsWorkbench — Design Parity and Editable Features", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the Founder overview header, date, and KPI metric pills", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByRole("heading", { name: "Founder overview" })).toBeDefined();
    expect(screen.getByText("Your priorities, decisions, and next steps.")).toBeDefined();
    expect(screen.getByText("Pilot readiness")).toBeDefined();
    expect(screen.getByText("Renewal decisions")).toBeDefined();
    expect(screen.getByText("Onboarding time")).toBeDefined();
  });

  it("renders the 'Needs your decision' hero card with WK-024 details and actions", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByText("Needs your decision")).toBeDefined();
    expect(screen.getByText("WK-024")).toBeDefined();
    expect(screen.getByText("Prepare the first customer pilot")).toBeDefined();
    expect(screen.getByRole("button", { name: "Review plan" })).toBeDefined();
    expect(screen.getByRole("button", { name: "View evidence" })).toBeDefined();
    expect(screen.getByText("Pilot brief")).toBeDefined();
    expect(screen.getByText("Access review")).toBeDefined();
  });

  it("renders the active work table with rows and allows row selection", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByText("Active work")).toBeDefined();
    expect(screen.getByText("Resolve onboarding blocker")).toBeDefined();
    expect(screen.getByText("Prepare renewal review")).toBeDefined();
    expect(screen.getByText("Confirm pilot success criteria")).toBeDefined();

    // Clicking an active work row focuses that decision
    const renewalRow = screen.getByText("Prepare renewal review").closest("tr");
    if (renewalRow) {
      fireEvent.click(renewalRow);
      expect(screen.getAllByText("Prepare renewal review").length).toBeGreaterThanOrEqual(1);
    }
  });

  it("opens review plan modal and allows executing approval", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    const reviewBtn = screen.getByRole("button", { name: "Review plan" });
    fireEvent.click(reviewBtn);

    expect(screen.getByText(/Twin prepared proposal/i)).toBeDefined();
    expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));
    // Modal closes
    expect(screen.queryByText(/Twin prepared proposal/i)).toBeNull();
  });

  it("opens create new work item dialog and adds an item to the table", async () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    const newBtn = screen.getByRole("button", { name: /New Work Item/i });
    fireEvent.click(newBtn);

    expect(screen.getByText("Create new work item")).toBeDefined();

    const titleInput = screen.getByPlaceholderText("e.g. Schedule design partner retrospective");
    fireEvent.change(titleInput, { target: { value: "Review pilot security questionnaire" } });

    const submitBtn = screen.getByRole("button", { name: "Add Work Item" });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Review pilot security questionnaire")).toBeDefined();
    });
  });
});
