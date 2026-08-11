import { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { posts } from "@/content/blog";

export const metadata: Metadata = {
  title: "Blog | IntegrateWise",
  description: "Insights on operational continuity, AI governance, and the Spine architecture.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog | IntegrateWise",
    description: "Insights on operational continuity, AI governance, and the Spine architecture.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <Header />
      <main id="main">
        <section className="py-24 md:py-32 px-6 md:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">Blog</h1>
            <p className="text-xl text-white/60 mb-12">
              Insights on operational continuity, AI governance, and the Spine architecture.
            </p>
          </div>
          <div className="mx-auto max-w-3xl space-y-8">
            {[...posts]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((post) => (
                <article
                  key={post.slug}
                  className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors"
                >
                  <time
                    dateTime={post.date}
                    className="text-sm font-medium text-white/40 block mb-2"
                  >
                    {new Date(post.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      timeZone: "UTC",
                    })}
                  </time>
                  <h2 className="text-2xl font-bold text-white mb-3">{post.title}</h2>
                  <p className="text-white/60 mb-4">{post.description}</p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
                  >
                    Read more <span>→</span>
                  </Link>
                </article>
              ))}
          </div>
        </section>
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
