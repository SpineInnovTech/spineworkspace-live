import { ArrowRight, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { FeatureGlyph } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { DomainWorkbenchPreview } from "@/components/domain-workbench-preview";
import { illustrativeText } from "@/lib/product-story";
import { SOLUTION_DOCS } from "@/lib/solutions-and-resources";
import { lensSignUpUrl, WORKSPACE_LENS_DOORS } from "@/lib/workspace-lenses";

type Props = { params: Promise<{ hostLabel: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hostLabel } = await params;
  const solution = SOLUTION_DOCS[hostLabel];
  if (solution) return { title: solution.seoTitle, description: solution.metaDescription };

  const lens = WORKSPACE_LENS_DOORS.find((item) => item.hostLabel === hostLabel);
  if (lens) return { title: `${lens.title} — Spine Workspace`, description: lens.workLine };
  return { title: "Solution — Spine Workspace" };
}

function splitDetail(line: string): { title?: string; body: string } {
  const divider = line.indexOf(": ");
  if (divider < 0 || divider > 52) return { body: line };
  return { title: line.slice(0, divider), body: line.slice(divider + 2) };
}

export default async function SolutionPage({ params }: Props) {
  const { hostLabel } = await params;
  const solution = SOLUTION_DOCS[hostLabel];

  if (solution) {
    const signupHref = lensSignUpUrl(hostLabel);
    return (
      <ProductFrame>
        <MarketingPageHero
          id="solution-title"
          eyebrow={solution.name}
          title={solution.title}
          lead={solution.lead}
          visualSlug={hostLabel}
          primary={{ label: "Get started", href: signupHref }}
          secondary={{ label: "All solutions", href: "/solutions" }}
        />

        {/* Dedicated Domain Workbench View — Segregated to this specific solution */}
        <section className="ws-content-section ws-content-section-soft" aria-labelledby="workbench-preview-title">
          <div className="ws-content-section-inner">
            <header className="ws-content-section-heading">
              <span>01</span>
              <div>
                <h2 id="workbench-preview-title">Live Workbench View · Governed Projection</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Dedicated operational workspace for {solution.name}. Connects source records, priority signals, and Twin proposals in role context.
                </p>
              </div>
            </header>
            <div className="mt-6">
              <DomainWorkbenchPreview hostLabel={hostLabel} />
            </div>
          </div>
        </section>

        <section className="ws-content-section" aria-labelledby="solution-details-title">
          <div className="ws-content-section-inner">
            <header className="ws-content-section-heading">
              <span>02</span>
              <h2 id="solution-details-title">Keep the full business thread.</h2>
            </header>
            <div className="ws-solution-detail-grid">
              {solution.body.map((line, index) => {
                const detail = splitDetail(line);
                return (
                  <article className="ws-solution-detail-card" key={line}>
                    <div className="ws-card-topline">
                      <FeatureGlyph label={detail.title ?? solution.name} />
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    {detail.title ? <h3>{detail.title}</h3> : null}
                    <p>{detail.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="ws-final-cta" aria-labelledby="solution-final-title">
          <div>
            <p className="ws-eyebrow">Start with one workflow</p>
            <h2 id="solution-final-title">Bring the right context to the next decision.</h2>
          </div>
          <div className="ws-cta-row">
            <a className="ws-btn ws-btn-primary" href={signupHref}>
              Start your workspace <ArrowRight size={16} />
            </a>
            <a className="ws-btn ws-btn-secondary" href="/solutions">All solutions</a>
          </div>
        </section>
        <ClaimNote />
      </ProductFrame>
    );
  }

  const lens = WORKSPACE_LENS_DOORS.find((item) => item.hostLabel === hostLabel);
  if (!lens) notFound();

  return (
    <ProductFrame>
      <MarketingPageHero
        id="solution-title"
        eyebrow={`${lens.title} · Work lens`}
        title={lens.workLine}
        lead={lens.body}
        visualSlug={lens.hostLabel}
        primary={{ label: `Start in ${lens.title}`, href: lensSignUpUrl(lens.hostLabel) }}
        secondary={{ label: "All solutions", href: "/solutions" }}
      />

      {/* Dedicated Domain Workbench View */}
      <section className="ws-content-section ws-content-section-soft" aria-labelledby="workbench-preview-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <div>
              <h2 id="workbench-preview-title">Live Workbench View · Governed Projection</h2>
              <p className="text-sm text-gray-500 mt-1">
                Dedicated operational workspace for {lens.title}. Connects source records, priority signals, and Twin proposals in role context.
              </p>
            </div>
          </header>
          <div className="mt-6">
            <DomainWorkbenchPreview hostLabel={hostLabel} />
          </div>
        </div>
      </section>

      <section className="ws-content-section" aria-labelledby="lens-context-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>02</span>
            <h2 id="lens-context-title">Your responsibility shapes the view.</h2>
          </header>
          <div className="ws-lens-detail-grid">
            {lens.example ? (
              <article className="ws-lens-example-card">
                <p className="ws-eyebrow">Illustrative example</p>
                <h3>{illustrativeText(lens.example.label)}</h3>
                <p>Sources: {lens.example.sources}</p>
              </article>
            ) : null}
            <article className="ws-lens-boundary-card">
              <ShieldCheck size={22} />
              <h3>Same workspace. Scoped access.</h3>
              <p>
                This is a work lens, not a separate product. Access follows membership and responsibility.
              </p>
            </article>
          </div>
        </div>
      </section>
      <ClaimNote />
    </ProductFrame>
  );
}
