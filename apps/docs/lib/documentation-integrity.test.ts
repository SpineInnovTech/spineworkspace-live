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
 * The gate covers six independent publication failure classes:
 *   1. every navigation entry resolves to a real page file;
 *   2. every navigation entry is publishable under .mintignore, so a whitelist
 *      rule that names the wrong file cannot silently drop a page;
 *   3. no route is duplicated (including .md/.mdx pairs and case collisions);
 *   4. every published navigation page declares a title;
 *   5. no document under `_archive/` or `internal-docs/` is publishable — the
 *      publisher serves every un-ignored page at its own path, so such a file
 *      is reachable by direct URL even when docs.json never links it;
 *   6. no two publishable routes serve identical content, and quickstart has
 *      exactly one public route.
 *
 * A separate group covers outbound link integrity: every in-app link in a
 * publishable page must resolve to a publishable route, and no publishable
 * page may link into `_archive/` or `internal-docs/`. Publication without this
 * check proves a page ships, not that its Related links go anywhere.
 *
 * .mintignore is parsed with gitignore semantics (last match wins, `!`
 * re-includes, a trailing slash matches a directory). Inclusion rules under
 * architecture/ and platform/ must name a file that exists AND is reachable
 * from docs.json: a stale rule fails instead of hiding a missing page, and an
 * orphaned rule fails instead of publishing a page the sidebar does not
 * describe.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const APP_ROOT = fileURLToPath(new URL("..", import.meta.url));
const DOCS_JSON = join(APP_ROOT, "docs.json");
const MINTIGNORE = join(APP_ROOT, ".mintignore");
const PAGE_EXTENSIONS = [".mdx", ".md"] as const;

/**
 * Trees that are retained on disk for reference and must never publish. The
 * publisher serves any page .mintignore does not exclude at that page's own
 * path, so a publishable file here is reachable by direct URL even when
 * docs.json never links it.
 */
const NON_PUBLISHABLE_ROOTS = ["_archive", "internal-docs"] as const;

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

/**
 * A single line of .mintignore. The publisher uses gitignore semantics: the last
 * matching rule wins, `!` re-includes, and a trailing slash matches a directory.
 */
interface IgnoreRule {
  /** Original line, so failures quote the policy rather than an internal id. */
  source: string;
  /** Path portion without `!`, a leading slash, or a trailing slash. */
  path: string;
  negated: boolean;
  directoryOnly: boolean;
  regex: RegExp;
}

function globToRegExp(pattern: string, hasSlash: boolean): RegExp {
  let body = "";
  for (let index = 0; index < pattern.length; index += 1) {
    const character = pattern[index];
    if (character === "*") {
      if (pattern[index + 1] === "*") {
        index += 1;
        // `**/` matches zero or more directories; a trailing `**` matches anything.
        if (pattern[index + 1] === "/") {
          index += 1;
          body += "(?:.*/)?";
        } else {
          body += ".*";
        }
      } else {
        body += "[^/]*";
      }
      continue;
    }
    if (character === "?") {
      body += "[^/]";
      continue;
    }
    body += character.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  // A pattern without a slash matches a basename at any depth.
  return new RegExp(`${hasSlash ? "^" : "(?:^|/)"}${body}$`);
}

function readIgnoreRules(): IgnoreRule[] {
  const source = readFileSync(MINTIGNORE, "utf8");
  const rules: IgnoreRule[] = [];

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) continue;

    const negated = line.startsWith("!");
    let pattern = negated ? line.slice(1) : line;
    if (pattern.startsWith("/")) pattern = pattern.slice(1);
    const directoryOnly = pattern.endsWith("/");
    if (directoryOnly) pattern = pattern.slice(0, -1);
    if (pattern === "") continue;

    rules.push({
      source: line,
      path: pattern,
      negated,
      directoryOnly,
      regex: globToRegExp(pattern, pattern.includes("/")),
    });
  }

  return rules;
}

