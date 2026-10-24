import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileCheck2,
  FileText,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { FeatureGlyph, PageHeroVisual } from "@/components/marketing-visuals";
import { ClaimNote } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

/**
 * Homepage — SpineWorkspace Product Website Content Master (Refined, 22 Oct
 * 2026), section 01. Copy remains verbatim; presentation follows the shared
 * premium marketing system.
 */

const HERO = MARKETING_POSITIONING.hero;

const BENEFITS = [
  {
    title: "Understand what matters",
    body: "Review the account, goal or commitment with the evidence and history that explain it.",
  },
  {
    title: "Prepare a useful next step",
    body: "Work with your Twin to investigate a change, summarize the situation or draft a proposal.",
  },
  {
    title: "Decide with the evidence in view",
    body: "Inspect the rationale, affected records and uncertainty before approving consequential work.",
  },
  {
    title: "Continue from the last decision",
    body: "Keep the decision, execution status and unresolved questions available to the next person.",
  },
] as const;

const HOW_STEPS = [
  {
    step: "01",
    title: "Establish the context",
    body: "Bring the authorized account information, evidence and history into view.",
  },
  {
    step: "02",
    title: "Prepare with your Twin",
    body: "Investigate the situation and prepare a proposed next step from that context.",
  },
  {
    step: "03",
    title: "Review, decide and continue",
    body: "Review and approve according to policy. Runtime governs execution, and the result stays connected to the work.",
  },
] as const;

const COMPONENTS = [
  {
    name: "Fabric",
    body: "Assembles authorized records, evidence, goals, decisions and outcomes into shared context.",
  },
  {
    name: "Workbench",
    body: "Provides the main working place and role-aware surfaces for people.",
  },
  {
    name: "Twin",
    body: "Investigates the context and prepares the next step within its delegated scope.",
  },
  {
    name: "Runtime",
    body: "Evaluates authority, governs execution and reconciles observable outcomes.",
  },
  {
    name: "Spine Network",
    body: "Connects compatible external environments to governed context and work continuity.",
  },
] as const;

const RECORDS = [
  { label: "CRM", icon: Database },
  { label: "Support", icon: MessagesSquare },
  { label: "Finance & contracts", icon: FileCheck2 },
  { label: "Documents & messages", icon: FileText },
] as const;

