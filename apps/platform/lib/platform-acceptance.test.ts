import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const matrix = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../../docs/operations/platform-acceptance-matrix.json", import.meta.url)),
    "utf8"
  )
) as {
  counts: { destinations: number; bound: number; unbound: number; moduleUnboundPages: number };
  verification: { state: string };
  destinations: {
    route: string;
    binding: string;
    page: { kind: string };
    readiness: { implemented: boolean; contractBound: boolean; liveData: boolean; operational: boolean; deployed: boolean; verified: boolean };
  }[];
};

describe("platform acceptance matrix", () => {
  it("counts every destination once with consistent totals", () => {
    expect(matrix.destinations.length).toBe(matrix.counts.destinations);
    expect(matrix.destinations.filter((entry) => entry.binding === "bound").length).toBe(matrix.counts.bound);
    expect(matrix.counts.bound + matrix.counts.unbound).toBe(matrix.counts.destinations);
    expect(matrix.destinations.filter((entry) => entry.page.kind === "module_unbound").length).toBe(
      matrix.counts.moduleUnboundPages
    );
    expect(new Set(matrix.destinations.map((entry) => entry.route)).size).toBe(matrix.destinations.length);
  });

  it("never claims operational, deployed or verified readiness from a route binding", () => {
    expect(matrix.verification.state).toBe("unverified");
    for (const entry of matrix.destinations) {
      expect(entry.readiness.operational, entry.route).toBe(false);
      expect(entry.readiness.deployed, entry.route).toBe(false);
      expect(entry.readiness.verified, entry.route).toBe(false);
      expect(entry.readiness.liveData, entry.route).toBe(false);
      expect(entry.readiness.contractBound, entry.route).toBe(entry.binding === "bound");
      expect(entry.readiness.implemented, entry.route).toBe(entry.page.kind !== "missing");
    }
  });

  it("never binds a destination to a placeholder page", () => {
    for (const entry of matrix.destinations) {
      if (entry.binding === "bound") expect(entry.page.kind, entry.route).not.toBe("module_unbound");
    }
  });
});
