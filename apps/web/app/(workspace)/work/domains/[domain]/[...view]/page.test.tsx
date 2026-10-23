import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ redirect: (href: string) => { throw new Error(href); }, notFound: () => { throw new Error("not_found"); } }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/components/projections/projection-route-runtime", () => ({ ProjectionRouteRuntime: () => null }));
vi.mock("@/lib/projection-route-loader", () => ({ loadProjectionRoute: vi.fn(async () => ({ status: "not_found", message: "missing" })) }));
import DomainWorkPage from "./page";
describe("canonical domain relocation", () => {
  it("relocates the former task manager while keeping the requested team", async () => {
    await expect(DomainWorkPage({ params: Promise.resolve({ domain: "customer-success", view: ["task-manager"] }), searchParams: Promise.resolve({ scope: "team", team: "team-1" }) }))
      .rejects.toThrow("/work/tasks?scope=team&team=team-1");
  });
  it("retains the task board relocation", async () => {
    await expect(DomainWorkPage({ params: Promise.resolve({ domain: "customer-success", view: ["tasks-cards"] }), searchParams: Promise.resolve({}) }))
      .rejects.toThrow("/work/tasks?view=board");
  });
});
