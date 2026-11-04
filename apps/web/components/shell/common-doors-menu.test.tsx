import { describe, expect, it } from "vitest";
import { COMMON_DOORS } from "./common-doors-menu";
import { webRootDestination } from "@/lib/root-entry";

describe("common doors menu", () => {
  it("lists every shared door once, with activation folded into onboarding", () => {
    expect(COMMON_DOORS.map((d) => d.slug).sort()).toEqual(
      ["admin", "auth", "connector", "marketplace", "mcp", "onboarding", "platform"].sort()
    );
    const onboarding = COMMON_DOORS.find((d) => d.slug === "onboarding");
    expect(onboarding?.aliases).toEqual(["activation.spineworkspace.com"]);
  });

  it("links each door to the same route its hostname lands on", () => {
    for (const door of COMMON_DOORS) {
      for (const host of [door.host, ...door.aliases]) {
        expect(webRootDestination(`https://${host}`), host).toBe(door.destination);
      }
    }
  });
});
