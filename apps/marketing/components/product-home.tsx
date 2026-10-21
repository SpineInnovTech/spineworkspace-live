import { ArrowRight, Check, ShieldCheck } from "lucide-react";

import { FeatureGlyph, PageHeroVisual } from "@/components/marketing-visuals";
import { WorkspacePreview } from "@/components/workspace-preview";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { OrbitalHeroBanner } from "@/components/orbital-hero-banner";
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
  "AI prepares the work",
  "Human reviews the proposal",
  "Authorized action executes",
] as const;

const BOUNDARIES = [
  {
    title: "Human authority",
    body: "AI prepares and recommends. Consequential actions remain governed by the required human approval or policy decision.",
  },
  {
    title: "Context permissions",
    body: "People and AI Twins see only the business context their identity, role, and delegated authority permit.",
  },
  {
    title: "Memory boundaries",
    body: "Personal, team, organizational, and AI continuity stay distinct. Sharing work does not grant access to private memory.",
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
              <a className="ws-btn ws-btn-primary" href="/product/workbench">
                See the workbench <ArrowRight size={16} />
              </a>
              <a className="ws-btn ws-btn-secondary" href="#how-it-works">
                See how work comes together
              </a>
              <a className="ws-btn ws-btn-secondary" href="/contact">
                Start a pilot
              </a>
            </div>
            <p className="ws-home-promise">AI builds the context. Humans keep the authority.</p>
            <p className="ws-confidence-line">{MARKETING_POSITIONING.tagline}</p>
          </div>
          <div className="mt-8 w-full max-w-6xl mx-auto">
            <OrbitalHeroBanner mode="product" />
          </div>
        </div>
        <ul className="ws-home-principles" aria-label="Product principles">
          <li><Check size={15} /> Shared governed context</li>
          <li><Check size={15} /> Scoped memory</li>
          <li><ShieldCheck size={15} /> Human authority</li>
        </ul>
      </section>

      <section className="ws-home-section" aria-labelledby="preview-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">Interactive Workbench Explorer</p>
          <h2 id="preview-title">Experience how work lives across views</h2>
          <p>Explore how the same business context stays linked across table, canvas, graph, and twin surfaces.</p>
        </div>
        <div className="mb-8">
          <WorkbenchHeroPreview />
        </div>
        <WorkspacePreview />
      </section>

      <section className="ws-home-section" id="how-it-works" aria-labelledby="work-flow-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">How work comes together</p>
          <h2 id="work-flow-title">AI prepares. People review. Approved work moves.</h2>
          <p>Context, recommendation, decision, and execution stay visible as separate states.</p>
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
          <ShieldCheck size={18} /> Consequential actions follow the required human or policy decision.
        </p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="boundaries-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">Built for real boundaries</p>
          <h2 id="boundaries-title">Shared context. Clear boundaries.</h2>
          <p>People, systems, and AI each have the right view, the right permissions, and the right role.</p>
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
        <p className="ws-proof-line"><ShieldCheck size={18} /> A proposal is not an action. Approval is.</p>
      </section>

      <section className="ws-context-band" aria-labelledby="context-layer-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">Your ecosystem stays yours</p>
            <h2 id="context-layer-title">Keep your tools. Keep your AI. Connect your ecosystem.</h2>
          </div>
          <p>
            Your systems of record and approved AI hosts stay in place. Spine Workspace carries permitted
            business context into one governed work loop through supported connections.
          </p>
        </div>
        <div className="ws-pillar-grid">
          <article className="ws-pillar-card">
            <div className="ws-card-topline"><FeatureGlyph label="Keep your tools" /><span>Your systems of record</span></div>
            <h3>Keep your tools</h3>
            <p>Keep using your CRM, collaboration, support, engineering, and billing systems. Their source authority remains intact.</p>
          </article>
          <article className="ws-pillar-card">
            <div className="ws-card-topline"><FeatureGlyph label="Keep your AI" /><span>Approved AI hosts</span></div>
            <h3>Keep your AI</h3>
            <p>Use compatible AI hosts through Spine Network MCP, within each host's available capabilities and granted permissions.</p>
          </article>
          <article className="ws-pillar-card">
            <div className="ws-card-topline"><FeatureGlyph label="Shared context" /><span>Spine Fabric</span></div>
            <h3>One connected work loop</h3>
            <p>Bring available facts, relationships, proposals, decisions, and outcomes into permission-aware business context.</p>
          </article>
        </div>
        <p className="ws-ecosystem-note">Host-owned connections are reused only when a supported, authorized route exists; Spine does not automatically inherit private connectors or credentials.</p>
        <PageHeroVisual slug="home" />
      </section>

      <section className="ws-home-section" aria-labelledby="readiness-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">Ready for useful work</p>
          <h2 id="readiness-title">Start with work. Let context grow.</h2>
          <p>A ready-to-work Workbench comes first. Richer domain and account context arrives as authorized sources and evidence become available.</p>
        </div>
        <div className="ws-pillar-grid">
          <article className="ws-pillar-card">
            <div className="ws-card-topline"><FeatureGlyph label="My Work" /><span>Day one</span></div>
            <h3>Start in My Work</h3>
            <p>Find tasks, queues, decisions, and priorities without having to build a new workspace from scratch.</p>
          </article>
          <article className="ws-pillar-card">
            <div className="ws-card-topline"><FeatureGlyph label="Connected systems" /><span>As authorized</span></div>
            <h3>Reuse what you have</h3>
            <p>Connect supported capabilities without replacing your systems of record or rebuilding every integration.</p>
          </article>
          <article className="ws-pillar-card">
            <div className="ws-card-topline"><FeatureGlyph label="Continuity" /><span>Over time</span></div>
            <h3>Build continuity</h3>
            <p>As evidence and permissions allow, context becomes richer across roles, handoffs, and sessions.</p>
          </article>
        </div>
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
          <p className="ws-eyebrow">Explore the product</p>
          <h2 id="product-system-title">One Workbench. One Twin. One Fabric.</h2>
          <p>
            The workspace, AI counterpart, and context layer stay separate.
            They still work from the same governed business reality.
          </p>
        </div>
        <div className="ws-pillar-grid ws-pillar-featured-grid">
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
            <p className="ws-eyebrow">Under the hood</p>
            <h2 id="support-title">Governance and connectivity beneath the work.</h2>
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
          <h2 id="final-cta-title">Evaluate Spine on one real workflow.</h2>
          <p>Begin with the work your team already does. See what shared, governed context can change.</p>
        </div>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href="/contact">
            Start a pilot <ArrowRight size={16} />
          </a>
          <a className="ws-btn ws-btn-secondary" href="/product/workbench">
            See the workbench
          </a>
        </div>
      </section>

      <ClaimNote />
    </>
  );
}
