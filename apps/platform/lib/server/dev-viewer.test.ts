import { afterEach, describe, expect, it, vi } from "vitest";

// `dev-viewer` imports `server-only`, which throws outside a React Server context. The harness only needs the module's
// logic here, so the marker package is stubbed for the test.
vi.mock("server-only", () => ({}));

import { DEV_VIEWER_LABEL, devViewer, devViewerEnabled } from "./dev-viewer";

/**
 * The build harness is only safe if it fails closed. These are the guarantees that matter: no flag means no viewer,
 * a production process with the flag throws instead of granting admin, and when it does run the viewer is marked
 * synthetic so nothing can mistake it for a real session.
 */
describe("build-time dev viewer", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it("is off unless the flag is set", () => {
    delete process.env.SPINE_DEV_VIEWER;
    expect(devViewerEnabled()).toBe(false);
    expect(() => devViewer()).toThrow();
  });

  it("refuses to run in production even with the flag set", () => {
    process.env.SPINE_DEV_VIEWER = "1";
    const previous = process.env.NODE_ENV;
    // NODE_ENV is typed readonly on ProcessEnv; the harness reads it at call time, which is what we are proving.
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    try {
      expect(() => devViewerEnabled()).toThrow(/production/i);
      expect(() => devViewer()).toThrow();
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = previous;
    }
  });

  it("mints a synthetic platform owner outside production, and says so", () => {
    process.env.SPINE_DEV_VIEWER = "1";
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";

    expect(devViewerEnabled()).toBe(true);
    const viewer = devViewer();
    expect(viewer.profile).toBe("admin");
    expect(viewer.platformOwner).toBe(true);
    expect(viewer.synthetic).toBe(true);
    expect(viewer.userId).toBe("dev-viewer");
    expect(DEV_VIEWER_LABEL).toBe("Dev viewer");
  });
});