const ignoreRules = readIgnoreRules();

function lastMatchingRule(target: string, isDirectory: boolean): IgnoreRule | null {
  let match: IgnoreRule | null = null;
  for (const rule of ignoreRules) {
    if (rule.directoryOnly && !isDirectory) continue;
    if (rule.regex.test(target)) match = rule;
  }
  return match;
}

/**
 * True when the publisher would ship this page. A file inside an excluded
 * directory stays excluded even if a later rule names the file: gitignore (and
 * Mintlify) cannot re-include a file whose parent directory is ignored.
 */
function isPublishable(file: string): boolean {
  const segments = file.split("/");
  for (let index = 1; index < segments.length; index += 1) {
    const directory = segments.slice(0, index).join("/");
    const rule = lastMatchingRule(directory, true);
    if (rule && !rule.negated) return false;
  }
  const rule = lastMatchingRule(file, false);
  return rule ? rule.negated : true;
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

describe("publication surface (.mintignore)", () => {
  it("parses a non-trivial ignore policy", () => {
    // Guards against a parser that silently sees no rules and therefore calls
    // every page publishable.
    expect(ignoreRules.length).toBeGreaterThan(20);
  });

  it("excludes build output, dependencies, and environment files", () => {
    const excluded = [
      "node_modules/pkg/page.mdx",
      "out/index.mdx",
      "out-public/index.mdx",
      "out-internal/index.mdx",
      ".next/server/page.mdx",
      ".turbo/cache/page.mdx",
      "pnpm-lock.yaml",
      ".env.local",
      "components/Button.tsx",
      "lib/helper.ts",
      // A legacy architecture page that navigation does not reference stays
      // unpublished until it is deliberately whitelisted.
      "architecture/CURRENT_STATE_REPORT.mdx",
      "platform/01-platform-architecture.mdx",
      // Archived and internal-only sources are kept on disk but never publish.
      "_archive/quickstart.mdx",
      "_archive/architecture/model.mdx",
      "internal-docs/product/product-definition.mdx",
    ];
    const published = ["product/overview.mdx", "quickstart.mdx", "architecture/GLOSSARY.mdx"];

    const wronglyPublished = excluded.filter(isPublishable);
    const wronglyExcluded = published.filter((file) => !isPublishable(file));

    const report = [
      `${wronglyPublished.length} excluded paths are treated as publishable; ${wronglyExcluded.length} publishable pages are treated as excluded.`,
      "",
      ...wronglyPublished.map((file) => `  published but should be ignored: ${file}`),
      ...wronglyExcluded.map((file) => `  ignored but should be published: ${file}`),
    ].join("\n");

    expect(wronglyPublished.length + wronglyExcluded.length, report).toBe(0);
  });

  it("every navigation entry resolves to a publishable file", () => {
    // Resolution and publication are separate facts. A page can exist on disk
    // and still never ship because .mintignore drops it — the stale
    // architecture/INTEGRATEWISE_* whitelist was exactly that failure.
    const unpublished = resolvedEntries.flatMap((entry) => {
      if (entry.file === null) {
        return [{ ...entry, reason: "does not resolve to a page file" }];
      }
      if (!isPublishable(entry.file)) {
        return [{ ...entry, reason: `excluded by .mintignore (${entry.file})` }];
      }
      return [];
    });

    const report = [
      `${unpublished.length} of ${navigation.entries.length} navigation entries are not publishable.`,
      "",
      ...unpublished.map(({ slug, trail, reason }) => `  - ${slug}    [${trail}]    ${reason}`),
    ].join("\n");

    expect(unpublished.length, report).toBe(0);
  });

  it("every architecture/platform inclusion rule names an existing page", () => {
    // An inclusion for a file that does not exist is dead policy: it hides the
    // fact that the page it was meant to publish is absent.
    const scopedInclusions = ignoreRules.filter(
      (rule) =>
        rule.negated &&
        /\.(mdx|md)$/i.test(rule.path) &&
        (rule.path.startsWith("architecture/") || rule.path.startsWith("platform/")),
    );
    const stale = scopedInclusions.filter((rule) => !existsSync(join(APP_ROOT, rule.path)));

    const report = [
      `${stale.length} .mintignore inclusion rules name a file that does not exist.`,
      "",
      ...stale.map((rule) => `  ${rule.source}    missing: apps/docs/${rule.path}`),
    ].join("\n");

    expect(stale.length, report).toBe(0);
  });

  it("every architecture/platform inclusion rule is referenced by navigation", () => {
    // The inverse of the check above: a whitelist entry that no navigation
    // entry reaches publishes an orphan page. Keep the policy and the sidebar
    // describing the same surface.
    const scopedInclusions = ignoreRules.filter(
      (rule) =>
        rule.negated &&
        /\.(mdx|md)$/i.test(rule.path) &&
        (rule.path.startsWith("architecture/") || rule.path.startsWith("platform/")),
    );
    const routes = new Set(navigation.entries.map((entry) => navRoute(entry.slug)));
    const orphaned = scopedInclusions.filter((rule) => !routes.has(toRoute(rule.path)));

    const report = [
      `${orphaned.length} .mintignore inclusion rules are not reachable from docs.json.`,
      "",
      ...orphaned.map((rule) => `  ${rule.source}    route: ${toRoute(rule.path)}`),
    ].join("\n");

    expect(orphaned.length, report).toBe(0);
  });
});

describe("archive and internal-only publication boundary", () => {
  const nonPublishableFiles = pageFiles.filter((file) =>
    NON_PUBLISHABLE_ROOTS.some((root) => file.startsWith(`${root}/`)),
  );
  const leaked = nonPublishableFiles.filter(isPublishable);

  it("scans the archived and internal-only trees", () => {
    // Guards against a vacuous pass. If these trees stop being walked, the
    // leak assertions below would succeed while guarding nothing.
    const emptyRoots = NON_PUBLISHABLE_ROOTS.filter(
      (root) => !pageFiles.some((file) => file.startsWith(`${root}/`)),
    );
    const report = [
      `${emptyRoots.length} archived/internal-only roots contain no page sources.`,
      "",
      ...emptyRoots.map((root) => `  apps/docs/${root}/`),
    ].join("\n");

    expect(emptyRoots.length, report).toBe(0);
    expect(nonPublishableFiles.length).toBeGreaterThan(100);
  });

  it("keeps archived and internal-only documents off the direct-URL surface", () => {
    // A page does not need a navigation entry to be public: the publisher
    // serves every un-ignored file at its own path. The archived quickstart is
    // the concrete case — it would answer /_archive/quickstart even though the
    // sidebar never links it.
    const report = [
      `${leaked.length} of ${nonPublishableFiles.length} archived/internal-only documents are publishable.`,
      "A publishable file is reachable by direct URL; exclude the tree in .mintignore instead of relying on navigation.",
      "",
      ...leaked.slice(0, 50).map((file) => `  apps/docs/${file}`),
      ...(leaked.length > 50 ? [`  ...and ${leaked.length - 50} more`] : []),
    ].join("\n");

    expect(leaked.length, report).toBe(0);
  });

  it("publishes exactly one quickstart route and preserves the archived source", () => {
    const archivedSource = "_archive/quickstart.mdx";
    expect(
      existsSync(join(APP_ROOT, archivedSource)),
      `${archivedSource} must stay on disk; archiving is a publication decision, not a deletion`,
    ).toBe(true);

    const quickstartSources = pageFiles.filter((file) => toRoute(file).toLowerCase().endsWith("/quickstart"));
    const published = quickstartSources.filter(isPublishable);
    const navigated = navigation.entries.filter((entry) => navRoute(entry.slug) === "/quickstart");

    const report = [
      `Expected exactly one publishable quickstart route (quickstart.mdx) and one navigation entry.`,
      `Publishable: ${published.map((file) => `apps/docs/${file}`).join(", ") || "(none)"}`,
      `Navigation: ${navigated.map((entry) => entry.slug).join(", ") || "(none)"}`,
      "",
      ...quickstartSources.map(
        (file) => `  apps/docs/${file}    publishable: ${isPublishable(file) ? "yes" : "no"}`,
      ),
    ].join("\n");

    expect(published, report).toEqual(["quickstart.mdx"]);
    expect(navigated.length, report).toBe(1);
  });

  it("no two publishable routes serve identical content", () => {
    // Two pages with the same body at different paths are two public routes for
    // the same document. That is how an archive copy silently competes with a
    // restored page even when both paths technically resolve. Frontmatter and
    // formatting differences do not make two copies distinct.
    const published = pageFiles.filter(isPublishable);
    const fingerprint = (source: string): string => {
      const body = source.replace(/^\s*---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/, "");
      return createHash("sha256").update(body.replace(/\s+/g, " ").trim()).digest("hex");
    };

    const byContent = new Map<string, string[]>();
    for (const file of published) {
      const digest = fingerprint(readFileSync(join(APP_ROOT, file), "utf8"));
      const bucket = byContent.get(digest);
      if (bucket) bucket.push(file);
      else byContent.set(digest, [file]);
    }
    const duplicates = [...byContent.values()].filter((group) => group.length > 1);

    const report = [
      `${duplicates.length} content groups are served by more than one publishable route.`,
      "",
      ...duplicates.map((group) => `  ${group.map((file) => `apps/docs/${file}`).join("\n      ")}`),
    ].join("\n");

    expect(duplicates.length, report).toBe(0);
  });
});

/**
 * Outbound link integrity for publishable pages.
 *
 * The publication tests above prove which pages may ship. These tests prove
 * that the pages which do ship only send readers to routes that also ship.
 * A page can be perfectly publishable and still be a dead end; without this
 * layer the navigation gate is green while every related link is a 404.
 *
 * Scope: every publishable `.md`/`.mdx` source, using the same `isPublishable`
 * definition as the publication boundary above. Links inside `_archive/` or
 * `internal-docs/` are not scanned because those trees are not published.
 *
 * Link syntax covered:
 *   - Markdown inline links: `[label](/target)` (images are excluded)
 *   - MDX/HTML `href="..."` and `href={'...'}` attributes on Cards and anchors
 * External URLs, protocol-relative URLs, `mailto:`, `tel:`, JSX expressions,
 * and empty targets are not app routes and are skipped.
 *
 * Relative links are resolved from the source page's own route directory, so
 * `./child` in `solutions/sales.mdx` means `/solutions/child`. A trailing `/`
 * is equivalent to the route without it. Links that carry a `.md`/`.mdx`
 * suffix are intentionally NOT rewritten to a clean route: the suffix is not
 * served by the docs publisher, so it must fail and be corrected at the source.
 *
 * Fragments: the page part must resolve to a publishable route. Fragment
 * identity is owned by the renderer's heading-slug generation (duplicate
 * headings, explicit ids, component-generated anchors), which this test does
 * not reproduce; fragment verification is therefore out of scope. No
 * publishable page currently uses a fragment link, so this is a forward guard
 * rather than a claim that anchors have been audited.
 */
interface InternalLink {
  /** Source page, relative to apps/docs. */
  file: string;
  /** 1-based line in the source page. */
  line: number;
  /** Which syntax produced the link. */
  kind: "markdown" | "href";
  /** Target exactly as written. */
  target: string;
  /** Normalised app route (the source page for anchor-only links). */
  route: string | null;
  /** Fragment without `#`, or null. */
  fragment: string | null;
}

/**
 * Resolve an in-app link target to the route it addresses.
 *
 * Returns null for targets that are not in-app links: external schemes,
 * protocol-relative URLs, JSX expressions, and empty strings. Anchor-only
 * targets resolve to the source page (fragments are recorded, not checked).
 */
function resolveInternalTarget(sourceFile: string, target: string): { route: string | null; fragment: string | null } | null {
  const trimmed = target.trim();
  if (trimmed === "") return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) return null;
  if (trimmed.includes("{") || trimmed.includes("}")) return null;

  const queryIndex = trimmed.indexOf("?");
  const beforeQuery = queryIndex === -1 ? trimmed : trimmed.slice(0, queryIndex);
  const hashIndex = beforeQuery.indexOf("#");
  const rawPath = hashIndex === -1 ? beforeQuery : beforeQuery.slice(0, hashIndex);
  const rawFragment = hashIndex === -1 ? null : beforeQuery.slice(hashIndex + 1);

  let fragment: string | null = null;
  if (rawFragment !== null) {
    try {
      fragment = decodeURIComponent(rawFragment) || null;
    } catch {
      fragment = rawFragment || null;
    }
  }

  if (rawPath === "") {
    return { route: toRoute(sourceFile), fragment };
  }

  let decodedPath = rawPath;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    // Keep the literal path so a malformed escape fails the route lookup
    // instead of throwing outside the assertion's report.
  }

  const resolved = decodedPath.startsWith("/")
    ? posix.normalize(decodedPath)
    : posix.normalize(posix.join(posix.dirname(toRoute(sourceFile)), decodedPath));
  const route = resolved.replace(/\/+$/, "") || "/";

  return { route, fragment };
}

