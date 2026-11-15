import { describe, expect, it } from "vitest";

import { BOARD_ROUTE_RULES, matchBoardRoute } from "./route-permissions";

describe("board route table", () => {
  it("declares a permission for every route", () => {
    for (const rule of BOARD_ROUTE_RULES) {
      expect(rule.permission, `${rule.method} ${rule.pattern} has no permission`).toBeTruthy();
      expect(rule.action).toBeTruthy();
    }
  });

  it("never declares a write route behind a read-only permission", () => {
    const writeRoutes = BOARD_ROUTE_RULES.filter((rule) => rule.method === "POST");
    expect(writeRoutes.length).toBeGreaterThan(0);
    for (const rule of writeRoutes) {
      expect(["board.configure", "board.activate"]).toContain(rule.permission);
    }
  });

  it("keeps the audit route behind the audit permission", () => {
    const audit = BOARD_ROUTE_RULES.find((rule) => rule.action === "configuration.version.audit");
    expect(audit?.permission).toBe("board.audit.read");
  });

  it("has no duplicate action names", () => {
    const actions = BOARD_ROUTE_RULES.map((rule) => rule.action);
    expect(new Set(actions).size).toBe(actions.length);
  });

  it("matches the overview route", () => {
    const matched = matchBoardRoute("GET", "overview");
    expect(matched?.rule.action).toBe("overview.read");
    expect(matched?.params).toEqual([]);
  });

  it("extracts the version id from a version route", () => {
    const matched = matchBoardRoute("POST", "configuration/versions/cfg-123/activate");
    expect(matched?.rule.action).toBe("configuration.version.activate");
    expect(matched?.params).toEqual(["cfg-123"]);
  });

  it("does not match a write route with the wrong method", () => {
    expect(matchBoardRoute("GET", "configuration/drafts")).toBeNull();
  });

  it("does not match an unknown path", () => {
    expect(matchBoardRoute("GET", "admin/tenants")).toBeNull();
    expect(matchBoardRoute("GET", "")).toBeNull();
  });
});
