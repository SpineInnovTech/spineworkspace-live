import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildProvisionedCatalog, renderProvisionedCatalog } from "../../../../scripts/catalog/build-provisioned-catalog.mjs";
import { appItems, capabilityItems, hostItems, hostsForApp, mcpItems } from "./catalog-items";
import { PROVISIONED_HOSTS, PROVISIONED_MCP_SERVERS } from "./provisioned-catalog.generated";

const generated = readFileSync(new URL("./provisioned-catalog.generated.ts", import.meta.url), "utf8");

describe("provisioned catalog", () => {
  it("matches the canonical registries it is generated from", () => {
    expect(generated).toBe(renderProvisionedCatalog(buildProvisionedCatalog()));
  });

  it("ships no endpoints, secret references, local paths or commands", () => {
    // The only URLs are public logo CDNs.
    const urls = generated.match(/https?:\/\/[^"\s]+/g) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url).toMatch(/^https:\/\/(logos\.composio\.dev\/api\/|cdn\.jsdelivr\.net\/npm\/simple-icons@15\.22\.0\/icons\/)/);
    expect(generated).not.toMatch(/secret_ref|requiredSecretRefs|DESCOPE_|Bearer|\$\{/);
    expect(generated).not.toMatch(/~\/|\/Users\/|Application Support|"command"|"args"|"env"|"headers"/);
  });

  it("provisions every registry server, host and capability", () => {
    // 92 since the Spine Dev MCP registration (c5ce5e3d6b).
    expect(PROVISIONED_MCP_SERVERS).toHaveLength(92);
    expect(mcpItems().length).toBe(PROVISIONED_MCP_SERVERS.filter((server) => server.discoverable).length);
    expect(PROVISIONED_HOSTS.map((host) => host.id)).toEqual(expect.arrayContaining(["claude-desktop", "claude-code", "openai-chatgpt", "cursor"]));
    expect(PROVISIONED_HOSTS.map((host) => host.kind)).not.toContain("repo");
    expect(capabilityItems()).toHaveLength(170);
    expect(hostItems().length).toBe(PROVISIONED_HOSTS.length);
  });
});

describe("connection routes", () => {
  const connectors = [
    { id: "github", name: "GitHub", category: "source_control", plane: "managed", subjects: ["organization", "user"] },
    { id: "salesforce", name: "Salesforce", category: "crm", plane: "managed", subjects: ["organization", "user"] },
    { id: "intercom", name: "Intercom", category: "support", plane: "host_managed", subjects: ["user"] },
  ];
  const composio = [
    { slug: "salesforce", name: "Salesforce", tier: "managed" as const, categories: ["crm"], tools: 120 },
    { slug: "acme_widgets", name: "Acme Widgets", tier: "user-credential" as const, categories: ["productivity"], tools: 4 },
  ];

  it("puts the person's AI host first when a host already holds the connection", () => {
    const github = appItems(connectors, composio).find((item) => item.id === "github")!;
    expect(hostsForApp("github").length).toBeGreaterThan(0);
    expect(github.routes[0]).toMatchObject({ key: "host", label: "Through your AI host" });
    expect(github.routes.at(-1)).toMatchObject({ key: "spine" });
  });

  it("merges Composio toolkits without duplicating a Spine connector", () => {
    const items = appItems(connectors, composio);
    expect(items.filter((item) => item.title === "Salesforce")).toHaveLength(1);
    const salesforce = items.find((item) => item.id === "salesforce")!;
    expect(salesforce.routes.map((route) => route.key)).toEqual(["personal-managed", "spine"]);
    expect(salesforce.action?.href).toBe("/integrate?view=apps&app=salesforce");
    const acme = items.find((item) => item.id === "acme_widgets")!;
    expect(acme.routes.map((route) => route.key)).toEqual(["personal-key"]);
    expect(salesforce.logo).toBe("https://logos.composio.dev/api/salesforce");
    expect(salesforce.scope).toBe("org-or-user");
    expect(acme.logo).toBe("https://logos.composio.dev/api/acme_widgets");
    expect(acme.scope).toBe("user");
    // A host-managed connector routes through the person's host even without a registry record.
    const intercom = items.find((item) => item.id === "intercom")!;
    expect(intercom.routes[0]).toMatchObject({ key: "host", label: "Through your AI host" });
    expect(intercom.scope).toBe("user");
    // Spine connectors lead the list.
    expect(items.at(-1)?.id).toBe("acme_widgets");
  });

  it("states capability policy and prefers host routes", () => {
    const deal = capabilityItems().find((item) => item.id === "crm.deal.manage")!;
    expect(deal.badges.map((badge) => badge.label)).toContain("approval required");
    expect(deal.routes[0].key).toBe("host");
  });
});
