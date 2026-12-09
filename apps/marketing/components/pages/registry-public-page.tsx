import Link from "@/components/marketing-link";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { SectionIntro } from "@/components/marketing/visual-sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

export const INDUSTRIES = [
  { slug: "saas", name: "Software", summary: "Subscription work across pipeline, adoption, renewal, and the product the customer uses." },
  { slug: "professional-services", name: "Professional services", summary: "Delivery, staffing, and the account outcome a project is supposed to produce." },
  { slug: "healthcare", name: "Healthcare", summary: "Care, operations, and the record that stays with the person allowed to see it." },
  { slug: "education", name: "Education", summary: "Learners, programs, and the handoff between the people who teach and the people who operate." },
  { slug: "manufacturing", name: "Manufacturing", summary: "Orders, quality, and the commitment that has to survive the floor and the customer." },
] as const;

type CardLink = { label: string; href: string };
type RegistryCard = { title: string; body: string; links?: CardLink[] };

const PAGES: Record<string, { eyebrow: string; title: string; description: string; cards: RegistryCard[] }> = {
  "/business-models": {
    eyebrow: "Who the workspace is for",
    title: "Two ways of working. One context.",
    description: "The tools stay the systems of record. The workspace keeps the account, the commitment, and the next step together.",
    cards: [
      { title: "Product organizations", body: "Usage, a release, and a renewal stay attached to the customer outcome.", links: [{ label: "See Product", href: "/domains/product" }] },
      { title: "Services and consulting", body: "Delivery and staffing stay attached to the outcome the account was promised.", links: [{ label: "See Services", href: "/solutions/service" }] },
    ],
  },
  "/industries": {
    eyebrow: "Context packs",
    title: "An industry does not create a second workspace.",
    description: "Choose the industry, then open the domain door your team works in.",
    cards: [
      ...INDUSTRIES.map((industry) => ({
        title: industry.name,
        body: industry.summary,
        links: [{ label: "Open this industry", href: `/industries/${industry.slug}` }],
      })),
      { title: "Domain doors", body: "Sales, Finance, Support, and the rest of the twelve doors are where the work happens.", links: [{ label: "Browse domains", href: "/domains" }] },
    ],
  },
  "/accelerators": {
    eyebrow: "Plugins, skills, workflows",
    title: "Extensions prepare work. They do not decide it.",
    description: "Each accelerator stays inside the authority the workspace already has.",
    cards: [
      { title: "Plugins", body: "A plugin extends a workbench the team already uses. It does not become a system of record." },
      { title: "Skills", body: "A skill is a repeatable preparation step. It can draft and gather. It cannot take a consequential action alone." },
      { title: "Workflows", body: "A workflow carries admitted work through steps you have authorized. Pausing it keeps the records.", links: [{ label: "See the marketplace", href: "/marketplace" }] },
    ],
  },
  "/enter": {
    eyebrow: "One entry",
    title: "Sign in where the workspace already lives.",
    description: "This site does not keep a second account. Package choice is carried into signup. It does not grant access by itself.",
    cards: [
      { title: "Sign in", body: "Use the workspace entry you already have.", links: [{ label: "Sign in", href: SITE_LINKS.login }] },
      { title: "Create a workspace", body: "Start the workspace your team will use.", links: [{ label: "Create a workspace", href: SITE_LINKS.signup }] },
      { title: "Select a package", body: "Pick the domain you are evaluating, or compare plans.", links: [{ label: "Browse solutions", href: "/solutions" }, { label: "See pricing", href: "/pricing" }] },
      { title: "Connect an AI host", body: "A host you already use can bring its own connections. SpineWorkspace records the capability and the evidence, not the host credential.", links: [{ label: "See connections", href: "/connections" }] },
    ],
  },
  "/legal/terms": {
    eyebrow: "Website terms",
    title: "What this site is, and what it is not.",
    description: "Spine InnovTech Private Limited publishes SpineWorkspace. A signed agreement covers a workspace you buy or evaluate.",
    cards: [
      { title: "The product", body: "SpineWorkspace assembles authorized business context. Your existing tools remain the systems of record. Consequential actions wait for a person who has authority." },
      { title: "Use of the site", body: "Do not use the site to break into a workspace, to misrepresent who you are, or to submit another person's information without a reason they would expect." },
      { title: "Questions", body: "Write to connect@spineworkspace.com.", links: [{ label: "Contact", href: "/contact" }, { label: "Spine InnovTech", href: SITE_LINKS.corporate }] },
    ],
  },
  "/legal/privacy": {
    eyebrow: "Website privacy",
    title: "What we keep when you write to us.",
    description: "The marketing site and a signed-in workspace are different places.",
    cards: [
      { title: "This website", body: "If you contact us, we keep your name, work email, company, and message so we can reply. We do not sell that information." },
      { title: "A workspace", body: "A workspace holds the business context your organization has authorized. That data is tenant-scoped. This site does not display it." },
      { title: "Asking about your information", body: "Email connect@spineworkspace.com about something you sent through this site. Workspace data is handled inside the workspace your organization administers." },
    ],
  },
  "/legal/cookies": {
    eyebrow: "Cookies",
    title: "Only what the site needs to work.",
    description: "Essential cookies keep pages and forms working. They are not an advertising profile.",
    cards: [
      { title: "Essential", body: "A session cookie may be set while you move through a form or signup. The site needs it to finish that step." },
      { title: "Not set here", body: "This page does not drop advertising cookies, and it does not ask you to accept a bundle of optional trackers in order to read the product.", links: [{ label: "Privacy", href: "/legal/privacy" }] },
    ],
  },
};

export function RegistryPublicPage({ path }: { path: keyof typeof PAGES }) {
  const hero = ROUTE_HERO[path];
  const page = PAGES[path];
  return (
    <ProductFrame>
      <PageHero
        badge={hero.eyebrow}
        headline={hero.heading}
        subhead={hero.intro[0]}
        primaryCta={hero.primary}
        secondaryCta={hero.secondary}
      />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <SectionIntro eyebrow={page.eyebrow} title={page.title} description={page.description} />
        <div className="grid gap-4 sm:grid-cols-2">
          {page.cards.map((card) => (
            <Card key={card.title}>
              <CardHeader>
                <CardTitle>{card.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>{card.body}</p>
                {card.links?.map((link) => (
                  <Button key={link.href + link.label} asChild variant="link" className="min-h-11 px-0">
                    <Link href={link.href}>{link.label}</Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </ProductFrame>
  );
}
