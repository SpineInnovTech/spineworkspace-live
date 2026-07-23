import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { resourcesContent } from "@/content/resources";

export const meta = {
  title: resourcesContent.headline,
  description: resourcesContent.subheadline,
  canonical: "https://integratewise.ai/resources",
};

export default function ResourcesPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{resourcesContent.headline}</h1>
          <p className="mt-2 text-muted-foreground">{resourcesContent.subheadline}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resourcesContent.items.map((item) =>
              item.href ? (
                <a
                  key={item.title}
                  href={item.href}
                  className="rounded-xl border border-border/60 bg-muted/30 p-6 transition-colors hover:border-border"
                >
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </a>
              ) : (
                <div
                  key={item.title}
                  className="rounded-xl border border-border/60 bg-muted/30 p-6"
                >
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </div>
              )
            )}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
