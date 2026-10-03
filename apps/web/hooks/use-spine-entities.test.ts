import { describe, expect, it } from "vitest";

import { mapSpineEntityRow } from "./use-spine-entities";
import type { SpineEntityRow } from "@/lib/hooks/use-data";

describe("mapSpineEntityRow", () => {
  it("merges metadata into domain record and maps name to subject", () => {
    const row: SpineEntityRow = {
      id: "ticket-cz-001",
      type: "ticket",
      name: "Renewal API latency regression",
      metadata: {
        ticket_number: "SUP-1042",
        status: "OPEN",
        priority: "HIGH",
        account_name: "Customer Zero Renewal Co.",
      },
      updatedAt: "2026-10-03T08:00:00.000Z",
    };

    const mapped = mapSpineEntityRow<{
      id: string;
      subject: string;
      ticket_number: string;
      status: string;
      updated_at: string;
    }>(row);

    expect(mapped.id).toBe("ticket-cz-001");
    expect(mapped.ticket_number).toBe("SUP-1042");
    expect(mapped.subject).toBe("Renewal API latency regression");
    expect(mapped.status).toBe("OPEN");
    expect(mapped.updated_at).toBe("2026-10-03T08:00:00.000Z");
  });
});
