import { describe, expect, it } from "vitest";
import { mapContinuityRuns } from "./continuity-runs";

describe("mapContinuityRuns", () => {
  it("maps a continuity run and drops a row without an id", () => {
    const rows = mapContinuityRuns({
      tenant_id: "tenant-a",
      runs: [
        {
          run_id: "run-1",
          work_id: "spine-acme",
          capability_id: "crm.account.update",
          reconciliation_state: "reconciled",
        },
        { work_id: "missing-id" },
      ],
    });
    expect(rows).toEqual([
      {
        id: "run-1",
        title: "crm.account.update",
        description: "Work spine-acme",
        meta: "reconciled",
      },
    ]);
  });
});
