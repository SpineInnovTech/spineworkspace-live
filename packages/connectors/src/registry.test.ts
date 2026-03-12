import { describe, it, expect } from "vitest";
import { validateRegistry, getConnectorById, DOMAIN_CONNECTOR_MAP, CONNECTOR_CATALOG } from "./registry";

describe("registry", () => {
  it("validates accelerator and MCP required_connector_ids against catalog", () => {
    expect(() => validateRegistry()).not.toThrow();
  });

  it("getConnectorById returns entry for known id", () => {
    expect(getConnectorById("salesforce")).toBeDefined();
    expect(getConnectorById("stripe")).toBeDefined();
    expect(getConnectorById("unknown-id")).toBeUndefined();
  });

  it("DOMAIN_CONNECTOR_MAP has connector ids per domain", () => {
    expect(DOMAIN_CONNECTOR_MAP.crm).toContain("salesforce");
    expect(DOMAIN_CONNECTOR_MAP.finance).toContain("stripe");
  });

  it("CONNECTOR_CATALOG has authType on every entry", () => {
    for (const c of CONNECTOR_CATALOG) {
      expect(c.authType).toMatch(/^(oauth|api_key)$/);
    }
  });
});
