import { describe, expect, it } from "vitest";
import { CANONICAL_DOMAIN_SHELL_IDS, WORKBENCH_MODES, canonicalProductPath, workbenchModePath } from "@spineworkspace/workbench-config";
import nextConfig from "../next.config.mjs";
import { resolveProjectionLabel } from "./projection-registry/registry";
import { workspaceViewHref } from "../components/shell/teleport-navigation";

/** Apply the actual legacy Work redirect used before the App Router. */
async function reachedWorkPath(destination: string): Promise<string> {
  const url = new URL(destination, "https://app.spineworkspace.com");
  const rule = (await nextConfig.redirects()).find((candidate) => candidate.source === "/work/:path*");
  expect(rule).toBeDefined();
  if (url.pathname.startsWith("/work/")) {
    url.pathname = rule!.destination.replace(":path*", url.pathname.slice("/work/".length));
  }
  return url.pathname;
}

describe("Product links reach the existing Web work router", () => {
  it.each(CANONICAL_DOMAIN_SHELL_IDS)("keeps %s qualified after mode and return-state normalization", async (projection) => {
    const home = workspaceViewHref(projection)!;
    for (const destination of [
      ...WORKBENCH_MODES.map(({ id }) => workbenchModePath(`${home}?entity=record-1&workId=work-1&scope=team&team=team-1`, id)!),
      canonicalProductPath(home)!,
    ]) {
      const reached = await reachedWorkPath(destination);
      const segments = reached.match(/^\/workspace\/work\/([^/]+)\/(.+)$/);
      expect(segments, destination).not.toBeNull();
      expect(resolveProjectionLabel(segments![1]), destination).toBe(resolveProjectionLabel(projection));
      expect(reached).toBe(home);
    }
    const mode = new URL(workbenchModePath(`${home}?entity=record-1&workId=work-1&scope=team&team=team-1`, "graph")!, "https://app.spineworkspace.com");
    expect(Object.fromEntries(mode.searchParams)).toEqual({ entity: "record-1", workId: "work-1", scope: "team", team: "team-1", mode: "graph" });
  });

  it.each(["founder", "businessops", "ops", "brandstore", "orgmemory"])("retains the %s alias on its served projection route", async (alias) => {
    const home = workspaceViewHref(alias)!;
    const target = workbenchModePath(`${home}?entity=record-1`, "canvas")!;
    expect(await reachedWorkPath(target)).toBe(home);
    expect(canonicalProductPath(target)).toBe(target);
  });

  it("repairs previously emitted grouped links without changing their specialist lens", async () => {
    const target = workbenchModePath("/work/domains/customer-success/accounts?projection=technical-account-success&entity=account-1", "canvas")!;
    expect(await reachedWorkPath(target)).toBe("/workspace/work/technical-account-success/accounts");
    expect(new URL(target, "https://app.spineworkspace.com").searchParams.get("entity")).toBe("account-1");
    expect(canonicalProductPath("/work/domains/sales/accounts?projection=finance")).toBeNull();
  });
});
