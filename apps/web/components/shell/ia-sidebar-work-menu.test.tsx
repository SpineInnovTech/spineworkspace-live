// @vitest-environment jsdom

import { composeWorkMenu } from "@spineworkspace/workbench-config";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/workspace/work/account-success/cs-today" }));
vi.mock("@/components/providers/department-provider", () => ({ useDepartment: () => ({}) }));

import { workNavItems } from "./ia-sidebar";

const AS_VIEWS = [
  "dashboard", "cs-today", "csm-accounts-hub", "intelligence-center", "account-master", "account-health",
  "at-risk", "account-team", "success-plans", "risk-register", "engagement-log", "initiatives",
  "strategic-objectives", "stakeholder-outcomes", "business-context", "capabilities", "platform-health",
  "value-streams", "insights", "company-growth", "account-360", "cs-accounts-hub", "cs-account-detail",
  "cs-contacts", "cs-meetings", "people-team", "task-manager",
].map((id) => ({ id, label: id, path: id, kind: "table" as const, entity: "account", description: id }));

function profileFor(roleIds: string[], workMenu = true) {
  const base = {
    status: "configured",
    projectionId: "account-success",
    dimensions: { roleIds, departmentIds: ["account-success"] },
    navigation: { common: [], work: AS_VIEWS, ecosystem: [], platform: [] },
  } as any;
  if (workMenu) {
    base.workMenu = composeWorkMenu({
      domain: "account-success",
      roleIds,
      departmentIds: ["account-success"],
      permittedViews: AS_VIEWS,
    });
  }
  return base;
}

describe("Work group composition in the sidebar", () => {
  it("Account Success owner sees Base Work + the AS package, not relocated items", () => {
    const items = workNavItems(profileFor(["owner"]));
    const labels = items.map((i) => i.label);
    expect(labels[0]).toBe("All Work");
    for (const expected of ["CS Today", "Account 360", "CSM Accounts Hub", "Risk Register", "Company Growth"]) {
      expect(labels).toContain(expected);
    }
    for (const moved of ["capabilities", "platform-health", "people-team", "task-manager", "intelligence-center"]) {
      expect(items.some((i) => i.id === moved)).toBe(false);
    }
    expect(items.find((i) => i.id === "cs-today")).toMatchObject({
      href: "/workspace/work/account-success/cs-today",
    });
    expect(items.find((i) => i.id === "cs-today")?.planned).toBeFalsy();
    expect(items.find((i) => i.id === "cs-decision-log")).toMatchObject({ planned: true, inactiveBadge: "Planned" });
  });

  it("members do not get the founder-only Company Growth lens", () => {
    expect(workNavItems(profileFor(["member"])).some((i) => i.id === "company-growth")).toBe(false);
  });

  it("composes locally when an older gateway returns no workMenu", () => {
    const items = workNavItems(profileFor(["owner"], false));
    expect(items.map((i) => i.label)).toContain("CS Today");
    expect(items.some((i) => i.id === "capabilities")).toBe(false);
  });

  it("no profile ⇒ Base Work only", () => {
    expect(workNavItems(null).map((i) => i.label)).toEqual(["All Work"]);
  });
});
