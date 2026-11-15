import { describe, expect, it } from "vitest";

import {
  mapSpineEntityRow,
  SpineEntitiesFetchError,
  spineEntityLoadStatus,
} from "./use-spine-entities";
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
    expect((mapped as { name?: string }).name).toBe("Renewal API latency regression");
    expect(mapped.status).toBe("OPEN");
    expect(mapped.updated_at).toBe("2026-10-03T08:00:00.000Z");
  });
});

describe("spineEntityLoadStatus", () => {
  it("maps 403 fetch errors to denied", () => {
    expect(
      spineEntityLoadStatus(false, new SpineEntitiesFetchError("projection_not_authorized", 403), 0)
    ).toBe("denied");
  });

  it("maps other errors to unavailable", () => {
    expect(spineEntityLoadStatus(false, new Error("network"), 0)).toBe("unavailable");
  });
});
