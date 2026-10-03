"use client";

// Notes Workbench — personal notes and quick capture linked to Spine entities.
// Supports markdown editing, entity linkage, tagging, and search.
// Stored as personal memory entries with entity linkage (not business context).
//
// No personal-memory read is bound. The list stays empty until that plane is wired.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import { StickyNote, Search, Plus, Link2, Tag, Save, Trash2, Clock } from "lucide-react";

interface NoteItem {
  id: string;
  title: string;
  body: string;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  updatedAt: string;
}



const NOTES: NoteItem[] = [];

export function NotesWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", body: "" });

  const filtered = NOTES.filter(
    (n) =>
      search === "" ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase()) ||
      n.tags.some((t) => t.includes(search.toLowerCase()))
  );

  const selected = NOTES.find((n) => n.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Personal", "Notes"]}
      title="Notes"
      description="Personal notes, memos, and ideas linked to Spine entities for context."
      entity="personal_note"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "Recent", "By entity", "Tagged"]}
      selected={selected ? { id: selected.id, title: selected.title, type: "note" } : null}
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Left: note list */}
        <div className="flex w-[320px] flex-shrink-0 flex-col border-r border-border">
          <div className="border-b border-border px-3 py-2 space-y-2">
            <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-1.5 text-xs"
              onClick={() => {
                setIsEditing(true);
                setDraft({ title: "", body: "" });
                setSelectedId(null);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              New note
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  setSelectedId(note.id);
                  setIsEditing(false);
                }}
                className={cn(
                  "w-full border-b border-border px-3 py-3 text-left transition-colors",
                  selectedId === note.id ? "bg-accent" : "hover:bg-muted/50"
                )}
              >
                <p className="text-sm font-medium text-foreground truncate">{note.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground truncate">{note.body}</p>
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
              <div className="flex flex-col items-center justify-center gap-3 py-12">
                <StickyNote className="h-6 w-6 text-muted-foreground/40" />
                <p className="text-xs text-muted-foreground">No notes found</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: editor / viewer */}
        <div className="flex-1 overflow-y-auto">
          {isEditing ? (
            <div className="p-6 space-y-4">
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Note title..."
                className="w-full bg-transparent text-xl font-semibold outline-none placeholder:text-muted-foreground"
              />
              <Textarea
                value={draft.body}
                onChange={(e) => setDraft((prev) => ({ ...prev, body: e.target.value }))}
                placeholder="Write your note... (markdown supported)"
                className="min-h-[300px] resize-none border-0 bg-transparent p-0 text-sm leading-relaxed"
              />
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                  <Tag className="h-3.5 w-3.5" />
                  Add tag
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button size="sm" className="gap-1.5 text-xs">
                    <Save className="h-3.5 w-3.5" />
                    Save note
                  </Button>
                </div>
              </div>
            </div>
          ) : selected ? (
            <div className="p-6 space-y-4">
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
              <div className="flex items-center gap-2 flex-wrap">
                {selected.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px]">
                    <Tag className="h-2.5 w-2.5 mr-1" />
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
                    {selected.linkedEntities.map((ent) => (
                      <div
                        key={ent.id}
                        className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
                      >
                        <span className="flex items-center gap-2">
                          <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-medium">{ent.name}</span>
                        </span>
                        <span className="text-xs text-muted-foreground">{ent.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-[10px] text-muted-foreground">Last updated {selected.updatedAt}</p>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <StickyNote className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
