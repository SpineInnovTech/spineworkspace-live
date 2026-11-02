import "server-only";
import { createHash } from "node:crypto";
import { neonAuthBaseUrlFromEnv } from "@spineworkspace/types";
import type { ConnectTokenParams } from "@vercel/connect";
import type { ManagedConnectionEnvironment, ManagedConnectionProviderKey } from "@spineworkspace/contracts";

export const CONNECT_PROVIDERS = [{ providerKey: "notion" as const, name: "Notion" }];
export const CONNECT_RETURN_PATH = "/platform/connector-marketplace";
export type ConnectActor = { bearer: string; actorId: string; tenantId: string; workspaceId: string };
export type ConnectProvider = {
  providerKey: ManagedConnectionProviderKey; name: string; connector: string;
  configurationVersion: string; scopes: string[]; resources: string[];
};
type Environment = Record<string, string | undefined>;

export function connectEnvironment(env: Environment = process.env): ManagedConnectionEnvironment | null {
  if (env.VERCEL !== "1" && env.SPINE_VERCEL_SERVICES !== "1") return null;
  return ["production", "preview", "development"].includes(env.VERCEL_ENV ?? "")
    ? env.VERCEL_ENV as ManagedConnectionEnvironment : null;
}

/** Operator configuration, never browser input. No default connector or account. */
export function configuredConnectProvider(key: string, env: Environment = process.env): ConnectProvider | null {
  if (key !== "notion") return null;
  const connector = env.SPINE_CONNECT_NOTION_UID?.trim();
  if (!connector || !/^(?:scl_[A-Za-z0-9]+|[a-z0-9-]+\/[A-Za-z0-9._-]+)$/.test(connector)) return null;
  try {
    const scopes: unknown = JSON.parse(env.SPINE_CONNECT_NOTION_SCOPES_JSON ?? "");
    // Verified Notion MCP policy. "default" may permit read and write; this
    // boundary only verifies authorization and exposes no provider operations.
    if (!Array.isArray(scopes) || scopes.length !== 1 || scopes[0] !== "default") return null;
    return { providerKey: key, name: "Notion", connector, configurationVersion: "notion-mcp-v1",
      scopes: ["default"], resources: ["https://mcp.notion.com/mcp"] };
  } catch { return null; }
}

/** Each user's provider grant is isolated by issuer, runtime, tenant and workspace. */
export function connectTokenParams(actor: ConnectActor, environment: ManagedConnectionEnvironment,
  provider: ConnectProvider, env: Environment = process.env): ConnectTokenParams | null {
  const issuer = neonAuthBaseUrlFromEnv(env);
  if (!issuer) return null;
  const id = createHash("sha256").update(JSON.stringify([
    "spineworkspace-managed-v1", issuer, environment, actor.tenantId, actor.workspaceId, actor.actorId,
  ])).digest("hex");
  return { subject: { type: "user", id, issuer }, scopes: [...provider.scopes], resources: [...provider.resources] };
}
