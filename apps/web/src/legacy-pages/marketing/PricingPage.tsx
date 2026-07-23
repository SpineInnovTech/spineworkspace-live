import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { pricingContent } from "@/content/pricing";

export const meta = {
  title: pricingContent.headline,
  description: pricingContent.subheadline,
  canonical: "https://integratewise.ai/pricing",
};

export default function PricingPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{pricingContent.headline}</h1>
          <p className="mt-2 text-muted-foreground">{pricingContent.subheadline}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pricingContent.plans.map((plan) => (
              <div key={plan.name} className="rounded-xl border border-border/60 bg-muted/30 p-6">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 text-2xl font-bold">{plan.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                <a
                  href={plan.href}
                  className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>

          <div className="mt-8 text-sm text-muted-foreground">
            {pricingContent.finePrint.join(" · ")}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
