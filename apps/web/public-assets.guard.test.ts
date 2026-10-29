/**
 * Guard: `apps/web/public/` is served verbatim as static assets on every web
 * host (Cloudflare Worker assets / any Next deploy). It must contain only
 * genuinely public assets — never internal docs, runbooks, SQL or config.
 *
 * Internal docs formerly under public/docs now live in `docs/web-legacy/`.
 */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PUBLIC_DIR = path.join(__dirname, "public");

/** Explicit allowlist of public asset kinds. */
const ALLOWED_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".avif",
  ".woff", ".woff2", ".ttf", ".otf",
  ".webmanifest",
]);
/** Specific non-media files that are intentionally public. */
const ALLOWED_FILES = new Set([
  "marketplace/index.json",
  "robots.txt",
  "manifest.json",
  "images/hosts/sources.json",
]);
/** Never acceptable anywhere under public/. */
const FORBIDDEN_SEGMENTS = new Set(["docs", "internal", "runbooks", "sql-migrations", "migrations", "operations", "playbooks"]);
const FORBIDDEN_EXTENSIONS = new Set([".md", ".mdx", ".sql", ".yml", ".yaml", ".env", ".pem", ".key", ".sh", ".ts", ".tsx", ".csv", ".xlsx", ".pdf", ".docx"]);

function walk(dir: string, rel = ""): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === ".DS_Store") continue;
    const abs = path.join(dir, name);
    const relPath = rel ? `${rel}/${name}` : name;
    if (statSync(abs).isDirectory()) out.push(`${relPath}/`, ...walk(abs, relPath));
    else out.push(relPath);
  }
  return out;
}

describe("apps/web/public contains only public assets", () => {
  const entries = walk(PUBLIC_DIR);

  it("has no docs/internal (or other non-public) directories", () => {
    const bad = entries.filter((e) =>
      e.split("/").some((segment) => FORBIDDEN_SEGMENTS.has(segment.toLowerCase()))
    );
    expect(bad, "move non-public material out of apps/web/public (see docs/web-legacy/RELOCATED.md)").toEqual([]);
  });

  it("has no documentation, SQL, config, source or office files", () => {
    const bad = entries.filter((e) => FORBIDDEN_EXTENSIONS.has(path.extname(e).toLowerCase()));
    expect(bad).toEqual([]);
  });

  it("every file is an allowlisted public asset kind", () => {
    const files = entries.filter((e) => !e.endsWith("/"));
    const bad = files.filter(
      (f) => !ALLOWED_FILES.has(f) && !ALLOWED_EXTENSIONS.has(path.extname(f).toLowerCase())
    );
    expect(bad, "add genuinely public assets to the allowlist deliberately").toEqual([]);
  });
});
