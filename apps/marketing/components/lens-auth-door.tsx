import type { WorkspaceLens } from "@/lib/workspace-lenses";
import {
  lensSignInUrl,
  lensSignUpUrl,
  SPINE_INNOVLABS_SITE,
  SPINE_WORKSPACE_APEX,
} from "@/lib/workspace-lenses";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

import "./workspace-marketing.css";

type Props = { lens: WorkspaceLens; fontClassName?: string };

export function LensAuthDoor({ lens, fontClassName }: Props) {
  const pageTitle = `Sign in to ${lens.title} · Spine Workspace`;

  return (
    <div className={`ws-site ws-door ${fontClassName ?? ""}`}>
      <header className="ws-header">
        <span className="ws-logo">SpineWorkspace</span>
        <span className="ws-lens-badge">{lens.title}</span>
      </header>

      <main className="ws-main ws-door-main">
        <p className="ws-door-meta">{pageTitle}</p>
        <h1 className="ws-headline ws-door-headline">
          {lens.title}. <span className="ws-headline-accent">Same workspace. Your work.</span>
        </h1>
        <p className="ws-support">
          Sign in or create the workspace seat for this work. You will see the context, evidence, and
          next work this responsibility is allowed to see. You will not see another lens’s private work.
        </p>

        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href={lensSignInUrl(lens.hostLabel)}>Sign in</a>
          <a className="ws-btn ws-btn-secondary" href={lensSignUpUrl(lens.hostLabel)}>Create account</a>
        </div>
        <p className="ws-forgot">
          <a href={lensSignInUrl(lens.hostLabel)}>Forgot access</a>
        </p>

        <blockquote className="ws-work-line">{lens.workLine}</blockquote>
        <p className="ws-section-body">{lens.body}</p>
        {lens.example ? (
          <p className="ws-example">
            <span className="ws-example-label">{lens.example.label}</span>
            <span className="ws-example-sources">Sources: {lens.example.sources}</span>
          </p>
        ) : null}
        <p className="ws-proof">Nothing consequential runs until you accept it.</p>

        <p className="ws-confidence">{MARKETING_POSITIONING.tagline}</p>
        <p className="ws-small-print">
          This is a work lens, not a separate product. Access follows membership and responsibility.
          Any user does not mean every user.
        </p>
      </main>

      <footer className="ws-footer">
        <p>
          <a href={SPINE_INNOVLABS_SITE} rel="noopener noreferrer">Spine InnovLabs</a>
          {" · "}
          <a href={SPINE_WORKSPACE_APEX}>SpineWorkspace home</a>
        </p>
      </footer>
    </div>
  );
}
