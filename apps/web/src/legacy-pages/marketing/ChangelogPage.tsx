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

function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed
    .toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    })
    .toUpperCase();
}

export default function ChangelogPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
          <aside className="relative lg:sticky lg:top-0 lg:h-screen lg:w-[42%] lg:shrink-0">
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.18] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:10px_10px]"
            />
            <div className="relative flex h-full flex-col justify-end px-6 py-20 lg:px-12 lg:py-16">
              <p className="font-serif text-sm italic text-muted-foreground">(changelog)</p>
              <h1 className="mt-2 font-serif text-5xl tracking-tight lg:text-6xl">
                What&apos;s New?
              </h1>
              <p className="mt-6 text-sm text-muted-foreground">
                Everything shipped on the IntegrateWise platform — Workbench, Spine, capabilities,
                and governance.
              </p>
              <form
                className="mt-6 flex max-w-sm items-center gap-2"
                onSubmit={(event) => event.preventDefault()}
              >
                <label className="sr-only" htmlFor="changelog-email">
                  Email address
                </label>
                <input
                  id="changelog-email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="h-10 flex-1 rounded-full border border-border/60 bg-background px-4 text-sm outline-none focus:border-foreground/40"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to changelog updates"
                  className="h-10 w-10 shrink-0 rounded-full bg-foreground text-background transition-opacity hover:opacity-90"
                >
                  →
                </button>
              </form>
            </div>
          </aside>

          <main className="flex-1 border-border/60 px-6 py-20 lg:border-l lg:px-12">
            <div className="space-y-16">
              {changelog.map((entry) => (
                <article
                  key={`${entry.date}-${entry.title}`}
                  className="border-b border-border/60 pb-16 last:border-b-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <time
                      dateTime={entry.date}
                      className="text-xs font-medium tracking-[0.18em] text-muted-foreground"
                    >
                      {formatDate(entry.date)}
                    </time>
                    {entry.version ? (
                      <span className="rounded-full border border-border/60 px-2 py-0.5 text-[11px] font-semibold">
                        {entry.version}
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_STYLES[entry.category]}`}
                    >
                      {CATEGORY_LABELS[entry.category]}
                    </span>
                    {entry.period ? (
                      <span className="text-[11px] text-muted-foreground">{entry.period}</span>
                    ) : null}
                  </div>

                  <h2 className="mt-4 text-2xl font-semibold tracking-tight">{entry.title}</h2>

                  {entry.description ? (
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {entry.description}
                    </p>
                  ) : null}

                  <ul className="mt-6 space-y-2">
                    {entry.items.map((item) => (
                      <li key={item} className="flex gap-3 text-sm text-muted-foreground">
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
          </main>
        </div>
      </div>
    </MarketingShell>
  );
}
