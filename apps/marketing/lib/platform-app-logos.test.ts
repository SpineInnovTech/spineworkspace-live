import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  APP_FAVICON_CDN,
  APP_LOGO_CDN,
  API_LAYERS,
  PLATFORM_APPS,
  appLogoUrl,
  appsForLayer,
} from "@spineworkspace/design-system/foundation/app-logos";

describe("platform app CDN logos", () => {
  it("loads Salesforce and MuleSoft marks from the app icon CDN", () => {
    expect(appLogoUrl("salesforce")).toBe(`${APP_LOGO_CDN}/salesforce.svg`);
    expect(appLogoUrl("mulesoft")).toBe(`${APP_LOGO_CDN}/mulesoft.svg`);
  });

  it("puts every catalog app on a logo CDN, once, inside an API layer", () => {
    const ids = PLATFORM_APPS.map((app) => app.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(50);
    expect(ids).toEqual(expect.arrayContaining(["github", "google-calendar", "google-drive", "salesforce"]));

    for (const app of PLATFORM_APPS) {
      const url = appLogoUrl(app.id);
      if (app.slug) {
        expect(url).toBe(`${APP_LOGO_CDN}/${app.slug}.svg`);
      } else {
        expect(url.startsWith(APP_FAVICON_CDN)).toBe(true);
        expect(url).toContain(app.domain);
      }
      expect(app.layer).toBeDefined();
    }

    const layered = API_LAYERS.flatMap((layer) => appsForLayer(layer.id).map((app) => app.id));
    expect(layered).toEqual(ids);
  });

  it("renders the platform features section on the home page", () => {
    const home = readFileSync(new URL("../components/product-home.tsx", import.meta.url), "utf8");
    expect(home).toContain("<PlatformFeatures connectHref={CONNECTOR_MARKETPLACE_URL} />");
    expect(home).toContain("@spineworkspace/design-system");
  });
});