export function ProductHome() {
  return (
    <>
      <section className="ws-home-hero" aria-labelledby="home-title">
        <div className="ws-home-hero-copy">
          <p className="ws-eyebrow">{HERO.eyebrow}</p>
          <h1 id="home-title" className="ws-home-title">
            {HERO.headline} <em>{HERO.accent}</em>
          </h1>
          <p className="ws-home-lead">{HERO.lead}</p>
          <p className="ws-home-sub">{HERO.body}</p>
          <div className="ws-cta-row ws-cta-row-center">
            <Link className="ws-btn ws-btn-primary" href="/get-started">
              Get started <ArrowRight size={16} />
            </Link>
            <Link className="ws-btn ws-btn-secondary" href="/how-it-works">
              See how it works
            </Link>
          </div>
          <p className="ws-confidence-line">
            <ShieldCheck size={14} aria-hidden="true" /> {HERO.supporting}
          </p>
        </div>
        <div className="ws-home-hero-visual">
          <WorkbenchHeroPreview />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <section className="ws-home-section ws-editorial-split" aria-labelledby="gap-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">THE GAP</p>
          <h2 id="gap-title">Your tools hold the records. Your team keeps rebuilding the story.</h2>
        </div>
        <div className="ws-section-body">
          <div className="ws-prose-stack">
            <p>
              A CRM holds the relationship. Support holds the incidents. Finance and contracts hold the
              obligations. Documents and messages hold the agreements and decisions.
            </p>
            <p>
              To understand an account, someone still has to piece together what changed, what was
              promised, what matters now and who needs to decide.
            </p>
            <p>
              A handoff, a new AI session or a tool switch can mean doing that work again. AI working from
              fragments inherits the same gap.
            </p>
          </div>
          <div className="ws-record-fragments" aria-label="Business records remain distributed across tools">
            {RECORDS.map(({ label, icon: Icon }) => (
              <span key={label}>
                <Icon size={15} aria-hidden="true" /> {label}
              </span>
            ))}
            <strong>
              <span>What changed</span>
              <span>What was promised</span>
              <span>What matters now</span>
              <span>Who needs to decide</span>
            </strong>
          </div>
        </div>
      </section>

      <section className="ws-home-section ws-context-section" aria-labelledby="workspace-title">
        <div className="ws-context-copy">
          <div className="ws-section-intro">
            <p className="ws-eyebrow">ONE GOVERNED VIEW</p>
            <h2 id="workspace-title">The context people and AI need to work together.</h2>
          </div>
          <div className="ws-prose-stack">
            <p>
              Fabric assembles authorized records, evidence, goals, decisions and outcomes into shared
              business context. Your CRM, support, finance, contract and document systems remain the
              systems of record.
            </p>
            <p>
              People work in role-aware surfaces. The Twin prepares the next step from that context.
              Humans decide and approve. Runtime governs execution.
            </p>
            <p>
              Context and decisions carry forward so the story does not have to be rebuilt on every
              handoff or tool switch.
            </p>
            <p className="ws-home-note">
              One governed view means consistent context. Each person&rsquo;s visibility and capabilities
              still follow their role and permissions.
            </p>
          </div>
        </div>
        <div className="ws-context-visual">
          <PageHeroVisual slug="fabric" />
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby="benefits-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">WHAT THAT GIVES YOU</p>
          <h2 id="benefits-title">What that gives you</h2>
        </div>
        <div className="ws-card-grid ws-benefit-grid">
          {BENEFITS.map((item, index) => (
            <MagicCard className="ws-content-card ws-benefit-card" key={item.title}>
              <div className="ws-card-topline">
                <FeatureGlyph label={item.title} />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </MagicCard>
          ))}
        </div>
        <Link className="ws-story-link" href="/demo">
          Walk through an example <ArrowRight size={15} />
        </Link>
      </section>

      <section className="ws-home-section ws-home-section-soft ws-distinction-section" aria-labelledby="distinction-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">WHAT STAYS TOGETHER</p>
          <h2 id="distinction-title">The evidence, the decision and the outcome.</h2>
        </div>
        <div className="ws-distinction-layout">
          <div className="ws-prose-stack">
            <p>
              SpineWorkspace keeps AI preparation tied to its evidence, an action tied to its authority,
              and the outcome tied to the work that required it.
            </p>
            <p>
              That connection helps the next person understand what was decided, why it matters and what
              still needs attention.
            </p>
            <Link className="ws-story-link" href="/compare">
              Compare the approaches <ArrowRight size={15} />
            </Link>
          </div>
          <div className="ws-continuity-rail" role="img" aria-label="Evidence, decision, and outcome remain connected">
            {["Evidence", "Decision", "Outcome"].map((label, index) => (
              <div key={label}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{label}</strong>
                <CheckCircle2 size={17} aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-home-section" id="how-it-works" aria-labelledby="how-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">FROM CONTEXT TO OUTCOME</p>
          <h2 id="how-title">How it works</h2>
        </div>
        <ol className="ws-process-grid">
          {HOW_STEPS.map((step) => (
            <li key={step.step}>
              <span className="ws-process-number">{step.step}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link className="ws-story-link" href="/how-it-works">
          See the full flow <ArrowRight size={15} />
        </Link>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="foundation-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">HOW THE PIECES FIT</p>
          <h2 id="foundation-title">The foundation underneath</h2>
        </div>
        <div className="ws-component-grid">
          {COMPONENTS.map((component, index) => (
            <MagicCard className={`ws-component-card ws-component-card-${index + 1}`} key={component.name}>
              <div className="ws-card-topline">
                <FeatureGlyph label={component.name} />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3>{component.name}</h3>
              <p>{component.body}</p>
            </MagicCard>
          ))}
        </div>
        <p className="ws-home-note">People retain decision and approval authority throughout the work.</p>
        <Link className="ws-story-link" href="/platform">
          Explore the platform <ArrowRight size={15} />
        </Link>
      </section>

      <section className="ws-home-section" aria-labelledby="begin-title">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">INITIAL WORKFLOW FOCUS</p>
          <h2 id="begin-title">Account Success and Technical Account Success.</h2>
          <p>
            Account work depends on goals, relationships, support history, technical issues and
            commitments held across systems. Our initial focus brings that context into the decisions
            these teams own.
          </p>
        </div>
        <div className="ws-workflow-focus-grid">
          <MagicCard className="ws-workflow-focus-card">
            <span>INITIAL WORKFLOW FOCUS</span>
            <h3>Account Success</h3>
            <Link className="ws-story-link" href="/solutions/account-success">
              Explore Account Success <ArrowRight size={15} />
            </Link>
          </MagicCard>
          <MagicCard className="ws-workflow-focus-card">
            <span>INITIAL WORKFLOW FOCUS</span>
            <h3>Technical Account Success</h3>
            <Link className="ws-story-link" href="/solutions/technical-account-success">
              Explore Technical Account Success <ArrowRight size={15} />
            </Link>
          </MagicCard>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft ws-environment-section" aria-labelledby="environment-title">
        <div>
          <div className="ws-section-intro">
            <p className="ws-eyebrow">YOUR EXISTING ENVIRONMENT</p>
            <h2 id="environment-title">Keep your tools. Continue the work across them.</h2>
          </div>
          <div className="ws-prose-stack">
            <p>
              Use the context and capabilities your existing systems and connected environments are
              authorized to expose.
            </p>
            <p>
              Spine Network MCP and Continuity Bridge support participation from compatible AI hosts and
              development environments. The Workbench remains the main working place.
            </p>
          </div>
          <Link className="ws-story-link" href="/connections">
            Understand connections and access <ArrowRight size={15} />
          </Link>
        </div>
        <PageHeroVisual slug="spine-network" />
      </section>

      <section className="ws-final-cta" aria-labelledby="closing-title">
        <div>
          <h2 id="closing-title">Start with a decision your team needs to make.</h2>
          <p>
            Bring an account or workflow whose story is spread across systems. Evaluate how shared
            context, AI preparation and human review can help you carry it forward.
          </p>
          <p className="ws-confidence-line">{MARKETING_POSITIONING.closingLine}</p>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/get-started">
            Get started <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/contact">
            Contact for evaluation
          </Link>
        </div>
      </section>

      <ClaimNote />
    </>
  );
}
