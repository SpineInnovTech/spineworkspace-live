import type { VercelConnectBinding, VercelConnectStatus } from "./vercel-connect-bridge";

/**
 * Connect marketplace rows for onboarding. Pure: takes this user's Connect
 * probes plus the tenant's ecosystem bindings and decides, per provider,
 * whether the row is the user's own connection, a host connection to reuse,
 * or available to connect. Never derives ownership from another principal.
 */

export interface ConnectorCatalogEntry {
  label: string;
  purpose: string;
  /** Scopes passed identically to startAuthorization and getToken. Omitted → provider defaults. */
  scopes?: readonly string[];
}

const CATALOG: Record<string, ConnectorCatalogEntry> = {
  linear: {
    label: "Linear",
    purpose: "Support and engineering issues, comments, and status for account work.",
    scopes: ["read", "issues:create", "comments:create"],
  },
  pipedrive: {
    label: "Pipedrive",
    purpose: "Accounts, deals, and contacts that anchor commercial context.",
  },
  github: {
    label: "GitHub",
    purpose: "Repositories, issues, and pull requests for technical account evidence.",
  },
  slack: {
    label: "Slack",
    purpose: "Channel conversations that carry account signals and decisions.",
  },
  google: {
    label: "Google Workspace",
    purpose: "Mail and calendar activity connected to accounts.",
  },
  notion: {
    label: "Notion",
    purpose: "Pages and databases that hold account plans and notes.",
  },
};

export function catalogEntryFor(provider: string): ConnectorCatalogEntry {
  return (
    CATALOG[provider] ?? {
      label: provider.charAt(0).toUpperCase() + provider.slice(1),
      purpose: "Records from this provider, read with your own authorization.",
    }
  );
}

export function scopesFor(provider: string): string[] | undefined {
  const scopes = CATALOG[provider]?.scopes;
  return scopes ? [...scopes] : undefined;
}

export type MarketplaceRowState =
  | "healthy"
  | "expired"
  | "revoked"
  | "available"
  | "host"
  | "not_installed"
  | "unavailable";

export interface MarketplaceRow {
  connector: string;
  provider: string;
  label: string;
  purpose: string;
  scopes: string[] | null;
  state: MarketplaceRowState;
  /** Set only when the connection belongs to the requesting user. */
  ownedByCurrentUser: boolean;
  hostName?: string;
}

export interface EcosystemBinding {
  provider: string;
  principalId: string;
  status: string;
  hosts: readonly string[];
}

const LIVE_BINDING_STATUSES = new Set(["active", "connected", "healthy"]);

export function buildMarketplaceRows(input: {
  bindings: readonly VercelConnectBinding[];
  probes: ReadonlyMap<string, VercelConnectStatus>;
  ecosystem: readonly EcosystemBinding[];
  currentUserId: string;
  vercelHost: string;
}): MarketplaceRow[] {
  return input.bindings.map((binding) => {
    const entry = catalogEntryFor(binding.provider);
    const base = {
      connector: binding.uid,
      provider: binding.provider,
      label: entry.label,
      purpose: entry.purpose,
      scopes: entry.scopes ? [...entry.scopes] : null,
    };
    const status = input.probes.get(binding.uid);

    if (status === "connected") return { ...base, state: "healthy", ownedByCurrentUser: true };
    if (status === "expired") return { ...base, state: "expired", ownedByCurrentUser: true };

    const hostBinding = input.ecosystem.find(
      (b) =>
        b.provider === binding.provider &&
        LIVE_BINDING_STATUSES.has(b.status) &&
        b.hosts.some((host) => host !== input.vercelHost)
    );
    if (hostBinding) {
      return {
        ...base,
        state: "host",
        ownedByCurrentUser: false,
        hostName: hostBinding.hosts.find((host) => host !== input.vercelHost),
      };
    }

    if (status === "pending") return { ...base, state: "not_installed", ownedByCurrentUser: false };
    if (status === "error" || status === undefined) {
      return { ...base, state: "unavailable", ownedByCurrentUser: false };
    }

    const previouslyGranted = input.ecosystem.some(
      (b) =>
        b.provider === binding.provider &&
        b.principalId === input.currentUserId &&
        b.hosts.includes(input.vercelHost)
    );
    return previouslyGranted
      ? { ...base, state: "revoked", ownedByCurrentUser: true }
      : { ...base, state: "available", ownedByCurrentUser: false };
  });
}

const ADMIN_ROLES = new Set(["owner", "admin", "tenant_admin", "platform_owner", "super_admin"]);

export function isAdminRole(role: string | undefined): boolean {
  return role ? ADMIN_ROLES.has(role.toLowerCase()) : false;
}

/** Same-origin relative path only; anything else falls back. */
export function safeReturnPath(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return fallback;
  }
  return raw;
}
