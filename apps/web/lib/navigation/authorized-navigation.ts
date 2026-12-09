import {
  DOMAIN_SHELL_WORK_MENUS,
  WORKBENCH_MODES_V2,
  domainOrganizationRoute,
  domainTeamRoute,
  domainWorkRoute,
  orgSpineNav,
  resolveOperationalProjection,
  resolveSolutionEntry,
  type CanonicalDomainShellId,
  type DomainShellView,
  type DomainShellWorkMenu,
} from "@spineworkspace/workbench-config";
import { resolveSharedConnectionsHref } from "@/lib/platform/shared-connections-surface";

/**
 * Role-scoped navigation contract. The tree is the only source the shell may
 * render from: Identity → Tenant/Workspace → Roles → Granted domains →
 * canonical registry views → capabilities. Nothing outside it is shown.
 */

export type WorkbenchMode = (typeof WORKBENCH_MODES_V2)[number];
export type AccessTier = "viewer" | "member" | "manager" | "executive" | "admin";
export type NavViewScope = "work" | "team" | "organization";
export type NavCapability = "view" | "edit" | "approve" | "administer";
export type NavBadgeKey = "pendingApprovals" | "unreadNotifications" | "openWork" | "inbox";

export interface AuthorizedNavLink {
  id: string;
  label: string;
  href: string;
  badgeKey?: NavBadgeKey;
  /** True when href is an absolute control-plane URL (open off-origin). */
  external?: boolean;
}

export interface AuthorizedNavView {
  viewId: string;
  label: string;
  route: string;
  scope: NavViewScope;
  allowedModes: WorkbenchMode[];
  capabilities: NavCapability[];
}

export interface AuthorizedNavDomain {
  domainId: string;
  canonicalId: string | null;
  label: string;
  href: string;
  views: AuthorizedNavView[];
}

export interface AuthorizedNavigation {
  configurationVersion: string;
  tenantId: string | null;
  workspaceId: string | null;
  roles: string[];
  tier: AccessTier;
  fixed: {
    home: AuthorizedNavLink;
    recents: AuthorizedNavLink[];
    personal: AuthorizedNavLink[];
    communications: AuthorizedNavLink[];
    myWork: AuthorizedNavLink;
    team: AuthorizedNavLink | null;
    organization: AuthorizedNavLink | null;
  };
  domains: AuthorizedNavDomain[];
  twin: AuthorizedNavLink[];
  platform: AuthorizedNavLink[] | null;
  admin: AuthorizedNavLink[] | null;
}

export interface NavigationIdentity {
  tenantId?: string | null;
  workspaceId?: string | null;
  membershipRole?: string | null;
  roles?: readonly string[];
  accessibleDomains?: readonly string[];
  workProfile?: { role?: string | null } | null;
}

const TIER_RANK: Record<AccessTier, number> = { viewer: 0, member: 1, manager: 2, executive: 3, admin: 4 };
const atLeast = (tier: AccessTier, floor: AccessTier) => TIER_RANK[tier] >= TIER_RANK[floor];

const READ_ONLY_MODES: WorkbenchMode[] = ["Workbench", "Table", "Documents", "Analytics"];

export function resolveAccessTier(identity: NavigationIdentity): AccessTier {
  const signals = [identity.membershipRole, ...(identity.roles ?? []), identity.workProfile?.role]
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .map((value) => value.toLowerCase());
  if (signals.some((role) => role === "owner" || role === "admin")) return "admin";
  if (signals.some((role) => /(^|-)(exec|executive|vp|chief|ceo|cfo|cro|coo|cto|founder|director)(-|$)/.test(role))) return "executive";
  if (signals.some((role) => /(^|-)(manager|lead|head|supervisor)(-|$)/.test(role))) return "manager";
  if (signals.length > 0 && signals.every((role) => role === "viewer" || role === "guest" || role === "read-only")) return "viewer";
  return "member";
}

