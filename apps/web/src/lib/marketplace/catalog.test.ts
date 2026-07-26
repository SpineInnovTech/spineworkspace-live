import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMarketplaceCatalog,
  filterMarketplaceConnectors,
  normalizeConnectorId,
} from "./catalog";

const codeConnectors = [
  {
    id: "github",
    name: "GitHub",
    domain: "engineering",
    category: "project_management",
    authType: "oauth",
    departments: ["Engineering"],
    industries: ["SaaS / Technology"],
    mcpTools: ["repo.read"],
  },
  {
    id: "linear",
    name: "Linear",
    domain: "product",
    category: "project_management",
    authType: "oauth",
    departments: ["Product", "Engineering"],
    industries: ["SaaS / Technology"],
  },
  {
    id: "openai",
    name: "OpenAI",
    domain: "cognition",
    category: "ai_model",
    authType: "api_key",
    departments: ["Product"],
    industries: ["SaaS / Technology"],
  },
];

const spineConnectors = [
  {
    id: "integratewise.github",
    name: "GitHub",
    category: "operational" as const,
    auth_type: "oauth" as const,
    description: "Repos, issues, PRs, and engineering activity into the Spine.",
    icon: "github",
    mcp_tools: ["repo.read", "issues.read"],
  },
  {
    id: "integratewise.notion",
    name: "Notion",
    category: "operational" as const,
    auth_type: "oauth" as const,
    description: "Pages and databases as knowledge continuity.",
    icon: "notion",
    mcp_tools: ["pages.read"],
  },
];

test("normalizes package and Spine connector identifiers", () => {
  assert.equal(normalizeConnectorId("integratewise.github"), "github");
  assert.equal(normalizeConnectorId("github"), "github");
});

test("marks registry-backed connectors available and code-only connectors preview", () => {
  const catalog = buildMarketplaceCatalog(codeConnectors, spineConnectors);

  assert.equal(catalog.find((connector) => connector.slug === "github")?.status, "available");
  assert.equal(catalog.find((connector) => connector.slug === "linear")?.status, "preview");
  assert.equal(catalog.find((connector) => connector.slug === "openai")?.kind, "cognitive");
});

test("retains Spine-only connectors without duplicates", () => {
  const catalog = buildMarketplaceCatalog(codeConnectors, spineConnectors);

  assert.equal(catalog.filter((connector) => connector.slug === "github").length, 1);
  assert.equal(catalog.find((connector) => connector.slug === "notion")?.source, "spine");
});

test("filters by query, kind, category, and publication state", () => {
  const catalog = buildMarketplaceCatalog(codeConnectors, spineConnectors);
  const filtered = filterMarketplaceConnectors(catalog, {
    query: "engineering",
    kind: "operational",
    category: "Engineering & Delivery",
    status: "preview",
  });

  assert.deepEqual(
    filtered.map((connector) => connector.slug),
    ["linear"]
  );
});
