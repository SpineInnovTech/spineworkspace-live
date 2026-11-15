/**
 * Source scanning over THIS repository.
 *
 * `lib/sources.ts` locates sibling repositories (agent-platform, model-fabric) for the
 * INV-* routing checks. The GATE-01…12 canon checks scan spineworkspace-live itself, so
 * they need their own walker: repo-relative paths, deterministic ordering, and the
 * option to exempt the one file a rule authorizes.
 *
 * Everything here is synchronous and allocation-cheap on purpose — the static suite
 * runs on every commit and must not become the reason nobody runs it.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

/** Repo root: this package sits at <root>/services/conformance/src/lib. */
export const REPO_ROOT = join(import.meta.dirname ?? __dirname, "..", "..", "..", "..");

/** Directories never worth walking: build output, dependencies, vendored trees. */
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".open-next",
  ".turbo",
  ".wrangler",
  "coverage",
  "out",
  ".venv",
  "__pycache__",
  ".mimosa",
]);

const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs)$/;

export interface Hit {
  /** Repo-relative path, POSIX separators, so failure messages are copy-pasteable. */
  file: string;
  line: number;
  text: string;
}

export interface ScanOptions {
  /**
   * Roots to walk, repo-relative. Defaults to the workspace source trees.
   * Narrow this whenever a rule is about one boundary — a scan that reads the whole
   * monorepo to assert something about `services/hermes` will eventually match prose
   * in an unrelated package and get muted rather than fixed.
   */
  roots?: readonly string[];
  /**
   * Repo-relative path prefixes exempt from the rule. Use for the single file a rule
   * authorizes (the Spine writer, say), never to silence an inconvenient match.
   */
  exclude?: readonly string[];
  /** Include test files. Off by default: tests assert violations deliberately. */
  includeTests?: boolean;
  /** Include type-declaration files. Off by default. */
  includeDeclarations?: boolean;
}

const DEFAULT_ROOTS = ["services", "packages", "apps"] as const;

/**
 * The conformance service is always exempt. It is validation-only code with no runtime
 * path, and it necessarily spells out every forbidden pattern in order to forbid it —
 * scanning it makes each rule match its own prohibition and report itself as a violation.
 */
const ALWAYS_EXCLUDED = ["services/conformance/"] as const;

function isTestPath(rel: string): boolean {
  return (
    /(^|\/)(__tests__|__mocks__|test|tests|fixtures|__fixtures__)\//.test(rel) ||
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(rel)
  );
}

/** Every source file under `roots`, repo-relative, sorted for stable output. */
export function sourceFiles(options: ScanOptions = {}): string[] {
  const roots = options.roots ?? DEFAULT_ROOTS;
  const found: string[] = [];

  const walk = (abs: string): void => {
    let entries: string[];
    try {
      entries = readdirSync(abs, { encoding: "utf-8" });
    } catch {
      return; // unreadable directory is not a conformance signal
    }
    for (const name of entries) {
      if (SKIP_DIRS.has(name)) continue;
      const child = join(abs, name);
      let s: ReturnType<typeof statSync>;
      try {
        s = statSync(child);
      } catch {
        continue;
      }
      if (s.isDirectory()) {
        walk(child);
        continue;
      }
      if (!SOURCE_EXT.test(name)) continue;
      const rel = relative(REPO_ROOT, child).split(sep).join("/");
      if (!options.includeDeclarations && rel.endsWith(".d.ts")) continue;
      if (!options.includeTests && isTestPath(rel)) continue;
      if (ALWAYS_EXCLUDED.some((p) => rel.startsWith(p))) continue;
      if (options.exclude?.some((p) => rel === p || rel.startsWith(p))) continue;
      found.push(rel);
    }
  };

  for (const root of roots) walk(join(REPO_ROOT, root));
  return found.sort();
}

/** Strip line and block comments so a rule matches code, not the prose describing it. */
export function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

/**
 * Every line under `roots` matching `pattern`, with comments stripped first.
 *
 * Returns hits rather than a boolean so a failing gate names the exact files to open.
 */
export function grepRepo(pattern: RegExp, options: ScanOptions = {}): Hit[] {
  const hits: Hit[] = [];
  for (const file of sourceFiles(options)) {
    let raw: string;
    try {
      raw = readFileSync(join(REPO_ROOT, file), "utf-8");
    } catch {
      continue;
    }
    if (!raw) continue;
    const lines = stripComments(raw).split("\n");
    for (let i = 0; i < lines.length; i++) {
      const re = new RegExp(pattern.source, pattern.flags.replace("g", ""));
      if (re.test(lines[i])) {
        hits.push({ file, line: i + 1, text: lines[i].trim().slice(0, 200) });
      }
    }
  }
  return hits;
}

/** Render hits for an assertion message: capped, one `path:line` per row. */
export function formatHits(hits: readonly Hit[], limit = 12): string {
  if (hits.length === 0) return "(none)";
  const shown = hits.slice(0, limit).map((h) => `    ${h.file}:${h.line}  ${h.text}`);
  const rest = hits.length - shown.length;
  return [...shown, ...(rest > 0 ? [`    …and ${rest} more`] : [])].join("\n");
}

/** Read a repo-relative file, or null when absent. Keeps checks skippable, not crashy. */
export function readRepoFile(relPath: string): string | null {
  try {
    return readFileSync(join(REPO_ROOT, relPath), "utf-8");
  } catch {
    return null;
  }
}

/** Whether a repo-relative path exists. */
export function repoPathExists(relPath: string): boolean {
  try {
    statSync(join(REPO_ROOT, relPath));
    return true;
  } catch {
    return false;
  }
}
