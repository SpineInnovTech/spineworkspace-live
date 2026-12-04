#!/usr/bin/env node
/**
 * stdio transport for the Hermes gateway (Claude Code, Claude desktop, Cowork).
 * One JSON-RPC message per line on stdin; one response per line on stdout.
 * Diagnostics go to stderr only, so stdout stays a clean protocol stream.
 */
import { createInterface } from "node:readline";
import { configProblems, handleRpc, loadConfig, SERVER_INFO } from "./core.mjs";

const config = loadConfig(process.env);
const ctx = { config, fetch: globalThis.fetch };

const problems = configProblems(config);
if (problems.length > 0) {
  process.stderr.write(`[${SERVER_INFO.name}] not configured: ${problems.join(" ")}\n`);
}

let pending = 0;
let inputClosed = false;

function write(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function maybeExit() {
  if (inputClosed && pending === 0) process.exit(0);
}

const rl = createInterface({ input: process.stdin, crlfDelay: Number.POSITIVE_INFINITY });

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let message;
  try {
    message = JSON.parse(trimmed);
  } catch {
    write({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: line is not valid JSON." } });
    return;
  }
  pending += 1;
  handleRpc(message, ctx)
    .then((response) => {
      if (response) write(response);
    })
    .catch((error) => {
      process.stderr.write(`[${SERVER_INFO.name}] internal error: ${error?.stack ?? error}\n`);
      if (message?.id !== undefined && message?.id !== null) {
        write({ jsonrpc: "2.0", id: message.id, error: { code: -32603, message: "Internal error in Hermes gateway." } });
      }
    })
    .finally(() => {
      pending -= 1;
      maybeExit();
    });
});

rl.on("close", () => {
  inputClosed = true;
  maybeExit();
});