const MARKDOWN_LINK = /(?<!!)\[([^\]\n]*)\]\(\s*([^\s)\n]+)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
const HREF_ATTRIBUTE = /href\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*"([^"]*)"\s*\}|\{\s*'([^']*)'\s*\})/g;

function collectInternalLinks(): InternalLink[] {
  const links: InternalLink[] = [];

  for (const file of pageFiles.filter(isPublishable)) {
    const source = readFileSync(join(APP_ROOT, file), "utf8");
    const lines = source.split(/\r?\n/);

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];

      for (const match of line.matchAll(MARKDOWN_LINK)) {
        const target = match[2];
        const resolved = resolveInternalTarget(file, target);
        if (resolved === null) continue;
        links.push({ file, line: index + 1, kind: "markdown", target, ...resolved });
      }

      for (const match of line.matchAll(HREF_ATTRIBUTE)) {
        const target = match[1] ?? match[2] ?? match[3] ?? match[4];
        if (target === undefined) continue;
        const resolved = resolveInternalTarget(file, target);
        if (resolved === null) continue;
        links.push({ file, line: index + 1, kind: "href", target, ...resolved });
      }
    }
  }

  return links;
}

const publishableFiles = pageFiles.filter(isPublishable);
const publishableRoutes = new Map(publishableFiles.map((file) => [toRoute(file), file]));
const internalLinks = collectInternalLinks();

