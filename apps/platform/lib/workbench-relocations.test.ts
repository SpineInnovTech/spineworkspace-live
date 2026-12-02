import { describe, expect, it } from "vitest";
import { workbenchPathFor } from "./workbench-relocations";

describe("workbenchPathFor", () => {
  it.each([
    [undefined, "/workspace/work/account-success"],
    [[], "/workspace/work/account-success"],
    [["accounts"], "/workspace/work/account-success/accounts"],
    [["accounts", "demo-uat-acme-acct-northwind"], "/workspace/work/account-success/accounts"],
    [["health"], "/workspace/work/account-success/account-health"],
    [["renewals"], "/workspace/work/account-success/renewals"],
    [["tam"], "/workspace/work/technical-account-success"],
    [["unknown"], "/workspace/work/account-success"],
    [["constructor"], "/workspace/work/account-success"],
  ])("customer-success %j -> %s", (segments, path) => {
    expect(workbenchPathFor("customer-success", segments)).toBe(path);
  });

  it.each([undefined, ["escalations"], ["implementation"], ["onboarding"], ["unknown"]])(
    "technical-operations %j -> the Technical Account Success root",
    (segments) => {
      expect(workbenchPathFor("technical-operations", segments)).toBe("/workspace/work/technical-account-success");
    },
  );
});
