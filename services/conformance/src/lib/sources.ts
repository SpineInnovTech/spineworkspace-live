/**
 * Locates the sibling repositories the static invariants inspect.
 * Paths are overridable so this runs the same in CI and on a laptop.
 *
 * The default derives siblings from THIS repository's own location
 * (services/conformance → repo root → checkout dir) — never from the user
 * homedir, so a machine's layout can't silently become a test assumption.
 * Siblings absent from the checkout simply read as not-present.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// services/conformance → repo root → the checkout directory that holds
// sibling repos. Same result as ~/Github on a standard layout, honest
// absence elsewhere — the machine's homedir is never an input.
const REPO_ROOT = resolve(new URL("../../../..", import.meta.url).pathname);
const GH = process.env.IW_REPO_ROOT ?? join(REPO_ROOT, "..");

export const REPOS = {
  agentPlatform: process.env.IW_AGENT_PLATFORM ?? join(GH, "spineworkspace-agent-platform"),
  modelFabric: process.env.IW_MODEL_FABRIC ?? join(GH, "spineworkspace-model-fabric"),
} as const;

export const FILES = {
  router: join(REPOS.agentPlatform, "monorepo-patches/services/twin-local/src/router.ts"),
  catalog: join(REPOS.agentPlatform, "monorepo-patches/services/twin-local/src/catalog.ts"),
  routingToml: join(REPOS.modelFabric, "model-routing.toml"),
} as const;

export function readIfPresent(path: string): string | null {
  return existsSync(path) ? readFileSync(resolve(path), "utf-8") : null;
}

/** Strip line and block comments so grep-style assertions don't match prose. */
export function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}
