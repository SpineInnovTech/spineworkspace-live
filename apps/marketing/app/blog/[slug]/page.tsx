import type React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { posts } from "@/content/blog";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return {};

  return {
    title: `${post.title} | IntegrateWise`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: `${post.title} | IntegrateWise`,
      description: post.description,
      publishedTime: post.date,
      authors: [post.author],
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
    },
  };
}

type Block =
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "table"; header: string[]; rows: string[][] }
  | { kind: "rule" };

const ORDERED_ITEM = /^\d+\.\s+(.*)$/;
const BULLET_ITEM = /^[-*]\s+(.*)$/;
const HEADING = /^(#{2,3})\s+(.*)$/;
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell));
}

function parseBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  const lines = markdown.split("\n");
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line === "") {
      flushParagraph();
      continue;
    }

    if (/^-{3,}$/.test(line)) {
      flushParagraph();
      blocks.push({ kind: "rule" });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      flushParagraph();
      blocks.push({ kind: "heading", level: heading[1].length === 2 ? 2 : 3, text: heading[2] });
      continue;
    }

    if (line.startsWith("|")) {
      flushParagraph();
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      i--;
      const [header, ...rest] = rows;
      blocks.push({
        kind: "table",
        header,
        rows: rest.filter((row) => !isSeparatorRow(row)),
      });
      continue;
    }

    const ordered = ORDERED_ITEM.test(line);
    if (ordered || BULLET_ITEM.test(line)) {
      flushParagraph();
      const pattern = ordered ? ORDERED_ITEM : BULLET_ITEM;
      const items: string[] = [];
      while (i < lines.length) {
        const item = pattern.exec(lines[i].trim());
        if (!item) break;
        items.push(item[1]);
        i++;
      }
      i--;
      blocks.push({ kind: "list", ordered, items });
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  return blocks;
}

function renderInline(text: string): React.ReactNode[] {
  return text
    .split(INLINE)
    .filter(Boolean)
    .map((token, index) => {
      if (token.startsWith("**") && token.endsWith("**")) {
        return (
          <strong key={index} className="font-semibold text-white">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith("`") && token.endsWith("`")) {
        return (
          <code
            key={index}
            className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[0.9em] text-white/80"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      if (token.startsWith("*") && token.endsWith("*")) {
        return <em key={index}>{token.slice(1, -1)}</em>;
      }
      return token;
    });
}

function renderBlock(block: Block, index: number) {
  switch (block.kind) {
    case "heading":
      return block.level === 2 ? (
        <h2 key={index} className="text-2xl md:text-3xl font-bold text-white mt-12 mb-4">
          {renderInline(block.text)}
        </h2>
      ) : (
        <h3 key={index} className="text-xl font-bold text-white mt-8 mb-3">
          {renderInline(block.text)}
        </h3>
      );
    case "list":
      return block.ordered ? (
        <ol key={index} className="list-decimal pl-6 space-y-2 text-white/60">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item)}</li>
          ))}
        </ol>
      ) : (
        <ul key={index} className="list-disc pl-6 space-y-2 text-white/60">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div key={index} className="overflow-x-auto">
          <table className="w-full text-left text-white/60 border-collapse">
            <thead>
              <tr>
                {block.header.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    className="border-b border-white/[0.12] py-3 pr-6 font-semibold text-white"
                  >
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="border-b border-white/[0.06] py-3 pr-6">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "rule":
      return <hr key={index} className="border-white/[0.12]" />;
    default:
      return (
        <p key={index} className="text-white/60 leading-relaxed">
          {renderInline(block.text)}
        </p>
      );
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();

  const blocks = parseBlocks(post.body);

  return (
    <div className="min-h-screen bg-dark-section">
      <Header />
      <main id="main">
        <article className="py-24 md:py-32 px-6 md:px-10">
          <div className="mx-auto max-w-3xl">
            <Link
              href="/blog"
              className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1 mb-8"
            >
              <span>←</span> Blog
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">
              {post.title}
            </h1>
            <p className="text-xl text-white/60 mb-6">{post.description}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/40 mb-12">
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </time>
              <span aria-hidden="true">·</span>
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </div>
            <div className="space-y-6">{blocks.map(renderBlock)}</div>
            <div className="flex flex-wrap gap-2 mt-12">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1 text-sm text-white/40"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </article>
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
