import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export type PublishedDoc = {
  slug: string;
  title: string;
  path: string;
  content: string;
};

// Only the deliberately curated partner/developer documentation directory is
// published. The wider repository documentation tree remains private.
const docsRoot = path.resolve(process.cwd(), "../../docs/site/content");

function titleFrom(content: string, fallback: string): string {
  const heading = content.match(/^#\s+(.+)$/m);
  return heading ? heading[1].trim() : fallback;
}

export async function getPublishedDocs(): Promise<PublishedDoc[]> {
  const names = await readdir(docsRoot);
  const markdownNames = names.filter((name) => name.endsWith(".md") && !name.startsWith("."));

  const documents = await Promise.all(
    markdownNames.map(async (name) => {
      const slug = name.slice(0, -3).toLowerCase();
      const content = await readFile(path.join(docsRoot, name), "utf8");
      const fallbackTitle = slug.replace(/^\d+-/, "").replace(/-/g, " ");

      return {
        slug,
        title: titleFrom(content, fallbackTitle),
        path: `/docs/${slug}`,
        content,
      };
    }),
  );

  return documents.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function getPublishedDoc(slug: string): Promise<PublishedDoc | undefined> {
  const normalizedSlug = slug.toLowerCase();
  return (await getPublishedDocs()).find((document) => document.slug === normalizedSlug);
}
