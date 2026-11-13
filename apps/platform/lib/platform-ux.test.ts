import { expect, it } from "vitest";
import { CUSTOMER_NAV_GROUPS } from "./navigation-catalog";
import {
  PLATFORM_SCOPE_CHAIN,
  PLATFORM_SCOPE_TOOLTIP,
  PLATFORM_UX_PHRASE,
  platformScopeLabel,
} from "./platform-ux";

it("keeps Vercel as the quality bar and SpineWorkspace as the operating model", () => {
  expect(PLATFORM_UX_PHRASE).toContain("quality bar");
  expect(PLATFORM_UX_PHRASE).toContain("SpineWorkspace");
  expect(PLATFORM_SCOPE_CHAIN).toEqual(["tenant", "workspace", "account", "work"]);
  expect(PLATFORM_SCOPE_TOOLTIP).toContain("The shell stays the same");
  expect(platformScopeLabel("tenant-a", "workspace-a")).toBe("tenant-a / workspace-a");
});

it("does not rename console navigation to the Vercel product model", () => {
  const ids = CUSTOMER_NAV_GROUPS.map((group) => group.id);
  expect(ids).toContain("integrate");
  expect(ids).toContain("capabilities");
  expect(ids).not.toContain("team");
  expect(ids).not.toContain("project");
});