const CANONICAL_BY_ALIAS: ReadonlyMap<string, CanonicalDomainShellId> = new Map(
  (Object.values(DOMAIN_SHELL_WORK_MENUS) as DomainShellWorkMenu[]).flatMap((menu) =>
    [menu.domainId, ...menu.aliases].map((alias) => [alias.toLowerCase(), menu.domainId] as const),
  ),
);

/** Maps a granted domain or alias onto its canonical registry domain, or null when unregistered. */
export function canonicalDomainId(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  const normalized = candidate.trim().toLowerCase().replaceAll("_", "-");
  // Operational identities are authority. Older presentation-menu aliases also
  // contain distinct registered projections (ops, operations, product); they
  // must never collapse those grants into Founder or Product & Engineering.
  const projection = resolveOperationalProjection(normalized);
  if (projection) return projection === "personal" ? null : projection;
  return CANONICAL_BY_ALIAS.get(normalized) ?? null;
}

const DOMAIN_LABEL_FALLBACK: Partial<Record<CanonicalDomainShellId, string>> = {
  "technical-account-success": "Technical Account Success",
  marketing: "Marketing",
  content: "Content",
  service: "Professional Services",
  support: "Support",
};

function exactDomainMenu(id: string | null): DomainShellWorkMenu | null {
  return id && Object.hasOwn(DOMAIN_SHELL_WORK_MENUS, id)
    ? DOMAIN_SHELL_WORK_MENUS[id as CanonicalDomainShellId] : null;
}

