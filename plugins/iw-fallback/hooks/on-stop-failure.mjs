#!/usr/bin/env node
/**
 * StopFailure hook: when a turn stops because Claude's usage limit (or billing)
 * was hit, tell the user the exact command that continues this same session on
 * OpenRouter. Any other failure gets no message.
 *
 * Input (stdin): the StopFailure hook event, with session_id, cwd and error.
 * Output (stdout): {"systemMessage": "..."} or nothing.
 */
import { pathToFileURL } from "node:url";

export const LIMIT_ERRORS = new Set(["rate_limit", "billing_error"]);

function shellQuote(value) {
  return `'${String(value).replace(/'/g, "'\\''")}'`;
}

export function messageFor(event, pluginRoot) {
  if (!event || !LIMIT_ERRORS.has(event.error)) return null;
  const command = `${shellQuote(`${pluginRoot}/scripts/claude-on-openrouter`)} --resume ${shellQuote(event.session_id)}`;
  const where = event.cwd ? `cd ${shellQuote(event.cwd)} && ` : "";
  return [
    `Claude stopped (${event.error}). To continue this same session on OpenRouter, run in a terminal:`,
    `  ${where}${command}`,
    "It needs OPENROUTER_API_KEY. Model routing by default (openrouter/auto-code, or openrouter/free without credits); IW_MODEL=ask to choose, or /model in the session.",
  ].join("\n");
}

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  let event = null;
  try {
    event = JSON.parse(await readStdin());
  } catch {
    process.exit(0);
  }
  const message = messageFor(event, process.env.CLAUDE_PLUGIN_ROOT ?? "");
  if (message) process.stdout.write(JSON.stringify({ systemMessage: message }));
}
