import Link from "@/components/marketing-link";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { SectionIntro } from "@/components/marketing/visual-sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

const apiDocs = new URL("resources/api-reference", SITE_LINKS.documentation).href;
const mcpDocs = new URL("platform/mcp-connectivity", SITE_LINKS.documentation).href;
const interfaces = [
  ["APIs", "Request authorized views, such as an account view for a customer portal.", apiDocs],
  ["SDKs", "Use supported SDK contracts without embedding Spine Workspace."],
  ["MCP", "Discover approved tools and use scoped business context from an authorized AI host.", "/developers/mcp"],
  ["Packages", "Compose available reusable components, contracts, skills, and capabilities.", "/marketplace"],
  ["Data interfaces", "Access supported contextual views and analytical datasets."],
  ["Events & webhooks", "Connect supported event-driven flows and business operations."],
] as const;

export function DeveloperPublicPage({ path }: { path: "/developers" | "/developers/mcp" }) {
  const hero = ROUTE_HERO[path];
  const mcp = path === "/developers/mcp";
  return <ProductFrame>
    <PageHero badge={hero.eyebrow} headline={hero.heading} subhead={hero.intro[0]} primaryCta={hero.primary} secondaryCta={hero.secondary} />
    {mcp ? <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <SectionIntro eyebrow="Authorized discovery" title="One foundation. Multiple AI environments."
        description="Connect supported AI hosts to an organization-scoped MCP Pool. Discover available tools and capabilities according to verified identity, roles, permissions, and provider consent." />
      <SectionIntro eyebrow="Connection management" title="Manage the connections in one place."
        description="Use Spine Workspace to inspect available AI-host bindings, tenant MCP Pools, capabilities, and associated operational evidence. Your AI interactions can remain in the external host. Spine Platform retains the applicable access and execution boundaries." />
      <Button asChild variant="outline" className="min-h-11"><Link href="/platform/spine-network">Explore Spine Network</Link></Button>
    </section> : <>
      <section id="interfaces" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-12 sm:px-8">
        <SectionIntro eyebrow="Interfaces" title="Consume the platform your way." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {interfaces.map(([name, description, href]) => <Card key={name}>
            <CardHeader><CardTitle>{name}</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>{description}</p>
              {href && <Button asChild variant="link" className="min-h-11 px-0"><Link href={href}>Explore {name}</Link></Button>}
            </CardContent>
          </Card>)}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <SectionIntro eyebrow="Access and permissions" title="Identity and governance at the Gateway."
          description="Use documented identity, tenant, and permission contracts. The Gateway handles authentication, and the Platform enforces applicable access and execution policies independently of the client interface." />
        <SectionIntro eyebrow="Frontend independence" title="Build independently of Spine Workspace."
          description="Develop customer portals, internal applications, dashboards, agents, integrations, and partner solutions without deploying a mandatory Spine frontend. Use Spine Workspace to manage authorized configuration, connections, and operational visibility when needed." />
      </section>
    </>}
    <section id="documentation" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-12 sm:px-8">
      <SectionIntro eyebrow="Reference" title={mcp ? "MCP documentation and availability" : "Developer documentation"}
        description={mcp ? "Host support, tool discovery, provider authorization, and execution availability vary by integration and release." : "Confirm the current contracts and supported interfaces before implementing."} />
      <div className="flex flex-wrap gap-3">
        <Button asChild className="min-h-11"><Link href={mcp ? mcpDocs : apiDocs}>{mcp ? "MCP connectivity reference" : "API reference"}</Link></Button>
        <Button asChild variant="outline" className="min-h-11"><Link href={mcp ? "/contact?topic=connections" : "/developers/mcp"}>{mcp ? "Discuss an MCP Integration" : "Explore Spine Network MCP"}</Link></Button>
      </div>
    </section>
  </ProductFrame>;
}
