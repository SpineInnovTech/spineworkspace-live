"use client";

// Notes Workbench — personal notes and quick capture linked to Spine entities.
// Supports note browsing, entity linkage, tagging, and search when this surface is connected.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import { StickyNote, Search, Plus, Link2, Tag, Trash2, Clock } from "lucide-react";

interface NoteItem {
  id: string;
  title: string;
  body: string;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  updatedAt: string;
}

export function NotesWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [notes] = useState<NoteItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = notes.filter(
    (note) =>
      search === "" ||
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.body.toLowerCase().includes(search.toLowerCase()) ||
      note.tags.some((tag) => tag.includes(search.toLowerCase()))
  );

  const selected = notes.find((note) => note.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Personal", "Notes"]}
      title="Notes"
      description="Personal notes linked to your workspace context."
      entity="personal_note"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "Recent", "By entity", "Tagged"]}
      selected={selected ? { id: selected.id, title: selected.title, type: "note" } : null}
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex w-[320px] flex-shrink-0 flex-col border-r border-border">
          <div className="space-y-2 border-b border-border px-3 py-2">
            <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search notes..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs" disabled>
              <Plus className="h-3.5 w-3.5" />
              New note
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.map((note) => (
              <button
                key={note.id}
                onClick={() => setSelectedId(note.id)}
                className={cn(
                  "w-full border-b border-border px-3 py-3 text-left transition-colors",
                  selectedId === note.id ? "bg-accent" : "hover:bg-muted/50"
                )}
              >
                <p className="truncate text-sm font-medium text-foreground">{note.title}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{note.body}</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <Clock className="h-2.5 w-2.5 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">{note.updatedAt}</span>
                  {note.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" className="px-1 py-0 text-[9px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <StickyNote className="h-6 w-6 text-muted-foreground/40" />
                <p className="text-xs text-muted-foreground">
                  {search ? "No notes found" : "No notes yet"}
                </p>
                {!search && (
                  <p className="max-w-[220px] text-[11px] text-muted-foreground/70">
                    Notes will appear here once this notes surface is connected.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {selected ? (
            <div className="space-y-4 p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold text-foreground">{selected.title}</h2>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" title="Delete">
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </div>
              <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {selected.body}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selected.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px]">
                    <Tag className="mr-1 h-2.5 w-2.5" />
                    {tag}
                  </Badge>
                ))}
              </div>
              {selected.linkedEntities.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Linked entities
                  </p>
                  <div className="space-y-1">
                    {selected.linkedEntities.map((entity) => (
                      <div
                        key={entity.id}
                        className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
                      >
                        <span className="flex items-center gap-2">
                          <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-medium">{entity.name}</span>
                        </span>
                        <span className="text-xs text-muted-foreground">{entity.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-[10px] text-muted-foreground">Last updated {selected.updatedAt}</p>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <StickyNote className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No note selected</p>
              <p className="max-w-sm text-xs text-muted-foreground/70">
                Notes will appear here once this surface is connected.
              </p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
