import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { workbenchesContent } from "@/content/workbenches";

export const meta = {
  title: workbenchesContent.headline,
  description: workbenchesContent.subheadline,
  canonical: "https://integratewise.ai/workbenches",
};

export default function WorkbenchesPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">{workbenchesContent.headline}</h1>
          <p className="mt-2 text-muted-foreground">{workbenchesContent.subheadline}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {workbenchesContent.roles.map((role) => (
              <div key={role.title} className="rounded-xl border border-border/60 bg-muted/30 p-6">
                <h3 className="text-lg font-semibold">{role.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{role.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
