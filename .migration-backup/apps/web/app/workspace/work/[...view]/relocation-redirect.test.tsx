import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (href: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { href });
  },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

import { renderWorkViewPage as WorkViewPage } from "@/lib/workbench/work-view-page";

async function redirectTarget(view: string[]): Promise<string | null> {
  const loadRoute = vi.fn(async () => ({ status: "not_found" as const, message: "x" }));
  try {
    await WorkViewPage({ params: Promise.resolve({ view }), requestHeaders: new Headers(), loadRoute });
    return null;
  } catch (error) {
    expect(loadRoute).not.toHaveBeenCalled();
    return (error as { href?: string }).href ?? null;
  }
}

describe("relocated Work routes redirect to their new home", () => {
  it.each([
    [["account-success", "capabilities"], "/platform/capability-manager"],
    [["account-success", "platform-health"], "/platform/observability"],
    [["account-success", "task-manager"], "/workspace/tasks"],
    [["account-success", "tasks-cards"], "/workspace/tasks?view=board"],
    [["account-success", "people-team"], "/workspace/work/humanresources"],
    [["account-success", "product-views"], "/workspace/work/productengineering"],
    [["account-success", "intelligence-center"], "/workspace/work/account-success/insights"],
    [["capabilities"], "/platform/capability-manager"],
  ])("%j → %s", async (view, href) => {
    expect(await redirectTarget(view)).toBe(href);
  });

  it("does not redirect a view in its home domain or a package view", async () => {
    expect(await redirectTarget(["technical-account-success", "api-portfolio"])).toBeNull();
    expect(await redirectTarget(["account-success", "cs-today"])).toBeNull();
  });
});
