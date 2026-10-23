import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ redirect: (href: string) => { throw new Error(href); }, notFound: () => { throw new Error("not_found"); } }));
import DomainWorkIndex from "./page";
describe("domain context entry", () => {
  it("keeps team, entity, work and mode context when opening a domain", async () => {
    await expect(DomainWorkIndex({ params: Promise.resolve({ domain: "sales" }), searchParams: Promise.resolve({ scope: "team", team: "authorized-team", entity: "entity-1", workId: "work-1", mode: "canvas" }) }))
      .rejects.toThrow("/work/domains/sales/dashboard?scope=team&team=authorized-team&entity=entity-1&workId=work-1&mode=canvas");
  });
  it("keeps an explicitly selected specialist lens", async () => {
    await expect(DomainWorkIndex({ params: Promise.resolve({ domain: "customer-success" }), searchParams: Promise.resolve({ projection: "technical-account-success", scope: "personal" }) }))
      .rejects.toThrow("projection=technical-account-success&scope=personal");
  });
});
