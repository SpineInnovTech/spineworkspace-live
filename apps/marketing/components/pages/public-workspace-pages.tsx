import type { ReactNode } from "react";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { MarketingCtaLink } from "@/components/marketing-cta";
import { Section, SectionHeader } from "@/components/marketing/section";
import { PageHero, heroGlassClass } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MagicCard } from "@/components/ui/magic-card";
import { DOMAIN_EXPERIENCES, PUBLIC_WORKSPACE_HEROES, WORKSPACE_EXPERIENCES, WORKSPACE_GROUPS, type PublicWorkspacePath } from "@/lib/public-workspace-pages";

const DELIVERY = [
  ["Understand", "Identify the users, responsibilities, sources, and outcome the experience has to support."],
  ["Connect", "Confirm which source connections and operations can be authorized."],
  ["Model", "Define shared entities, relationships, metrics, and access boundaries."],
  ["Build", "Compose the application and workflows against published Platform contracts."],
  ["Validate", "Test source evidence, permissions, and actual behavior before a rollout."],
  ["Evolve", "Revisit the design and measures as responsibilities and processes change."],
] as const;

const CANVAS = [
  ["Reference the account", "Bring the relevant account, open commitments, and source links into a renewal planning document."],
  ["Work through the decision", "Compare evidence, make uncertainties visible, and separate draft recommendations from recorded decisions."],
  ["Hand off the next step", "Document ownership and follow-up. If a change is proposed, submit it through the applicable governed capability rather than treating an edit as authorization."],
] as const;

const PROOF_CHECKS = [
  ["Source and scope", "Identify the source records, permission boundary, and business context used."],
  ["Decision and authorization", "Record the intended change and the applicable approval, if required."],
  ["Independent readback", "Compare the observed result with the approved intent where the provider supports readback. A receipt alone does not prove the outcome."],
  ["Continuity", "Verify that the next authorized person or session can recover the decision, evidence, and remaining work."],
] as const;

function EntryCards({ entries, action = "Explore" }: { entries: readonly (readonly [string, string, string?])[]; action?: string }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map(([label, body, href]) => (
        <li key={label} className="min-w-0">
          <MagicCard className="h-full" innerClassName="flex h-full flex-col items-start gap-3 p-6">
            <p className="text-lg font-semibold text-foreground">{label}</p>
            <p className="flex-1 text-base leading-relaxed text-muted-foreground">{body}</p>
            {href && <MarketingCtaLink href={href} variant="secondary" aria-label={`${action}: ${label}`} showArrow>{action}</MarketingCtaLink>}
          </MagicCard>
        </li>
      ))}
    </ul>
  );
}

function Steps({ entries }: { entries: readonly (readonly [string, string])[] }) {
  return (
    <ol className="grid max-w-4xl gap-4">
      {entries.map(([label, body], index) => (
        <li key={label}>
          <MagicCard innerClassName="flex items-start gap-4 p-6">
            <span aria-hidden="true" className="shrink-0 rounded-full border bg-muted px-3 py-2 text-sm font-semibold text-foreground">{index + 1}</span>
            <div className="space-y-2">
              <p className="text-lg font-semibold text-foreground">{label}</p>
              <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
            </div>
          </MagicCard>
        </li>
      ))}
    </ol>
  );
}

export function WorkspaceExperienceDirectory() {
  return (
    <Section id="workspace-capabilities" variant="soft" className="scroll-mt-24">
      <SectionHeader headline="Six ways to work in Spine Workspace" body="Operate the Platform from one control center, or use authorized capabilities in the applications your team already works in." align="left" />
      <EntryCards entries={WORKSPACE_GROUPS} />
      <div className="mt-8 flex flex-wrap gap-3">
        {WORKSPACE_EXPERIENCES.map(([label, href]) => <MarketingCtaLink key={href} href={href} variant="secondary">{label}</MarketingCtaLink>)}
        <MarketingCtaLink href="/proof#workspace-tour">See application captures</MarketingCtaLink>
      </div>
    </Section>
  );
}

