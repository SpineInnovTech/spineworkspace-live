/**
 * Browser client for the four canonical Workbench controls.
 *
 * It deliberately sends no tenant, user, provider, endpoint, or mutable plan
 * payload. Gateway derives identity; the Continuity Bridge resolves the active
 * context and maps the control to its governed semantic operation.
 */

import { apiFetch } from "@/lib/api-client";

export type CanonicalTwinControlAction =
  | "STORE_IN_SPINE"
  | "ASK_YOUR_TWIN"
  | "ASSIGN_YOUR_TWIN"
  | "APPROVE_TWINS_ACTION";

export type CanonicalTwinControlSubmission = {
  action: CanonicalTwinControlAction;
  message?: string;
  observationKind?: "fact" | "decision" | "commitment" | "evidence" | "outcome";
  executionPlanRef?: string;
  proposalRef?: string;
};

export interface CanonicalTwinControlResponse {
  action: CanonicalTwinControlAction;
  status?: string;
  result?: {
    status?: string;
    message?: string;
    id?: string;
    [key: string]: unknown;
  };
}

function payloadFor(request: CanonicalTwinControlSubmission): Record<string, unknown> {
  switch (request.action) {
    case "STORE_IN_SPINE":
      return {
        action: request.action,
        message: request.message,
        observationKind: request.observationKind,
      };
    case "ASK_YOUR_TWIN":
    case "ASSIGN_YOUR_TWIN":
      return { action: request.action, message: request.message };
    case "APPROVE_TWINS_ACTION":
      return {
        action: request.action,
        executionPlanRef: request.executionPlanRef,
        proposalRef: request.proposalRef,
      };
  }
}

/** Submit a canonical control to the authenticated, governed bridge facade. */
export async function submitCanonicalTwinControl(
  request: CanonicalTwinControlSubmission
): Promise<CanonicalTwinControlResponse> {
  return apiFetch<CanonicalTwinControlResponse>(
    "/api/v1/continuity-bridge/actions",
    {
      method: "POST",
      body: payloadFor(request),
      timeout: 12_000,
    },
    "Canonical Twin control"
  );
}

