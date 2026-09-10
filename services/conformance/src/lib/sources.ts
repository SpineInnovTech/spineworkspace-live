/**
 * Locates the sibling repositories the static invariants inspect.
 * Paths are overridable so this runs the same in CI and on a laptop.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const GH = process.env.IW_REPO_ROOT ?? join(homedir(), "Github");

export const REPOS = {
  agentPlatform: process.env.IW_AGENT_PLATFORM ?? join(GH, "integratewise-agent-platform"),
  modelFabric: process.env.IW_MODEL_FABRIC ?? join(GH, "integratewise-model-fabric"),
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
