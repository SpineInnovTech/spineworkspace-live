/**
 * Documentation integrity gate for apps/docs.
 *
 * docs.json is a Mintlify-style navigation file. Every string in
 * `navigation.tabs[].pages` and `navigation.tabs[].groups[].pages` is a route
 * relative to this app:
 *
 *   "getting-started/intro" -> apps/docs/getting-started/intro.mdx
 *
 * The assertions below are deliberately strict. A documentation gate that
 * silently tolerates missing pages is worse than no gate: it turns a broken
 * sidebar into a green check. There is no skip list and no allowlist here.
 *
 * TODO(founder) — this gate is RED by design until a content decision is made.
 * Two real defects are proven below:
 *   1. 58 of the 148 entries in docs.json point at pages that do not exist:
 *      the whole "SpineWorkspace" tab (Founder Canon + Parts I–X) and
 *      "quickstart".
 *   2. Three routes under _archive/operations carry byte-identical .md and
 *      .mdx copies, so which source wins is undefined.
 * Restoring the canonical pages, or removing/retargeting the entries, and
 * choosing one extension for the archive copies are information-architecture
 * decisions for the founder — not something a test may paper over. The failure
 * messages print every offending entry verbatim with its tab/group trail. If a
 * temporary quarantine is ever approved, add it as an explicit frozen list
 * *with a stale-entry assertion*, never as a silent filter.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const APP_ROOT = fileURLToPath(new URL("..", import.meta.url));
const DOCS_JSON = join(APP_ROOT, "docs.json");
const PAGE_EXTENSIONS = [".mdx", ".md"] as const;

/**
 * Build output, dependencies, and the publisher's generated bundles are not
 * page sources. `_archive` and `internal-docs` ARE scanned: they live in the
 * same content tree and a duplicated route there is still ambiguous.
 */
const IGNORED_DIRECTORIES = new Set([
  "node_modules",
  "out",
  "out-public",
  "out-internal",
  "dist",
  "coverage",
]);

interface NavEntry {
  /** The navigation string exactly as written in docs.json. */
  slug: string;
  /** Human-readable location: `Tab > Group > Subgroup`. */
  trail: string;
}

interface ResolvedEntry extends NavEntry {
  /** Path relative to apps/docs, e.g. "product/overview.mdx". */
  file: string;
}

function asRecord(value: unknown, where: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`docs.json: expected an object at ${where}, received ${JSON.stringify(value)}`);
  }
  return value as Record<string, unknown>;
}

function readNavigation(): { tabCount: number; entries: NavEntry[] } {
  const document = asRecord(JSON.parse(readFileSync(DOCS_JSON, "utf8")), "the document root");
  const navigation = asRecord(document.navigation, "navigation");
  if (!Array.isArray(navigation.tabs)) {
    throw new Error("docs.json: navigation.tabs is not an array");
  }

  const entries: NavEntry[] = [];

  const collectPages = (pages: unknown, trail: string): void => {
    if (pages === undefined) return;
    if (!Array.isArray(pages)) {
      throw new Error(`docs.json: pages at "${trail}" is not an array`);
    }
    for (const page of pages) {
      if (typeof page === "string") {
        entries.push({ slug: page, trail });
        continue;
      }
      const record = asRecord(page, `a page under "${trail}"`);
      const target =
        typeof record.href === "string"
          ? record.href
          : typeof record.page === "string"
            ? record.page
            : undefined;
      if (target === undefined) {
        throw new Error(`docs.json: unsupported page under "${trail}": ${JSON.stringify(page)}`);
      }
      entries.push({ slug: target, trail });
    }
  };

  const collectGroups = (groups: unknown, trail: string): void => {
    if (groups === undefined) return;
    if (!Array.isArray(groups)) {
      throw new Error(`docs.json: groups at "${trail}" is not an array`);
    }
    for (const group of groups) {
      const record = asRecord(group, `a group under "${trail}"`);
      const label = typeof record.group === "string" ? record.group : "(unnamed group)";
      const groupTrail = `${trail} > ${label}`;
      collectPages(record.pages, groupTrail);
      collectGroups(record.groups, groupTrail);
    }
  };

  for (const tab of navigation.tabs) {
    const record = asRecord(tab, "a tab");
    const label = typeof record.tab === "string" ? record.tab : "(unnamed tab)";
    collectPages(record.pages, label);
    collectGroups(record.groups, label);
  }

  return { tabCount: navigation.tabs.length, entries };
}

