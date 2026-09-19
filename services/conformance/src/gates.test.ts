/**
 * Gate framework conformance — the twelve gates must obey the register's own rules.
 *
 * This is the meta-invariant for GATE-01…12, the counterpart to `authority.test.ts`
 * for INV-01…08. A gate that cites nothing, duplicates an invariant it claims to
 * reuse, or rests on an unconfirmed citation is the same failure the suite exists to
 * prevent — asserted here rather than discovered during certification.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ARCHIVE_PATHS,
  blockingGates,
  gates,
  GATE_KEYS,
  GATE_REUSE,
  INVARIANTS,
  PRECEDENCE_ROOT,
} from "./invariants";
import { REPO_ROOT } from "./lib/repo";

describe("the twelve gates are present and well-formed", () => {
  it("GATE-01 … GATE-13 all exist, in canon order (GATE-13 added by canon v2)", () => {
    expect(gates().map((g) => g.id)).toEqual([
      "GATE-01",
      "GATE-02",
      "GATE-03",
      "GATE-04",
      "GATE-05",
      "GATE-06",
      "GATE-07",
      "GATE-08",
      "GATE-09",
      "GATE-10",
      "GATE-11",
      "GATE-12",
      "GATE-13",
    ]);
  });

  it("the existing INV-01 … INV-08 are retained", () => {
    const kept = Object.values(INVARIANTS)
      .map((i) => i.id)
      .filter((id) => id.startsWith("INV-"))
      .sort();
    expect(
      kept,
      "The gates are additions to the register, never a replacement. Losing an INV-* would " +
        "retire an enforced law to make room for an unproven one."
    ).toEqual(["INV-01", "INV-02", "INV-03", "INV-04", "INV-05", "INV-06", "INV-07", "INV-08"]);
  });

  it("every gate carries a non-empty statement and canon quote", () => {
    const thin = gates()
      .filter((g) => g.statement.trim().length < 40 || g.canon.trim().length < 40)
      .map((g) => g.id);
    expect(thin, "A gate without a statement or a canon quote asserts nothing.").toEqual([]);
  });

  it("exactly one gate is `material`; the rest are stop-ship", () => {
    // GATE-12 (existing ecosystem first) is material per the design's gate table;
    // it escalates to stop-ship on the certification branch.
    expect(
      gates()
        .filter((g) => g.severity === "material")
        .map((g) => g.id)
    ).toEqual(["GATE-12"]);
  });
});

describe("gate citations obey the precedence order", () => {
  it("no gate cites a document under an archive path", () => {
    const archived = gates()
      .filter((g) => ARCHIVE_PATHS.some((a) => g.source.includes(a)))
      .map((g) => `${g.id} → ${g.source}`);
    expect(
      archived,
      "An archived document is level 4 at best and cannot control a conformance gate."
    ).toEqual([]);
  });

  it("every gate's controlling document exists in the repo", () => {
    const missing = gates()
      .filter((g) => !existsSync(join(REPO_ROOT, g.source)))
      .map((g) => `${g.id} → ${g.source}`);
    expect(
      missing,
      "A citation to a path that does not exist is unfalsifiable. Cite a real controlling " +
        `document (${PRECEDENCE_ROOT} or the locked steering canon) or mark the gate unverified.`
    ).toEqual([]);
  });

  it("every gate's canon quote is actually present in its controlling document", () => {
    // The reason gate citations can be `verified`: the quote was located, not recalled.
    const unlocatable: string[] = [];
    for (const g of gates()) {
      const abs = join(REPO_ROOT, g.source);
      if (!existsSync(abs)) continue;
      const doc = readFileSync(abs, "utf-8");
      // Normalise markdown emphasis and wrapping so the check tests the words, not the
      // formatting. The canon bolds each gate's name (`**Spine authority:**`); a quote is
      // still verbatim when it carries the text without the asterisks.
      const flatten = (s: string): string => s.replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
      if (!flatten(doc).includes(flatten(g.canon))) {
        unlocatable.push(`${g.id} → ${g.source} ${g.clause ?? ""}`);
      }
    }
    expect(
      unlocatable,
      "\n\nThese gates claim a verbatim canon quote that is not in the cited document.\n" +
        "Either the quote drifted or the gate is citing the wrong source; both make the gate\n" +
        'unfalsifiable. Re-locate the clause, or set authority: "unverified".\n\nPending: '
    ).toEqual([]);
  });

  it("no stop-ship gate rests on an unverified citation", () => {
    expect(
      blockingGates().map((g) => `${g.id} (${g.clause ?? "no clause"})`),
      "\n\nUnverified is BLOCKING for a stop-ship gate: a provenance gap must not become an\n" +
        "authorization bypass. Locate the clause in the controlling document, then set\n" +
        'authority: "verified".\n\nPending: '
    ).toEqual([]);
  });
});

describe("gate reuse is wired, not duplicated", () => {
  it("the three designed reuses are declared on the gate", () => {
    const declared = Object.fromEntries(
      gates()
        .filter((g) => g.reuses?.length)
        .map((g) => [g.id, (g.reuses ?? []).map((k) => INVARIANTS[k].id).sort()])
    );
    expect(declared["GATE-04"], "GATE-04 reuses INV-08 (SINGLE_ROUTER)").toEqual(["INV-08"]);
    expect(declared["GATE-07"], "GATE-07's credential scan reuses INV-07").toEqual(["INV-07"]);
    expect(declared["GATE-09"], "GATE-09 fails closed via INV-02/INV-03").toEqual([
      "INV-02",
      "INV-03",
    ]);
  });

  it("GATE_REUSE agrees with the reuses declared on each gate", () => {
    const fromGates = Object.fromEntries(
      gates()
        .filter((g) => g.reuses?.length)
        .map((g) => [g.id, [...(g.reuses ?? [])].map((k) => INVARIANTS[k].id).sort()])
    );
    const fromTable = Object.fromEntries(
      Object.entries(GATE_REUSE).map(([id, ids]) => [id, [...ids].sort()])
    );
    expect(
      fromTable,
      "Two descriptions of the same reuse that disagree turn one canon law into two gates " +
        "enforcing different things."
    ).toEqual(fromGates);
  });

  it("every reused invariant key resolves to a real invariant", () => {
    const dangling = gates()
      .flatMap((g) => (g.reuses ?? []).map((k) => ({ gate: g.id, key: String(k) })))
      .filter(({ key }) => INVARIANTS[key] === undefined)
      .map(({ gate, key }) => `${gate} → ${key}`);
    expect(dangling, "A gate delegating to a non-existent invariant enforces nothing.").toEqual([]);
  });

  it("a reusing gate does not restate the reused invariant's own statement", () => {
    const duplicated = gates()
      .filter((g) => g.reuses?.length)
      .filter((g) => (g.reuses ?? []).some((k) => INVARIANTS[k].statement === g.statement))
      .map((g) => g.id);
    expect(
      duplicated,
      "A gate that copies the invariant it reuses will drift from it. Delegate via `reuses`."
    ).toEqual([]);
  });
});

describe("gate ids are unique across the register", () => {
  it("no id appears twice", () => {
    const ids = Object.values(INVARIANTS).map((i) => i.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes, "Two entries sharing an id make evidence ambiguous.").toEqual([]);
  });

  it("GATE_KEYS names only real register entries", () => {
    const unknown = GATE_KEYS.filter((k) => INVARIANTS[k] === undefined);
    expect(unknown).toEqual([]);
  });
});
