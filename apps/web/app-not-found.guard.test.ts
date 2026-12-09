/**
 * Task #117 — regression guard for Workbench App Router not-found boundary.
 *
 * Without `apps/web/app/not-found.tsx`, Next/Turbopack throws
 * `PageNotFoundError: route not found /_not-found/page` (ENOENT) and GET /
 * becomes 500. Platform/marketing already ship this file; Workbench must too.
 *
 * Operational companion (not covered by this unit guard):
 * stop the dev server, let dependency installs finish, then
 * `rm -rf apps/web/.next && pnpm dev` from the repo root.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const NOT_FOUND = path.join(__dirname, "app", "not-found.tsx");

describe("apps/web App Router not-found boundary (Task #117)", () => {
  it("ships app/not-found.tsx so /_not-found/page resolves", () => {
    expect(
      existsSync(NOT_FOUND),
      "missing apps/web/app/not-found.tsx — Next reports ENOENT for /_not-found/page"
    ).toBe(true);
  });

  it("default-exports a NotFound page component", async () => {
    const mod = await import("./app/not-found");
    expect(typeof mod.default).toBe("function");
  });
});
