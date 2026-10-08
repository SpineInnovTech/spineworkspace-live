import { describe, expect, it } from "vitest";

import {
  ACCOUNT_SUCCESS_PACKAGE,
  RELOCATED_WORK_ITEMS,
  composeWorkMenu,
  connectorCategoriesFor,
} from "@spineworkspace/workbench-config";

import {
  ADMINISTRATION_NAV_ITEMS,
  ADMINISTRATION_SHELL_NAV_ITEMS,
  PLATFORM_NAV_ITEMS,
  buildIwNavSections,
} from "@/components/iw/config/nav";
import { pickMinimalDomainViewId } from "@/components/iw/config/work-surface-index";

/** Manifest views used in production compose tests (account-success Work). */
const AS_PERMITTED_VIEWS = [
  "dashboard",
  "cs-today",
  "csm-accounts-hub",
  "intelligence-center",
  "account-master",
  "account-health",
  "at-risk",
  "account-team",
  "success-plans",
  "risk-register",
  "engagement-log",
  "initiatives",
  "strategic-objectives",
  "stakeholder-outcomes",
  "business-context",
  "capabilities",
  "platform-health",
  "value-streams",
  "insights",
  "company-growth",
  "account-360",
  "cs-accounts-hub",
  "cs-account-detail",
  "cs-contacts",
  "cs-meetings",
  "people-team",
  "task-manager",
].map((id) => ({ id, label: id, path: id }));

const ownerCtx = {
  roleIds: ["owner"],
  departmentIds: ["account-success"],
};

function workLabels(domain: string | null) {
  const menu = composeWorkMenu({
    domain,
    ...ownerCtx,
    permittedViews: domain === "sales"
      ? ["pipeline", "accounts", "contacts", "opportunities", "deals", "forecast", "activities"].map(
          (id) => ({ id, label: id, path: id })
        )
      : AS_PERMITTED_VIEWS,
    connectorCategories:
      domain === "sales" ? connectorCategoriesFor(["hubspot"]) : undefined,
  });
  return menu.items.map((item) => item.label);
}

function workIds(domain: string | null) {
  const menu = composeWorkMenu({
    domain,
    ...ownerCtx,
    permittedViews:
      domain === "sales"
        ? ["pipeline", "accounts"].map((id) => ({ id, label: id, path: id }))
        : AS_PERMITTED_VIEWS,
  });
  return menu.items.map((item) => item.id);
}

describe("IW shell nav — stable groups (non-Work)", () => {
  it("matches the canonical section order and primitive labels", () => {
    const menu = composeWorkMenu({
      domain: "account-success",
      ...ownerCtx,
      permittedViews: AS_PERMITTED_VIEWS,
    });
    const workNavItems = menu.items.map((item) => ({
      id: item.id,
      label: item.label,
      icon: PLATFORM_NAV_ITEMS[0]!.icon,
    }));
    const sections = buildIwNavSections(workNavItems);
    expect(sections.map((s) => s.id)).toEqual([
      "home",
      "my-work",
      "communications",
      "personal",
      "work",
      "platform",
      "administration",
    ]);
    expect(sections[0]?.items[0]?.label).toBe("Home");
    expect(sections[1]?.items.map((i) => i.label)).toEqual([
      "Inbox",
      "Tasks",
      "My Queue",
      "Approvals",
      "Notifications",
      "Recent Work",
      "Favorites",
    ]);
    expect(sections[2]?.items.map((i) => i.label)).toEqual([
      "Activity Feed",
      "Email",
      "Calendar",
      "Meetings",
      "Chat",
      "Calls",
      "Documents Shared",
    ]);
    expect(sections[3]?.items.map((i) => i.label)).toEqual([
      "Notes",
      "Knowledge Base",
      "Brainstorming Sessions",
      "Activity",
    ]);
  });

  it("places Capabilities under Platform (Capability Manager), not Work", () => {
    const platformIds = PLATFORM_NAV_ITEMS.map((i) => i.id);
    expect(platformIds).toContain("capability-manager");
    expect(platformIds).toContain("integration-manager");
    expect(platformIds).toContain("observability");
    const relocated = RELOCATED_WORK_ITEMS.find((r) => r.viewIds.includes("capabilities"));
    expect(relocated?.to).toMatchObject({
      kind: "shell",
      group: "platform",
      itemId: "capability-manager",
    });
    expect(workIds("account-success")).not.toContain("capabilities");
  });

  it("places Platform Health under Platform Observability, not Work", () => {
    const relocated = RELOCATED_WORK_ITEMS.find((r) => r.viewIds.includes("platform-health"));
    expect(relocated?.to).toMatchObject({
      kind: "shell",
      group: "platform",
      itemId: "observability",
    });
    const observabilityIndex = PLATFORM_NAV_ITEMS.findIndex((i) => i.id === "observability");
    const capabilityIndex = PLATFORM_NAV_ITEMS.findIndex((i) => i.id === "capability-manager");
    expect(observabilityIndex).toBeGreaterThan(-1);
    expect(capabilityIndex).toBeGreaterThan(-1);
    expect(workIds("account-success")).not.toContain("platform-health");
  });

  it("keeps Task Manager under My Work (Tasks), not domain Work", () => {
    const relocated = RELOCATED_WORK_ITEMS.find((r) => r.viewIds.includes("task-manager"));
    expect(relocated?.to).toMatchObject({ kind: "shell", group: "my-work", itemId: "tasks" });
    const myWork = buildIwNavSections([]).find((s) => s.id === "my-work");
    expect(myWork?.items.map((i) => i.id)).toContain("tasks");
    expect(workIds("account-success")).not.toContain("task-manager");
  });

  it("keeps Administration as its own shell group (Admin and Paywall)", () => {
    const platformIds = PLATFORM_NAV_ITEMS.map((i) => i.id);
    const adminIds = ADMINISTRATION_SHELL_NAV_ITEMS.map((i) => i.id);
    for (const adminItem of ADMINISTRATION_NAV_ITEMS) {
      expect(adminIds).toContain(adminItem.id);
      expect(platformIds).not.toContain(adminItem.id);
    }
    expect(adminIds.at(-2)).toBe("admin");
    expect(adminIds.at(-1)).toBe("paywall");
    expect(platformIds).not.toContain("activation-hub");
    expect(platformIds).not.toContain("connected-ecosystem");

    const sections = buildIwNavSections([]);
    const administration = sections.find((s) => s.id === "administration");
    expect(administration?.items.map((i) => i.id)).toEqual(adminIds);
  });
});

