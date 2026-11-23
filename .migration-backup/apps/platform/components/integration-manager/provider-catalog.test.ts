import { describe, expect, it } from "vitest";
import {
  catalogProviders,
  connectionFacts,
  filterProviders,
  groupProviders,
  isBusinessProvider,
  personalProviderRequest,
  providerAvailability,
  providerSetupMessage,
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
  it("separates verified connections, account review and catalog-only setup without inventing readiness", () => {
    const groups = groupProviders(providers);
    expect(groups.ready.map((provider) => provider.id)).toEqual(["slack"]);
    expect(groups.accountReview.map((provider) => provider.id)).toEqual(["hubspot"]);
    expect(groups.published).toEqual([]);
    expect(groups.setup.map((provider) => provider.id)).toEqual(["github"]);
    expect(providerAvailability(groups.ready[0])).toBe("Ready to connect");
    expect(groupProviders([{ ...providers[2], status: "disabled" }]).accountReview).toEqual([]);
  });
  it("excludes the actual AI model catalog shape while keeping business API-key providers", () => {
    for (const category of ["ai_model", "ai", "llm"])
      expect(isBusinessProvider({ ...providers[0], category, method: "api_wrapper" })).toBe(false);
    expect(isBusinessProvider({ ...providers[0], method: "mcp" })).toBe(false);
    expect(isBusinessProvider({ ...providers[0], id: "iw-spine-network", method: "mcp" })).toBe(
      true
    );
    expect(isBusinessProvider({ ...providers[0], method: "api_wrapper" })).toBe(true);
    expect(groupProviders([{ ...providers[1], category: "ai_model" }]).ready).toEqual([]);
  });
  it("distinguishes missing sign-in setup from unsupported methods and disabled providers", () => {
    expect(providerSetupMessage(providers[0])).toContain("sign-in setup has not been confirmed");
    expect(providerSetupMessage({ ...providers[0], method: "api_wrapper" })).toContain(
      "not supported"
    );
    expect(providerSetupMessage({ ...providers[0], status: "disabled" })).toContain("disabled");
    expect(connectionFacts(providers[0])).toEqual([
      { label: "Connection source", value: "SpineWorkspace Direct" },
      {
        label: "Credential owner",
        value: "Connection service. This screen does not store the provider credential.",
      },
      { label: "Status", value: "Setup required" },
      { label: "Workspace scope", value: "Unverified" },
    ]);
    expect(connectionFacts(providers[0]).map((fact) => fact.value).join(" ")).not.toMatch(/host connected/i);
    expect(connectionFacts(providers[1])).toContainEqual({
      label: "Workspace scope",
      value: "Personal account",
    });
    expect(providerSetupMessage({ ...providers[0], connectionScope: "workspace" })).toContain(
      "workspace connection"
    );
  });
  it("keeps the published Spine Network MCP visible without turning the listing into a connection", () => {
    const network = catalogProviders([
      {
        id: "iw-spine-network",
        cells: {
          connector: "Spine Network MCP",
          category: "mcp",
          method: "mcp",
          status: "available",
          authorizationReady: "false",
          connectionScope: "published",
          description: "Published MCP connector",
        },
      },
    ])[0];
    expect(isBusinessProvider(network)).toBe(true);
    expect(personalProviderRequest(network, true)).toBeNull();
    expect(providerAvailability(network)).toBe("Available");
    expect(providerSetupMessage(network)).toContain("does not install");
    expect(groupProviders([network, ...providers]).published.map((provider) => provider.id)).toEqual([
      "iw-spine-network",
    ]);
    expect(groupProviders([network]).setup).toEqual([]);
  });
});
