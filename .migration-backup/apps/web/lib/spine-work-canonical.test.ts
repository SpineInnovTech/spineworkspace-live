import { describe, expect, it } from "vitest";

import { buildCanonicalWorkFromSpineRow } from "./spine-work-canonical";

describe("buildCanonicalWorkFromSpineRow", () => {
  it("maps spine read row with status override", () => {
    const out = buildCanonicalWorkFromSpineRow(
      {
        work_id: "work-1",
        title: "Renewal task",
        objective: "Confirm owner",
        work_type: "task",
        owner_id: "user-a",
        status: "in_progress",
        department: "Sales",
      },
      "tenant-demo",
      "done"
    );
    expect(out).toMatchObject({
      work_id: "work-1",
      tenant_id: "tenant-demo",
      status: "done",
      owner_id: "user-a",
      initiator: "workbench",
      current_holder: "user-a",
      context_contract: { department: "Sales" },
    });
  });

  it("returns null when work_id or title missing", () => {
    expect(buildCanonicalWorkFromSpineRow({}, "t", "ready")).toBeNull();
  });
});
