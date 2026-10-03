/**
 * Browser client for the BFF capability routes.
 */

import type { PreparedIntent } from "./intent";

export interface PrepareResponse {
  success?: boolean;
  execution_plan?: { id: string };
  governance_decision?: { id: string; decision?: string };
  error?: string;
}

export interface ExecuteResponse {
  state?: string;
  execution_id?: string;
  complete?: boolean;
  reconciliation?: {
    id?: string;
    state?: string;
    matches?: unknown[];
    unexpected_effects?: unknown[];
  };
  provider_error?: { code?: string; message?: string };
  error?: string;
}

export async function prepareCapability(body: PreparedIntent): Promise<PrepareResponse> {
  const res = await fetch("/api/capability/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json() as Promise<PrepareResponse>;
}

export async function executeCapability(payload: {
  execution_plan_id: string;
  governance_decision_id: string;
  review_notes?: string;
}): Promise<ExecuteResponse> {
  const res = await fetch("/api/capability/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json() as Promise<ExecuteResponse>;
}
