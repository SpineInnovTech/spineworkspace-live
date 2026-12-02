import { expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
vi.mock("@/lib/server/viewer", () => ({
  requireConsoleAdmin: async () => ({
    userId: "fixture-user",
    tenantId: "fixture-tenant",
    workspaceId: "fixture-workspace",
    profile: "admin",
    platformOwner: false,
    environment: "development",
    via: "session",
  }),
  isConsoleViewer: () => true,
}));

import ApiKeysPage from "./page";

it("sends the retired API keys address to Developers", async () => {
  await expect(ApiKeysPage()).rejects.toThrow("REDIRECT:/developers/keys");
});
