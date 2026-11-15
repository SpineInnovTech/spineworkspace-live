import {
  PersonalMemoryIdSchema,
  WorkspaceTwinAnswerSchema,
  WorkspaceTwinPlanSchema,
  WorkspaceTwinSignalsSchema,
  type WorkspaceTwinAnswer,
  type WorkspaceTwinPlan,
  type WorkspaceTwinSignals,
} from "@spineworkspace/contracts";
export type TwinScope = {
  tenantId: string;
  workspaceId: string;
  principalId: string;
};
export const TWIN_PROPOSAL_ID = /^tpl_[a-f0-9]{64}$/;
export type TwinOperation = "ask" | "assign" | "signals" | `plans/${string}`;
export type TwinInput =
  | { query: string; entity_id?: string; personal_memory_id?: string }
  | {
      objective: string;
      request_key: string;
      context?: { focus: { entityId: string } };
    };
const text = (value: unknown, max: number) =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  value.length <= max &&
  !value.includes(String.fromCharCode(0));
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
/** Browser selection only. Identity and model credentials never enter this shape. */
export function parseTwinInput(operation: TwinOperation, value: unknown): TwinInput | null {
  if (!record(value)) return null;
  if (
    operation === "ask" &&
    Object.keys(value).every((key) => ["query", "entity_id", "personal_memory_id"].includes(key)) &&
    text(value.query, 8000) &&
    (value.entity_id === undefined || text(value.entity_id, 240)) &&
    (value.personal_memory_id === undefined ||
      (PersonalMemoryIdSchema.safeParse(value.personal_memory_id).success &&
        value.entity_id === undefined))
  )
    return {
      query: String(value.query).trim(),
      ...(typeof value.entity_id === "string" ? { entity_id: value.entity_id } : {}),
      ...(typeof value.personal_memory_id === "string"
        ? { personal_memory_id: value.personal_memory_id }
        : {}),
    };
  if (
    operation !== "assign" ||
    Object.keys(value).some((key) => !["objective", "request_key", "context"].includes(key)) ||
    !text(value.objective, 8000) ||
    typeof value.request_key !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value.request_key)
  )
    return null;
  let entityId: string | undefined;
  if (value.context !== undefined) {
    if (
      !record(value.context) ||
      Object.keys(value.context).join() !== "focus" ||
      !record(value.context.focus) ||
      Object.keys(value.context.focus).join() !== "entityId" ||
      !text(value.context.focus.entityId, 240)
    )
      return null;
    entityId = String(value.context.focus.entityId);
  }
  return {
    objective: String(value.objective).trim(),
    request_key: value.request_key,
    ...(entityId ? { context: { focus: { entityId } } } : {}),
  };
}
export function parseTwinOutput(
  operation: "ask",
  value: unknown,
  scope: TwinScope
): WorkspaceTwinAnswer | null;
export function parseTwinOutput(
  operation: "signals",
  value: unknown,
  scope: TwinScope
): WorkspaceTwinSignals | null;
export function parseTwinOutput(
  operation: "assign" | `plans/${string}`,
  value: unknown,
  scope: TwinScope
): WorkspaceTwinPlan | null;
export function parseTwinOutput(
  operation: TwinOperation,
  value: unknown,
  scope: TwinScope
): WorkspaceTwinAnswer | WorkspaceTwinSignals | WorkspaceTwinPlan | null;
export function parseTwinOutput(operation: TwinOperation, value: unknown, scope: TwinScope) {
  const schema =
    operation === "ask"
      ? WorkspaceTwinAnswerSchema
      : operation === "signals"
        ? WorkspaceTwinSignalsSchema
        : WorkspaceTwinPlanSchema;
  const parsed = schema.safeParse(value);
  if (!parsed.success) return null;
  const actual = parsed.data.scope;
  if (
    actual.tenantId !== scope.tenantId ||
    actual.workspaceId !== scope.workspaceId ||
    actual.principalId !== scope.principalId
  )
    return null;
  if (
    operation.startsWith("plans/") &&
    (!("planId" in parsed.data) || parsed.data.planId !== operation.slice(6))
  )
    return null;
  return parsed.data;
}
/** Same immutable request identity as the retained owner; not an authority claim. */
export async function twinProposalId(scope: TwinScope, key: string) {
  const bytes = new TextEncoder().encode(
    JSON.stringify([scope.tenantId, scope.workspaceId, scope.principalId, key])
  );
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (value) =>
    value.toString(16).padStart(2, "0")
  ).join("");
  return `tpl_${hash}`;
}
