import { describe, expect, it } from "vitest";

import { readCollection } from "./console-collection";

describe("readCollection", () => {
  it("reads rows from the first recognised collection key", () => {
    const result = readCollection({ listings: [{ name: "Ops pack", version: "1.2.0" }] }, [
      "listings",
      "items",
    ]);
    expect(result.shape).toBe("listings");
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].id).toBe("Ops pack");
    expect(result.rows[0].cells).toContain("1.2.0");
  });

  it("accepts a bare array", () => {
    const result = readCollection([{ id: "p1", title: "Plugin" }], ["plugins"]);
    expect(result.shape).toBe("array");
    expect(result.rows.map((row) => row.id)).toEqual(["p1"]);
  });

  it("reports an unrecognised shape instead of inventing rows", () => {
    const result = readCollection({ unexpected: true }, ["plugins"]);
    expect(result.rows).toHaveLength(0);
    expect(result.shape).toContain("unexpected");
  });

  it("skips entries without a usable identity", () => {
    const result = readCollection({ plugins: [{ version: "1" }, { name: "kept" }] }, ["plugins"]);
    expect(result.rows.map((row) => row.id)).toEqual(["kept"]);
  });
});
