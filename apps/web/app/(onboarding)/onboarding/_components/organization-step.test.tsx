// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { OrganizationStep } from "./steps";
afterEach(cleanup);
it("shows the organization label without exposing its internal identifier", () => {
  render(<OrganizationStep tenant="Example organization" existingTenant="tenant-private-42" isValid onTenantChange={vi.fn()} />);
  expect(screen.queryByDisplayValue("tenant-private-42")).toBeNull();
  expect(screen.getByDisplayValue("Example organization")).toBeDefined();
  expect(document.body.textContent).not.toContain("tenant-private-42");
});
