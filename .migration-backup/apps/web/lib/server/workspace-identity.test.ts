import { afterEach, describe, expect, it, vi } from "vitest";
import { readWorkspaceIdentity } from "./workspace-identity";

afterEach(() => vi.unstubAllEnvs());

describe("verified Workspace identity", () => {
  it.each([
    { "x-workbench-qa": "true" },
    { cookie: "iw_qa=true" },
    { "x-workbench-qa": "true", cookie: "iw_qa=true" },
  ])("never grants identity from QA hints in a development request: %j", async (hint) => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PLAYWRIGHT", "true");
    expect(await readWorkspaceIdentity(new Headers(hint))).toEqual({ status: 401, user: null });
  });
});
