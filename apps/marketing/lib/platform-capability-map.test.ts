import { describe, expect, it } from "vitest";
import {
  MARKETING_PLATFORM_PATHS,
  PLATFORM_CAPABILITY_MAP,
} from "./platform-capability-map";
import { PLATFORM_PAGE_SLUGS } from "./public-platform-pages";

describe("marketing platform capability map", () => {
  it("covers every dedicated platform capability page", () => {
    for (const slug of PLATFORM_PAGE_SLUGS) {
      expect(MARKETING_PLATFORM_PATHS).toContain(`/platform/${slug}`);
    }
    expect(MARKETING_PLATFORM_PATHS).toContain("/platform");
  });

  it("names only well-formed destinations with an application", () => {
    for (const path of MARKETING_PLATFORM_PATHS) {
      const entry = PLATFORM_CAPABILITY_MAP[path];
      expect(entry.summary.trim().length, path).toBeGreaterThan(0);
      expect(entry.destinations.length, path).toBeGreaterThan(0);
      for (const destination of entry.destinations) {
        expect(destination.route.startsWith("/"), path).toBe(true);
        expect(destination.route.includes("//"), path).toBe(false);
        expect(destination.label.trim().length, path).toBeGreaterThan(0);
        if (destination.app === "workspace") {
          expect(destination.route.startsWith("/workspace"), path).toBe(true);
        }
      }
    }
  });
});
