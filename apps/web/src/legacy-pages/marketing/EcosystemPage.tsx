import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { ecosystemContent } from "@/content/ecosystem";

export const meta = {
  title: ecosystemContent.headline,
  description: ecosystemContent.subheadline,
  canonical: "https://integratewise.ai/ecosystem",
};

export default function EcosystemPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{ecosystemContent.headline}</h1>
          <p className="mt-2 text-muted-foreground">{ecosystemContent.subheadline}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ecosystemContent.categories.map((category) => (
              <div
                key={category.title}
                className="rounded-xl border border-border/60 bg-muted/30 p-6"
              >
                <h3 className="text-lg font-semibold">{category.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{category.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