function CaptureSection({ id, proof = false }: { id: string; proof?: boolean }) {
  return (
    <Section id={id} className="scroll-mt-24">
      <SectionHeader headline={proof ? "A walkthrough of recorded Workspace screens" : "A structured view for account reviews"} body={proof ? "These are application captures from a local sample workspace. They do not show live integrations, customer data, or verified execution." : "A recurring review can bring account health and source records into predictable views. The example below uses sample data."} align="left" />
      <div className={heroGlassClass}><HomeHeroPreview /></div>
    </Section>
  );
}

const BODIES: Record<PublicWorkspacePath, () => ReactNode> = {
  "/workspace/application-mode": () => <>
    <CaptureSection id="application-example" />
    <Section variant="soft">
      <SectionHeader headline="One foundation. Different operational views." body="Use tables, dashboards, records, and task views for repeatable work. Platform access policy governs what the interface can display or change." align="left" />
      <MarketingCtaLink href="/workspace/custom" showArrow>Explore custom applications</MarketingCtaLink>
    </Section>
  </>,
  "/workspace/canvas-mode": () => <>
    <Section id="experiences" className="scroll-mt-24">
      <SectionHeader headline="Write, analyze, and decide together." body="Illustrative renewal planning scenario. This page describes the workflow; it is not an editor and does not execute changes." align="left" />
      <Steps entries={CANVAS} />
    </Section>
    <Section variant="soft">
      <SectionHeader headline="A document edit is not an approval." body="When a canvas proposes a change to an operational system, the Platform still applies the permissions and approval rules for that change." align="left" />
      <MarketingCtaLink href="/platform/governance" showArrow>Explore governed execution</MarketingCtaLink>
    </Section>
  </>,
  "/workspace/custom": () => <>
    <Section id="delivery" className="scroll-mt-24">
      <SectionHeader headline="From requirements to a verified application" body="Start with a specific job: a customer portal, an analytical view, or an internal operations tool. Evaluate the workflow against actual sources and permissions." align="left" />
      <Steps entries={DELIVERY} />
    </Section>
    <Section variant="soft">
      <SectionHeader headline="Your interface. Shared Platform contracts." body="An authorized application can consume supported Platform interfaces directly. A different interface does not change where business context, access, or execution authority lives." align="left" />
      <MarketingCtaLink href="/developers" showArrow>Explore developer interfaces</MarketingCtaLink>
    </Section>
  </>,
  "/workspace/domains": () => <>
    <Section id="domains" className="scroll-mt-24">
      <SectionHeader headline="Thirteen areas of business responsibility" body="Each entry links to a related public solution story, not to a provisioned domain workspace. Availability depends on implementation and verified access." align="left" />
      <EntryCards entries={DOMAIN_EXPERIENCES} action="Explore related solution" />
    </Section>
    <Section variant="soft">
      <SectionHeader headline="One foundation, not thirteen disconnected products." body="Domain experiences draw on shared business context, memory, and governance. Your team can choose the interface that fits its work." align="left" />
      <MarketingCtaLink href="/solutions" showArrow>Explore all solutions</MarketingCtaLink>
    </Section>
  </>,
  "/proof": () => <>
    <CaptureSection id="workspace-tour" proof />
    <Section id="evidence-checklist" variant="soft">
      <SectionHeader headline="What a live demonstration should prove" body="The captures above show interface behavior and sample state. They are not receipts for the checks below." align="left" />
      <Steps entries={PROOF_CHECKS} />
      <div className="mt-8 flex flex-wrap gap-3">
        <MarketingCtaLink href="/insights/account-review" showArrow>Read the account review scenario</MarketingCtaLink>
        <MarketingCtaLink href="/contact?topic=design-partner" variant="secondary">Discuss a design partnership</MarketingCtaLink>
      </div>
    </Section>
  </>,
};

export function PublicWorkspacePage({ path }: { path: PublicWorkspacePath }) {
  const Body = BODIES[path];
  return <ProductFrame><PageHero hero={PUBLIC_WORKSPACE_HEROES[path]} /><Body /></ProductFrame>;
}
