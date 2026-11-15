import { describe, expect, it } from "vitest";
import { tasksInitialView } from "./tasks-view";

describe("tasksInitialView", () => {
  it("opens the board for Tasks Cards links", () => {
    expect(tasksInitialView("board")).toBe("board");
    expect(tasksInitialView("cards")).toBe("board");
  });
  it("defaults to the table", () => {
    expect(tasksInitialView(null)).toBe("table");
    expect(tasksInitialView("anything")).toBe("table");
  });
});
