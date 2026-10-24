import { ArrowRight, CheckCheck, FileText, GitBranch, Layers, Link2, MessageSquare, Network, ShieldCheck, Sparkles, Users } from "lucide-react";
import { DotPattern } from "@spineworkspace/design-system/components/magicui/dot-pattern";
import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { BentoGrid } from "@spineworkspace/design-system/components/magicui/bento-grid";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

/** Concise visual homepage — founder direction, 24 October 2026. */
const HERO = MARKETING_POSITIONING.hero;
const BENEFITS = [
  { title: "One place to work", body: "Relevant records, conversations and commitments, together.", icon: Layers, kind: "context" },
  { title: "A Twin for your role", body: "Prepare the next step with AI grounded in your context.", icon: Sparkles, kind: "twin" },
  { title: "Decisions you control", body: "Review the proposal and its evidence. You give the approval.", icon: ShieldCheck, kind: "review" },
  { title: "Continuity across handoffs", body: "Carry the decision and its history into the next session.", icon: GitBranch, kind: "continuity" },
] as const;
const HOW_STEPS = [
  { title: "Connect your context", body: "Bring approved tools and sources into view.", icon: Link2 },
  { title: "Prepare with your Twin", body: "Explore the evidence and draft the next step.", icon: Sparkles },
  { title: "Review and move forward", body: "You approve. The decision stays with the work.", icon: CheckCheck },
] as const;

function BenefitVisual({ kind }: { kind: (typeof BENEFITS)[number]["kind"] }) {
  if (kind === "context") return <div className="ws-bento-context" aria-hidden="true">
    <span><FileText size={17} />Records</span><span><MessageSquare size={17} />Conversations</span><span><CheckCheck size={17} />Commitments</span><div><Layers size={22} /><strong>Shared context</strong></div>
  </div>;
  if (kind === "twin") return <div className="ws-bento-twins" aria-hidden="true"><span><Sparkles size={16} />CSM Twin</span><span><Sparkles size={16} />Sales Twin</span><span><Sparkles size={16} />Finance Twin</span></div>;
  if (kind === "review") return <div className="ws-bento-review" aria-hidden="true"><span><FileText size={20} />Proposal</span><ArrowRight size={16} /><span><ShieldCheck size={20} />Your approval</span></div>;
  return <div className="ws-bento-continuity" aria-hidden="true">{["Context", "Decision", "Next session"].map((label, index) => <span key={label}><i>{index + 1}</i>{label}</span>)}</div>;
}

export function ProductHome() {
  return <>
    <section className="ws-home-hero" aria-labelledby="home-title">
      <DotPattern className="ws-hero-dots" width={24} height={24} />
      <div className="ws-home-hero-grid">
        <div className="ws-home-hero-copy">
          <p className="ws-eyebrow">{HERO.eyebrow}</p>
          <h1 id="home-title" className="ws-home-title">{HERO.headline} <em>{HERO.accent}</em></h1>
          <p className="ws-home-lead">{HERO.lead}</p>
          <div className="ws-cta-row"><a className="ws-btn ws-btn-primary" href="/get-started">Get started<ArrowRight size={16} aria-hidden="true" /></a><a className="ws-btn ws-btn-secondary" href="#how-it-works">See how it works</a></div>
        </div>
        <div className="ws-home-hero-visual"><WorkbenchHeroPreview /><p className="ws-illustrative-label">Illustrative view</p></div>
      </div>
    </section>

    <section className="ws-home-section" id="how-it-works" aria-labelledby="how-title">
      <div className="ws-section-intro"><p className="ws-eyebrow">How it works</p><h2 id="how-title">From context to action.</h2></div>
      <ol className="ws-simple-flow">{HOW_STEPS.map((step, index) => <li key={step.title}><div className="ws-simple-flow-icon"><step.icon size={23} aria-hidden="true" /><span>0{index + 1}</span></div><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
      <a className="ws-story-link" href="/how-it-works">See the full flow<ArrowRight size={15} aria-hidden="true" /></a>
    </section>

    <section className="ws-home-section" aria-labelledby="benefits-title">
      <div className="ws-section-intro"><h2 id="benefits-title">Everything around the work.</h2></div>
      <BentoGrid className="ws-benefit-grid">{BENEFITS.map(item => <MagicCard className="ws-benefit-card" innerClassName="ws-benefit-inner" key={item.title}>
        <BenefitVisual kind={item.kind} /><div className="ws-benefit-copy"><h3>{item.title}</h3><p>{item.body}</p></div>
      </MagicCard>)}</BentoGrid>
      <a className="ws-story-link" href="/platform">Explore the platform<ArrowRight size={15} aria-hidden="true" /></a>
    </section>

    <section className="ws-home-section" aria-labelledby="begin-title">
      <div className="ws-section-intro"><p className="ws-eyebrow">Initial workflow focus</p><h2 id="begin-title">Start with your customer.</h2></div>
      <div className="ws-home-solutions-grid">
        <a href="/solutions/account-success" className="ws-home-solution"><span className="ws-home-solution-icon"><Users size={23} aria-hidden="true" /></span><h3>Account Success</h3><p>Keep customer goals, relationships and commitments in view.</p><span className="ws-story-link">Explore Account Success<ArrowRight size={15} aria-hidden="true" /></span></a>
        <a href="/solutions/technical-account-success" className="ws-home-solution"><span className="ws-home-solution-icon"><Network size={23} aria-hidden="true" /></span><h3>Technical Account Success</h3><p>Connect technical follow-through to the customer outcome.</p><span className="ws-story-link">Explore Technical Account Success<ArrowRight size={15} aria-hidden="true" /></span></a>
      </div>
    </section>

    <section className="ws-final-cta" aria-labelledby="closing-title"><div><h2 id="closing-title">Bring one workflow. See the difference.</h2><p>Explore SpineWorkspace with your team.</p></div><a className="ws-btn ws-btn-primary" href="/get-started">Get started<ArrowRight size={16} aria-hidden="true" /></a></section>
  </>;
}
