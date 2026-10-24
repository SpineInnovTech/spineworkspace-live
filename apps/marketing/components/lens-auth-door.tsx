import { ArrowRight, ShieldCheck } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { PageHeroVisual } from "@/components/marketing-visuals";
import { ClaimNote } from "@/components/product-sections";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { COMPANY_SITE } from "@/lib/product-paths";
import { referralUrl } from "@/lib/site-links";
import type { WorkspaceLens } from "@/lib/workspace-lenses";
import {
  lensSignInUrl,
  lensSignUpUrl,
  SPINE_WORKSPACE_APEX,
} from "@/lib/workspace-lenses";

import "./workspace-marketing.css";

type Props = { lens: WorkspaceLens; fontClassName?: string };

export function LensAuthDoor({ lens, fontClassName }: Props) {
  return (
    <div className={`ws-site ws-door ${fontClassName ?? ""}`}>
      <AnimatedGridPattern className="ws-site-grid" />
      <div className="ws-site-aurora" aria-hidden="true" />
      <a className="ws-skip" href="#content">Skip to content</a>
      <header className="ws-door-header">
        <a className="ws-logo" href={SPINE_WORKSPACE_APEX} aria-label="SpineWorkspace home">
          <BrandMark />
          <span>SpineWorkspace</span>
        </a>
        <span className="ws-lens-badge">{lens.title}</span>
      </header>

      <main id="content" className="ws-door-shell">
        <section className="ws-door-copy" aria-labelledby="door-title">
          <p className="ws-eyebrow">{lens.title} · Work lens</p>
          <h1 id="door-title" className="ws-page-title">
            {lens.title}. <span className="ws-headline-accent">Same workspace. Your work.</span>
          </h1>
          <p className="ws-page-lead">
            Sign in or create the workspace seat for this work. You will see only the context,
            evidence, and next work this responsibility is allowed to see.
          </p>
          <div className="ws-cta-row">
            <a className="ws-btn ws-btn-primary" href={lensSignInUrl(lens.hostLabel)}>
              Sign in <ArrowRight size={16} />
            </a>
            <a className="ws-btn ws-btn-secondary" href={lensSignUpUrl(lens.hostLabel)}>
              Create account
            </a>
          </div>
          <a className="ws-forgot" href={lensSignInUrl(lens.hostLabel)}>Forgot access</a>
        </section>

        <section className="ws-door-visual" aria-label={`${lens.title} lens context`}>
          <PageHeroVisual slug={lens.hostLabel} />
          <p className="ws-illustrative-label">Illustrative view</p>
          <blockquote className="ws-work-line">{lens.workLine}</blockquote>
          {lens.example ? (
            <div className="ws-example">
              <span className="ws-example-label">Illustrative example</span>
              <span>{lens.example.label}</span>
              <span className="ws-example-sources">Sources: {lens.example.sources}</span>
            </div>
          ) : null}
          <p className="ws-proof-line">
            <ShieldCheck size={17} /> Nothing consequential runs until you accept it.
          </p>
        </section>
      </main>

      <div className="ws-story">
        <ClaimNote />
      </div>

      <footer className="ws-door-footer">
        <p>{MARKETING_POSITIONING.tagline}</p>
        <p>
          SpineWorkspace is built by{" "}
          <a href={referralUrl(COMPANY_SITE, "spineworkspace")} rel="noopener noreferrer">{MARKETING_POSITIONING.companyName}</a>.
        </p>
      </footer>
    </div>
  );
}
