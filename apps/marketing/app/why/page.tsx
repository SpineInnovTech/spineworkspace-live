import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import type { SitePage } from "@/lib/page-content";

const page: SitePage = {
  slug: "why",
  seoTitle: "Why Spine Workspace | Technology That Understands Business",
  metaDescription:
    "SpineWorkspace is the workspace where business understanding is shared by people and AI and governed.",
  eyebrow: "The product difference",
  title: "Technology should understand the business it serves.",
  lead:
    "SpineWorkspace is the workspace where that understanding is shared — by people and AI — and governed.",
  blocks: [
    { kind: "h2", text: "Founder Story" },
    {
      kind: "quote",
      text: "An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained — no continuous shared record of the work — is what Spine is built to close.",
    },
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
      kind: "prose",
      text: "That is why SpineWorkspace exists: so humans and AI can share one governed view of the business, while source systems stay authoritative and people retain the decision. Context and decisions carry forward so the story does not have to be rebuilt.",
    },
    { kind: "h2", text: "One shared reality, separate responsibilities" },
    {
      kind: "cards",
      items: [
        {
          title: "Agents gather",
          body: "Bring permitted facts, relationships, work, and evidence into useful context.",
        },
        {
          title: "People decide",
          body: "Review the proposed effect and keep control over consequential work.",
        },
        {
          title: "Spine preserves",
          body: "Keep decisions, outcomes, evidence, and continuity linked to their sources.",
        },
      ],
    },
    { kind: "h2", text: "Connect what the organization already uses" },
    {
      kind: "prose",
      text:
        "Spine Workspace is designed to reuse supported, authorized hosts, connectors, apps, and MCP servers. Spine Network MCP gives compatible hosts access to governed Spine context. Reusing a host-owned connection requires a supported route and its own permissions; provider credentials stay with their owner.",
    },
    { kind: "h2", text: "Useful from the first workday" },
    {
      kind: "defs",
      items: [
        {
          term: "Start with My Work",
          body: "Open a ready workspace instead of waiting for a custom dashboard project.",
        },
        {
          term: "Grow with context",
          body: "Add signals, relationships, risks, and evidence as authorized sources become ready.",
        },
        {
          term: "Synthesize when supported",
          body: "Build richer account or entity views only when the evidence is sufficient.",
        },
      ],
    },
    {
      kind: "quote",
      text: "Humans govern. AI helps. Spine preserves continuity.",
    },
  ],
  primaryCta: {
    label: "Start your workspace",
    href: "https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work",
  },
  secondaryCta: { label: "See how it works", href: "/product/how-it-works" },
};

export const metadata: Metadata = {
  title: page.seoTitle,
  description: page.metaDescription,
};

export default function WhyPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
