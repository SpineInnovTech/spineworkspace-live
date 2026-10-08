import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import {
  AUTH_ORIGIN,
  lensOrigin,
  lensSignUpUrl,
  SPINE_INNOVLABS_SITE,
  WORKSPACE_LENS_DOORS,
} from "@/lib/workspace-lenses";

import "./workspace-marketing.css";

export function WorkspaceLanding({ fontClassName }: { fontClassName?: string }) {
  const defaultLens = WORKSPACE_LENS_DOORS[0];

  return (
    <div className={`ws-site ${fontClassName ?? ""}`}>
      <header className="ws-header">
        <span className="ws-logo">SpineWorkspace</span>
        <a className="ws-header-link" href={`${AUTH_ORIGIN}/login`}>Sign in</a>
        <a className="ws-header-link" href={`${AUTH_ORIGIN}/signup`}>Sign up</a>
      </header>

      <main className="ws-main">
        <p className="ws-category">{MARKETING_POSITIONING.category}</p>
        <h1 className="ws-headline">
          {MARKETING_POSITIONING.doctrine.headline}{" "}
          <span className="ws-headline-accent">{MARKETING_POSITIONING.doctrine.subhead}</span>
        </h1>
        <p className="ws-support">{MARKETING_POSITIONING.summary}</p>
        <p className="ws-confidence">{MARKETING_POSITIONING.tagline}</p>

        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href={lensSignUpUrl(defaultLens.hostLabel)}>
            {MARKETING_POSITIONING.access.label}
          </a>
          <a className="ws-btn ws-btn-secondary" href="#how-it-works">
            {MARKETING_POSITIONING.secondaryCta.label}
          </a>
        </div>

        <p className="ws-problem">
          The work is already in the tools. The context between them keeps disappearing.
        </p>
        <p className="ws-proof">Nothing consequential runs until you accept it.</p>

        <section className="ws-lenses" aria-labelledby="lens-heading">
          <h2 id="lens-heading" className="ws-lenses-title">Sign in through the lens you work in</h2>
          <ul className="ws-lens-grid">
            {WORKSPACE_LENS_DOORS.map((lens) => (
              <li key={lens.hostLabel}>
                <a href={lensOrigin(lens.hostLabel)} className="ws-lens-link">
                  {lens.title}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" className="ws-section">
          <h2 className="ws-section-title">How work comes together</h2>
          <p className="ws-section-body">
            Sign in through the lens you work in. Land in My Work. Discovery reads the host the company
            already uses. The Twin prepares. A person or policy grants the exact scope. The connected
            system acts. The result is verified.
          </p>
          <ul className="ws-progress">
            <li>
              <strong>Day 1:</strong> My Work, Today, tasks, lists, connect sources.
            </li>
            <li>
              <strong>As context grows:</strong> signals, risks, relationships.
            </li>
            <li>
              <strong>When evidence is sufficient:</strong> account or entity synthesis.
            </li>
          </ul>
        </section>

        <p className="ws-close">Stop rebuilding context every morning.</p>

        <section id="trust" className="ws-trust">
          <p>Historical recall does not grant authority. Scoped access and explicit approval still apply.</p>
        </section>
      </main>

      <footer className="ws-footer">
        <p>
          SpineWorkspace is a{" "}
          <a href={SPINE_INNOVLABS_SITE} rel="noopener noreferrer">
            Spine InnovLabs
          </a>{" "}
          product.
        </p>
      </footer>
    </div>
  );
}
