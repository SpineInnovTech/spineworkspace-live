import { bearerFromRequestHeaders } from "@/lib/session";
import type { GatewayFetcher } from "@/lib/server/gateway-transport";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export type OperatingProfilePayload = {
  profile: Record<string, unknown> | null;
  tenant_id: string;
};

export type SaveOperatingProfileInput = {
  primary_category: "product" | "services";
  active_categories?: ("product" | "services")[];
  industry?: string;
  offering_label?: string;
  change_reason?: string;
};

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

export async function fetchOrganizationProfile(input: {
  authorization?: string | null;
  gatewayFetcher?: GatewayFetcher;
}): Promise<
  | { status: "ok"; body: OperatingProfilePayload }
  | { status: "denied"; httpStatus: 401 | 403 }
  | { status: "error" }
> {
  const fetcher = input.gatewayFetcher ?? (await resolveGatewayFetcher());
  const url = `${gatewayOrigin()}/api/v1/spine/organization/profile`;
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
  if (!res.ok) return { status: "error" };
  return { status: "ok", body: (await res.json()) as OperatingProfilePayload };
}

export async function saveOrganizationProfile(
  input: SaveOperatingProfileInput & {
    authorization?: string | null;
    gatewayFetcher?: GatewayFetcher;
  }
): Promise<
  | { status: "ok"; body: { profile_id: string; version: number } }
  | { status: "denied"; httpStatus: 401 | 403 }
  | { status: "error"; httpStatus?: number }
> {
  const fetcher = input.gatewayFetcher ?? (await resolveGatewayFetcher());
  const url = `${gatewayOrigin()}/api/v1/spine/organization/profile`;
  const { authorization, gatewayFetcher: _gf, ...body } = input;
  const res = await fetcher(url, {
    method: "POST",
    headers: {
      ...(authorization ? { authorization } : {}),
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  if (res.status === 401 || res.status === 403) {
    return { status: "denied", httpStatus: res.status as 401 | 403 };
  }
  if (!res.ok) return { status: "error", httpStatus: res.status };
  return { status: "ok", body: (await res.json()) as { profile_id: string; version: number } };
}
