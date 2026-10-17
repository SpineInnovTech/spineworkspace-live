import type { ContentBlock, SitePage } from "@/lib/page-content";

function Block({ block }: { block: ContentBlock }) {
  switch (block.kind) {
    case "lead":
      return <p className="ws-prose ws-lead">{block.text}</p>;
    case "prose":
      return <p className="ws-prose">{block.text}</p>;
    case "h2":
      return <h2 className="ws-block-h2">{block.text}</h2>;
    case "h3":
      return <h3 className="ws-block-h3">{block.text}</h3>;
    case "quote":
      return <blockquote className="ws-quote">{block.text}</blockquote>;
    case "note":
      return <p className="ws-note">{block.text}</p>;
    case "bullets":
      return (
        <ul className="ws-capabilities">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="ws-path">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case "defs":
      return (
        <ul className="ws-capabilities">
          {block.items.map((item) => (
            <li key={item.term}>
              <strong>{item.term}</strong>
              <span>{item.body}</span>
            </li>
          ))}
        </ul>
      );
    case "cards":
      return (
        <ul className="ws-solution-grid">
          {block.items.map((item) => (
            <li key={item.title}>
              <div className="ws-solution-cell" aria-hidden={false}>
                <strong>{item.title}</strong>
                <span>{item.body}</span>
              </div>
            </li>
          ))}
        </ul>
      );
    default:
      return null;
  }
}

export function ContentPage({ page }: { page: SitePage }) {
  return (
    <>
      <section className="ws-hero" aria-labelledby="page-title">
        {page.eyebrow ? <p className="ws-support">{page.eyebrow}</p> : null}
        <h1 id="page-title" className="ws-recognition ws-page-title">
          {page.title}
        </h1>
        {page.lead ? <p className="ws-prose ws-lead">{page.lead}</p> : null}
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href={page.primaryCta.href}>
            {page.primaryCta.label}
          </a>
          {page.secondaryCta ? (
            <a className="ws-btn ws-btn-secondary" href={page.secondaryCta.href}>
              {page.secondaryCta.label}
            </a>
          ) : null}
        </div>
      </section>
      {page.blocks.map((block, i) => (
        <section className="ws-story-section" key={i}>
          <Block block={block} />
        </section>
      ))}
      <section className="ws-story-section">
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href={page.primaryCta.href}>
            {page.primaryCta.label}
          </a>
          {page.secondaryCta ? (
            <a className="ws-btn ws-btn-secondary" href={page.secondaryCta.href}>
              {page.secondaryCta.label}
            </a>
          ) : null}
        </div>
      </section>
    </>
  );
}
