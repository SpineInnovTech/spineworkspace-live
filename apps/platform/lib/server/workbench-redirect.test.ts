import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (href: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { href });
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

import { redirectToWorkbench } from "./workbench-redirect";

function outcome(path: `/${string}`): string {
  try {
    redirectToWorkbench(path);
  } catch (error) {
    return (error as { href?: string }).href ?? (error as Error).message;
  }
  return "returned";
}

afterEach(() => vi.unstubAllEnvs());

describe("redirectToWorkbench", () => {
  it("redirects to the path on the configured Workbench origin", () => {
    vi.stubEnv("ONE_ACCESS_LOGIN_URL", "https://app.fixture.example/login");
    expect(outcome("/workspace/work/account-success")).toBe(
      "https://app.fixture.example/workspace/work/account-success",
    );
  });

  it("is not found when no Workbench origin is configured", () => {
    vi.stubEnv("ONE_ACCESS_LOGIN_URL", "");
    expect(outcome("/workspace")).toBe("NEXT_NOT_FOUND");
  });

  it("refuses a plain-http origin that is not loopback", () => {
    vi.stubEnv("ONE_ACCESS_LOGIN_URL", "http://app.fixture.example/login");
    expect(outcome("/workspace")).toBe("NEXT_NOT_FOUND");
  });
});
