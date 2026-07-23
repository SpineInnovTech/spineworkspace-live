import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";

export const meta = {
  title: "Contact IntegrateWise",
  description: "Get in touch with IntegrateWise for sales, support, and partnerships.",
  canonical: "https://integratewise.ai/contact",
};

export default function ContactPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
          <p className="mt-2 text-muted-foreground">Email us at connect@integratewise.ai.</p>
        </section>
      </div>
    </MarketingShell>
  );
}
