/**
 * Shared empty-record surface for Book of Records L1 views.
 */
"use client";

import type { LucideIcon } from "lucide-react";

export function RecordsSurface({
  eyebrow,
  title,
  summary,
  emptyTitle,
  emptyBody,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  emptyTitle: string;
  emptyBody: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground">{title}</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{summary}</p>
      </header>
      <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card/75 p-6 text-center">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <p className="text-sm font-semibold">{emptyTitle}</p>
        <p className="max-w-md text-sm text-muted-foreground">{emptyBody}</p>
      </div>
    </div>
  );
}
