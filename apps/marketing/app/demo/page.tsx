import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { ArrowRight, Play } from "lucide-react";

export const metadata: Metadata = {
  title: "Demo | IntegrateWise",
  description:
    "See IntegrateWise in action — watch how the self-organizing workspace connects your tools and preserves context.",
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Demo", url: "https://integratewise.ai/demo" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              See it in action
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Watch how IntegrateWise connects your tools, preserves context, and
              helps work move forward.
            </p>
          </div>
        </section>

        <section className="px-6 pb-12 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <div className="aspect-video rounded-xl border bg-card flex items-center justify-center">
              <div className="text-center">
                <Play className="w-16 h-16 text-primary mx-auto mb-4" />
                <p className="text-lg font-medium">Product Demo</p>
                <p className="text-sm text-muted-foreground">
                  3 minute walkthrough
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 pb-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-2xl font-semibold mb-4">
              Ready to try it yourself?
            </h2>
            <p className="text-muted-foreground mb-8">
              Start free and connect your first tool in under 2 minutes.
            </p>
            <a
              href="https://app.spineworkspace.com/sign-up"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90"
            >
              Start Free
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
