import { headers } from "next/headers";
import { getAuthToken, gatewayFetch } from "@/lib/gateway/proxy";
import { resolveSessionPrincipal, type SessionPrincipal } from "@/lib/gateway/session-principal";
import {
  VERCEL_CONNECT_HOST,
  configuredConnectorBindings,
  connectSubjectFor,
  probeBinding,
  toHostReportConnector,
  type VercelConnectProbe,
} from "./vercel-connect-bridge";
import { scopesFor } from "./connect-marketplace";

export class VercelConnectAuthError extends Error {}

export async function requireConnectPrincipal(): Promise<SessionPrincipal> {
  const token = await getAuthToken().catch(() => "");
  if (!token) throw new VercelConnectAuthError("Sign in required");
  const principal = await resolveSessionPrincipal(token, crypto.randomUUID());
  if (!principal) throw new VercelConnectAuthError("Sign in required");
  return principal;
}

export interface VercelConnectSyncResult {
  connectors: VercelConnectProbe[];
  reported: boolean;
  reportError?: string;
}

/**
 * Probes every configured connector for the signed-in user and reports the
 * outcome to the gateway's host-report ingest. Only identity and status leave
 * this function.
 */
export async function syncVercelConnectConnections(
  principal: SessionPrincipal
): Promise<VercelConnectSyncResult> {
  const bindings = configuredConnectorBindings();
  if (bindings.length === 0) return { connectors: [], reported: false };

  const subject = connectSubjectFor(principal);
  const connectors = await Promise.all(
    bindings.map((binding) => probeBinding(binding, subject, scopesFor(binding.provider)))
  );
  const now = new Date().toISOString();

  try {
    await gatewayFetch("/api/v1/integrations/host-report", {
      method: "POST",
      body: {
        host: VERCEL_CONNECT_HOST,
        origin: "host_delegated",
        connectors: connectors.map((probe) => toHostReportConnector(probe, now)),
      },
    });
    return { connectors, reported: true };
  } catch (error) {
    return {
      connectors,
      reported: false,
      reportError: error instanceof Error ? error.message : "Gateway report failed",
    };
  }
}

/** Callback origin, in the order the Connect contract requires. */
export async function connectCallbackOrigin(): Promise<string> {
  if (process.env.NODE_ENV !== "production" && process.env.V0_RUNTIME_URL) {
    return process.env.V0_RUNTIME_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}