function titleCase(id: string): string {
  return id.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function capabilitiesFor(tier: AccessTier): NavCapability[] {
  const capabilities: NavCapability[] = ["view"];
  if (atLeast(tier, "member")) capabilities.push("edit");
  if (atLeast(tier, "manager")) capabilities.push("approve");
  if (atLeast(tier, "admin")) capabilities.push("administer");
  return capabilities;
}

function viewsFor(domainId: string, menu: DomainShellWorkMenu, tier: AccessTier): AuthorizedNavView[] {
  const modes = tier === "viewer" ? READ_ONLY_MODES : [...WORKBENCH_MODES_V2];
  const capabilities = capabilitiesFor(tier);
  const toView = (scope: NavViewScope, route: (domain: string, view: string) => string) => (view: DomainShellView): AuthorizedNavView => ({
    viewId: view.id,
    label: view.label,
    route: route(domainId, view.id),
    scope,
    allowedModes: modes,
    capabilities,
  });
  return [
    ...menu.myWork.map(toView("work", domainWorkRoute)),
    ...(atLeast(tier, "manager") ? menu.myTeam.map(toView("team", domainTeamRoute)) : []),
    ...(atLeast(tier, "executive") ? menu.myOrganization.map(toView("organization", domainOrganizationRoute)) : []),
  ];
}

function resolveDomains(granted: readonly string[], tier: AccessTier): AuthorizedNavDomain[] {
  const seen = new Set<string>();
  const domains: AuthorizedNavDomain[] = [];
  const push = (domainId: string, label: string, href: string) => {
    const canonicalId = canonicalDomainId(domainId);
    const key = canonicalId ?? domainId;
    if (seen.has(key)) return;
    seen.add(key);
    const menu = exactDomainMenu(canonicalId);
    domains.push({ domainId, canonicalId, label, href, views: menu ? viewsFor(domainId, menu, tier) : [] });
  };

  // Normalize aliases before catalog ordering so a granted alias has the same
  // label, route and authorization identity as its registered domain.
  const normalized = granted.map((id) => canonicalDomainId(id) ?? id.trim().toLowerCase());
  for (const entry of orgSpineNav(normalized)) push(entry.id, entry.label, entry.href);

  for (const raw of granted) {
    const canonicalId = canonicalDomainId(raw);
    if (!canonicalId || seen.has(canonicalId)) continue;
    const menu = exactDomainMenu(canonicalId);
    const entry = resolveSolutionEntry(canonicalId);
    const home = menu?.myWork[0]?.id ?? entry?.defaultView ?? "dashboard";
    const label = DOMAIN_LABEL_FALLBACK[canonicalId as CanonicalDomainShellId] ?? entry?.title ?? titleCase(canonicalId);
    push(canonicalId, label, domainWorkRoute(canonicalId, home));
  }
  return domains;
}

const RECENTS: AuthorizedNavLink[] = [
  { id: "inbox", label: "Inbox", href: "/workspace/inbox", badgeKey: "inbox" },
  { id: "tasks", label: "Tasks", href: "/workspace/tasks", badgeKey: "openWork" },
  { id: "queue", label: "My Queue", href: "/workspace/queue" },
  { id: "approvals", label: "Approvals", href: "/workspace/approvals", badgeKey: "pendingApprovals" },
  { id: "notifications", label: "Notifications", href: "/workspace/notifications", badgeKey: "unreadNotifications" },
  { id: "recent-work", label: "Recent Work", href: "/workspace/recent-work" },
  { id: "favorites", label: "Favorites", href: "/workspace/favorites" },
];

const PERSONAL: AuthorizedNavLink[] = [
  { id: "notes", label: "Notes", href: "/workspace/personal/notes" },
  { id: "knowledge", label: "Knowledge Base", href: "/workspace/personal/knowledge" },
  { id: "brainstorming", label: "Brainstorming Sessions", href: "/workspace/personal/brainstorming" },
  { id: "activity", label: "Activity", href: "/workspace/personal/activity" },
];

const COMMUNICATIONS: AuthorizedNavLink[] = [
  { id: "activity-feed", label: "Activity Feed", href: "/workspace/communications/activity" },
  { id: "email", label: "Email", href: "/workspace/communications/email" },
  { id: "calendar", label: "Calendar", href: "/workspace/communications/calendar" },
  { id: "meetings", label: "Meetings", href: "/workspace/communications/meetings" },
  { id: "chat", label: "Chat", href: "/workspace/communications/chat" },
  { id: "calls", label: "Calls", href: "/workspace/communications/calls" },
  { id: "documents", label: "Documents Shared", href: "/workspace/communications/documents" },
];

/** Canonical My Twin facet order; each facet carries the minimum tier that may open it. */
const TWIN_FACETS: { id: string; label: string; floor: AccessTier }[] = [
  { id: "agents", label: "Agents", floor: "viewer" },
  { id: "ai-models", label: "AI Models", floor: "admin" },
  { id: "knowledge", label: "Knowledge", floor: "viewer" },
  { id: "connected", label: "Connected Estate", floor: "admin" },
  { id: "mcp", label: "MCP Tools", floor: "admin" },
  { id: "workflows", label: "Workflows", floor: "member" },
  { id: "automation", label: "Automation", floor: "manager" },
  { id: "memory", label: "Memory", floor: "member" },
  { id: "continuity", label: "Continuity", floor: "member" },
  { id: "capability", label: "Capabilities", floor: "manager" },
  { id: "governance", label: "Governance", floor: "admin" },
  { id: "api-keys", label: "API Keys", floor: "admin" },
  { id: "skills", label: "Skills", floor: "member" },
  { id: "plugins", label: "Plugins", floor: "admin" },
  { id: "proposals", label: "Proposals", floor: "member" },
  { id: "executions", label: "Executions", floor: "member" },
  { id: "handoff", label: "Handoff", floor: "member" },
];

function platformNavLinks(): AuthorizedNavLink[] {
  const connections = resolveSharedConnectionsHref();
  return [
    {
      id: "integration-manager",
      label: "Integrations Manager",
      href: connections.href,
      external: connections.external,
    },
    { id: "connector-marketplace", label: "Connector Marketplace", href: "/platform/connector-marketplace" },
    { id: "activation-hub", label: "Activation Hub", href: "/platform/activation-hub" },
    { id: "capability-manager", label: "Capability Manager", href: "/platform/capability-manager" },
    { id: "pipelines", label: "Pipelines", href: "/platform/pipelines" },
    { id: "observability", label: "Observability", href: "/platform/observability" },
  ];
}

const ADMIN: AuthorizedNavLink[] = [
  { id: "organizations", label: "Organizations", href: "/admin/organizations" },
  { id: "users", label: "Users", href: "/admin/users" },
  { id: "roles", label: "Roles", href: "/admin/roles" },
  { id: "permissions", label: "Permissions", href: "/admin/permissions" },
  { id: "audit", label: "Audit", href: "/admin/audit" },
  { id: "billing", label: "Billing", href: "/admin/billing" },
  { id: "deployments", label: "Deployments", href: "/admin/deployments" },
  { id: "security", label: "Security", href: "/admin/security" },
];

function versionHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `nav-v1-${(hash >>> 0).toString(36)}`;
}

