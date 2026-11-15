import {
  PROVISIONED_APP_ROUTES,
  PROVISIONED_CAPABILITIES,
  PROVISIONED_HOSTS,
  PROVISIONED_MCP_SERVERS,
  type ProvisionedCapability,
  type ProvisionedHost,
  type ProvisionedMcpServer,
} from "./provisioned-catalog.generated";

/**
 * Presentation model for the provisioned catalog. What exists ships with the release; who has
 * connected what is runtime state that pages read separately. Connection routes follow the
 * canon, in order: the person's AI host, a managed provider (Composio) for their own account,
 * then a Spine connector.
 */
export type CatalogTone = "success" | "info" | "neutral" | "warning" | "primary";

export interface CatalogRoute {
  /** Filter key: host, personal-managed, personal-key, spine, mcp. */
  key: "host" | "personal-managed" | "personal-key" | "spine" | "mcp";
  label: string;
  detail?: string;
  tone: CatalogTone;
}

/** Who a connection belongs to once made. */
export type CatalogScope = "org-or-user" | "user";

export const SCOPE_LABEL: Record<CatalogScope, string> = { "org-or-user": "Org-wide or per user", user: "Per user" };

export interface CatalogItem {
  id: string;
  title: string;
  subtitle: string;
  /** Public CDN mark. The browser falls back to the initial when it does not load. */
  logo?: string;
  scope?: CatalogScope;
  facet: string;
  badges: { label: string; tone: CatalogTone }[];
  routes: CatalogRoute[];
  action?: { label: string; href: string };
  search: string;
}

export interface CanonicalConnector {
  id: string;
  name: string;
  category: string;
  authType?: string;
  /** PLATFORM_CONNECTOR_PROVISION: managed, host_managed or hubspot_authority. */
  plane?: string;
  /** Binding subjects the connector supports: organization and/or user. */
  subjects?: readonly string[];
}

/** Composio publishes each toolkit's mark at this CDN (the toolkit API's meta.logo). */
export const COMPOSIO_LOGO_CDN = "https://logos.composio.dev/api";
const composioLogo = (slug: string) => `${COMPOSIO_LOGO_CDN}/${encodeURIComponent(slug)}`;
/** Simple Icons, pinned as in the design system's app-logo foundation. */
export const SIMPLE_ICONS_CDN = "https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons";
const SIMPLE_ICON_ALIASES: Record<string, string> = {
  postgres: "postgresql", "zoho-crm": "zoho", "whatsapp-business": "whatsapp", "hubspot-marketing": "hubspot",
  "azure-devops": "azuredevops", "bill-com": "billdotcom",
};

/** A connector's published mark: its Composio toolkit logo where one exists, else Simple Icons. */
export function logoFor(id: string, toolkits: ReadonlySet<string> = new Set()): string {
  const personal = PROVISIONED_APP_ROUTES[id];
  if (personal) return composioLogo(personal.composio);
  for (const slug of [id, id.replace(/-/g, "_"), id.replace(/-/g, "")]) if (toolkits.has(slug)) return composioLogo(slug);
  return `${SIMPLE_ICONS_CDN}/${SIMPLE_ICON_ALIASES[id] ?? id.replace(/[^a-z0-9]/g, "")}.svg`;
}

export interface ComposioEntry {
  slug: string;
  name: string;
  tier: "managed" | "user-credential";
  categories: string[];
  tools: number;
}

const hostNames = new Map(PROVISIONED_HOSTS.map((host) => [host.id, host.name]));

const ACRONYMS: Record<string, string> = { ai: "AI", api: "API", crm: "CRM", hr: "HR", mcp: "MCP", sql: "SQL", ui: "UI", iw: "IW", aws: "AWS", erp: "ERP", seo: "SEO", llm: "LLM", cms: "CMS", db: "DB" };