/** Normalise a page path or slug to the route it serves. */
function toRoute(path: string): string {
  const withoutExtension = path.replace(/\.(mdx|md)$/i, "");
  const withoutIndex = withoutExtension.replace(/(^|\/)index$/i, "");
  const cleaned = withoutIndex.replace(/^\/+|\/+$/g, "");
  return cleaned === "" ? "/" : `/${cleaned}`;
}

function navRoute(slug: string): string {
  const cleaned = slug.trim().replace(/^\.\//, "").replace(/\/{2,}/g, "/");
  return toRoute(cleaned);
}

/** Resolve a navigation slug exactly as documented: `<slug>.mdx` or `<slug>.md`. */
function findPageFile(slug: string): string | null {
  const safeSlug = slug.replace(/^\.?\//, "");
  for (const extension of PAGE_EXTENSIONS) {
    const candidate = `${safeSlug}${extension}`;
    if (existsSync(join(APP_ROOT, candidate))) return candidate;
  }
  return null;
}

function listPageFiles(): string[] {
  const files: string[] = [];
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (entry.name.startsWith(".") || IGNORED_DIRECTORIES.has(entry.name)) continue;
        walk(join(directory, entry.name));
        continue;
      }
      if (entry.isFile() && /\.(mdx|md)$/i.test(entry.name)) {
        files.push(relative(APP_ROOT, join(directory, entry.name)).split(sep).join("/"));
      }
    }
  };
  walk(APP_ROOT);
  return files.sort();
}

function groupBy<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const groupKey = key(item);
    const bucket = groups.get(groupKey);
    if (bucket) bucket.push(item);
    else groups.set(groupKey, [item]);
  }
  return groups;
}

const navigation = readNavigation();
const resolvedEntries = navigation.entries.map((entry) => ({
  ...entry,
  file: findPageFile(entry.slug),
}));
const existingEntries = resolvedEntries.filter((entry): entry is ResolvedEntry => entry.file !== null);
const missingEntries = resolvedEntries.filter((entry) => entry.file === null);

const pageFiles = listPageFiles();
const mdxFiles = pageFiles.filter((file) => file.toLowerCase().endsWith(".mdx"));

describe("docs.json navigation", () => {
  it("parses a non-trivial navigation tree", () => {
    // Guards against a docs.json schema change making every check below
    // vacuous: if the parser stops seeing pages, fail here instead.
    expect(navigation.tabCount).toBeGreaterThan(0);
    expect(navigation.entries.length).toBeGreaterThan(100);
  });

  it("uses page slugs, not file paths, URLs, or anchors", () => {
    const malformed = navigation.entries.filter(({ slug }) => {
      const segments = slug.split("/");
      return (
        slug.trim() !== slug ||
        slug.startsWith("/") ||
        slug.endsWith("/") ||
        slug.includes("//") ||
        /\.(mdx|md)$/i.test(slug) ||
        slug.includes("#") ||
        slug.includes("?") ||
        /^[a-z][a-z0-9+.-]*:\/\//i.test(slug) ||
        segments.includes("..")
      );
    });

    const report = [
      `${malformed.length} navigation entries are not plain relative page slugs.`,
      "Expected e.g. \"getting-started/intro\" (no leading slash, extension, anchor, query, or URL).",
      "",
      ...malformed.map(({ slug, trail }) => `  - ${slug}    [${trail}]`),
    ].join("\n");

    expect(malformed.length, report).toBe(0);
  });

  it("every navigation entry resolves to a page file on disk", () => {
    const report = [
      `${missingEntries.length} of ${navigation.entries.length} navigation entries do not resolve to a page file.`,
      "Expected apps/docs/<entry>.mdx (or .md) for each entry below:",
      "",
      ...missingEntries.map(
        ({ slug, trail }) => `  - ${slug}    [${trail}]    tried: apps/docs/${slug}.mdx, apps/docs/${slug}.md`,
      ),
    ].join("\n");

    expect(missingEntries.length, report).toBe(0);
  });

  it("has no duplicate navigation routes", () => {
    const duplicates = [...groupBy(navigation.entries, (entry) => navRoute(entry.slug)).entries()].filter(
      ([, group]) => group.length > 1,
    );

    const report = [
      `${duplicates.length} navigation routes are declared more than once.`,
      "Two entries that normalise to the same route (ignoring a trailing /index) make the sidebar ambiguous.",
      "",
      ...duplicates.map(
        ([route, group]) =>
          `  ${route}\n${group.map(({ slug, trail }) => `      ${slug}    [${trail}]`).join("\n")}`,
      ),
    ].join("\n");

    expect(duplicates.length, report).toBe(0);
  });

  it("has no navigation routes that differ only by letter case", () => {
    const collisions = [...groupBy(navigation.entries, (entry) => navRoute(entry.slug).toLowerCase()).entries()].filter(
      ([, group]) => new Set(group.map((entry) => navRoute(entry.slug))).size > 1,
    );

    const report = [
      `${collisions.length} navigation routes differ only by letter case.`,
      "A case-insensitive checkout or URL layer would treat them as the same page.",
      "",
      ...collisions.map(
        ([route, group]) =>
          `  ${route}\n${group.map(({ slug, trail }) => `      ${slug}    [${trail}]`).join("\n")}`,
      ),
    ].join("\n");

    expect(collisions.length, report).toBe(0);
  });

  it("every published navigation page declares a title", () => {
    // Reads only entries that already resolved; the resolution test above owns
    // reporting missing files.
    const untitled = existingEntries.filter(({ file }) => {
      const source = readFileSync(join(APP_ROOT, file), "utf8");
      const frontmatter = /^\s*---\s*\r?\n([\s\S]*?)\r?\n---/.exec(source);
      if (frontmatter && /^\s*title\s*:\s*\S/m.test(frontmatter[1])) return false;
      return !/^\s*#\s+\S/m.test(source);
    });

    const report = [
      `${untitled.length} navigation pages have neither a frontmatter title nor an H1.`,
      "",
      ...untitled.map(({ file, trail }) => `  - apps/docs/${file}    [${trail}]`),
    ].join("\n");

    expect(untitled.length, report).toBe(0);
  });
});

