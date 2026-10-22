import { ArrowRight, Check, ShieldCheck } from "lucide-react";

import { FeatureGlyph, PageHeroVisual } from "@/components/marketing-visuals";
import { ClaimNote } from "@/components/product-sections";
import { WorkspacePreview } from "@/components/workspace-preview";
import type { ContentBlock, SitePage } from "@/lib/page-content";

type SectionBlock = Exclude<ContentBlock, { kind: "h2" }>;
type ContentSection = {
  title?: string;
  blocks: SectionBlock[];
};

type FeatureItem = {
  title: string;
  blocks: Exclude<SectionBlock, { kind: "h3" }>[];
};

function groupSections(blocks: ContentBlock[]): ContentSection[] {
  const sections: ContentSection[] = [];
  let current: ContentSection = { blocks: [] };

  for (const block of blocks) {
    if (block.kind === "h2") {
      if (current.title || current.blocks.length > 0) sections.push(current);
      current = { title: block.text, blocks: [] };
      continue;
    }
    current.blocks.push(block);
  }

  if (current.title || current.blocks.length > 0) sections.push(current);
  return sections;
}

function splitTerm(term: string): { title: string; descriptor?: string } {
  const [title, descriptor] = term.split(" — ", 2);
  return { title, descriptor };
}

function featureItems(blocks: SectionBlock[]): {
  features: FeatureItem[];
  rest: Exclude<SectionBlock, { kind: "h3" }>[];
} {
  const features: FeatureItem[] = [];
  const rest: Exclude<SectionBlock, { kind: "h3" }>[] = [];
  let active: FeatureItem | null = null;

  for (const block of blocks) {
    if (block.kind === "h3") {
      if (active) features.push(active);
      active = { title: block.text, blocks: [] };
      continue;
    }

    if (active && (block.kind === "prose" || block.kind === "lead" || block.kind === "quote")) {
      active.blocks.push(block);
      continue;
    }

    if (active) {
      features.push(active);
      active = null;
    }
    rest.push(block);
  }

  if (active) features.push(active);
  return { features, rest };
}

function RichText({ text }: { text: string }) {
  const chips = text.split(" · ").map((item) => item.trim()).filter(Boolean);

  if (chips.length >= 4) {
    return (
      <ul className="ws-chip-list">
        {chips.map((chip) => (
          <li key={chip}>{chip}</li>
        ))}
      </ul>
    );
  }

  return <p>{text}</p>;
}

