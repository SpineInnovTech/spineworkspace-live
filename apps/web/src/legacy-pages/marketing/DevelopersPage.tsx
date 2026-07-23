import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { developersContent } from "@/content/developers";

export const meta = {
  title: developersContent.headline,
  description: developersContent.subheadline,
  canonical: "https://integratewise.ai/developers",
};

export default function DevelopersPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{developersContent.headline}</h1>
          <p className="mt-2 text-muted-foreground">{developersContent.subheadline}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {developersContent.sections.map((item) => (
              <div key={item.title} className="rounded-xl border border-border/60 bg-muted/30 p-6">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
