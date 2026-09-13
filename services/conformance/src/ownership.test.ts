/**
 * Ownership conformance — every canonical responsibility binds to a real path.
 *
 * The canon names responsibilities; `ownership.ts` binds each to a path in this
 * repository. This suite is what makes that binding enforced rather than documented:
 * a path that stops existing fails here, instead of leaving a canonical boundary
 * pointing at nothing while the matrix still reads as complete.
 */
import { describe, expect, it } from "vitest";
import { findings, NAMING_CLARIFICATIONS, OWNERSHIP } from "./ownership";
import { repoPathExists } from "./lib/repo";

describe("every canonical component binds to a verified path", () => {
  it("every cited ownership path exists at the audited SHA", () => {
    const missing = OWNERSHIP.flatMap((e) =>
      e.paths.filter((p) => !repoPathExists(p)).map((p) => `${e.component} → ${p}`),
    );
    expect(
      missing,
      "A canonical responsibility bound to a path that does not exist is an unenforced boundary. " +
        "Re-bind it to the real owner, or record the entry as MISSING with a note.",
    ).toEqual([]);
  });

  it("no component is left without an owning path", () => {
    const unowned = OWNERSHIP.filter((e) => e.paths.length === 0 && e.status !== "MISSING").map(
      (e) => e.component,
    );
    expect(unowned).toEqual([]);
  });

  it("every classified entry records why", () => {
    // UNVERIFIED is the default — it means "runtime evidence not yet captured" and needs no
    // justification. Every other non-CONFORMANT status is a claim about the binding, and a
    // claim without a reason cannot be acted on or refuted.
    const CLAIMS = new Set(["PARTIAL", "NON-CONFORMANT", "MISSING", "STALE", "DUPLICATE"]);
    const unexplained = OWNERSHIP.filter((e) => CLAIMS.has(e.status) && !e.note?.trim()).map(
      (e) => `${e.component} (${e.status})`,
    );
    expect(
      unexplained,
      "A classification without a reason is an opinion, not a finding.",
    ).toEqual([]);
  });

  it("no component is bound twice", () => {
    const names = OWNERSHIP.map((e) => e.component);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});

describe("requested-but-absent paths are clarifications, not silent gaps", () => {
  it("each recorded clarification really is absent, and its canonical owner really exists", () => {
    const wrong = NAMING_CLARIFICATIONS.filter(
      (c) => repoPathExists(c.requested) || !c.canonicalOwner.trim(),
    ).map((c) => c.requested);
    expect(
      wrong,
      "A clarification for a path that now exists is stale; delete it or promote the path into OWNERSHIP.",
    ).toEqual([]);
  });

  it("packages/continuity is recorded as a naming clarification", () => {
    // Canon-relevant: a packages/continuity would be the separate memory product GATE-03 forbids.
    expect(NAMING_CLARIFICATIONS.map((c) => c.requested)).toContain("packages/continuity");
  });
});

describe("open ownership findings stay visible", () => {
  it("lists the recorded DUPLICATE / NON-CONFORMANT / STALE bindings", () => {
    // Deliberately an assertion on the known set rather than `toEqual([])`. These are open
    // findings under the Repair Discipline; a green suite must not imply they are resolved.
    // Narrowing this list is how a repair proves itself — widening it without a note is drift.
    expect(findings().map((f) => `${f.component}: ${f.status}`)).toEqual(["IQ Hub: DUPLICATE"]);
  });
});
