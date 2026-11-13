import { describe, expect, it } from "vitest";
import { managedConnectorCatalog, managedConnectorCategories } from "./managed-connectors";

describe("managed connector provision", () => {
  it("provisions 100 managed oauth connectors", () => {
    expect(managedConnectorCatalog).toHaveLength(100);
    expect(new Set(managedConnectorCatalog.map((entry) => entry.id)).size).toBe(100);
    expect(managedConnectorCatalog.every((entry) => entry.managed && entry.authType === "oauth2")).toBe(
      true
    );
  });

  it("only lists categories that contain a provisioned connector", () => {
    for (const category of managedConnectorCategories) {
      expect(managedConnectorCatalog.some((entry) => entry.category === category)).toBe(true);
    }
  });
});
