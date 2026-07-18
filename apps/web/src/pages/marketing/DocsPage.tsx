import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MarketingShell } from "@/pages/marketing/MarketingShell";

export const meta = {
  title: "Docs | IntegrateWise",
  description: "Architecture docs, platform specs, and operational runbooks.",
  canonical: "https://integratewise.ai/docs",
};

const rootDocs = import.meta.glob("/docs/**/*.md", { eager: true, query: "?url", import: "default" }) as Record<string, { default?: string }>;

type DocEntry = {
  slug: string;
  title: string;
  path: string;
};

const entries: DocEntry[] = Object.entries(rootDocs)
  .map(([path, mod]) => {
    const filePath = path.replace(/^\/docs\//, "");
    const slug = filePath.replace(/\/index\.md$/, "").replace(/\.md$/, "");
    const title = filePath.split("/").pop()!.replace(/\.md$/, "").replace(/-/g, " ");
    return { slug, title, path: `/docs/${slug}` };
  })
  .filter((entry) => entry.slug && !entry.slug.startsWith("."))
  .sort((a, b) => a.title.localeCompare(b.title));

function getDoc(slug: string): { title: string; content: string } | null {
  const found = rootDocs[`/docs/${slug}.md`] || rootDocs[`/docs/${slug}/index.md`];
  if (!found?.default) return null;
  const title = slug.replace(/-/g, " ");
  const content = found.default;
  if (!content) return null;
  return { title, content };
}

export default function DocsPage({ slug }: { slug?: string }) {
  const active = slug ? getDoc(slug) : null;

  if (active) {
    return (
      <MarketingShell meta={{ ...meta, canonical: `https://integratewise.ai/docs/${slug}` }}>
        <div className="min-h-screen bg-background">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="mb-10">
              <a href="/docs" className="text-sm text-muted-foreground hover:text-foreground">
                ← Back to docs
              </a>
            </div>
            <article className="prose prose-slate max-w-3xl">
              <h1>{active.title}</h1>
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
          <p className="mt-2 text-muted-foreground">Architecture docs, platform specs, and operational runbooks.</p>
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
