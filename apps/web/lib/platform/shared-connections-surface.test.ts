import { afterEach, describe, expect, it } from "vitest";
import {
  PLATFORM_CONNECTIONS_PATH,
  WORKBENCH_INTEGRATION_MANAGER_PATH,
  resolveSharedConnectionsHref,
} from "./shared-connections-surface";

const ORIGIN_KEYS = ["NEXT_PUBLIC_PLATFORM_ORIGIN", "NEXT_PUBLIC_PLATFORM_URL"] as const;

afterEach(() => {
  for (const key of ORIGIN_KEYS) {
    delete process.env[key];
  }
});

describe("resolveSharedConnectionsHref", () => {
  it("prefers Platform /integrate?view=connections when a control-plane origin is set", () => {
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://platform.fixture.test";
    expect(resolveSharedConnectionsHref()).toEqual({
      href: `https://platform.fixture.test${PLATFORM_CONNECTIONS_PATH}`,
      external: true,
    });
  });

  it("falls back to Workbench Integration Manager without inventing marketplace?view=mine", () => {
    expect(resolveSharedConnectionsHref()).toEqual({
      href: WORKBENCH_INTEGRATION_MANAGER_PATH,
      external: false,
    });
    expect(resolveSharedConnectionsHref().href).not.toContain("view=mine");
    expect(resolveSharedConnectionsHref().href).not.toContain("connector-marketplace");
  });

  it("rejects credential-bearing or non-http origins instead of widening the handoff", () => {
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://user:secret@platform.fixture.test";
    expect(resolveSharedConnectionsHref()).toEqual({
      href: WORKBENCH_INTEGRATION_MANAGER_PATH,
      external: false,
    });
  });
});
