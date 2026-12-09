import crypto from "crypto";
import type { Request } from "express";

export type OperationalStateKind =
  | "ok"
  | "zero"
  | "unbound"
  | "denied"
  | "unavailable";

export const CORRELATION_HEADER = "x-correlation-id";
const CORRELATION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;

export function resolveGatewayBase(): string | null {
  const candidates = [
    process.env.IW_GATEWAY_URL,
    process.env.GATEWAY_URL,
    process.env.NEXT_PUBLIC_GATEWAY_URL,
    process.env.NEXT_PUBLIC_IW_API_URL,
  ];
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed && /^https?:\/\//i.test(trimmed)) {
      return trimmed.replace(/\/+$/, "");
    }
  }
  return null;
}

export function correlationIdFor(req: Request): string {
  const offered = req.header(CORRELATION_HEADER)?.trim() ?? "";
  return CORRELATION_PATTERN.test(offered) ? offered : crypto.randomUUID();
}

export interface GatewayCallResult {
  ok: boolean;
  status: number | null;
  latencyMs: number;
  body: unknown;
  error?: string;
}

export async function callGateway(options: {
  baseUrl: string;
  path: string;
  method?: "GET" | "POST";
  correlationId: string;
  gatewayAuthHeader?: string | null;
  tenantId?: string | null;
  workspaceId?: string | null;
  body?: unknown;
  timeoutMs?: number;
}): Promise<GatewayCallResult> {
  const start = Date.now();
  const headers: Record<string, string> = {
    accept: "application/json",
    [CORRELATION_HEADER]: options.correlationId,
  };
  if (options.gatewayAuthHeader) {
    headers["authorization"] = options.gatewayAuthHeader;
  }
  if (options.tenantId) {
    headers["x-tenant-id"] = options.tenantId;
  }
  if (options.workspaceId) {
    headers["x-expected-workspace-id"] = options.workspaceId;
  }
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }

  try {
    const response = await fetch(`${options.baseUrl}${options.path}`, {
      method: options.method ?? "GET",
      headers,
      ...(options.body !== undefined
        ? { body: JSON.stringify(options.body) }
        : {}),
      redirect: "manual",
      signal: AbortSignal.timeout(options.timeoutMs ?? 8000),
    });
    const latencyMs = Date.now() - start;
    let parsed: unknown = null;
    try {
      const text = await response.text();
      if (text.trim().length > 0) {
        parsed = JSON.parse(text);
      }
    } catch {
      parsed = null;
    }
    return {
      ok: response.ok,
      status: response.status,
      latencyMs,
      body: parsed,
    };
  } catch (err) {
    return {
      ok: false,
      status: null,
      latencyMs: Date.now() - start,
      body: null,
      error: err instanceof Error ? err.message : "gateway_unreachable",
    };
  }
}

export function classifyGatewayFailure(status: number | null): {
  state: OperationalStateKind;
  message: string;
} {
  if (status === 401) {
    return {
      state: "unbound",
      message:
        "Signed in, but this session is not yet paired with an active Gateway workspace grant.",
    };
  }
  if (status === 403) {
    return {
      state: "denied",
      message:
        "Your current workspace role does not permit viewing this Gateway surface.",
    };
  }
  if (status === 409) {
    return {
      state: "unbound",
      message: "Your active workspace scope changed. Refresh before continuing.",
    };
  }
  return {
    state: "unavailable",
    message:
      "The Spine Gateway could not be reached or did not return an authoritative payload.",
  };
}
