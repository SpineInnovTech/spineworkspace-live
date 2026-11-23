import { describe, expect, it } from "vitest";
import {
  managedConnectHref,
  managedConnectorCatalog,
  managedConnectorDomains,
} from "./managed-connectors";

const byId = new Map(managedConnectorCatalog.map((entry) => [entry.id, entry]));

describe("managed connector provision", () => {
  it("provisions 100 managed connectors", () => {
    expect(managedConnectorCatalog).toHaveLength(100);
    expect(byId.size).toBe(100);
    expect(managedConnectorCatalog.every((entry) => entry.managed)).toBe(true);
  });

  it("groups every connector under a listed business domain", () => {
    const listed = new Set(managedConnectorDomains.map((domain) => domain.id));
    expect(managedConnectorCatalog.every((entry) => entry.domain && listed.has(entry.domain))).toBe(
      true
    );
    expect(managedConnectorDomains.find((domain) => domain.id === "crm")?.label).toBe(
      "CRM & Sales"
    );
  });

  it("links Connect to the Integration Manager only when a connector can connect", () => {
    for (const entry of managedConnectorCatalog) {
      if (entry.connectMethod === "unavailable") {
        expect(entry.connectHref).toBeNull();
      } else {
        expect(entry.connectHref).toMatch(/^\/integrate\?view=apps&app=[a-z0-9_]+$/);
      }
    }
    expect(byId.get("salesforce")).toMatchObject({
      connectMethod: "managed",
      authType: "oauth2",
      connectHref: "/integrate?view=apps&app=salesforce",
    });
    expect(byId.get("google-drive")?.connectHref).toBe(managedConnectHref("googledrive"));
    expect(byId.get("pipedrive")).toMatchObject({
      connectMethod: "user-credential",
      authType: "api_key",
    });
    expect(byId.get("shopify")).toMatchObject({ connectMethod: "unavailable", connectHref: null });
  });
});
