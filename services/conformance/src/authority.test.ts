/**
 * Authority conformance — the register must itself obey the precedence order it enforces.
 *
 * This is the meta-invariant. A conformance suite that cites a superseded or
 * non-existent document is exactly the failure mode it exists to prevent.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ARCHIVE_PATHS, INVARIANTS, PRECEDENCE_ROOT, unverifiedCitations } from "./invariants";

/** Repo root: this package sits at <root>/services/conformance. */
const ROOT = join(import.meta.dirname ?? __dirname, "..", "..", "..");

describe("citations obey the precedence order", () => {
  it("no invariant cites a document under an archive path", () => {
    const archived = Object.values(INVARIANTS).filter((i) =>
      ARCHIVE_PATHS.some((a) => i.source.includes(a))
    );
    expect(
      archived.map((i) => `${i.id} → ${i.source}`),
      "An archived document is level 4 at best under FOUNDER-CANON § 0.1 and cannot be " +
        "the controlling source for a stop-ship invariant."
    ).toEqual([]);
  });

  it("every concrete cited path exists in the repo", () => {
    const missing = Object.values(INVARIANTS)
      .filter((i) => i.source.endsWith(".md"))
      .filter((i) => !existsSync(join(ROOT, i.source)))
      .map((i) => `${i.id} → ${i.source}`);
    expect(
      missing,
      "A citation to a path that does not exist is unfalsifiable. Cite a real file under " +
        PRECEDENCE_ROOT +
        ' or mark the invariant authority: "unverified".'
    ).toEqual([]);
  });

  it("no stop-ship invariant rests on an unverified citation", () => {
    const blocking = unverifiedCitations()
      .filter((i) => i.severity === "stop-ship")
      .map((i) => `${i.id} (${i.clause ?? "no clause"})`);
    expect(
      blocking,
      "\n\nThese stop-ship invariants are believed correct but their controlling document under " +
        PRECEDENCE_ROOT +
        " has not been confirmed.\n" +
        "Unverified is BLOCKING for stop-ship: a provenance gap must not become an authorization bypass.\n" +
        "Resolve each by locating the clause in docs/canonical/ (checking docs/canonical/adr/ for a later\n" +
        'decision that supersedes it), then set authority: "verified".\n\nPending: '
    ).toEqual([]);
  });
});
