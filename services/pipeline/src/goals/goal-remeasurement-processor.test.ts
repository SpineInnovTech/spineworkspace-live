import { describe, expect, it, vi } from "vitest";
import { drainGoalRemeasurementOutbox, ingestGoalRemeasurementRequest } from "./goal-remeasurement-processor.js";

describe("goal-remeasurement-processor", () => {
  it("drain marks rows processed when re-eval completes", async () => {
    const updates: string[] = [];
    const sql = vi.fn(async (strings: TemplateStringsArray) => {
      const q = strings.join("");
      if (q.includes("FROM spine.goal_remeasurement_outbox") && q.includes("processed_at IS NULL")) {
        return [
          {
            event_id: "grm_1",
            tenant_id: "tenant-a",
            goal_id: null,
            metric_id: null,
            account_id: "acc_1",
            reason: "reconciliation",
          },
        ];
      }
      if (q.includes("FROM spine.kpi_records")) return [];
      if (q.includes("UPDATE spine.goal_remeasurement_outbox")) {
        updates.push("processed");
        return [];
      }
      return [];
    });

    const result = await drainGoalRemeasurementOutbox(sql as never, 5);
    expect(result.processed).toBe(1);
    expect(updates.length).toBe(1);
  });

  it("ingest enqueues and processes latest pending row", async () => {
    let insertCount = 0;
    const sql = vi.fn(async (strings: TemplateStringsArray) => {
      const q = strings.join("");
      if (q.includes("INSERT INTO spine.goal_remeasurement_outbox")) {
        insertCount += 1;
        return [];
      }
      if (q.includes("ORDER BY created_at DESC") && q.includes("LIMIT 1")) {
        return [
          {
            event_id: "grm_2",
            tenant_id: "tenant-a",
            goal_id: null,
            metric_id: null,
            account_id: "acc_1",
            reason: "reconciliation",
          },
        ];
      }
      if (q.includes("FROM spine.kpi_records")) return [];
      if (q.includes("UPDATE spine.goal_remeasurement_outbox")) return [];
      return [];
    });

    const result = await ingestGoalRemeasurementRequest(sql as never, {
      tenantId: "tenant-a",
      accountId: "acc_1",
      reason: "reconciliation",
    });
    expect(insertCount).toBe(1);
    expect(result.enqueued).toBe(true);
  });
});
