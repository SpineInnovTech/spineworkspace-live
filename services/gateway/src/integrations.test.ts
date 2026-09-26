import { describe, expect, it, vi } from "vitest";

import { handleHostReport, handleNangoCallback } from "./integrations";

function createDb() {
  const updates: string[] = [];
  return {
    updates,
    prepare: vi.fn((sql: string) => ({
      bind: (...binds: unknown[]) => ({
        run: vi.fn(async () => {
          if (sql.includes("UPDATE tenant_integrations SET status")) {
            updates.push(String(binds[0]));
          }
          return { success: true };
        }),
      }),
    })),
  };
}

describe("Nango callback activation", () => {
  it("keeps a connection pending when live verification is unavailable", async () => {
    const db = createDb();
    const response = await handleNangoCallback(
      new Request(
        "https://gateway.spineworkspace.com/api/v1/integrations/callback?connectionId=tenant-a%3Aslack&providerConfigKey=slack"
      ),
      {
        DB: db,
        APP_URL: "https://app.spineworkspace.com",
      } as any
    );

    expect(response.status).toBe(302);
    expect(db.updates).toEqual(["pending"]);
    expect(response.headers.get("location")).toBe(
      "https://app.spineworkspace.com/integrations?pending=slack"
    );
  });
});
