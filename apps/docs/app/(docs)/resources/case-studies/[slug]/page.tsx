import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@spineworkspace/ui";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { cms } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = await cms.getCaseStudyBySlug(slug);
  if (!study) notFound();

  return (
    <div className="min-h-screen">
      <Navbar />

      <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <Link
          href="/resources/case-studies"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All case studies
        </Link>

        <header className="mt-8">
          {study.industry ? (
            <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {study.industry}
            </span>
          ) : null}
          <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            {study.title}
          </h1>
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            {study.company} · {study.publishedAt}
          </p>
          <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
            {study.summary}
          </p>
        </header>

        <section aria-labelledby="case-study-results" className="mt-12 rounded-lg border-2 border-primary/20 bg-primary/5 p-8">
          <h2 id="case-study-results" className="font-semibold">
            Results
          </h2>
          <ul className="mt-6 space-y-4">
            {study.results.map((result, index) => {
              const metric = typeof result === "string" ? result : result.metric;
              const value = typeof result === "string" ? null : result.value;
              return (
                <li key={typeof result === "string" ? index : result.metric} className="flex items-start gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                  <div>
                    {value ? <p className="text-lg font-medium">{value}</p> : null}
                    <p className="text-sm text-muted-foreground">{metric}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-12 flex flex-wrap gap-4 border-t border-border pt-8">
          <Button asChild>
            <Link href="https://spineworkspace.com/get-started">
              Start Free <ArrowRight className="ml-2 size-4" aria-hidden />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="https://spineworkspace.com/contact">Talk to sales</Link>
          </Button>
        </div>
      </article>

      <Footer />
    </div>
  );
}
