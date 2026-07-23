import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { portfolioContent } from "@/content/portfolio";

export const meta = {
  title: "Portfolio | IntegrateWise",
  description: portfolioContent.subheadline,
  canonical: "https://integratewise.ai/portfolio",
};

const KIND_LABELS: Record<string, string> = {
  "case-study": "Case Study",
  reference: "Reference Implementation",
  integration: "Integrations",
};

export default function PortfolioPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{portfolioContent.headline}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{portfolioContent.subheadline}</p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {portfolioContent.items.map((item) => (
              <article
                key={item.title}
                className="rounded-xl border border-border/60 bg-muted/30 p-6"
              >
                <div className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {KIND_LABELS[item.kind]}
                </div>
                <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                <ul className="mt-4 space-y-2">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-2 text-sm text-muted-foreground">
                      <span
                        aria-hidden
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/40"
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
