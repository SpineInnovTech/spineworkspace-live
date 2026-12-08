import { describe, expect, it } from "vitest";
import {
  MARKETING_CAPABILITY_PAGES,
  MARKETING_CAPABILITY_PATHS,
  MARKETING_DYNAMIC_TEMPLATES,
  MARKETING_INFORMATIONAL_PAGES,
  MARKETING_PLATFORM_PATHS,
  PLATFORM_CAPABILITY_MAP,
} from "./platform-capability-map";
import { PLATFORM_PAGE_SLUGS } from "./public-platform-pages";

const STATES = ["available", "preview", "planned", "restricted", "unsupported"];

describe("marketing capability and availability map", () => {
  it("covers every dedicated platform capability page with an honest availability state", () => {
    for (const slug of PLATFORM_PAGE_SLUGS) {
      expect(MARKETING_PLATFORM_PATHS).toContain(`/platform/${slug}`);
    }
    expect(MARKETING_PLATFORM_PATHS).toContain("/platform");
    for (const path of MARKETING_PLATFORM_PATHS) {
      const entry = PLATFORM_CAPABILITY_MAP[path];
      expect(STATES, path).toContain(entry.availability.state);
      expect(entry.availability.basis.trim().length, path).toBeGreaterThan(0);
      expect(entry.destinations.length, path).toBeGreaterThan(0);
    }
  });

  it("classifies every marketing capability page and names its availability basis", () => {
    expect(MARKETING_CAPABILITY_PATHS.length).toBeGreaterThan(0);
    for (const path of MARKETING_CAPABILITY_PATHS) {
      const entry = MARKETING_CAPABILITY_PAGES[path];
      expect(STATES, path).toContain(entry.availability.state);
      expect(entry.summary.trim().length, path).toBeGreaterThan(0);
      expect(entry.destinations.length, path).toBeGreaterThan(0);
    }
  });

  it("keeps editorial pages and dynamic templates explicit", () => {
    for (const [route, reason] of Object.entries(MARKETING_INFORMATIONAL_PAGES)) {
      expect(route.startsWith("/"), route).toBe(true);
      expect(reason.trim().length, route).toBeGreaterThan(0);
    }
    expect(MARKETING_DYNAMIC_TEMPLATES).toContain("/solutions/[slug]");
  });
});
