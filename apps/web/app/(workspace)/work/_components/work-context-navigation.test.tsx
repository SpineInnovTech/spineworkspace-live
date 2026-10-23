// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/workspace/work/technical-account-success/dashboard", useSearchParams: () => new URLSearchParams("mode=canvas") }));
vi.mock("@/lib/hooks/use-authenticated-user", () => ({ useAuthenticatedUser: () => ({ user: { accessibleDomains: ["technical-account-success"] } }) }));
vi.mock("@/components/providers/department-provider", () => ({ useDepartment: () => ({ profile: { projectionId: "technical-account-success", navigation: { work: [{ id: "dashboard", label: "Technical overview", path: "dashboard" }] } } }) }));
import { WorkContextNavigation } from "./work-context-navigation";
afterEach(cleanup);
it("keeps domain navigation and a specialist lens on rewritten legacy URLs", () => {
  render(<WorkContextNavigation />);
  expect(screen.getByRole("link", { name: "Customer Success" }).getAttribute("href")).toBe("/work/domains/customer-success?projection=technical-account-success&mode=canvas");
  expect(screen.getByRole("link", { name: "Technical overview" }).getAttribute("href")).toBe("/work/domains/customer-success/dashboard?projection=technical-account-success&mode=canvas");
});
