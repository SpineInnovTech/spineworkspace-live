import { bearerFromRequestHeaders } from "@/lib/session";
import type { GatewayFetcher } from "@/lib/server/gateway-transport";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export type GoalsContextPayload = {
  tenant_id: string;
  operating_profile_ref: Record<string, unknown> | null;
  evaluations: Record<string, unknown>[];
  coverage_note?: string;
};

export type FetchGoalsContextInput = {
  authorization?: string | null;
  accountId?: string;
  gatewayFetcher?: GatewayFetcher;
};

export type FetchGoalsContextResult =
  | { status: "ok"; body: GoalsContextPayload }
  | { status: "denied"; httpStatus: 401 | 403 }
  | { status: "error" };

function gatewayOrigin(): string {
  return (
    configuredGatewayOrigin() ??
    (process.env.IW_GATEWAY_URL ||
      process.env.GATEWAY_URL ||
      process.env.NEXT_PUBLIC_IW_API_URL ||
      "http://127.0.0.1:8786")
  );
}

export function authorizationFromRequestHeaders(headers: Headers): string | undefined {
  return bearerFromRequestHeaders(headers) ?? undefined;
}

export async function fetchGoalsContext(
  input: FetchGoalsContextInput
): Promise<FetchGoalsContextResult> {
  const fetcher = input.gatewayFetcher ?? (await resolveGatewayFetcher());
  const qs = input.accountId ? `?account_id=${encodeURIComponent(input.accountId)}` : "";
  const url = `${gatewayOrigin()}/api/v1/spine/goals/context${qs}`;
  const res = await fetcher(url, {
    method: "GET",
    headers: {
      ...(input.authorization ? { authorization: input.authorization } : {}),
      accept: "application/json",
    },
  });

  if (res.status === 401 || res.status === 403) {
    return { status: "denied", httpStatus: res.status as 401 | 403 };
  }
  if (!res.ok) {
    return { status: "error" };
  }

  const body = (await res.json()) as GoalsContextPayload;
  return { status: "ok", body };
}