export function resolveAuthorizedNavigation(identity: NavigationIdentity): AuthorizedNavigation {
  const tier = resolveAccessTier(identity);
  const roles = [...new Set([identity.membershipRole, ...(identity.roles ?? [])].filter((role): role is string => Boolean(role)))];
  const granted = (identity.accessibleDomains ?? []).filter((id) => id.trim().toLowerCase() !== "personal");
  const domains = resolveDomains(granted, tier);
  const platformRole = roles.some((role) => ["platform", "platform-admin", "platform-operator"].includes(role.toLowerCase()));

  return {
    configurationVersion: versionHash(JSON.stringify([identity.tenantId, identity.workspaceId, tier, roles, domains.map((d) => [d.domainId, d.views.length])])),
    tenantId: identity.tenantId ?? null,
    workspaceId: identity.workspaceId ?? null,
    roles,
    tier,
    fixed: {
      home: { id: "home", label: "Home", href: "/workspace" },
      recents: RECENTS,
      personal: PERSONAL,
      communications: COMMUNICATIONS,
      myWork: { id: "my-work", label: "My Work", href: "/workspace/work" },
      team: atLeast(tier, "manager") ? { id: "team", label: "My Team", href: "/workspace/work/team" } : null,
      organization: atLeast(tier, "executive") ? { id: "organization", label: "Organization", href: "/workspace/work/organization" } : null,
    },
    domains,
    twin: TWIN_FACETS.filter((facet) => atLeast(tier, facet.floor)).map((facet) => ({
      id: facet.id,
      label: facet.label,
      href: `/workspace/twin?tab=${facet.id}`,
    })),
    platform: atLeast(tier, "admin") || platformRole ? platformNavLinks() : null,
    admin: atLeast(tier, "admin") ? ADMIN : null,
  };
}

export type WorkRouteDecision =
  | { allowed: true }
  | { allowed: false; reason: "domain_not_granted" | "view_not_permitted"; domainLabel: string | null };

/** Direct-URL check for `/workspace/work/{domain}/…`; only registry domains are policed here. */
export function authorizeWorkRoute(navigation: AuthorizedNavigation, segments: readonly string[]): WorkRouteDecision {
  const canonicalId = canonicalDomainId(segments[0]);
  if (!canonicalId || segments.length < 2) return { allowed: true };
  const domain = navigation.domains.find((entry) => entry.canonicalId === canonicalId);
  if (!domain) return { allowed: false, reason: "domain_not_granted", domainLabel: null };
  const scope = segments[1] === "team" ? "team" : segments[1] === "organization" ? "organization" : null;
  if (!scope) return { allowed: true };
  const viewId = segments[2];
  const permitted = domain.views.some((view) => view.scope === scope && (!viewId || view.viewId === viewId));
  return permitted ? { allowed: true } : { allowed: false, reason: "view_not_permitted", domainLabel: domain.label };
}
