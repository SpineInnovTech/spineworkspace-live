import { requireValue, type GovernedTransport } from "../transport.js";
import type {
  TwinAskInput,
  TwinAskResponse,
  TwinFocus,
  TwinHandoffInput,
  TwinPlanInput,
  TwinPlanResponse,
  TwinProposalResponse,
} from "../workbench-types.js";

/**
 * Twin — the AI coworker inside every workbench. Twin observes, orients and
 * proposes; it never executes. Execution goes through `execution.prepare`
 * with a proposal, then explicit human approval when the Gateway requires it.
 */
export function createTwinApi(transport: GovernedTransport) {
  return {
    ask: (input: TwinAskInput) =>
      transport.request<TwinAskResponse>("/api/v1/cognitive/twin/ask", {
        method: "POST",
        body: {
          query: input.query,
          ...focusFields(input.focus),
          ...(input.accountId ? { account_id: input.accountId } : {}),
          ...(input.focus ? { context: { focus: input.focus } } : {}),
        },
      }),

    plan: (input: TwinPlanInput) =>
      transport.request<TwinPlanResponse>("/api/v1/cognitive/twin/assign", {
        method: "POST",
        body: {
          objective: input.objective,
          ...(input.focus ? { context: { focus: input.focus } } : {}),
        },
      }),

    signals: () =>
      transport.request<Record<string, unknown>>("/api/v1/cognitive/twin/signals", {
        method: "POST",
        body: {},
      }),

    /** An evidence-grounded proposal for one Work item. */
    propose: (workId: string) =>
      transport.request<TwinProposalResponse>("/api/v1/twin/propose", {
        method: "POST",
        body: { work_id: requireValue(workId, "workId") },
      }),

    /** Hand the current item to Twin's main stage in a domain workbench. */
    handoff: (input: TwinHandoffInput) =>
      transport.request<Record<string, unknown>>("/api/v1/twin/handoff", {
        method: "POST",
        body: { ...input },
      }),
  };
}

function focusFields(focus?: TwinFocus): Record<string, string> {
  if (!focus) return {};
  return {
    ...(focus.entityType ? { entity: focus.entityType } : {}),
    ...(focus.entityId ? { entity_id: focus.entityId } : {}),
  };
}
