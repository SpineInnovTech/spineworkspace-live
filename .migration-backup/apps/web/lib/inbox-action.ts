/** Canonical Inbox intents are optional projection data, never browser-derived authority. */
import type { PreparedIntent } from "./capability/intent";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Parse the raw top-level governance_prepare field; never infer an action from prose. */
export function parseInboxAction(value: unknown): PreparedIntent | null {
  if (
    !isPlainRecord(value) ||
    !isNonBlankString(value.capability_id) ||
    // A proposal's stable retry identity must survive item switching/remounts.
    !isNonBlankString(value.idempotency_key) ||
    !isPlainRecord(value.input) ||
    !Array.isArray(value.expected_effects) ||
    value.expected_effects.length === 0
  ) return null;

  const expectedEffects: PreparedIntent["expected_effects"] = [];
  for (const effect of value.expected_effects) {
    if (
      !isPlainRecord(effect) ||
      !isNonBlankString(effect.description) ||
      (effect.targetId !== undefined && typeof effect.targetId !== "string") ||
      (effect.assertions !== undefined && !isPlainRecord(effect.assertions))
    ) return null;
    expectedEffects.push({
      description: effect.description,
      ...(typeof effect.targetId === "string" ? { targetId: effect.targetId } : {}),
      ...(isPlainRecord(effect.assertions) ? { assertions: effect.assertions } : {}),
    });
  }

  const intent: PreparedIntent = {
    capability_id: value.capability_id,
    idempotency_key: value.idempotency_key,
    input: value.input,
    expected_effects: expectedEffects,
  };
  const optionalStringFields = [
    "connection_id", "preferred_provider", "work_id", "entity_id", "entity_type",
    "correlation_id",
  ] as const;
  for (const key of optionalStringFields) {
    const field = value[key];
    if (field === undefined) continue;
    if (typeof field !== "string") return null;
    intent[key] = field;
  }

  if (value.evidence !== undefined) {
    if (!Array.isArray(value.evidence)) return null;
    const evidence: NonNullable<PreparedIntent["evidence"]> = [];
    for (const entry of value.evidence) {
      if (
        !isPlainRecord(entry) ||
        !isNonBlankString(entry.id) ||
        !isNonBlankString(entry.kind) ||
        !isNonBlankString(entry.capturedAt) ||
        (entry.summary !== undefined && typeof entry.summary !== "string") ||
        (entry.uri !== undefined && typeof entry.uri !== "string")
      ) return null;
      evidence.push({
        id: entry.id,
        kind: entry.kind,
        capturedAt: entry.capturedAt,
        ...(typeof entry.summary === "string" ? { summary: entry.summary } : {}),
        ...(typeof entry.uri === "string" ? { uri: entry.uri } : {}),
      });
    }
    intent.evidence = evidence;
  }

  return intent;
}
