import { ArrowRight, Check, ShieldCheck } from "lucide-react";

import { FeatureGlyph, PageHeroVisual } from "@/components/marketing-visuals";
import { WorkspacePreview } from "@/components/workspace-preview";
import { ClaimNote } from "@/components/product-sections";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { lensOrigin, WORKSPACE_LENS_DOORS } from "@/lib/workspace-lenses";

const PRODUCT_PILLARS = [
  {
    label: "Human workspace",
    title: "Spine Workbench",
    body: "See priorities, evidence, approvals, and next work in context.",
    href: "/product/workbench",
  },
  {
    label: "AI counterpart",
    title: "Spine Twin",
    body: "Prepare work from the context you are allowed to use.",
    href: "/product/twin",
  },
  {
    label: "Context layer",
    title: "Spine Fabric",
    body: "Keep facts, relationships, decisions, and outcomes linked.",
    href: "/product/fabric",
  },
] as const;

const SUPPORT_LAYERS = [
  {
    title: "Spine Network MCP",
    body: "Bring governed context into compatible AI hosts.",
    href: "/product/network-mcp",
  },
  {
    title: "Spine Runtime",
    body: "Separate proposals, approval, execution, and verification.",
    href: "/product/runtime",
  },
  {
    title: "Spine Platform",
    body: "Control workspaces, access, connections, and policy.",
    href: "/product/platform",
  },
  {
    title: "Spine Marketplace",
    body: "Find supported hosts, capabilities, and extensions.",
    href: "/marketplace",
  },
] as const;

const WORK_STEPS = [
  "Sign in",
  "Land in My Work",
  "Discover context",
  "Twin prepares",
  "Human approves",
  "System acts",
  "Result is checked",
] as const;

const BOUNDARIES = [
  {
    title: "Different roles, different views",
    body: "Each person sees the context their work and authority allow.",
  },
  {
    title: "Sources keep their authority",
    body: "Spine links the work without hiding where each fact came from.",
  },
  {
    title: "A proposal is not an action",
    body: "Consequential work waits for the required human or policy decision.",
  },
] as const;

const FOLLOW_UP_STEPS = [
  { title: "Signal appears", body: "A source-linked change needs attention." },
  { title: "Context assembles", body: "The account, commitment, and evidence stay together." },
  { title: "Twin prepares", body: "A follow-up becomes a reviewable proposal." },
  { title: "Human reviews", body: "The exact action and scope are accepted or declined." },
  { title: "Outcome returns", body: "Observed provider state refreshes the work." },
] as const;

