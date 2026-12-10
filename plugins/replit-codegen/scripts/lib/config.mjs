/**
 * Project configuration for replit-codegen.
 *
 * The project says which Repls code generation may change and what the plugin
 * may do on Replit, in `.claude/replit-codegen.json` at the project root. A
 * user can add Repls on their own machine with the plugin option `repl_ids`
 * (comma-separated), which Claude Code exports as CLAUDE_PLUGIN_OPTION_REPL_IDS.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const CONFIG_PATH = join(".claude", "replit-codegen.json");
export const POLICIES = new Set(["allow", "ask", "deny"]);
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const DEFAULTS = Object.freeze({
  repls: [],
  publish: "ask",
  createApps: "ask",
  baseRef: "origin/main",
  branchPrefix: "replit/",
  protectedPaths: [],
  warnPaths: [],
});

function policy(value, fallback, field) {
  if (value === undefined || value === null || value === "") return fallback;
  const v = String(value).trim().toLowerCase();
  if (!POLICIES.has(v)) throw new Error(`${field} must be one of allow, ask, deny (got ${JSON.stringify(value)})`);
  return v;
}

function stringList(value, field) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((v) => typeof v !== "string")) {
    throw new Error(`${field} must be an array of strings`);
  }
  return value;
}

/** Validate and normalise a parsed config object. Throws with a readable message. */
export function normaliseConfig(raw = {}) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new Error("config must be a JSON object");
  const repls = (raw.repls ?? []).map((r, i) => {
    const entry = typeof r === "string" ? { replId: r } : r;
    if (!entry || typeof entry.replId !== "string" || !UUID.test(entry.replId)) {
      throw new Error(`repls[${i}].replId must be a Replit replId (a UUID)`);
    }
    return { replId: entry.replId.toLowerCase(), name: entry.name ?? entry.replId, url: entry.url };
  });
  return {
    repls,
    publish: policy(raw.publish, DEFAULTS.publish, "publish"),
    createApps: policy(raw.createApps, DEFAULTS.createApps, "createApps"),
    baseRef: typeof raw.baseRef === "string" && raw.baseRef ? raw.baseRef : DEFAULTS.baseRef,
    branchPrefix: typeof raw.branchPrefix === "string" ? raw.branchPrefix : DEFAULTS.branchPrefix,
    protectedPaths: stringList(raw.protectedPaths, "protectedPaths"),
    warnPaths: stringList(raw.warnPaths, "warnPaths"),
  };
}

/**
 * Load the effective config: the project file (if any) plus Repls the user
 * added through the plugin option. Returns { config, source, error }.
 * On a malformed file, `error` is set and `config` is the defaults, so callers
 * can fail toward asking the user rather than toward acting.
 */
export function loadConfig({ projectDir, env = process.env } = {}) {
  let raw = {};
  let source = "defaults";
  let error = null;
  const file = projectDir ? join(projectDir, CONFIG_PATH) : null;
  if (file && existsSync(file)) {
    try {
      raw = JSON.parse(readFileSync(file, "utf8"));
      source = file;
    } catch (e) {
      error = `${CONFIG_PATH}: ${e.message}`;
      raw = {};
    }
  }
  let config;
  try {
    config = normaliseConfig(raw);
  } catch (e) {
    error = `${CONFIG_PATH}: ${e.message}`;
    config = normaliseConfig({});
  }
  const extra = String(env.CLAUDE_PLUGIN_OPTION_REPL_IDS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => UUID.test(s));
  for (const replId of extra) {
    if (!config.repls.some((r) => r.replId === replId)) config.repls.push({ replId, name: `${replId} (plugin option)` });
  }
  return { config, source, error };
}

/** Turn a glob-ish pattern into a RegExp over repo-relative POSIX paths. */
export function patternToRegExp(pattern) {
  let p = pattern.replace(/^\.\//, "");
  const dirOnly = p.endsWith("/");
  if (dirOnly) p = p.slice(0, -1);
  const anchored = p.includes("/");
  let re = "";
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === "*" && p[i + 1] === "*") {
      re += ".*";
      i++;
      if (p[i + 1] === "/") i++;
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  const head = anchored ? "^" : "(^|/)";
  const tail = dirOnly ? "/" : "($|/)";
  return new RegExp(head + re + tail);
}

export function matchesAny(path, patterns) {
  return patterns.find((p) => patternToRegExp(p).test(path)) ?? null;
}
