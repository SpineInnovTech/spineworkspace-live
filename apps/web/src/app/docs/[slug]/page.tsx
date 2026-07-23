import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPublishedDoc, getPublishedDocs } from "../_catalog";

function hrefForPublishedDoc(href: string | undefined): string | undefined {
  if (!href || !href.endsWith(".md")) return href;
  const filename = href.split("/").pop();
  return filename ? `/docs/${filename.slice(0, -3).toLowerCase()}` : href;
}

export async function generateStaticParams() {
  const documents = await getPublishedDocs();
  return documents.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const document = await getPublishedDoc(slug);

  return document
    ? { title: `${document.title} | IntegrateWise Docs` }
    : { title: "Document not found | IntegrateWise" };
}

export default async function PublishedDocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const document = await getPublishedDoc(slug);
  if (!document) notFound();

  return (
    <main className="min-h-screen bg-background">
      <article className="mx-auto max-w-3xl px-6 py-16 text-foreground">
        <Link
          href="/docs"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to docs
        </Link>
        <div className="mt-10 space-y-5 leading-7 [&_a]:text-primary [&_a]:underline [&_h1]:mt-10 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_table]:w-full [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:p-2 [&_th]:text-left">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children, ...props }) => (
                <a href={hrefForPublishedDoc(href)} {...props}>
                  {children}
                </a>
              ),
            }}
          >
            {document.content}
          </ReactMarkdown>
        </div>
      </article>
    </main>
  );
}
