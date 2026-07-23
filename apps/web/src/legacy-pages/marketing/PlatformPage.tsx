import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { platformContent } from "@/content/platform";

export const meta = {
  title: platformContent.headline,
  description: platformContent.subheadline,
  canonical: "https://integratewise.ai/platform",
};

export default function PlatformPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{platformContent.headline}</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">{platformContent.subheadline}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {platformContent.capabilities.map((item) => (
              <div key={item.title} className="rounded-xl border border-border/60 bg-muted/30 p-6">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <a
              href="https://app.integratewise.ai/signup"
              className="inline-flex items-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              {platformContent.ctaPrimary.label}
            </a>
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
