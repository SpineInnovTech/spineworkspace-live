import { afterEach, describe, expect, it } from "vitest";
import {
  CONTROL_PLANE_MY_CONNECTIONS_PATH,
  WORKBENCH_MY_CONNECTIONS_HREF,
  resolveSharedConnectionsHref,
} from "./shared-connections";

const ENV_KEYS = ["NEXT_PUBLIC_PLATFORM_ORIGIN", "NEXT_PUBLIC_PLATFORM_URL"] as const;
const previous = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (previous[key] === undefined) delete process.env[key];
    else process.env[key] = previous[key];
  }
});

describe("resolveSharedConnectionsHref", () => {
  it("stays on the Workbench Integration Manager when no control plane is configured", () => {
    delete process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
    delete process.env.NEXT_PUBLIC_PLATFORM_URL;
    expect(resolveSharedConnectionsHref()).toEqual({
      href: WORKBENCH_MY_CONNECTIONS_HREF,
      external: false,
    });
    expect(WORKBENCH_MY_CONNECTIONS_HREF).not.toContain("view=mine");
  });

  it("opens the control-plane connections view when an origin is configured", () => {
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://platform.example.com";
    delete process.env.NEXT_PUBLIC_PLATFORM_URL;
    expect(resolveSharedConnectionsHref()).toEqual({
      href: `https://platform.example.com${CONTROL_PLANE_MY_CONNECTIONS_PATH}`,
      external: true,
    });
  });

  it("rejects a non-http origin and falls back to the Workbench", () => {
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "javascript:alert(1)";
    delete process.env.NEXT_PUBLIC_PLATFORM_URL;
    expect(resolveSharedConnectionsHref()).toEqual({
      href: WORKBENCH_MY_CONNECTIONS_HREF,
      external: false,
    });
  });
});
