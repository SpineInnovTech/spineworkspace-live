import type {
  ProjectionManifestSource,
  SharedHostDefinition,
  WorkbenchHostResolution,
} from "./types";

export const SHARED_HOSTS = [
  {
    hostname: "integratewise.ai",
    surface: "public_marketing",
    owner: "apps/marketing",
  },
  {
    hostname: "www.integratewise.ai",
    surface: "public_marketing",
    owner: "apps/marketing",
  },
  { hostname: "auth.integratewise.ai", surface: "one_access", owner: "apps/auth" },
  {
    hostname: "platform.integratewise.ai",
    surface: "platform_control_plane",
    owner: "apps/platform",
  },
] as const satisfies readonly SharedHostDefinition[];

const sharedByHostname = new Map<string, SharedHostDefinition>(
  SHARED_HOSTS.map((host) => [host.hostname, host])
);

const hostnameLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function normalizeWorkbenchHostname(input: string): string | null {
  let hostname = input.trim().toLowerCase();
  if (!hostname || /[\s/@\\]/.test(hostname) || hostname.includes("://")) return null;

  const colon = hostname.lastIndexOf(":");
  if (colon >= 0) {
    if (hostname.indexOf(":") !== colon) return null;
    const port = hostname.slice(colon + 1);
    if (!/^\d+$/.test(port)) return null;
    const numericPort = Number(port);
    if (numericPort < 1 || numericPort > 65_535) return null;
    hostname = hostname.slice(0, colon);
  }

  if (hostname.endsWith(".")) hostname = hostname.slice(0, -1);
  if (!hostname || hostname.length > 253) return null;
  const labels = hostname.split(".");
  if (labels.length < 2 || labels.some((label) => !hostnameLabel.test(label))) return null;
  return hostname;
}

export function resolveWorkbenchHost(
  input: string,
  operationalSource?: Pick<ProjectionManifestSource, "resolveProjectionId">
): WorkbenchHostResolution {
  const hostname = normalizeWorkbenchHostname(input);
  if (!hostname) return { kind: "unconfigured", hostname: null };

  const shared = sharedByHostname.get(hostname);
  if (shared) return { kind: "shared", ...shared };

  const projectionId = operationalSource?.resolveProjectionId(hostname) ?? null;
  if (projectionId) {
    return { kind: "operational", hostname, projectionId, runtimeOwner: "apps/web" };
  }

  return { kind: "unconfigured", hostname };
}
