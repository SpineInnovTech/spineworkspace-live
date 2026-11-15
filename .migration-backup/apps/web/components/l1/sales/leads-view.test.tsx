// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const source = vi.hoisted(() => ({ payload: null as any }));
vi.mock("@/lib/hooks/use-hydrate-projection", () => ({
  useProjectionPayload: () => source.payload,
}));
import { SalesLeadsView } from "./leads-view";
afterEach(() => {
  cleanup();
  source.payload = null;
});
const lead = {
  id: "lead-1",
  entity_type: "lead",
  name: "Authorized lead",
  status: "active",
  metadata: { company: "Authorized company", email: "lead@example.test", stage: "qualified" },
};

describe("Sales leads authority", () => {
  it("renders only lead evidence, preserving unknown fields without contact fallback", () => {
    source.payload = {
      workbench: {
        entities: {
          lead: [lead],
          contact: [{ ...lead, name: "Private contact", entity_type: "contact" }],
        },
      },
    };
    render(<SalesLeadsView />);
    expect(screen.getByRole("table", { name: "Authorized leads" })).toBeTruthy();
    expect(screen.getByText("Authorized lead")).toBeTruthy();
    expect(screen.getByText("qualified")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
    expect(screen.queryByText("Private contact")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it.each([
    null,
    { workbench: { entities: { contact: [lead] } } },
    { workbench: { entities: { lead: [{ ...lead, entity_type: "contact" }] } } },
  ])("keeps absent or mismatched lead data unavailable", (payload) => {
    source.payload = payload;
    render(<SalesLeadsView />);
    expect(screen.getByRole("status").textContent).toBe("Lead data is unavailable for this view.");
    expect(screen.queryByRole("table")).toBeNull();
  });
  it("distinguishes authorized empty results from missing evidence", () => {
    source.payload = { workbench: { entities: { lead: [] } } };
    render(<SalesLeadsView />);
    expect(screen.getByRole("status").textContent).toBe("No leads in this scope.");
  });
  it("removes prior rows as soon as the authorized projection loses them", () => {
    source.payload = { workbench: { entities: { lead: [lead] } } };
    const mounted = render(<SalesLeadsView />);
    expect(screen.getByText("Authorized lead")).toBeTruthy();
    source.payload = { workbench: { entities: {} } };
    mounted.rerender(<SalesLeadsView />);
    expect(screen.queryByText("Authorized lead")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("unavailable");
  });
});
