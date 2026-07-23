import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { changelog, CATEGORY_LABELS } from "@/content/changelog";

export const meta = {
  title: "Changelog | IntegrateWise",
  description: "Releases, features, improvements, fixes, and security updates.",
  canonical: "https://integratewise.ai/changelog",
};

const CATEGORY_STYLES: Record<string, string> = {
  feature: "bg-emerald-50 text-emerald-700 border-emerald-200",
  improvement: "bg-blue-50 text-blue-700 border-blue-200",
  fix: "bg-amber-50 text-amber-700 border-amber-200",
  security: "bg-violet-50 text-violet-700 border-violet-200",
};

export default function ChangelogPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-4xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">Changelog</h1>
          <p className="mt-2 text-muted-foreground">
            Releases, features, improvements, fixes, and security updates.
          </p>

          <div className="mt-12 space-y-10">
            {changelog.map((entry) => (
              <article
                key={`${entry.date}-${entry.title}`}
                className="rounded-xl border border-border/60 bg-muted/30 p-6"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <time className="text-xs font-medium text-muted-foreground">{entry.date}</time>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_STYLES[entry.category]}`}
                  >
                    {CATEGORY_LABELS[entry.category]}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-semibold">{entry.title}</h2>
                <ul className="mt-4 space-y-2">
                  {entry.items.map((item) => (
                    <li key={item} className="flex gap-2 text-sm text-muted-foreground">
                      <span
                        aria-hidden
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/40"
                      />
                      {item}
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
