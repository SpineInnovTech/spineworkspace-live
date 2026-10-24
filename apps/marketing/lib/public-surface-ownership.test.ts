import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { publicSolutions } from "@spineworkspace/workbench-config";
import provenance from "../public/images/workbench/current/provenance.json";
import { currentWorkbenchCapture, WORKBENCH_VIEWS } from "./workbench-screenshots";
import { SITE_NAV } from "./site-structure";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
describe("One public-site implementation", () => {
  it("loads one public component stylesheet through the root foundation", () => {
    const layout = source("../app/layout.tsx"), globals = source("../app/globals.css"), frame = source("../components/product-frame.tsx");
    expect(layout).not.toContain("spine-theme.css");
    expect(globals).toContain("../components/product-site.css");
    expect(globals).toContain("color-scheme: light");
    expect(frame).not.toMatch(/import.*\.css/);
    for (const path of ["../components/workspace-marketing.css", "../components/product-site-design.css", "../components/lens-auth-door.tsx", "../components/workspace-preview.tsx"]) expect(existsSync(new URL(path, import.meta.url))).toBe(false);
  });
  it("has exactly the thirteen shared IA solution destinations", () => {
    const solutions = publicSolutions();
    expect(solutions).toHaveLength(13);
    expect(SITE_NAV.find(item => item.label === "Solutions")?.children?.map(item => item.href)).toEqual(solutions.map(item => item.origin));
  });
  it("uses only current actual frontend captures with full provenance", () => {
    for (const id of ["my-work", "account-success", "technical-account-success", "sales", "finance", "operations", ...WORKBENCH_VIEWS] as const) {
      const capture = currentWorkbenchCapture(id);
      expect(capture.desktop).toMatch(/^\/images\/workbench\/current\/.+\.webp$/);
      expect(capture.mobile).toContain("-mobile.webp");
      expect(capture.sourceCommit).toMatch(/^[a-f0-9]{40}$/);
      expect(capture.alt.toLowerCase()).toContain("fictional");
      expect(capture.width).toBe(1600);
      expect(capture.height).toBe(1000);
    }
    expect(provenance.captures).toHaveLength(46);
    for (const capture of provenance.captures) {
      expect(capture.dataMode).toBe("fictional");
      expect(capture.sourceCommit).toMatch(/^[a-f0-9]{40}$/);
      expect(capture.sourceBuildId).toBeTruthy();
      const pair = provenance.captures.filter(candidate => candidate.id === capture.id);
      expect(new Set(pair.map(candidate => `${candidate.sourceCommit}:${candidate.sourceBuildId}:${candidate.fixtureSha256}`)).size).toBe(1);
      expect(capture.status).toBe(200);
      expect(capture.fixtureSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(capture.errors).toEqual([]);
      expect(capture.external).toEqual([]);
    }
  });
});
