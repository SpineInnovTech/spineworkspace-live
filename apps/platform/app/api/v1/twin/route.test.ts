import { expect, it, vi } from "vitest";
const guard = vi.hoisted(() => ({
  actor: vi.fn(),
  credential: vi.fn(),
  execute: vi.fn(),
  list: vi.fn(),
  run: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({
  resolveActor: guard.actor,
  getGatewaySessionCredential: guard.credential,
}));
vi.mock("@/lib/server/twin-runtime", () => ({
  executeTwinIntent: guard.execute,
  listTwinRuns: guard.list,
  getTwinRun: guard.run,
}));
import * as entry from "./route";
import * as run from "./runs/[runId]/route";
import * as context from "./context-records/route";
import * as unsupported from "./[...path]/route";
it.each([
  entry.GET,
  entry.POST,
  run.GET,
  run.POST,
  context.GET,
  context.POST,
  unsupported.GET,
  unsupported.POST,
])("retires the old Twin endpoint before identity, credential or runtime access", async (route) => {
  const response = route();
  expect(response.status).toBe(410);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(await response.json()).toEqual({
    error: "legacy_twin_retired",
    next: "/intelligence/twin",
  });
  Object.values(guard).forEach((fn) => expect(fn).not.toHaveBeenCalled());
});
