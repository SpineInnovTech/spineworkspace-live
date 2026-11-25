import { describe, expect, it } from "vitest";
import { displayNameFromUserId, roleLabelFromViewer } from "./platform-home-greeting";

describe("platform home greeting", () => {
  it("formats email local parts as display names", () => {
    expect(displayNameFromUserId("ananya.rao@example.com")).toBe("Ananya Rao");
  });

  it("labels platform owners distinctly from tenant admins", () => {
    expect(roleLabelFromViewer({ platformOwner: true, profile: "admin" })).toBe("Platform owner");
    expect(roleLabelFromViewer({ platformOwner: false, profile: "admin" })).toBe("Workspace admin");
  });
});