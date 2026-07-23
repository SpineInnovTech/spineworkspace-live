import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedDocs } from "./_catalog";

export const metadata: Metadata = {
  title: "Docs | IntegrateWise",
  description: "Architecture docs, platform specs, and operational runbooks.",
};

export default async function DocsPage() {
  const documents = await getPublishedDocs();

  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-medium text-primary">Developer & partner documentation</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Docs</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Architecture guidance, platform specifications, and operational runbooks for IntegrateWise
          partners and technical teams.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((document) => (
            <Link
              key={document.slug}
              href={document.path}
              className="rounded-xl border border-border/60 bg-muted/30 p-6 transition-colors hover:border-border hover:bg-muted/50"
            >
              <div className="text-sm font-semibold">{document.title}</div>
              <div className="mt-2 text-xs text-muted-foreground">{document.path}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
