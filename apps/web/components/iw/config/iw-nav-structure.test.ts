import { describe, expect, it } from "vitest";

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";
import { domainViewDisplayName } from "@/components/domain-views/domain-view-display-names";
import {
  ADMINISTRATION_NAV_ITEMS,
  PLATFORM_NAV_ITEMS,
  buildIwNavSections,
} from "@/components/iw/config/nav";
import { buildWorkSidebarNavItems } from "@/components/iw/config/work-surface-index";

const ACCOUNT_SUCCESS_WORK_LABELS = [
  "Account 360",
  "Account Health",
  "Account Master",
  "Account Team",
  "API Portfolio",
  "At Risk",
  "Business Context",
  "Capabilities",
  "Company Growth",
  "CS Account Detail",
  "CS Accounts",
  "CS Contacts",
  "CS Decision Log",
  "CS Meetings",
  "CS Today",
  "CSM Accounts Hub",
  "Engagement Log",
  "Initiatives",
  "Insights",
  "Intelligence Center",
  "People Team",
  "Platform Health",
  "Product Client",
  "Product Views",
  "Risk Register",
  "Stakeholder Outcomes",
  "Strategic Account Success",
  "Strategic Objectives",
  "Success Plans",
  "Task Manager",
  "Tasks Cards",
  "Value Streams",
];

describe("IW Account Success shell nav", () => {
  it("matches the canonical section order and labels", () => {
    const workItems = buildWorkSidebarNavItems("customer-success", "SAAS_TECH");
    const sections = buildIwNavSections(workItems);
    expect(sections.map((s) => s.id)).toEqual([
      "home",
      "my-work",
      "communications",
      "personal",
      "work",
      "platform",
    ]);
    expect(sections[0]?.label).toBeNull();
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

  it("lists all account-success Work modules with expected display names", () => {
    const workItems = buildWorkSidebarNavItems("customer-success", "SAAS_TECH");
    expect(workItems).toHaveLength(DOMAIN_VIEWS_SSOT["account-success"].length);
    const labels = workItems.map((i) => i.label);
    for (const expected of ACCOUNT_SUCCESS_WORK_LABELS) {
      expect(labels, expected).toContain(expected);
    }
    for (const viewId of DOMAIN_VIEWS_SSOT["account-success"]) {
      expect(domainViewDisplayName("account-success", viewId)).toBeTruthy();
    }
  });

  it("nests Administration under Platform with Admin and Paywall", () => {
    const platformIds = PLATFORM_NAV_ITEMS.map((i) => i.id);
    expect(platformIds).toContain("integration-manager");
    expect(platformIds).toContain("observability");
    for (const adminItem of ADMINISTRATION_NAV_ITEMS) {
      expect(platformIds).toContain(adminItem.id);
    }
    expect(platformIds.indexOf("observability")).toBeLessThan(platformIds.indexOf("organizations"));
    expect(platformIds.at(-2)).toBe("admin");
    expect(platformIds.at(-1)).toBe("paywall");
    expect(platformIds).not.toContain("connected-ecosystem");
  });
});
