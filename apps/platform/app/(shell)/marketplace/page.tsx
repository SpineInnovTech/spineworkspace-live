import Link from "next/link";
import { ArrowUpRight, Check, Cpu, Network, Puzzle, Store, Terminal, Wrench, Zap } from "lucide-react";
import {
  Banner,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  KPI,
  KPIGrid,
  PageHeader,
  Panel,
  PlatformBadge,
} from "@spineworkspace/design-system";
import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";
import { extendedCatalog, marketplace, spineTools, type MarketplaceListing } from "@/lib/data";

export const metadata = {
  title: "Marketplace — SpineWorkspace Platform",
};

const mcpTools = [
  { name: "spine.search", description: "AI search across connected sources" },
  { name: "spine.connectors.list", description: "Enumerate the connector catalog" },
  { name: "omni.execute", description: "Run an approved action through the Omni Router" },
  { name: "workspace.blocks.crud", description: "Read and propose workspace block edits" },
  { name: "gateway.health", description: "Read Spine worker and route health" },
  { name: "memory.recall", description: "Recall user, org, or agent memory" },
  { name: "twin.ask", description: "Query active context for a grounded draft" },
  { name: "twin.assign", description: "Create a governed assignment proposal" },
  { name: "governance.approve", description: "Record a human approval token" },
  { name: "entity.read", description: "Read a canonical entity projection" },
  { name: "entity.propose", description: "Propose a governed entity mutation" },
  { name: "connector.status", description: "Check connected tool health" },
  { name: "workspace.page.read", description: "Read a Workbench canvas page" },
  { name: "workspace.page.propose", description: "Propose a page block change" },
  { name: "inbox.read", description: "Read the communications projection" },
  { name: "signal.list", description: "List recent classified signals" },
  { name: "memory.promote", description: "Propose an operational-memory candidate" },
  { name: "audit.query", description: "Query the governance audit log" },
  { name: "handoff.create", description: "Create a one-time Workbench handoff" },
];

const plugins = marketplace.filter((listing) => listing.lane === "plugin");
const mcpListings = marketplace.filter((listing) => listing.lane === "mcp");
const managedCount = extendedCatalog.filter((connector) => connector.managed).length;
const mcpCount = extendedCatalog.filter((connector) => connector.spineNative).length;

function ListingCard({ listing }: { listing: MarketplaceListing }) {
  const Icon = listing.lane === "mcp" ? Terminal : Puzzle;
  return (
    <Card className="gap-4 py-4">
      <CardHeader className="px-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary">
            <Icon className="size-4 text-muted-foreground" aria-hidden />
          </span>
          <CardTitle className="text-sm">{listing.name}</CardTitle>
        </div>
        <CardDescription className="sr-only">{listing.summary}</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 flex flex-wrap items-center justify-end gap-1.5">
          <PlatformBadge tone="primary">{listing.lane.toUpperCase()}</PlatformBadge>
          {listing.tools ? <PlatformBadge tone="neutral">{listing.tools} tools</PlatformBadge> : null}
        </div>
      </CardHeader>
      <CardContent className="flex-1 px-4">
        <p className="text-xs leading-5 text-muted-foreground">{listing.summary}</p>
        <p className="mt-2 font-mono text-[11px] text-muted-foreground">
          {listing.installs.toLocaleString()} installs
        </p>
      </CardContent>
      <CardFooter className="px-4">
        {listing.installed ? (
          <Button size="sm" variant="outline" disabled>
            <Check className="size-3.5" aria-hidden />
            Installed
          </Button>
        ) : (
          <Button size="sm" asChild>
            <Link href="/platform/connector-marketplace">
              {listing.lane === "mcp" ? "Connect MCP" : "Install plugin"}
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default function MarketplacePage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace"
        title="Marketplace"
        description="Install workspace plugins or expose governed platform capabilities to MCP-compatible agents."
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 lg:px-6">
        <KPIGrid>
          <KPI label="Connectors" value={String(extendedCatalog.length)} hint="Catalog entries" />
          <KPI label="Managed" value={String(managedCount)} tone="success" hint="Managed authorization" />
          <KPI label="MCP-native" value={String(mcpCount)} tone="info" hint="Native protocol entries" />
          <KPI label="Spine tools" value={String(spineTools.length)} tone="primary" hint="Published tool manifest" />
        </KPIGrid>

        <Banner
          variant="info"
          title="MCP Connection Hub"
          action={
            <Button size="sm" asChild>
              <Link href="/network/mcp">
                Connect AI <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </Button>
          }
        >
          Connect Claude, Cursor, ChatGPT, and other MCP-compatible tools to your governed Spine context.
        </Banner>

        <Panel title="MCP packages" description="Protocol endpoints and capability packages for AI hosts.">
          <div className="grid gap-4 md:grid-cols-2">
            {mcpListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        </Panel>

        <Panel title="Plugin marketplace" description="Workspace-native capability and domain packs.">
          <div className="grid gap-4 md:grid-cols-2">
            {plugins.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        </Panel>

        <Panel
          title={`Spine Network MCP · ${mcpTools.length} tools`}
          description="Published tool manifest with governed read and write verbs."
          actions={
            <Button variant="outline" size="sm" asChild>
              <a href={MCP_GATEWAY_URL} target="_blank" rel="noreferrer">
                <Network className="size-3.5" aria-hidden />
                {new URL(MCP_GATEWAY_URL).host}
              </a>
            </Button>
          }
        >
          <div className="overflow-hidden rounded-md border border-border bg-background">
            <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2">
              <Wrench className="size-3.5 text-muted-foreground" aria-hidden />
              <span className="font-mono text-[11px] text-muted-foreground">mcp/server.json</span>
            </div>
            <ul className="divide-y divide-border">
              {mcpTools.map((tool) => (
                <li key={tool.name} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                  <code className="font-mono text-xs text-primary">{tool.name}</code>
                  <span className="text-xs text-muted-foreground">{tool.description}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  );
}