function isUnderNonPublishableRoot(route: string): boolean {
  return NON_PUBLISHABLE_ROOTS.some(
    (root) => route === `/${root}` || route.startsWith(`/${root}/`),
  );
}

function describeBrokenLink(link: InternalLink): string {
  const route = link.route ?? "(anchor-only)";
  const reason = isUnderNonPublishableRoot(route)
    ? `points into the non-publishable ${route.split("/")[1]}/ tree`
    : "no publishable page serves this route";
  return `  apps/docs/${link.file}:${link.line}  ${link.kind} -> ${link.target}  (${route}; ${reason})`;
}

describe("internal target resolution", () => {
  it("resolves absolute, relative, and fragment targets from the source route", () => {
    expect(resolveInternalTarget("solutions/sales.mdx", "/product/overview")).toEqual({
      route: "/product/overview",
      fragment: null,
    });
    expect(resolveInternalTarget("solutions/sales.mdx", "./customer-support")).toEqual({
      route: "/solutions/customer-support",
      fragment: null,
    });
    expect(resolveInternalTarget("solutions/sales.mdx", "../product/twin")).toEqual({
      route: "/product/twin",
      fragment: null,
    });
    expect(resolveInternalTarget("solutions/sales.mdx", "#related")).toEqual({
      route: "/solutions/sales",
      fragment: "related",
    });
    expect(resolveInternalTarget("solutions/sales.mdx", "https://example.com/page")).toBeNull();
    expect(resolveInternalTarget("solutions/sales.mdx", "mailto:hello@example.com")).toBeNull();
    expect(resolveInternalTarget("solutions/sales.mdx", "{dynamicHref}")).toBeNull();
  });
});

