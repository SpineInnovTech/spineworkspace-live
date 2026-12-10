#!/usr/bin/env node
/**
 * PreToolUse guard for the Replit MCP tools, whichever server name they come
 * from (the claude.ai Replit connector, `claude mcp add replit ...`, or a
 * plugin-bundled server).
 *
 * - update_app_using_prompt and ask_question go only to the Repls the project
 *   lists in .claude/replit-codegen.json. Any other Repl is denied; with no
 *   list at all, the user is asked.
 * - publish_app follows the project's `publish` policy (default: ask).
 * - create_app_from_prompt and import-claude-design-from-url follow
 *   `createApps` (default: ask): each makes a new Repl and spends credits.
 * - Reads (search, list, read, status) and anything unknown pass through to
 *   the normal permission flow.
 *
 * Input (stdin): the PreToolUse event. Output (stdout): a permission decision
 * as JSON, or nothing when this guard has no opinion.
 */
import { pathToFileURL } from "node:url";

import { CONFIG_PATH, loadConfig } from "../scripts/lib/config.mjs";

export const AGENT_TOOLS = new Set(["update_app_using_prompt", "ask_question"]);
export const CREATE_TOOLS = new Set(["create_app_from_prompt", "import-claude-design-from-url"]);
export const PUBLISH_TOOLS = new Set(["publish_app"]);

/** Split `mcp__<server>__<tool>`; the server part may itself contain `__`-free underscores. */
export function parseToolName(name) {
  if (typeof name !== "string" || !name.startsWith("mcp__")) return null;
  const rest = name.slice(5);
  const cut = rest.lastIndexOf("__");
  if (cut <= 0) return null;
  return { server: rest.slice(0, cut), tool: rest.slice(cut + 2) };
}

export function isReplitServer(server) {
  return /replit/i.test(server ?? "");
}

function describe(repls) {
  return repls.map((r) => `${r.name} (${r.replId})`).join(", ");
}

/**
 * Decide for one PreToolUse event. Returns null (no opinion) or
 * { decision: "allow"|"ask"|"deny", reason }.
 */
export function decide(event, { config, error = null } = {}) {
  const parsed = parseToolName(event?.tool_name);
  if (!parsed || !isReplitServer(parsed.server)) return null;
  const { tool } = parsed;
  const input = event?.tool_input ?? {};
  const cfg = config ?? { repls: [], publish: "ask", createApps: "ask" };

  if (AGENT_TOOLS.has(tool)) {
    const replId = typeof input.replId === "string" ? input.replId.toLowerCase() : null;
    if (!replId) return null; // the tool itself rejects a call without a replId
    if (error) {
      return { decision: "ask", reason: `replit-codegen could not read its config (${error}). Confirm ${tool} on Repl ${replId}.` };
    }
    if (cfg.repls.length === 0) {
      return {
        decision: "ask",
        reason: `No Repl is set for code generation in this project (${CONFIG_PATH}). Confirm ${tool} on Repl ${replId}; it talks to that Repl's Agent and can spend Replit credits.`,
      };
    }
    if (cfg.repls.some((r) => r.replId === replId)) return null;
    return {
      decision: "deny",
      reason: `This project sends Replit Agent work only to ${describe(cfg.repls)} (${CONFIG_PATH}). Repl ${replId} is not on that list, so ${tool} is blocked. Reading its files with list_app_files and read_app_file still works. If the user wants this Repl used, they add it to ${CONFIG_PATH} or to the plugin option repl_ids.`,
    };
  }

  if (PUBLISH_TOOLS.has(tool)) {
    const policy = error ? "ask" : cfg.publish;
    if (policy === "allow") return { decision: "allow", reason: "publish allowed by project config" };
    if (policy === "deny") {
      return {
        decision: "deny",
        reason: `Publishing from Replit is off for this project (${CONFIG_PATH}: publish = deny). Production hosting is not Replit; Replit stays a development and preview environment. The user can still publish from Replit themselves.`,
      };
    }
    return { decision: "ask", reason: "publish_app puts this Repl's latest changes live at a public URL. Publish only if the user asked for it in this conversation." };
  }

  if (CREATE_TOOLS.has(tool)) {
    const policy = error ? "ask" : cfg.createApps;
    if (policy === "allow") return { decision: "allow", reason: "new Repls allowed by project config" };
    const why = `${tool} creates a new Repl and spends Replit credits.`;
    if (policy === "deny") {
      return { decision: "deny", reason: `${why} This project keeps code generation in ${describe(cfg.repls) || "its configured Repl"} (${CONFIG_PATH}: createApps = deny).` };
    }
    return { decision: "ask", reason: `${why} Confirm the user wants a new Repl rather than ${describe(cfg.repls) || "an existing one"}.` };
  }

  return null;
}

export function toHookOutput(result) {
  if (!result) return null;
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: result.decision,
      permissionDecisionReason: result.reason,
    },
  };
}

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  let event;
  try {
    event = JSON.parse(await readStdin());
  } catch {
    process.exit(0);
  }
  const projectDir = process.env.CLAUDE_PROJECT_DIR || event?.cwd;
  const loaded = loadConfig({ projectDir, env: process.env });
  const out = toHookOutput(decide(event, loaded));
  if (out) process.stdout.write(JSON.stringify(out));
  process.exit(0);
}
