import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, LensStart } from "@/components/product-sections";
import { illustrativeText } from "@/lib/product-story";
import { WORKSPACE_LENS_DOORS } from "@/lib/workspace-lenses";
import { SOLUTION_DOCS } from "@/lib/solutions-and-resources";

type Props = { params: Promise<{ hostLabel: string }> };

// This worker has assets and no prerender cache. A static fallback of false 404s.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hostLabel } = await params;
  const lens = WORKSPACE_LENS_DOORS.find((item) => item.hostLabel === hostLabel);
  if (lens) {
    return { title: `${lens.title} — SpineWorkspace`, description: lens.workLine };
  }
  const doc = SOLUTION_DOCS[hostLabel];
  if (doc) {
    return { title: doc.seoTitle, description: doc.metaDescription };
  }
  return { title: "Solution — SpineWorkspace" };
}

export default async function SolutionPage({ params }: Props) {
  const { hostLabel } = await params;
  const lens = WORKSPACE_LENS_DOORS.find((item) => item.hostLabel === hostLabel);

  if (lens) {
    return (
      <ProductFrame>
        <section className="ws-hero" aria-labelledby="solution-title">
          <p className="ws-support">
            {lens.title}. Same workspace. Your work.
          </p>
          <h1 id="solution-title" className="ws-recognition">
            {lens.workLine}
          </h1>
          <p className="ws-prose">{lens.body}</p>
          {lens.example ? (
            <p className="ws-example">
              <span className="ws-example-label">Illustrative.</span>
              <span>{illustrativeText(lens.example.label)}</span>
              <span className="ws-example-sources">Sources: {lens.example.sources}</span>
            </p>
          ) : null}
          <LensStart hostLabel={lens.hostLabel} title={lens.title} />
          <p className="ws-small-print">
            This is a work lens, not a separate product. Access follows membership and responsibility.
            Any user does not mean every user.
          </p>
        </section>
        <ClaimNote />
      </ProductFrame>
    );
  }

  const doc = SOLUTION_DOCS[hostLabel];
  if (!doc) notFound();

  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="solution-title">
        <p className="ws-support">{doc.name}. Same workspace. Your work.</p>
        <h1 id="solution-title" className="ws-recognition ws-page-title">
          {doc.title}
        </h1>
        <p className="ws-prose ws-lead">{doc.lead}</p>
      </section>
      <section className="ws-story-section">
        <ul className="ws-capabilities">
          {doc.body.map((line) => {
            const [head, ...rest] = line.split(": ");
            const hasLabel = rest.length > 0 && head.length < 48;
            return (
              <li key={line}>
                {hasLabel ? (
                  <>
                    <strong>{head}.</strong> {rest.join(": ")}
                  </>
                ) : (
                  line
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="ws-story-section">
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href="https://app.spineworkspace.com/signup">
            Get started
          </a>
          <a className="ws-btn ws-btn-secondary" href="/solutions">
            All solutions
          </a>
        </div>
      </section>
      <ClaimNote />
    </ProductFrame>
  );
}
