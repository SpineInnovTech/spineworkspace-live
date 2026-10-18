import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import type { SitePage } from "@/lib/page-content";

const page: SitePage = {
  slug: "why",
  seoTitle: "Why Spine Workspace | Shared Context With Human Control",
  metaDescription:
    "See why Spine Workspace brings people and AI into one governed business context without replacing existing tools and connections.",
  eyebrow: "The product difference",
  title: "The human and the AI work on the same business context.",
  lead:
    "Agents gather context from scattered tools and hosts. The user sees the context behind each proposal and decides what happens.",
  blocks: [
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
