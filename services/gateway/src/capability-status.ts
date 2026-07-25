import type { Env } from "./index";

export type CapabilityStatus = {
  configured: boolean;
  healthy: boolean;
  reason?: string;
};

export type CapabilityStatusResponse = {
  neon: CapabilityStatus;
  blob: CapabilityStatus;
  redis: CapabilityStatus;
  r2: CapabilityStatus;
  aiGateway: CapabilityStatus;
};

function status(configured: boolean, healthy: boolean, reason?: string): CapabilityStatus {
  return { configured, healthy, reason };
}

export async function handleCapabilityStatusRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const result: CapabilityStatusResponse = {
    neon: status(Boolean(env.DB), true),
    blob: status(false, false, "not_configured"),
    redis: status(false, false, "not_configured"),
    r2: status(false, false, "not_configured"),
    aiGateway: status(false, false, "not_configured"),
  };

  return Response.json(result, {
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}
