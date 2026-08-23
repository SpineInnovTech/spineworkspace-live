import { describe, it, expect } from "vitest";

import { nextState, type AvailabilityState } from "./availability-graph";

/**
 * 14A Stage 17 — contract, degrade and reconcile continuously.
 *
 * The behaviour worth protecting is that a lost or degraded connector *withdraws*
 * what it supplied rather than leaving it rendering as current. These tests pin
 * the transitions that carry that meaning, and pin that events are ignored from
 * states they do not apply to — an out-of-order event must never advance the
 * graph.
 */

const ORDER: AvailabilityState[] = ["unavailable", "discoverable", "mapped", "hydrating", "active"];

describe("availability lifecycle", () => {
  it("walks unavailable → active through discovery, mapping and hydration", () => {
    let s: AvailabilityState = "unavailable";
    s = nextState(s, "discovered");
    expect(s).toBe("discoverable");
    s = nextState(s, "mapped");
    expect(s).toBe("mapped");
    s = nextState(s, "hydrate_start");
    expect(s).toBe("hydrating");
    s = nextState(s, "hydrate_ok");
    expect(s).toBe("active");
  });

  it("ignores an out-of-order event instead of advancing", () => {
    // hydrate_ok only applies to `hydrating`; from anywhere else it is a no-op.
    for (const s of ORDER.filter((x) => x !== "hydrating")) {
      expect(nextState(s, "hydrate_ok")).toBe(s);
    }
  });
});

describe("degradation withdraws rather than freezes", () => {
  it("moves active → stale → degraded", () => {
    expect(nextState("active", "stale")).toBe("stale");
    expect(nextState("stale", "degraded")).toBe("degraded");
  });

  it("recovers from degraded and stale back to active", () => {
    expect(nextState("degraded", "recovered")).toBe("active");
    expect(nextState("stale", "recovered")).toBe("active");
  });

  it("does not 'recover' something that was never active", () => {
    expect(nextState("mapped", "recovered")).toBe("mapped");
    expect(nextState("unavailable", "recovered")).toBe("unavailable");
  });

  it("revocation drops to unavailable from every state", () => {
    for (const s of [...ORDER, "stale", "degraded", "superseded"] as AvailabilityState[]) {
      expect(nextState(s, "revoked")).toBe("unavailable");
    }
  });

  it("supersession applies only to an active node", () => {
    expect(nextState("active", "superseded")).toBe("superseded");
    expect(nextState("stale", "superseded")).toBe("stale");
  });
});
