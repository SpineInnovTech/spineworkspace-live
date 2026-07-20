import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MarketingShell } from "@/pages/marketing/MarketingShell";

export const meta = {
  title: "Docs | IntegrateWise",
  description: "Architecture docs, platform specs, and operational runbooks.",
  canonical: "https://integratewise.ai/docs",
};

// Only the curated developer/partner docs set is published; the wider repo
// docs tree (internal, IP, sales) must never reach the marketing bundle.
const siteDocs = import.meta.glob("../../../../../docs/site/content/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

type DocEntry = {
  slug: string;
  title: string;
  path: string;
  content: string;
};

function titleFrom(content: string, fallback: string): string {
  const heading = content.match(/^#\s+(.+)$/m);
  return heading ? heading[1].trim() : fallback;
}

const entries: DocEntry[] = Object.entries(siteDocs)
  .map(([path, content]) => {
    const fileName = path.split("/").pop()!.replace(/\.md$/, "");
    const slug = fileName.toLowerCase();
    const fallbackTitle = fileName.replace(/^\d+-/, "").replace(/-/g, " ");
    return {
      slug,
      title: titleFrom(content, fallbackTitle),
      path: `/docs/${slug}`,
      content,
    };
  })
  .filter((entry) => entry.slug && !entry.slug.startsWith("."))
  .sort((a, b) => a.slug.localeCompare(b.slug));

function getDoc(slug: string): DocEntry | null {
  return entries.find((entry) => entry.slug === slug.toLowerCase()) || null;
}

export default function DocsPage({ slug }: { slug?: string }) {
  const active = slug ? getDoc(slug) : null;

  if (active) {
    return (
      <MarketingShell meta={{ ...meta, canonical: `https://integratewise.ai/docs/${active.slug}` }}>
        <div className="min-h-screen bg-background">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="mb-10">
              <a href="/docs" className="text-sm text-muted-foreground hover:text-foreground">
                ← Back to docs
              </a>
            </div>
            <article className="prose prose-slate max-w-3xl">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{active.content}</ReactMarkdown>
            </article>
          </div>
        </div>
      </MarketingShell>
    );
  }

  return (
    <MarketingShell meta={meta}>
      <div className="min-h-screen bg-background">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h1 className="text-3xl font-semibold tracking-tight">Docs</h1>
          <p className="mt-2 text-muted-foreground">
            Architecture docs, platform specs, and operational runbooks.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry) => (
              <a
                key={entry.slug}
                href={entry.path}
                className="rounded-xl border border-border/60 bg-muted/30 p-6 hover:border-border"
              >
                <div className="text-sm font-semibold">{entry.title}</div>
                <div className="mt-2 text-xs text-muted-foreground">{entry.path}</div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