describe("outbound link integrity", () => {
  it("scans a non-trivial publishable surface and link set", () => {
    // Anti-vacuous: if the walker, the publication predicate, or the link
    // extractor stops seeing content, the assertions below would pass while
    // checking nothing. Fail here instead.
    expect(publishableFiles.length).toBeGreaterThan(100);
    expect(publishableRoutes.size).toBeGreaterThan(100);
    expect(internalLinks.length).toBeGreaterThan(200);
    expect(internalLinks.filter((link) => link.kind === "markdown").length).toBeGreaterThan(100);
    expect(internalLinks.filter((link) => link.kind === "href").length).toBeGreaterThan(20);
  });

  it("every internal link resolves to a publishable route", () => {
    const broken = internalLinks.filter(
      (link) => link.route !== null && !publishableRoutes.has(link.route),
    );

    const report = [
      `${broken.length} of ${internalLinks.length} internal links in publishable pages do not resolve to a publishable route.`,
      "A link target must be a route served by a page that is not excluded by .mintignore.",
      "Fix the target, or remove the hyperlink and keep the explanatory text.",
      "",
      ...broken.slice(0, 50).map(describeBrokenLink),
      ...(broken.length > 50 ? [`  ...and ${broken.length - 50} more`] : []),
    ].join("\n");

    expect(broken.length, report).toBe(0);
  });

  it("no publishable page links into _archive/ or internal-docs/", () => {
    const forbidden = internalLinks.filter(
      (link) => link.route !== null && isUnderNonPublishableRoot(link.route),
    );

    const report = [
      `${forbidden.length} internal links in publishable pages point into a non-publishable tree.`,
      "Those trees are retained for reference but are excluded by .mintignore, so these URLs 404 publicly.",
      "",
      ...forbidden.slice(0, 50).map(describeBrokenLink),
      ...(forbidden.length > 50 ? [`  ...and ${forbidden.length - 50} more`] : []),
    ].join("\n");

    expect(forbidden.length, report).toBe(0);
  });

  it("resolves the page half of every fragment link (fragments out of scope)", () => {
    // Page resolution is cheap and exact; heading-slug generation is not
    // reproduced here. A fragment link still has to point at a shipped page.
    // Prove the page-half path on a real page even though no source currently
    // uses a fragment link.
    const synthetic = resolveInternalTarget("architecture/GLOSSARY.mdx", "#spineworkspace--technical-glossary");
    const syntheticRoute = synthetic?.route ?? null;
    expect(syntheticRoute).not.toBeNull();
    expect(syntheticRoute === null ? false : publishableRoutes.has(syntheticRoute)).toBe(true);

    const fragmentLinks = internalLinks.filter((link) => link.fragment !== null);
    const broken = fragmentLinks.filter(
      (link) => link.route !== null && !publishableRoutes.has(link.route),
    );

    const report = [
      `${broken.length} of ${fragmentLinks.length} fragment links do not resolve to a publishable page.`,
      "",
      ...broken.map(describeBrokenLink),
    ].join("\n");

    expect(broken.length, report).toBe(0);
  });
});
