import { describe, expect, it } from "vitest";

import {
  COMMON_NAVIGATION,
  PLATFORM_NAVIGATION,
  resolveCommonNavigation,
  resolvePlatformNavigation,
} from "./navigation";

describe("industry-agnostic Workbench navigation", () => {
  it("keeps the canonical common taxonomy complete and stable", () => {
    expect(COMMON_NAVIGATION.map((item) => item.id)).toEqual([
      "home",
      "my-work",
      "inbox",
      "tasks",
      "queue",
      "approvals",
      "notifications",
      "recent-work",
      "favorites",
      "activity-feed",
      "email",
      "calendar",
      "meetings",
      "chat",
      "calls",
      "documents-shared",
      "notes",
      "knowledge-base",
      "brainstorming-sessions",
      "activity",
    ]);
    expect(new Set(COMMON_NAVIGATION.map((item) => item.href)).size).toBe(COMMON_NAVIGATION.length);
  });

  it("does not expose industry-specific common or platform destinations", () => {
    const navigation = [...COMMON_NAVIGATION, ...PLATFORM_NAVIGATION];
    expect(
      navigation.some((item) =>
        /industry|vertical|saas|healthcare|fintech/i.test(`${item.id} ${item.label} ${item.href}`)
      )
    ).toBe(false);
  });

  it("does not accept industry as a navigation input", () => {
    expect(resolveCommonNavigation).toHaveLength(1);
    expect(resolvePlatformNavigation).toHaveLength(1);
  });

  it("keeps Platform and Administration as two app-owned entry points", () => {
    expect(PLATFORM_NAVIGATION).toEqual([
      expect.objectContaining({ id: "platform", owner: "apps/platform", group: "platform" }),
      expect.objectContaining({
        id: "administration",
        owner: "apps/platform",
        group: "administration",
      }),
    ]);
  });

  it("filters stable destinations only by server-owned permissions", () => {
    expect(resolveCommonNavigation(["common:read"]).map((item) => item.id)).not.toContain(
      "approvals"
    );
    expect(
      resolveCommonNavigation(["common:read", "proposal:read"]).map((item) => item.id)
    ).toContain("approvals");
    expect(resolvePlatformNavigation(["platform:read"]).map((item) => item.id)).toEqual([
      "platform",
    ]);
    expect(
      resolvePlatformNavigation(["platform:integrations:read"]).map((item) => item.id)
    ).toEqual(["platform"]);
    expect(resolvePlatformNavigation(["admin:read"]).map((item) => item.id)).toEqual([
      "administration",
    ]);
  });
});