export function label(value: string): string {
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => ACRONYMS[word.toLowerCase()] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function hostList(ids: readonly string[], max = 2): string {
  const names = ids.map((id) => hostNames.get(id) ?? label(id));
  return names.length > max ? `${names.slice(0, max).join(", ")} +${names.length - max}` : names.join(", ");
}

const serversByBinding = new Map<string, ProvisionedMcpServer[]>();
for (const server of PROVISIONED_MCP_SERVERS) {
  if (!server.discoverable) continue;
  serversByBinding.set(server.bindingKey, [...(serversByBinding.get(server.bindingKey) ?? []), server]);
}

/** Hosts recorded as holding a connection to this app, through any of its MCP servers. */
export function hostsForApp(id: string): string[] {
  return [...new Set((serversByBinding.get(id) ?? []).flatMap((server) => server.connectedHosts))].sort();
}

function hostRoute(id: string, hostManaged = false): CatalogRoute | null {
  const hosts = hostsForApp(id);
  if (hosts.length) return { key: "host", label: "Through your AI host", detail: hostList(hosts), tone: "success" };
  // Provisioned as host-managed: the person's host holds the connection by design.
  if (hostManaged) return { key: "host", label: "Through your AI host", detail: "Your host signs in", tone: "success" };
  return serversByBinding.get(id)?.length ? { key: "mcp", label: "MCP server", detail: "Add it to your host", tone: "info" } : null;
}

function personalRoute(tier: ComposioEntry["tier"]): CatalogRoute {
  return tier === "managed"
    ? { key: "personal-managed", label: "Personal · one-click", tone: "info" }
    : { key: "personal-key", label: "Personal · your API key", tone: "neutral" };
}

const connectHref = (slug: string) => `/integrate?view=apps&app=${encodeURIComponent(slug)}`;

export function appItems(connectors: readonly CanonicalConnector[], composio: readonly ComposioEntry[]): CatalogItem[] {
  const claimed = new Set<string>();
  const toolkits = new Set(composio.map((toolkit) => toolkit.slug));
  const items: CatalogItem[] = connectors.map((connector) => {
    const personal = PROVISIONED_APP_ROUTES[connector.id];
    if (personal) claimed.add(personal.composio);
    const routes = [
      hostRoute(connector.id, connector.plane === "host_managed"),
      personal ? personalRoute(personal.tier) : null,
      { key: "spine", label: "Spine connector", tone: "primary" } as CatalogRoute,
    ].filter((route): route is CatalogRoute => route !== null);
    return {
      id: connector.id,
      title: connector.name,
      subtitle: label(connector.category),
      logo: logoFor(connector.id, toolkits),
      scope: connector.subjects?.includes("organization") ? "org-or-user" : "user",
      facet: label(connector.category),
      badges: [],
      routes,
      action: personal
        ? { label: "Connect", href: connectHref(personal.composio) }
        : routes[0].key === "host"
          ? { label: "Use through your host", href: "/integrate/hosts" }
          : { label: "Open in Integration Manager", href: `/integrate?provider=${encodeURIComponent(connector.id)}` },
      search: `${connector.name} ${connector.id} ${connector.category}`.toLowerCase(),
    };
  });
  const known = new Set(items.map((item) => item.id));
  for (const toolkit of composio) {
    if (claimed.has(toolkit.slug) || known.has(toolkit.slug)) continue;
    const category = toolkit.categories[0] ?? "other";
    const routes = [hostRoute(toolkit.slug), personalRoute(toolkit.tier)].filter((route): route is CatalogRoute => route !== null);
    items.push({
      id: toolkit.slug,
      title: toolkit.name,
      subtitle: `${label(category)}${toolkit.tools ? ` · ${toolkit.tools} tools` : ""}`,
      logo: composioLogo(toolkit.slug),
      scope: "user",
      facet: label(category),
      badges: [],
      routes,
      action: { label: "Connect", href: connectHref(toolkit.slug) },
      search: `${toolkit.name} ${toolkit.slug} ${toolkit.categories.join(" ")}`.toLowerCase(),
    });
  }
  // Spine connectors first, then the rest alphabetically.
  return items.sort((a, b) => Number(!a.routes.some((r) => r.key === "spine")) - Number(!b.routes.some((r) => r.key === "spine")) || a.title.localeCompare(b.title));
}

const stateTone: Record<string, CatalogTone> = { available: "success", configured: "info", disabled: "neutral", deprecated: "warning" };
const stateOrder: Record<string, number> = { available: 0, configured: 1, registered: 2, disabled: 3, deprecated: 4 };
const hostCount = new Map(PROVISIONED_MCP_SERVERS.map((server) => [server.id, server.connectedHosts.length]));
/** Servers people already use come first: more hosts, then a healthier state. */
const rank = (item: CatalogItem) => -(hostCount.get(item.id) ?? 0) * 10 + (stateOrder[item.badges[0]?.label ?? ""] ?? 5);

export function mcpItems(servers: readonly ProvisionedMcpServer[] = PROVISIONED_MCP_SERVERS): CatalogItem[] {
  return servers
    .filter((server) => server.discoverable)
    .map((server): CatalogItem => {
      const routes: CatalogRoute[] = server.connectedHosts.length
        ? [{ key: "host", label: `Connected in ${server.connectedHosts.length} host${server.connectedHosts.length === 1 ? "" : "s"}`, detail: hostList(server.connectedHosts), tone: "success" }]
        : [{ key: "mcp", label: "Not yet in a host", tone: "neutral" }];
      return {
        id: server.id,
        title: server.name,
        subtitle: `${label(server.ownerPlane)} · ${server.transport === "http" ? "Remote" : "Local"}`,
        logo: server.logo,
        facet: label(server.ownerPlane),
        badges: [
          { label: server.state, tone: stateTone[server.state] ?? "neutral" },
          { label: server.activation === "always" ? "always on" : server.activation.replace(/_/g, " "), tone: "neutral" },
        ],
        routes,
        action: { label: "Open in MCP Pool", href: "/capabilities/mcp-pool" },
        search: `${server.name} ${server.id} ${server.ownerPlane} ${server.capabilities.join(" ")} ${server.connectedHosts.join(" ")}`.toLowerCase(),
      };
    })
    .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title));
}

