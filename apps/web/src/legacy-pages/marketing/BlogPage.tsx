import { MarketingShell } from "@/legacy-pages/marketing/MarketingShell";
import { posts } from "@/content/blog";

export const meta = {
  title: "Blog | IntegrateWise",
  description: "Insights on connected workspaces, AI governance, and operational intelligence.",
  canonical: "https://integratewise.ai/blog",
};

export default function BlogPage() {
  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">Blog</h1>
          <p className="mt-2 text-muted-foreground">
            Insights on connected workspaces, AI governance, and operational intelligence.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="rounded-xl border border-border/60 bg-muted/30 p-6"
              >
                <div className="text-xs font-semibold text-primary">{post.tags[0]}</div>
                <h2 className="mt-2 text-xl font-semibold">{post.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{post.description}</p>
                <div className="mt-4 text-xs text-muted-foreground">
                  {post.date} · {post.readTime}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
