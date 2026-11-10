import { createHash } from "node:crypto";

import type { ConfigValidationIssue, ConfigVersion } from "./types";

/**
 * Pure rules for versioned configuration.
 *
 * These functions decide what a valid document is, how a document is hashed,
 * what changed between two documents, and whether a version may be activated.
 * They touch no storage, so the invariants that matter — "a draft can never be
 * activated", "a changed payload cannot be activated on an old approval" — are
 * testable without a database.
 */

const KNOWN_SECTIONS = new Set([
  "workspace",
  "capabilities",
  "connections",
  "context",
  "automations",
  "governance",
  "retention",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Deterministic JSON so the same document always hashes to the same value. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, entry]) => entry !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(",")}}`;
}

export function hashPayload(payload: unknown): string {
  return createHash("sha256").update(canonicalJson(payload)).digest("hex");
}

/**
 * Structural validation the Board can perform on its own. It does not claim
 * the runtime will accept the document — activation still requires a runtime
 * apply and an independent readback.
 */
export function validatePayload(payload: unknown): ConfigValidationIssue[] {
  const issues: ConfigValidationIssue[] = [];

  if (!isPlainObject(payload)) {
    return [{ path: "$", message: "Configuration must be a JSON object.", severity: "error" }];
  }

  for (const key of Object.keys(payload)) {
    if (!KNOWN_SECTIONS.has(key)) {
      issues.push({
        path: key,
        message: `Unknown configuration section "${key}".`,
        severity: "warning",
      });
    }
  }

  const workspace = payload.workspace;
  if (!isPlainObject(workspace)) {
    issues.push({ path: "workspace", message: "workspace is required.", severity: "error" });
  } else if (typeof workspace.name !== "string" || workspace.name.trim().length === 0) {
    issues.push({
      path: "workspace.name",
      message: "workspace.name must be a non-empty string.",
      severity: "error",
    });
  }

  for (const listKey of ["capabilities", "connections"] as const) {
    const value = payload[listKey];
    if (value === undefined) continue;
    if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) {
      issues.push({
        path: listKey,
        message: `${listKey} must be an array of strings.`,
        severity: "error",
      });
    }
  }

  const context = payload.context;
  if (context !== undefined) {
    if (!isPlainObject(context)) {
      issues.push({ path: "context", message: "context must be an object.", severity: "error" });
    } else if (context.sources !== undefined && !Array.isArray(context.sources)) {
      issues.push({
        path: "context.sources",
        message: "context.sources must be an array.",
        severity: "error",
      });
    }
  }

  return issues;
}

export function isValid(issues: ConfigValidationIssue[]): boolean {
  return issues.every((issue) => issue.severity !== "error");
}

export interface PayloadChange {
  path: string;
  before: string;
  after: string;
}

export function diffPayloads(
  before: Record<string, unknown>,
  after: Record<string, unknown>
): PayloadChange[] {
  const changes: PayloadChange[] = [];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of Array.from(keys).sort()) {
    const beforeValue = canonicalJson(before[key] ?? null);
    const afterValue = canonicalJson(after[key] ?? null);
    if (beforeValue !== afterValue) {
      changes.push({ path: key, before: beforeValue, after: afterValue });
    }
  }
  return changes;
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : [];
}

export function newEntries(before: unknown, after: unknown): string[] {
  const existing = new Set(asStrings(before));
  return asStrings(after).filter((entry) => !existing.has(entry));
}

/**
 * Why a version may not be activated. An empty array means activation is
 * allowed to be attempted — it does not mean activation will succeed, because
 * the runtime still has to confirm the apply.
 */
export function activationBlockers(version: ConfigVersion): string[] {
  const blockers: string[] = [];
  if (version.status === "draft") blockers.push("Version has not been validated.");
  if (version.status === "rejected") blockers.push("Version failed validation.");
  if (version.status === "superseded") blockers.push("Version has been superseded.");
  if (version.status === "active" || version.status === "observed") {
    blockers.push("Version is already active.");
  }
  if (hashPayload(version.payload) !== version.payloadHash) {
    blockers.push("Payload changed after validation; re-validate before activating.");
  }
  const workspace = version.payload.workspace;
  if (
    Object.keys(version.payload).length !== 1 ||
    !isPlainObject(workspace) ||
    Object.keys(workspace).length !== 1 ||
    typeof workspace.name !== "string" ||
    !workspace.name.trim() ||
    workspace.name.length > 200
  ) {
    blockers.push(
      "Only workspace.name (up to 200 characters) can be applied here. Other sections require their owning runtime controls."
    );
  }
  return blockers;
}
