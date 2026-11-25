import { describe, expect, it } from "vitest";
import {
  displayNameFromUserId,
  greetingForHour,
  roleLabelFromViewer,
} from "./platform-home-greeting";

describe("platform home greeting", () => {
  it("formats email local parts as display names", () => {
    expect(displayNameFromUserId("ananya.rao@example.com")).toBe("Ananya Rao");
  });

  it("maps hours to greetings", () => {
    expect(greetingForHour(9)).toBe("Good morning");
    expect(greetingForHour(14)).toBe("Good afternoon");
    expect(greetingForHour(20)).toBe("Good evening");
  });

  it("labels platform owners distinctly from tenant admins", () => {
    expect(roleLabelFromViewer({ platformOwner: true, profile: "admin" })).toBe("Platform owner");
    expect(roleLabelFromViewer({ platformOwner: false, profile: "admin" })).toBe("Workspace admin");
  });
});