function Block({ block }: { block: Exclude<SectionBlock, { kind: "h3" }> }) {
  switch (block.kind) {
    case "lead":
      return <p className="ws-prose ws-lead">{block.text}</p>;
    case "prose":
      return <p className="ws-prose">{block.text}</p>;
    case "quote":
      return <blockquote className="ws-quote">{block.text}</blockquote>;
    case "note":
      return (
        <div className="ws-note">
          <ShieldCheck size={17} aria-hidden="true" />
          <p>{block.text}</p>
        </div>
      );
    case "bullets":
      return (
        <ul className="ws-point-grid">
          {block.items.map((item) => (
            <li key={item}>
              <span className="ws-point-check"><Check size={15} /></span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="ws-step-grid">
          {block.items.map((item, index) => (
            <li key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{item}</p>
            </li>
          ))}
        </ol>
      );
    case "defs":
      return (
        <div className="ws-definition-grid">
          {block.items.map((item) => {
            const term = splitTerm(item.term);
            return (
              <article className="ws-definition-card" key={item.term}>
                <div className="ws-card-topline">
                  <FeatureGlyph label={item.term} />
                  {term.descriptor ? <span>{term.descriptor}</span> : null}
                </div>
                <h3>{term.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      );
    case "cards":
      return (
        <div className="ws-card-grid">
          {block.items.map((item) => (
            <article className="ws-content-card" key={item.title}>
              <FeatureGlyph label={item.title} />
              <h3>{item.title}</h3>
              <RichText text={item.body} />
            </article>
          ))}
        </div>
      );
    default:
      return null;
  }
}

function SectionBody({ blocks }: { blocks: SectionBlock[] }) {
  const { features, rest } = featureItems(blocks);
  const numbered = features.length > 0 && features.every((item) => /^Step\s+\d+/i.test(item.title));

  return (
    <div className="ws-section-content">
      {features.length > 0 ? (
        <div className={numbered ? "ws-feature-grid ws-feature-grid-steps" : "ws-feature-grid"}>
          {features.map((feature, index) => (
            <article className="ws-feature-card" key={feature.title}>
              <div className="ws-feature-card-head">
                <span>{numbered ? String(index + 1).padStart(2, "0") : <FeatureGlyph label={feature.title} />}</span>
                <h3>{feature.title.replace(/^Step\s+\d+:\s*/i, "")}</h3>
              </div>
              {feature.blocks.map((block, blockIndex) => (
                <Block block={block} key={`${feature.title}-${blockIndex}`} />
              ))}
            </article>
          ))}
        </div>
      ) : null}
      {rest.map((block, index) => (
        <Block block={block} key={`${block.kind}-${index}`} />
      ))}
    </div>
  );
}

export function ContentPage({ page, preview }: { page: SitePage; preview?: React.ReactNode }) {
  const sections = groupSections(page.blocks);

  return (
    <>
      <section className="ws-page-hero" aria-labelledby="page-title">
        <div className="ws-page-hero-copy">
          <p className="ws-eyebrow">{page.eyebrow ?? "Spine Workspace"}</p>
          <h1 id="page-title" className="ws-page-title">{page.title}</h1>
          {page.lead ? <p className="ws-page-lead">{page.lead}</p> : null}
          <div className="ws-cta-row">
            <a className="ws-btn ws-btn-primary" href={page.primaryCta.href}>
              {page.primaryCta.label} <ArrowRight size={16} />
            </a>
            {page.secondaryCta ? (
              <a className="ws-btn ws-btn-secondary" href={page.secondaryCta.href}>
                {page.secondaryCta.label}
              </a>
            ) : null}
          </div>
        </div>
        <PageHeroVisual slug={page.slug} />
      </section>

      {page.slug === "workbench" ? (
        <section className="ws-context-band" aria-labelledby="workbench-preview-title">
          <div className="ws-section-intro ws-section-intro-row">
            <div>
              <p className="ws-eyebrow">Workbench structure</p>
              <h2 id="workbench-preview-title">The real workspace shape.</h2>
            </div>
            <p>
              Fixed navigation, role-aware work, linked evidence, approvals, and Twin share one shell.
            </p>
          </div>
          {preview ?? <WorkspacePreview />}
        </section>
      ) : null}

      <div className="ws-content-sections">
        {sections.map((section, index) => {
          const headingId = `section-${index + 1}`;
          return (
            <section
              className={`ws-content-section ${index % 2 === 1 ? "ws-content-section-soft" : ""}`}
              aria-labelledby={section.title ? headingId : undefined}
              key={`${section.title ?? "intro"}-${index}`}
            >
              <div className="ws-content-section-inner">
                {section.title ? (
                  <header className="ws-content-section-heading">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <h2 id={headingId}>{section.title}</h2>
                  </header>
                ) : null}
                <SectionBody blocks={section.blocks} />
              </div>
            </section>
          );
        })}
      </div>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="page-final-title">
        <div>
          <p className="ws-eyebrow">Continue with context</p>
          <h2 id="page-final-title">Move from understanding to the right next step.</h2>
        </div>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href={page.primaryCta.href}>
            {page.primaryCta.label} <ArrowRight size={16} />
          </a>
          {page.secondaryCta ? (
            <a className="ws-btn ws-btn-secondary" href={page.secondaryCta.href}>
              {page.secondaryCta.label}
            </a>
          ) : null}
        </div>
      </section>

      <ClaimNote />
    </>
  );
}
