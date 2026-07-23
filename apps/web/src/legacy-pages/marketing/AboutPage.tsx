import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";

export const meta = {
  title: "About IntegrateWise",
  description:
    "IntegrateWise is building the Operational Capability Platform—unifying AI, applications, teams, and governance into one adaptive fabric.",
  canonical: "https://integratewise.ai/about",
};

export default function AboutPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">About IntegrateWise</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            IntegrateWise is the Operational Capability Platform for the AI era. We connect your AI,
            applications, and teams into a single governed fabric so work gets done seamlessly,
            securely, and at scale.
          </p>
          <div className="mt-8">
            <a
              href="https://app.integratewise.ai/app?signup=1"
              className="inline-flex items-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              Start Free
            </a>
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