describe("IW Work nav — composeWorkMenu authority", () => {
  it("starts Account Success Work with CS Today, not Account 360", () => {
    expect(pickMinimalDomainViewId("account-success")).toBe("cs-today");
    const menu = composeWorkMenu({
      domain: "account-success",
      ...ownerCtx,
      permittedViews: AS_PERMITTED_VIEWS,
    });
    const packageItems = menu.items.filter((i) => i.source === "package");
    expect(packageItems[0]?.id).toBe("cs-today");
    const csIndex = packageItems.findIndex((i) => i.id === "cs-today");
    const a360Index = packageItems.findIndex((i) => i.id === "account-360");
    expect(csIndex).toBeGreaterThanOrEqual(0);
    expect(a360Index).toBeGreaterThan(csIndex);
    expect(workLabels("account-success")).toContain("Account 360");
  });

  it("lists Account 360 in the package inventory without making it the day-1 entry", () => {
    const packageIds = ACCOUNT_SUCCESS_PACKAGE.items.map((i) => i.id);
    expect(packageIds).toContain("account-360");
    expect(packageIds[0]).toBe("cs-today");
    expect(defaultWorkEntry()).toBe("cs-today");
  });

  it("omits relocated manifest views from the composed Work menu", () => {
    const relocatedIds = new Set(RELOCATED_WORK_ITEMS.flatMap((r) => r.viewIds));
    const ids = workIds("account-success");
    for (const viewId of relocatedIds) {
      expect(ids, viewId).not.toContain(viewId);
    }
  });

  it("role composition: members lose founder-only lenses", () => {
    const member = composeWorkMenu({
      domain: "account-success",
      roleIds: ["member"],
      departmentIds: ["account-success"],
      permittedViews: AS_PERMITTED_VIEWS,
    });
    expect(member.items.some((i) => i.id === "company-growth")).toBe(false);
    expect(member.items.some((i) => i.id === "cs-today")).toBe(true);
  });

  it("connector gating: Sales pipeline needs CRM", () => {
    const salesViews = ["pipeline", "accounts"].map((id) => ({ id, label: id, path: id }));
    const blocked = composeWorkMenu({
      domain: "sales",
      ...ownerCtx,
      permittedViews: salesViews,
      connectorCategories: [],
    });
    expect(blocked.items.find((i) => i.id === "pipeline")?.status).toBe("needs_connector");
    expect(blocked.items.find((i) => i.id === "accounts")?.status).toBe("available");
  });

  it("domain switch recomposes only Work — package items change, Base Work stays", () => {
    const asLabels = workLabels("account-success");
    const salesLabels = workLabels("sales");
    expect(asLabels).toContain("CS Today");
    expect(asLabels).not.toContain("Pipeline");
    expect(salesLabels).toContain("Pipeline");
    expect(salesLabels).not.toContain("CS Today");
    expect(asLabels[0]).toBe("All Work");
    expect(salesLabels[0]).toBe("All Work");
  });
});

function defaultWorkEntry(): string {
  return ACCOUNT_SUCCESS_PACKAGE.items[0]?.viewId ?? ACCOUNT_SUCCESS_PACKAGE.items[0]?.id ?? "";
}
