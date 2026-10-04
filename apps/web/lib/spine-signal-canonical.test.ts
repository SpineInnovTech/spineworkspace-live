import { describe, expect, it } from "vitest";

import { buildCanonicalSignalFromSpineRow } from "./spine-signal-canonical";

describe("buildCanonicalSignalFromSpineRow", () => {
  it("maps signal row with acknowledged status", () => {
    const out = buildCanonicalSignalFromSpineRow(
      {
        signal_id: "sig-1",
        signal_type: "renewal_risk",
        severity: "high",
        domain: "Sales",
        status: "active",
      },
      "tenant-demo",
      "acknowledged"
    );
    expect(out).toMatchObject({
      signal_id: "sig-1",
      tenant_id: "tenant-demo",
      status: "acknowledged",
      signal_type: "renewal_risk",
      severity: "high",
    });
  });

  it("returns null when required fields missing", () => {
    expect(buildCanonicalSignalFromSpineRow({ signal_id: "x" }, "t", "acknowledged")).toBeNull();
  });
});
