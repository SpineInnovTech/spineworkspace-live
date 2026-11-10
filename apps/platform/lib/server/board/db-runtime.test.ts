import { afterEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { boardDatabaseConfigured, query, transaction } from "./db";

afterEach(() => vi.unstubAllEnvs());
it("the unverified Worker persistence lane refuses reads and writes even if a URL was accidentally added", async () => {
  vi.stubEnv("DATABASE_URL", "postgres://fixture:fixture@127.0.0.1:1/never-connect");
  vi.stubEnv("PLATFORM_BOARD_PERSISTENCE", "disabled");
  expect(boardDatabaseConfigured()).toBe(false);
  await expect(query("SELECT 1")).rejects.toMatchObject({ reason: "not_configured" });
  const action = vi.fn();
  await expect(transaction("fixture", action)).rejects.toMatchObject({ reason: "not_configured" });
  expect(action).not.toHaveBeenCalled();
});
