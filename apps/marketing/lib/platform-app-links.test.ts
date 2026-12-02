import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { PURE_PLATFORM_APPS } from "@spineworkspace/workbench-config";

import {
  CONNECTOR_MARKETPLACE_URL,
  EXCLUDED_PLATFORM_APPS,
  PLATFORM_APP_LINKS,
  platformHandoffUrl,
} from "./platform-app-links";
import { SITE_LINKS } from "./site-links";
import { FOOTER_GROUPS } from "./site-structure";

describe("platform app links", () => {
  it("accounts for every pure platform app exactly once", () => {
    const accountedFor = new Set<string>();
    for (const app of PLATFORM_APP_LINKS) {
      if (app.platformAppId) accountedFor.add(app.platformAppId);
    }
    for (const id of Object.keys(EXCLUDED_PLATFORM_APPS)) accountedFor.add(id);

    const expected = PURE_PLATFORM_APPS.map((app) => app.id);
    expect([...accountedFor].sort()).toEqual([...expected].sort());

    for (const app of PLATFORM_APP_LINKS) {
      if (app.platformAppId) expect(expected).toContain(app.platformAppId);
    }
  });

  it("links live apps and leaves coming apps without a link", () => {
    for (const app of PLATFORM_APP_LINKS) {
      if (app.status === "live") {
        expect(app.href, `${app.id} must be reachable`).toBeTruthy();
      } else {
        expect(app.href, `${app.id} must not offer a link`).toBeNull();
      }
    }
  });

  it("sends the platform console and connector marketplace through the one auth handoff", () => {
    const consoleApp = PLATFORM_APP_LINKS.find((app) => app.id === "platform-console");
    expect(consoleApp?.href).toBe(`${SITE_LINKS.app}/auth/platform?target=integrations`);
    expect(platformHandoffUrl("integrations")).toBe(
      `${SITE_LINKS.app}/auth/platform?target=integrations`
    );
    expect(platformHandoffUrl("marketplace")).toBe(
      `${SITE_LINKS.app}/auth/platform?target=marketplace`
    );
    expect(CONNECTOR_MARKETPLACE_URL).toBe(`${SITE_LINKS.app}/auth/platform?target=marketplace`);
  });

  it("adds both app doors to the Platform footer group without changing group titles", () => {
    expect(FOOTER_GROUPS.map((group) => group.title)).toEqual([
      "Product",
      "Platform",
      "Solutions",
      "Resources",
      "Company",
    ]);
    const platform = FOOTER_GROUPS.find((group) => group.title === "Platform");
    expect(platform?.links).toEqual(
      expect.arrayContaining([
        {
          label: "Open Platform Console",
          href: `${SITE_LINKS.app}/auth/platform?target=integrations`,
        },
        { label: "Open Human Workbench", href: SITE_LINKS.login },
      ])
    );
  });

  it("wires the connector marketplace handoff into the shared logo section", () => {
    const features = readFileSync(
      new URL("../../../packages/design-system/src/platform/platform-features.tsx", import.meta.url),
      "utf8"
    );
    const home = readFileSync(
      new URL("../components/product-home.tsx", import.meta.url),
      "utf8"
    );
    expect(features).toContain("connectHref");
    expect(home).toContain("CONNECTOR_MARKETPLACE_URL");
  });
});