export function ProductHome() {
  return (
    <>
      <section className="ws-home-hero" aria-labelledby="home-title">
        <div className="ws-home-hero-grid">
          <div className="ws-home-hero-copy">
            <p className="ws-eyebrow">{MARKETING_POSITIONING.category}</p>
            <h1 id="home-title" className="ws-home-title">
              {MARKETING_POSITIONING.hero.headline} <em>{MARKETING_POSITIONING.hero.accent}</em>
            </h1>
            <p className="ws-home-lead">
              {MARKETING_POSITIONING.hero.lead}
              <span className="ws-host-note">{MARKETING_POSITIONING.hero.accessNote}</span>
            </p>
            <div className="ws-cta-row">
              <a className="ws-btn ws-btn-primary" href={MARKETING_POSITIONING.access.href}>
                Start your workspace <ArrowRight size={16} />
              </a>
              <a className="ws-btn ws-btn-secondary" href="#how-it-works">
                See how work comes together
              </a>
            </div>
            <p className="ws-confidence-line">{MARKETING_POSITIONING.tagline}</p>
          </div>
          <WorkspacePreview />
        </div>
        <ul className="ws-home-principles" aria-label="Product principles">
          <li><Check size={15} /> Same governed context</li>
          <li><Check size={15} /> Separate continuity</li>
          <li><ShieldCheck size={15} /> Human control</li>
        </ul>
      </section>

      <section className="ws-context-band" aria-labelledby="context-layer-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">The shared business thread</p>
            <h2 id="context-layer-title">Keep your tools. Share the business context.</h2>
          </div>
          <p>
            Your applications stay where they are. Supported, authorized inputs become role-aware
            views, proposals, and governed actions.
          </p>
        </div>
        <PageHeroVisual slug="home" />
      </section>

      <section className="ws-home-section ws-example-story" aria-labelledby="example-story-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">Illustrative account follow-up</p>
            <h2 id="example-story-title">See one business thread move forward.</h2>
          </div>
          <p>
            This shows the governed product path. It uses no customer data or promised metric.
          </p>
        </div>
        <ol className="ws-example-workflow">
          {FOLLOW_UP_STEPS.map((step, index) => (
            <li key={step.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <FeatureGlyph label={step.title} />
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              {index < FOLLOW_UP_STEPS.length - 1 ? <ArrowRight size={15} aria-hidden="true" /> : null}
            </li>
          ))}
        </ol>
        <a className="ws-story-link" href="/solutions/account-success">
          See the Account Success workflow <ArrowRight size={15} />
        </a>
      </section>

      <section className="ws-home-section" aria-labelledby="product-system-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">One product</p>
          <h2 id="product-system-title">One shared context. Three ways to use it.</h2>
          <p>
            The workspace, AI counterpart, and context layer stay separate.
            They still work from the same governed business reality.
          </p>
        </div>
        <div className="ws-pillar-grid">
          {PRODUCT_PILLARS.map((pillar, index) => (
            <a className={`ws-pillar-card ws-pillar-${index + 1}`} href={pillar.href} key={pillar.title}>
              <div className="ws-card-topline">
                <FeatureGlyph label={pillar.title} />
                <span>{pillar.label}</span>
              </div>
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
              <span className="ws-card-link">Explore <ArrowRight size={15} /></span>
            </a>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="support-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">The supporting system</p>
            <h2 id="support-title">Governed from context to outcome.</h2>
          </div>
          <p>
            Connections, policy, and execution support the work.
            They never replace its meaning.
          </p>
        </div>
        <div className="ws-support-grid">
          {SUPPORT_LAYERS.map((layer) => (
            <a className="ws-support-card" href={layer.href} key={layer.title}>
              <FeatureGlyph label={layer.title} />
              <div>
                <h3>{layer.title}</h3>
                <p>{layer.body}</p>
              </div>
              <ArrowRight className="ws-support-arrow" size={17} />
            </a>
          ))}
        </div>
      </section>

      <section className="ws-home-section" id="how-it-works" aria-labelledby="work-flow-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">How work comes together</p>
          <h2 id="work-flow-title">From scattered signals to checked outcomes.</h2>
          <p>Each step has one job. Reading, approving, and acting stay distinct.</p>
        </div>
        <ol className="ws-home-flow">
          {WORK_STEPS.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{step}</strong>
              {index < WORK_STEPS.length - 1 ? <ArrowRight size={16} aria-hidden="true" /> : null}
            </li>
          ))}
        </ol>
        <p className="ws-proof-line">
          <ShieldCheck size={18} /> Nothing consequential runs until you accept it.
        </p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="boundaries-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">Built for real boundaries</p>
          <h2 id="boundaries-title">Context follows the work and its authority.</h2>
        </div>
        <div className="ws-boundary-grid">
          {BOUNDARIES.map((boundary, index) => (
            <article className="ws-boundary-card" key={boundary.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{boundary.title}</h3>
              <p>{boundary.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-lens-strip" aria-labelledby="lens-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">Start through your work lens</p>
            <h2 id="lens-title">Same workspace. The right view.</h2>
          </div>
          <p>The lens selects your starting work. It creates no separate product.</p>
        </div>
        <nav className="ws-lens-links" aria-label="Workspace lenses">
          {WORKSPACE_LENS_DOORS.map((lens) => (
            <a href={lensOrigin(lens.hostLabel)} key={lens.hostLabel}>
              {lens.title} <ArrowRight size={13} />
            </a>
          ))}
        </nav>
      </section>

      <section className="ws-final-cta" aria-labelledby="final-cta-title">
        <div>
          <p className="ws-eyebrow">Start with the work</p>
          <h2 id="final-cta-title">Stop rebuilding context every morning.</h2>
          <p>Start in My Work. Let trusted context grow around it.</p>
        </div>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href="/solutions/account-success">
            See Account Success <ArrowRight size={16} />
          </a>
          <a className="ws-btn ws-btn-secondary" href="/contact">
            Talk to the team
          </a>
        </div>
      </section>

      <ClaimNote />
    </>
  );
}
