import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import type { SitePage } from "@/lib/page-content";

const page: SitePage = {
  slug: "story",
  seoTitle: "Founder Story | Spine Workspace",
  metaDescription:
    "How saving an $8M renewal revealed the fundamental gap in enterprise tools—and why Spine Workspace was created.",
  eyebrow: "Origin & Purpose",
  title: "Why Spine Workspace exists.",
  lead:
    "An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained is what Spine is built to close.",
  blocks: [
    { kind: "h2", text: "The $8 Million Account and the Missing Thread" },
    {
      kind: "prose",
      text: "When I was a MuleSoft Customer Success Manager at Salesforce, I managed four enterprise accounts. Keeping an account healthy meant tracking goals, deployments, usage, support, and a success plan across disconnected systems. We maintained this in Excel and rebuilt the story every week for leadership.",
    },
    {
      kind: "prose",
      text: "One $8 million renewal was already red when it was handed to me. There was no reliable history of what had happened since the product was bought. I connected Slack, email, the MuleSoft connector, and multiple Salesforce connectors (including Org 62 and Accounts) through Gemini and NotebookLM. That connected context showed the real problem: the customer had never started meaningful usage. With that clarity I took the appropriate measures, and the $8 million account was saved.",
    },
    {
      kind: "prose",
      text: "The lasting gap was clear. Data could be pulled, but there was still no continuous, shared record of decisions, blockers, and outcomes that stayed with the work. Existing tools remained the systems of record, yet the story of the account did not.",
    },
    {
      kind: "quote",
      text: "That is why SpineWorkspace exists: so humans and AI can share one governed view of the business, while source systems stay authoritative and people retain the decision. Context and decisions carry forward so the story does not have to be rebuilt.",
    },
    { kind: "h2", text: "From Individual Heroics to Operating Architecture" },
    {
      kind: "defs",
      items: [
        {
          term: "Living Context Fabric",
          body: "Relate customer commitments, tickets, code, and communications without copying databases or making a new silo.",
        },
        {
          term: "Governed AI Preparation",
          body: "AI Twins investigate and prepare the next step with full evidence. They do not assume decision authority.",
        },
        {
          term: "Operational Continuity",
          body: "Decisions, approvals, and outcomes stay linked to the work across handoffs, tools, and quarters.",
        },
      ],
    },
  ],
  primaryCta: {
    label: "Explore the workbench",
    href: "/product/workbench",
  },
  secondaryCta: { label: "See how it works", href: "/product/how-it-works" },
};

export const metadata: Metadata = {
  title: page.seoTitle,
  description: page.metaDescription,
};

export default function StoryPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
