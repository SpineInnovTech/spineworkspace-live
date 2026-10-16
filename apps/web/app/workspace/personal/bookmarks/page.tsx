"use client";

import Link from "next/link";
import { Bookmark, ExternalLink, FileText, FolderKanban, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const BOOKMARKS = [
  {
    id: "bm-1",
    title: "Acme Corp — 24-Month Renewal Master Agreement (Clause 14.2)",
    category: "Saved Entity",
    domain: "Legal / Account Success",
    href: "/workspace/work",
    updatedAt: "Saved 2h ago",
  },
  {
    id: "bm-2",
    title: "Q4 RevOps Global Forecast & Quota Attainment Model",
    category: "Reference",
    domain: "RevOps",
    href: "/workspace/work/organization",
    updatedAt: "Saved yesterday",
  },
  {
    id: "bm-3",
    title: "EU Data Residency Attestation Runbook (eu-central-1)",
    category: "Knowledge Item",
    domain: "Personal Knowledge Base",
    href: "/workspace/personal/knowledge",
    updatedAt: "Saved 3d ago",
  },
  {
    id: "bm-4",
    title: "Host-to-Host A2A Bridge Specification (ChatGPT · Claude · Kimi-K3)",
    category: "Architecture Reference",
    domain: "My Twin",
    href: "/workspace/twin?tab=host-estate",
    updatedAt: "Saved 5d ago",
  },
];

export default function PersonalBookmarksPage() {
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
              Saved entities, references, links, and knowledge items — distinct from Pinned items in Recents.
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

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {BOOKMARKS.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between gap-3 border-border/80 bg-card/80 p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" className="text-[10px]">
                  {item.category}
                </Badge>
                <span className="text-[11px] text-muted-foreground">{item.updatedAt}</span>
              </div>
              <h2 className="text-sm font-semibold text-foreground">{item.title}</h2>
              <p className="text-xs text-muted-foreground">{item.domain}</p>
            </div>
            <div className="flex items-center justify-between border-t border-border/50 pt-2.5 text-xs">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <FileText className="size-3.5" />
                <span>Personal Reference</span>
              </span>
              <Link
                href={item.href}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>Open</span>
                <ExternalLink className="size-3" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