const hostKinds: Record<string, string> = { "ai-host": "AI assistant", "ai-agent": "Coding agent", editor: "Editor", cli: "Command line" };

export function hostItems(hosts: readonly ProvisionedHost[] = PROVISIONED_HOSTS): CatalogItem[] {
  return hosts.map((host): CatalogItem => {
    const brings = [host.skills && "skills", host.plugins && "plugins", host.agents && "agents"].filter(Boolean).join(", ");
    return {
      id: host.id,
      title: host.name,
      subtitle: hostKinds[host.kind] ?? label(host.kind),
      logo: host.logo,
      facet: hostKinds[host.kind] ?? label(host.kind),
      badges: host.speaksMcp ? [{ label: "MCP", tone: "info" }] : [],
      routes: [
        host.mcpServers
          ? { key: "host", label: `${host.mcpServers} MCP connection${host.mcpServers === 1 ? "" : "s"} on record`, tone: "success" }
          : { key: "mcp", label: "No connections on record yet", tone: "neutral" },
        ...(brings ? [{ key: "spine", label: `Brings ${brings}`, tone: "neutral" } as CatalogRoute] : []),
      ],
      action: { label: "Connect to Spine", href: "#connect-a-host" },
      search: `${host.name} ${host.id} ${host.family} ${host.kind}`.toLowerCase(),
    };
  });
}

const riskTone: Record<string, CatalogTone> = { low: "success", read: "success", medium: "warning", high: "warning", critical: "warning" };

export function capabilityItems(capabilities: readonly ProvisionedCapability[] = PROVISIONED_CAPABILITIES): CatalogItem[] {
  return capabilities.map((capability): CatalogItem => {
    const viaHost = capability.routes.filter((route) => route.source === "host").map((route) => route.integration);
    const other = capability.routes.filter((route) => route.source !== "host").map((route) => route.integration);
    const routes: CatalogRoute[] = [];
    if (viaHost.length) routes.push({ key: "host", label: "Through your AI host", detail: [...new Set(viaHost)].slice(0, 3).map(label).join(", "), tone: "success" });
    if (other.length) routes.push({ key: "spine", label: "Through Spine", detail: [...new Set(other)].slice(0, 3).map(label).join(", "), tone: "primary" });
    if (!routes.length) routes.push({ key: "mcp", label: "No route yet", tone: "neutral" });
    return {
      id: capability.id,
      title: capability.name,
      subtitle: capability.id,
      facet: label(capability.domain),
      badges: [
        { label: capability.effect, tone: capability.effect === "read" ? "neutral" : "primary" },
        { label: `${capability.risk} risk`, tone: riskTone[capability.risk] ?? "neutral" },
        ...(capability.approval ? [{ label: "approval required", tone: "warning" as CatalogTone }] : []),
      ],
      routes,
      search: `${capability.name} ${capability.id} ${capability.domain} ${capability.keywords.join(" ")} ${capability.routes.map((route) => route.integration).join(" ")}`.toLowerCase(),
    };
  });
}

export const CATALOG_COUNTS = {
  mcpServers: PROVISIONED_MCP_SERVERS.filter((server) => server.discoverable).length,
  hosts: PROVISIONED_HOSTS.length,
  capabilities: PROVISIONED_CAPABILITIES.length,
};
