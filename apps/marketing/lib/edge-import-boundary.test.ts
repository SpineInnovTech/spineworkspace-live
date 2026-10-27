import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const libDir = dirname(fileURLToPath(import.meta.url));

const EDGE_ENTRY_FILES = ["../middleware.ts", "./workspace-lenses.ts", "./runtime-url-bindings.ts"];

const FORBIDDEN_SUBSTRINGS = [
  "public-sites-config",
  "resolve-public-site-urls",
  'from "node:fs"',
  "from 'node:fs'",
  'from "fs"',
  'parse } from "yaml"',
];

function readRelative(rel: string): string {
  return readFileSync(join(libDir, rel), "utf8");
}

describe("marketing Edge import boundary", () => {
  it("middleware → workspace-lenses → runtime-url-bindings does not load YAML/fs SSOT", () => {
    for (const rel of EDGE_ENTRY_FILES) {
      const source = readRelative(rel);
      for (const forbidden of FORBIDDEN_SUBSTRINGS) {
        expect(source.includes(forbidden), `${rel} must not reference ${forbidden}`).toBe(false);
      }
    }
  });

  it("public-site-urls re-exports runtime bindings only", () => {
    const source = readRelative("./public-site-urls.ts");
    expect(source).toContain("./runtime-url-bindings");
    expect(source).not.toContain("loadPublicSitesConfig");
  });
});
