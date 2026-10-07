"use client";

import Link from "next/link";
import {
  MARKETING_CAPABILITY_AREAS,
  MARKETING_POSITIONING,
} from "@/lib/marketing-positioning";
import { AccountBriefDemo } from "@/components/account-brief-demo";

const ECOSYSTEM_CATEGORIES = [
  "CRM",
  "Support",
  "Billing",
  "Communication",
  "Documents",
  "Engineering",
  "Data",
  "AI tools",
] as const;

const SOLUTION_LENSES = [
  "Account Success",
  "Sales",
  "Finance",
  "Support",
  "RevOps",
  "Marketing",
  "Product & Engineering",
  "Operations",
  "Leadership",
] as const;

const GOVERNANCE_STATES = ["Proposed", "Approved", "Executed", "Verified"] as const;

type WorkspaceHomepageProps = {
  fontClassName: string;
};

export function WorkspaceHomepage({ fontClassName }: WorkspaceHomepageProps) {
  const { access, signIn, secondaryCta, solutionsCta, doctrine } = MARKETING_POSITIONING;

  return (
    <div className={`ab-page ${fontClassName}`}>
      <header className="ab-header">
        <Link href="/" className="ab-brand">
          SpineWorkspace
        </Link>
        <nav className="ab-nav" aria-label="Primary">
          <Link href="/product">Product</Link>
          <a href="#how-it-works">How it works</a>
          <Link href="/solutions">Solutions</Link>
          <Link href="/security">Trust</Link>
          <Link href="/pricing">Pricing</Link>
        </nav>
        <div className="ab-header-actions">
          <a className="ab-quiet-link" href={signIn.href}>
            {signIn.label}
          </a>
          <a className="ab-start" href={access.href}>
            {access.label}
          </a>
        </div>
      </header>

      <main className="ab-main">
        <section className="ab-hero" aria-labelledby="hero-title">
          <p className="ab-eyebrow">{MARKETING_POSITIONING.category}</p>
          <h1 id="hero-title">
            {doctrine.headline}
            <span className="ab-hero-break">{doctrine.subhead}</span>
          </h1>
          <p className="ab-lede">{MARKETING_POSITIONING.summary}</p>
          <p className="ab-anchor-line">{MARKETING_POSITIONING.tagline}</p>
          <div className="ab-hero-actions">
            <a className="ab-start" href={access.href}>
              {access.label}
            </a>
            <a className="ab-quiet-link ab-hero-secondary" href={secondaryCta.href}>
              {secondaryCta.label}
            </a>
          </div>
          <div className="ab-hero-composition" aria-hidden="true">
            <div className="ab-hero-card">
              <p className="ab-hero-card-kicker">Work item</p>
              <p className="ab-hero-card-title">Renewal recovery — Acme Corp</p>
              <ul className="ab-hero-evidence">
                <li>
                  <span>Support ticket #40291</span>
                  <span className="ab-source">Support</span>
                </li>
                <li>
                  <span>Invoice 14 days past terms</span>
                  <span className="ab-source">Billing</span>
                </li>
              </ul>
              <p className="ab-hero-proposed">Proposed: prepare recovery brief</p>
              <p className="ab-hero-state">Approval required</p>
            </div>
          </div>
        </section>

        <section className="ab-section" id="problem" aria-labelledby="problem-title">
          <h2 id="problem-title" className="ab-section-title">
            The tools hold the pieces. You keep rebuilding the story.
          </h2>
          <p className="ab-section-body">
            CRM holds the account. Support holds the issue. Billing holds the invoice. Conversations
            hold the decisions. AI sessions hold another part of the story. Before work can move
            forward, someone has to find the pieces, check what changed, and explain the situation
            again.
          </p>
          <p className="ab-section-close">
            The problem is not another missing tool.
            <br />
            The problem is that context and continuity keep disappearing between them.
          </p>
        </section>

        <section className="ab-section" id="product-breadth" aria-labelledby="breadth-title">
          <h2 id="breadth-title" className="ab-section-title">
            One workspace. More than one way to move work forward.
          </h2>
          <p className="ab-section-body">
            Bring daily work, relevant knowledge, AI assistance, decisions, and follow-through into a
            shared working environment.
          </p>
          <ul className="ab-cap-grid">
            {MARKETING_CAPABILITY_AREAS.map((area) => (
              <li key={area.title} className="ab-cap-card">
                <h3>{area.title}</h3>
                <p>{area.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="ab-section" id="start-work" aria-labelledby="start-work-title">
          <h2 id="start-work-title" className="ab-section-title">
            Start working. Let context grow around the work.
          </h2>
          <p className="ab-section-body">
            Start with My Work, Today, tasks, lists, and queues. Discover the authorized tools and
            capabilities already available through your chosen host, then build the context needed for
            the work at hand.
          </p>
          <p className="ab-section-body ab-emphasis">
            You should not have to reconnect a tool because your role, agent, or session changed.
          </p>
          <ul className="ab-bullet-list">
            <li>Sign in and resolve the workspace.</li>
            <li>Arrive in the working bench.</li>
            <li>Discover the existing authorized ecosystem.</li>
            <li>See readiness, gaps, and connection state inside the bench.</li>
          </ul>
          <p className="ab-section-note">
            Activation Hub lives inside the bench—not a separate product or mandatory connector
            shopping step. New grants require explicit consent; discovery does not imply permission
            to act.
          </p>
        </section>

        <section className="ab-section" id="progressive-context" aria-labelledby="progress-title">
          <h2 id="progress-title" className="ab-section-title">
            Useful before it knows everything. Better as context grows.
          </h2>
          <table className="ab-table">
            <thead>
              <tr>
                <th scope="col">State</th>
                <th scope="col">Experience</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Day 1</td>
                <td>My Work · Today · Tasks · Lists · Queues</td>
              </tr>
              <tr>
                <td>As evidence grows</td>
                <td>Signals · Risks · Relationships · Evidence-backed KPIs</td>
              </tr>
              <tr>
                <td>When evidence is sufficient</td>
                <td>Account / Entity synthesis</td>
              </tr>
            </tbody>
          </table>
          <p className="ab-section-body">
            SpineWorkspace shows what is known, what is stale, what conflicts, and what still needs a
            source. Goals and KPIs come from tenant-owned evidence—not departmental templates. Rich
            synthesis requires evidence, binding, freshness, and reconciliation.
          </p>
        </section>

        <section className="ab-section" id="account-brief-section" aria-labelledby="brief-title">
          <h2 id="brief-title" className="ab-section-title">
            The same business reality. Different work.
          </h2>
          <p className="ab-section-body">
            One account. Any role. Any user. See the context, evidence, and next work relevant to
            your responsibilities and authorized access.
          </p>
          <AccountBriefDemo />
        </section>

        <section className="ab-section" id="human-twin" aria-labelledby="twin-title">
          <h2 id="twin-title" className="ab-section-title">
            Same work. Shared context. Different responsibilities.
          </h2>
          <div className="ab-split-table">
            <div>
              <h3 className="ab-split-heading">Human</h3>
              <ul className="ab-bullet-list">
                <li>Sets intent</li>
                <li>Applies judgment</li>
                <li>Grants approval</li>
                <li>Holds accountability</li>
              </ul>
            </div>
            <div>
              <h3 className="ab-split-heading">Twin</h3>
              <ul className="ab-bullet-list">
                <li>Assembles context</li>
                <li>Explains changes and alternatives</li>
                <li>Prepares work and proposals</li>
                <li>Coordinates bounded assistance and follows up</li>
              </ul>
            </div>
          </div>
          <p className="ab-section-body">
            Shared: Work · Evidence · Business context · Goals · Outcomes. Your Twin helps you work
            across the connected environment without making you manage every underlying agent or
            workflow.
          </p>
          <p className="ab-anchor-line">
            Your Twin can change. Your model can change. Your tools can change. Your continuity should
            not.
          </p>
          <p className="ab-section-note">
            A person&apos;s access does not automatically become the Twin&apos;s access. Discovery,
            memory, and communication do not grant execution authority.
          </p>
        </section>

        <section className="ab-section" id="ecosystem" aria-labelledby="eco-title">
          <h2 id="eco-title" className="ab-section-title">
            Use the connections you already have.
          </h2>
          <p className="ab-section-body">
            When a host already holds an authorized tool connection, SpineWorkspace is designed to use
            that route—not ask you to reconnect the same tool for another role, agent, or session.
          </p>
          <p className="ab-eco-tags">
            {ECOSYSTEM_CATEGORIES.map((cat) => (
              <span key={cat}>{cat}</span>
            ))}
          </p>
          <p className="ab-section-body">
            Native records remain with their source systems. Spine preserves normalized business
            context, relationships, evidence references, and continuity—not a full copy of every
            application.
          </p>
          <p className="ab-section-note">
            Discovered capability, runtime availability, and permission to act are distinct.
            Authorization denied is not permission to bypass through another route. Cross-host routing
            and connection reuse are described as design intent until verified for your environment.
          </p>
        </section>

        <section className="ab-section" id="how-it-works" aria-labelledby="govern-title">
          <h2 id="govern-title" className="ab-section-title">
            Prepare. Approve. Act. Verify. Continue.
          </h2>
          <p className="ab-section-body">
            Review what is proposed, which system will perform it, what may change, and what evidence
            supports the action. Authority applies to an exact plan. Execution happens through the
            authorized route. Completion requires checking the promised effect against the source.
          </p>
          <p className="ab-anchor-line">
            Done does not mean the API returned 200. Done means the outcome was verified.
          </p>
          <ol className="ab-state-flow">
            {GOVERNANCE_STATES.map((state) => (
              <li key={state}>{state}</li>
            ))}
          </ol>
          <p className="ab-section-note">
            Partial, failed, conflicting, and unknown outcomes remain visible. A sent email is not
            customer acceptance or renewal success—the effect the plan promised must be verified.
          </p>
        </section>

        <section className="ab-section" id="knowledge" aria-labelledby="knowledge-title">
          <h2 id="knowledge-title" className="ab-section-title">
            Remember what happened. Govern what becomes shared knowledge.
          </h2>
          <p className="ab-section-body">
            Keep personal context personal. Preserve bounded AI continuity. Publish organizational
            knowledge through a separate governed process.
          </p>
          <p className="ab-emphasis">Approving an action does not approve the lesson inferred from it.</p>
          <table className="ab-table">
            <thead>
              <tr>
                <th scope="col">Action governance</th>
                <th scope="col">Knowledge governance</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Authorizes an exact proposed action</td>
                <td>Reviews a proposed organizational lesson</td>
              </tr>
              <tr>
                <td>Verifies the promised source effect</td>
                <td>Approves what may become shared knowledge</td>
              </tr>
              <tr>
                <td>Records the outcome</td>
                <td>Publishes approved knowledge through the governed path</td>
              </tr>
            </tbody>
          </table>
          <p className="ab-anchor-line">Models are replaceable. Business continuity is not.</p>
        </section>

        <section className="ab-section" id="solutions" aria-labelledby="solutions-title">
          <h2 id="solutions-title" className="ab-section-title">
            One workspace. Different work lenses.
          </h2>
          <p className="ab-eco-tags ab-solutions-tags">
            {SOLUTION_LENSES.map((lens) => (
              <Link key={lens} href="/solutions">
                {lens}
              </Link>
            ))}
          </p>
        </section>

        <section className="ab-section" id="trust" aria-labelledby="trust-title">
          <h2 id="trust-title" className="ab-section-title">
            Your context. Your authority. Your audit trail.
          </h2>
          <p className="ab-section-body">
            Scoped access, tenant boundaries, exact approvals, evidence, and governed sharing—where
            implementation supports the claim for your profile and environment.
          </p>
          <p className="ab-section-note">Historical recall does not grant authority.</p>
          <Link className="ab-quiet-link" href="/security">
            Read trust and security →
          </Link>
        </section>

        <section className="ab-close ab-final" aria-labelledby="closing-title">
          <div>
            <h2 id="closing-title" className="ab-section-title ab-close-title">
              Stop rebuilding context every morning.
            </h2>
            <p className="ab-section-body">
              Bring your work, existing tools, and AI Twin into a workspace built for context,
              coordination, and continuity.
            </p>
          </div>
          <div className="ab-hero-actions ab-close-actions">
            <a className="ab-start" href={access.href}>
              {access.label}
            </a>
            <Link className="ab-quiet-link" href={solutionsCta.href}>
              {solutionsCta.label}
            </Link>
          </div>
        </section>
      </main>

      <footer className="ab-footer">
        <span>SpineWorkspace</span>
        <nav aria-label="Footer">
          <Link href="/product">Product</Link>
          <Link href="/solutions">Solutions</Link>
          <Link href="/security">Trust</Link>
          <Link href="/pricing">Pricing</Link>
        </nav>
      </footer>
    </div>
  );
}
