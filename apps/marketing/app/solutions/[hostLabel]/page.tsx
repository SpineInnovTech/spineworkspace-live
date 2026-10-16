import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, LensStart } from "@/components/product-sections";
import { illustrativeText } from "@/lib/product-story";
import { WORKSPACE_LENS_DOORS } from "@/lib/workspace-lenses";

type Props = { params: Promise<{ hostLabel: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return WORKSPACE_LENS_DOORS.map((lens) => ({ hostLabel: lens.hostLabel }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hostLabel } = await params;
  const lens = WORKSPACE_LENS_DOORS.find((item) => item.hostLabel === hostLabel);
  if (!lens) return { title: "Solution — SpineWorkspace" };
  return {
    title: `${lens.title} — SpineWorkspace`,
    description: lens.workLine,
  };
}

export default async function SolutionPage({ params }: Props) {
  const { hostLabel } = await params;
  const lens = WORKSPACE_LENS_DOORS.find((item) => item.hostLabel === hostLabel);
  if (!lens) notFound();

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
