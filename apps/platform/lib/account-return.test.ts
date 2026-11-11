import { expect, it } from "vitest";
import { safeAccountReturnPath } from "./account-return";
it("preserves canonical Console Work query without adding authority", () => {
  expect(safeAccountReturnPath("/intelligence/twin?workId=work-123&planId=xpl_a")).toBe(
    "/intelligence/twin?workId=work-123&planId=xpl_a"
  );
});
it.each([
  null,
  "https://other.test/",
  "//other.test/",
  "/\\other",
  "/api/grants",
  "/account?returnTo=/account",
  "/intelligence/%2ftwin",
  "/intelligence/../account",
  "/intelligence/twin?token=private",
  "/intelligence/twin#access_token=private",
  "/intelligence/twin\n",
])("rejects unsafe return %s", (value) => {
  expect(safeAccountReturnPath(value)).toBeNull();
});
