import { describe, expect, it } from "vitest";
import {
  catalogProviders,
  filterProviders,
  personalProviderRequest,
  providerAvailability,
} from "./provider-catalog";

const providers = catalogProviders([
  {
    id: "github",
    cells: {
      connector: "GitHub",
      category: "Engineering",
      method: "nango",
      status: "available",
      entities: "repositories, issues",
      departments: "Product",
    },
  },
  {
    id: "slack",
    cells: {
      connector: "Slack",
      category: "Communication",
      method: "nango",
      status: "available",
      authorizationReady: "true",
      connectionScope: "personal",
    },
  },
  {
    id: "hubspot",
    cells: { connector: "HubSpot", category: "CRM", method: "nango", status: "connected" },
  },
]);

describe("provider-neutral discovery and authorization", () => {
  it("searches names, categories, supported records and departments together with the selected category", () => {
    expect(filterProviders(providers, "issues", "all").map((p) => p.id)).toEqual(["github"]);
    expect(filterProviders(providers, " product ", "Engineering").map((p) => p.id)).toEqual([
      "github",
    ]);
    expect(filterProviders(providers, "issues", "CRM")).toEqual([]);
    expect(filterProviders(providers, "SLACK", "all").map((p) => p.id)).toEqual(["slack"]);
  });
  it("does not turn static available/connected catalog labels into OAuth readiness", () => {
    expect(personalProviderRequest(providers[0], true)).toBeNull();
    expect(providerAvailability(providers[0])).toBe("Setup required");
    expect(personalProviderRequest(providers[2], true)).toBeNull();
  });
  it("dispatches the exact selected non-HubSpot provider only after explicit personal readiness", () => {
    expect(personalProviderRequest(providers[1], true)).toEqual({ connectorId: "slack" });
    expect(personalProviderRequest(providers[1], false)).toBeNull();
    expect(personalProviderRequest(undefined, true)).toBeNull();
  });
  it("never opens a workspace-shared session or disabled provider as a personal connection", () => {
    expect(
      personalProviderRequest({ ...providers[1], connectionScope: "workspace" }, true)
    ).toBeNull();
    expect(personalProviderRequest({ ...providers[1], status: "disabled" }, true)).toBeNull();
  });
  it("drops malformed and duplicate provider IDs before constructing requests", () => {
    expect(
      catalogProviders([
        { id: "../../admin", cells: {} },
        { id: "slack", cells: {} },
        { id: "slack", cells: {} },
      ])
    ).toHaveLength(1);
  });
});