describe("content routes", () => {
  it("scans a non-trivial page tree", () => {
    // Guards against a broken walker silently passing the collision checks.
    expect(pageFiles.length).toBeGreaterThan(1000);
    expect(mdxFiles.length).toBeGreaterThan(1000);
  });

  it("no two .mdx files resolve to the same route", () => {
    const collisions = [...groupBy(mdxFiles, toRoute).entries()].filter(([, group]) => group.length > 1);

    const report = [
      `${collisions.length} routes are produced by more than one .mdx file.`,
      "",
      ...collisions.map(
        ([route, group]) => `  ${route}\n${group.map((file) => `      apps/docs/${file}`).join("\n")}`,
      ),
    ].join("\n");

    expect(collisions.length, report).toBe(0);
  });

  it("no route is provided by both a .md and a .mdx file", () => {
    const collisions = [...groupBy(pageFiles, toRoute).entries()].filter(([, group]) => {
      const extensions = new Set(group.map((file) => file.slice(file.lastIndexOf(".")).toLowerCase()));
      return extensions.has(".md") && extensions.has(".mdx");
    });

    const report = [
      `${collisions.length} routes have both a .md and a .mdx source, so which file wins is undefined.`,
      "",
      ...collisions.map(([route, group]) => {
        const buffers = group.map((file) => readFileSync(join(APP_ROOT, file)));
        const identical = buffers.every((buffer) => buffer.equals(buffers[0]));
        return `  ${route}${identical ? " (copies are byte-identical)" : ""}\n${group
          .map((file) => `      apps/docs/${file}`)
          .join("\n")}`;
      }),
    ].join("\n");

    expect(collisions.length, report).toBe(0);
  });

  it("no two routes differ only by letter case", () => {
    // A case-insensitive checkout (macOS, Windows) would merge these files
    // while the deployment keeps them distinct — or vice versa.
    const collisions = [...groupBy(pageFiles, (file) => toRoute(file).toLowerCase()).entries()].filter(
      ([, group]) => new Set(group.map(toRoute)).size > 1,
    );

    const report = [
      `${collisions.length} route groups collide only because of letter case.`,
      "",
      ...collisions.map(
        ([route, group]) => `  ${route}\n${group.map((file) => `      apps/docs/${file}`).join("\n")}`,
      ),
    ].join("\n");

    expect(collisions.length, report).toBe(0);
  });
});
