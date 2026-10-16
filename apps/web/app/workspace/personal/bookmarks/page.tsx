"use client";

import Link from "next/link";
import { Bookmark, ExternalLink, FolderKanban, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useMemoryRead } from "@/lib/spine-network/hooks";
import { SpineNetworkError } from "@/lib/spine-network/client";
import { MemorySurfaceState, type MemorySurfaceEntry } from "@/lib/spine-network/memory-surface";

interface BookmarkItem {
  id: string;
  title: string;
  category: string;
  domain: string;
  href?: string;
  updatedAt: string;
}

function toBookmark(entry: MemorySurfaceEntry): BookmarkItem | null {
  if (typeof entry.value === "string" && entry.value.trim()) {
    return {
      id: entry.id,
      title: entry.value.trim(),
      category: entry.category ?? "Bookmark",
      domain: "",
      updatedAt: entry.timestamp,
    };
  }
  if (typeof entry.value !== "object" || entry.value === null) return null;
  const record = entry.value as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title : typeof record.name === "string" ? record.name : null;
  if (!title) return null;
  const href = typeof record.href === "string" && record.href.startsWith("/") ? record.href : undefined;
  return {
    id: entry.id,
    title,
    category: typeof record.category === "string" ? record.category : "Bookmark",
    domain: typeof record.domain === "string" ? record.domain : "",
    href,
    updatedAt: entry.timestamp,
  };
}

export default function PersonalBookmarksPage() {
  const { data, error, isLoading } = useMemoryRead({ scope: "user", category: "bookmark" });
  const entries: MemorySurfaceEntry[] = Array.isArray(data.memory.entries)
    ? (data.memory.entries as MemorySurfaceEntry[])
    : [];
  const bookmarks = entries.flatMap((entry) => {
    const item = entry ? toBookmark(entry) : null;
    return item ? [item] : [];
  });
  const denied = error instanceof SpineNetworkError && (error.status === 401 || error.status === 403);
  const unavailable = Boolean(error) && !denied;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6" data-testid="personal-bookmarks-page">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bookmark className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground">Bookmarks</h1>
              <Badge variant="outline" className="text-[10px]">
                Personal Boundary
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Saved entities from the personal Spine. Distinct from pinned items in Recents.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Link
            href="/workspace/favorites"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground hover:bg-muted"
          >
            <FolderKanban className="size-3.5 text-primary" />
            <span>View Pinned (Recents)</span>
          </Link>
          <Link
            href="/workspace/personal/knowledge"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground hover:bg-muted"
          >
            <Sparkles className="size-3.5 text-primary" />
            <span>Knowledge Base</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading bookmarks from the personal Spine.</p>
      ) : denied || unavailable ? (
        <MemorySurfaceState
          denied={denied}
          deniedMessage="Access denied — the personal Spine did not permit this bookmark read."
          unavailableMessage="Bookmarks are unavailable — the personal Spine read did not complete."
          label="Bookmarks"
        />
      ) : bookmarks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No bookmarks have been saved to the personal Spine.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {bookmarks.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-3 border-border/80 bg-card/80 p-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {item.category}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">{item.updatedAt}</span>
                </div>
                <h2 className="text-sm font-semibold text-foreground">{item.title}</h2>
                {item.domain ? <p className="text-xs text-muted-foreground">{item.domain}</p> : null}
              </div>
              {item.href ? (
                <div className="flex items-center justify-end border-t border-border/50 pt-2.5 text-xs">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    <span>Open</span>
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
