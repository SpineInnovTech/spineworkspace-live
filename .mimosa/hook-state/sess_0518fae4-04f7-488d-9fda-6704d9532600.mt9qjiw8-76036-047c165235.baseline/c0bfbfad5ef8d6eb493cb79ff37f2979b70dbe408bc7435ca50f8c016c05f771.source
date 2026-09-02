"use client";

import * as React from "react";

import { BrainstormingView as RealBrainstormingView } from "./brainstorming";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  Archive,
  BookOpen,
  FileClock,
  Lightbulb,
  Lock,
  Plus,
  Search,
  ScrollText,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { DEPT_MAP } from "@/components/iw/config/department-schema";
import { useWorkspace, type Note, type Article } from "@/components/iw/state/workspace-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  CardGrid,
  DataTable,
  EntityCard,
  FeedList,
  PageHeader,
  Stat,
  StatRow,
  StatusBadge,
} from "@/components/iw/primitives";

/* ------------------------------ Notes ------------------------------ */

function NotesView() {
  const { notes, dispatch } = useWorkspace();
  const [query, setQuery] = React.useState("");
  const [showArchived, setShowArchived] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const selected = notes.find((note) => note.id === selectedId) ?? null;
  const filtered = notes.filter((note) => {
    const matches = `${note.title} ${note.body} ${note.tags.join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matches && note.archived === showArchived;
  });

  function createNote() {
    const note: Note = {
      id: `n-${Date.now()}`,
      title: "Untitled note",
      body: "",
      tags: [],
      updatedAt: Date.now(),
      archived: false,
      scope: "private",
    };
    dispatch({ type: "add-note", note });
    setSelectedId(note.id);
    setOpen(true);
  }

  return (
    <>
      <PageHeader
        title="Notes"
        description="Private notes in your Personal Memory scope. Never promoted without your approval."
        actions={
          <Button onClick={createNote}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            New note
          </Button>
        }
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes and tags..."
            className="pl-8"
          />
        </div>
        <Button variant="ghost" size="sm" onClick={() => setShowArchived((v) => !v)}>
          <Archive data-icon="inline-start" aria-hidden="true" />
          {showArchived ? "Back to notes" : "Archived"}
        </Button>
      </div>
      {filtered.length > 0 ? (
        <CardGrid>
          {filtered.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => {
                setSelectedId(note.id);
                setOpen(true);
              }}
              className="flex min-h-44 flex-col gap-3 rounded-xl border bg-card p-5 text-left transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between gap-2">
                {note.scope === "private" ? (
                  <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
                ) : (
                  <ScrollText className="size-4 text-muted-foreground" aria-hidden="true" />
                )}
                <Badge variant="outline">{note.scope}</Badge>
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-medium">{note.title}</h2>
                <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {note.body || "Start writing..."}
                </p>
              </div>
              <div className="mt-auto flex flex-wrap gap-1.5">
                {note.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </button>
          ))}
        </CardGrid>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
          <ScrollText className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">No notes match this view.</p>
          <Button variant="outline" size="sm" onClick={createNote}>
            Create a note
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.title ?? "Note"}</DialogTitle>
            <DialogDescription>Autosaves to your private Personal Memory scope.</DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="flex flex-col gap-3">
              <Input
                value={selected.title}
                onChange={(e) =>
                  dispatch({
                    type: "update-note",
                    id: selected.id,
                    patch: { title: e.target.value },
                  })
                }
                aria-label="Note title"
                className="text-base font-medium"
              />
              <Textarea
                value={selected.body}
                onChange={(e) =>
                  dispatch({
                    type: "update-note",
                    id: selected.id,
                    patch: { body: e.target.value },
                  })
                }
                placeholder="Write your note..."
                className="min-h-64 resize-y leading-relaxed"
              />
              <Input
                value={selected.tags.join(", ")}
                onChange={(e) =>
                  dispatch({
                    type: "update-note",
                    id: selected.id,
                    patch: {
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    },
                  })
                }
                placeholder="Tags, separated by commas"
                aria-label="Note tags"
              />
            </div>
          ) : null}
          <DialogFooter className="sm:justify-between">
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (!selected) return;
                  dispatch({
                    type: "update-note",
                    id: selected.id,
                    patch: { archived: !selected.archived },
                  });
                  toast.success(selected.archived ? "Note restored" : "Note archived");
                  setOpen(false);
                }}
              >
                <Archive data-icon="inline-start" aria-hidden="true" />
                {selected?.archived ? "Restore" : "Archive"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  if (!selected) return;
                  dispatch({ type: "delete-note", id: selected.id });
                  toast.success("Note deleted");
                  setOpen(false);
                }}
              >
                <Trash2 data-icon="inline-start" aria-hidden="true" />
                Delete
              </Button>
            </div>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ------------------------------ Knowledge Base ------------------------------ */

function DraftsView() {
  const { articles, dispatch, entities, views, department } = useWorkspace();
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const selected = articles.find((article) => article.id === selectedId) ?? null;
  const filtered = articles.filter((article) =>
    `${article.title} ${article.domain} ${article.body}`.toLowerCase().includes(query.toLowerCase())
  );

  function createArticle() {
    const article: Article = {
      id: `a-${Date.now()}`,
      title: "Untitled article",
      domain: "Drafts",
      owner: "Arya Kapoor",
      body: "",
      summary: "",
      departmentId: department,
      status: "draft",
      updatedAt: Date.now(),
      sources: [],
      linkedEntityIds: [],
      embeddedViewIds: [],
    };
    dispatch({ type: "add-article", article });
    setSelectedId(article.id);
  }

  return (
    <>
      <PageHeader
        title="My Drafts"
        description="Approved organizational knowledge with provenance, backlinks, and review cadence."
        actions={
          <Button variant="outline" onClick={createArticle}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Suggest article
          </Button>
        }
      />
      <div className="relative max-w-md">
        <Search
          className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search organizational knowledge..."
          className="pl-8"
        />
      </div>
      <div className="grid min-h-[30rem] grid-cols-1 gap-4 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.4fr)]">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Articles</CardTitle>
            <CardDescription>{filtered.length} results across all domains</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 p-2 pt-0">
            {filtered.map((article) => (
              <button
                type="button"
                key={article.id}
                onClick={() => setSelectedId(article.id)}
                className={`flex flex-col gap-1 rounded-lg p-3 text-left transition-colors ${selectedId === article.id ? "bg-secondary" : "hover:bg-secondary/60"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="line-clamp-1 text-sm font-medium">{article.title}</span>
                  <StatusBadge
                    tone={
                      article.status === "canonical"
                        ? "positive"
                        : article.status === "review"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {article.status === "review" ? "Review due" : article.status}
                  </StatusBadge>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>
                    {article.domain} · {article.owner}
                  </span>
                  {article.departmentId ? (
                    <>
                      <span>&middot;</span>
                      <span>{DEPT_MAP[article.departmentId].workbenchLabel}</span>
                    </>
                  ) : null}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
        <Card>
          {selected ? (
            <>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-col gap-1">
                    <CardTitle>{selected.title}</CardTitle>
                    <CardDescription>
                      {selected.domain} · owned by {selected.owner}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {selected.departmentId ? (
                      <Badge variant="outline">
                        {DEPT_MAP[selected.departmentId].workbenchLabel}
                      </Badge>
                    ) : null}
                    <Badge variant="outline">
                      <FileClock className="mr-1 size-3" aria-hidden="true" />v
                      {selected.status === "canonical" ? "3.2" : "0.1"}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        dispatch({
                          type: "update-article",
                          id: selected.id,
                          patch: { status: "canonical" },
                        });
                        toast.success("Article approved as canonical");
                      }}
                    >
                      Approve
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <Textarea
                  value={selected.summary}
                  onChange={(e) =>
                    dispatch({
                      type: "update-article",
                      id: selected.id,
                      patch: { summary: e.target.value },
                    })
                  }
                  className="min-h-24 resize-y leading-relaxed"
                  aria-label="Article summary"
                  placeholder="Write a concise summary..."
                />
                <Textarea
                  value={selected.body}
                  onChange={(e) =>
                    dispatch({
                      type: "update-article",
                      id: selected.id,
                      patch: { body: e.target.value },
                    })
                  }
                  className="min-h-56 resize-y border-0 bg-transparent p-0 leading-relaxed shadow-none focus-visible:ring-0"
                  aria-label="Article body"
                />
                <div className="flex flex-col gap-2 border-t pt-4">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Provenance &amp; sources
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selected.sources.length ? (
                      selected.sources.map((source) => (
                        <Badge key={source} variant="secondary">
                          {source}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No sources linked yet.</span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 border-t pt-4 lg:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Linked entities
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selected.linkedEntityIds.length ? (
                        selected.linkedEntityIds.map((entityId) => {
                          const entity = entities.find((item) => item.id === entityId);
                          return entity ? (
                            <Badge key={entity.id} variant="outline">
                              {entity.name}
                            </Badge>
                          ) : null;
                        })
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          No linked records yet.
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Embedded views
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selected.embeddedViewIds.length ? (
                        selected.embeddedViewIds.map((viewId) => {
                          const embeddedView = views.find((item) => item.id === viewId);
                          return embeddedView ? (
                            <Badge key={embeddedView.id} variant="outline">
                              {embeddedView.name}
                            </Badge>
                          ) : null;
                        })
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          No live views embedded.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium">Twin context</span>
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        This article is linked from 6 account workspaces. Twin will cite it when
                        generating related recommendations.
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex min-h-96 flex-col items-center justify-center gap-2 text-center">
              <BookOpen className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">Select an article to read or edit it.</p>
            </CardContent>
          )}
        </Card>
      </div>
    </>
  );
}

/* ------------------------------ Brainstorming ------------------------------ */

function BrainstormingView() {
  return (
    <>
      <PageHeader
        title="Brainstorming Sessions"
        description="Collaborative ideation with Twin. Sessions live in your personal scope until shared."
        actions={
          <Button>
            <Lightbulb data-icon="inline-start" aria-hidden="true" />
            New session
          </Button>
        }
      />
      <CardGrid>
        <EntityCard
          icon={Lightbulb}
          title="Marketplace growth levers"
          description="12 ideas explored with Twin. 3 shortlisted for the Q3 roadmap discussion."
          meta="Yesterday · 34 min"
          status="Active"
          tone="positive"
          action="Continue"
        />
        <EntityCard
          icon={Lightbulb}
          title="Churn early-warning signals"
          description="Mapped 8 candidate signals against available connector data."
          meta="Jul 21 · 18 min"
          status="Shared"
          tone="neutral"
          action="Open"
        />
        <EntityCard
          icon={Lightbulb}
          title="Onboarding friction audit"
          description="Twin clustered 40 support tickets into 5 friction themes."
          meta="Jul 17 · 52 min"
          status="Archived"
          tone="neutral"
          action="Open"
        />
        <EntityCard
          icon={BookOpen}
          title="Docs consolidation strategy"
          description="Session that produced the canonical documentation register."
          meta="Jul 12 · 41 min"
          status="Promoted"
          tone="positive"
          action="Open"
        />
      </CardGrid>
    </>
  );
}

/* ------------------------------ Personal Activity ------------------------------ */

function PersonalActivityView() {
  return (
    <>
      <PageHeader title="Activity" description="Your personal trail across the workspace." />
      <FeedList
        items={[
          {
            actor: "You",
            action: "approved capability run",
            target: "snowflake.export",
            time: "20 minutes ago",
          },
          {
            actor: "You",
            action: "edited note",
            target: "Renewal negotiation approach",
            time: "1 hour ago",
          },
          {
            actor: "You",
            action: "completed task",
            target: "CRM import validation",
            time: "Yesterday",
          },
          {
            actor: "You",
            action: "started brainstorming session",
            target: "Marketplace growth levers",
            time: "Yesterday",
          },
          {
            actor: "You",
            action: "shared document",
            target: "Final Technical Architecture",
            time: "2 days ago",
          },
          {
            actor: "You",
            action: "connected integration",
            target: "Google Calendar",
            time: "3 days ago",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------ Finance Manager ------------------------------ */

const spendData = [
  { month: "Feb", spend: 1840 },
  { month: "Mar", spend: 2120 },
  { month: "Apr", spend: 1980 },
  { month: "May", spend: 2410 },
  { month: "Jun", spend: 2260 },
  { month: "Jul", spend: 2680 },
];

const spendConfig = {
  spend: { label: "Spend ($)", color: "var(--chart-1)" },
} satisfies ChartConfig;

function FinanceManagerView() {
  return (
    <>
      <PageHeader
        title="Finance Manager"
        description="Personal budget and expense tracking, private to your account."
      />
      <StatRow>
        <Stat label="July Spend" value="$2,680" delta="+18%" hint="vs June" />
        <Stat label="Budget Remaining" value="$1,320" hint="of $4,000 monthly" />
        <Stat label="Pending Reimbursements" value="$486" hint="2 reports submitted" />
        <Stat label="Subscriptions" value="$214/mo" hint="7 active tools" />
      </StatRow>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Spend</CardTitle>
            <CardDescription>Last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={spendConfig} className="h-56 w-full">
              <BarChart data={spendData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="spend" fill="var(--color-spend)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Recent Expenses
          </h2>
          <DataTable
            caption="Recent expenses"
            columns={[
              { key: "item", label: "Expense" },
              { key: "category", label: "Category", className: "hidden md:table-cell" },
              { key: "amount", label: "Amount", className: "text-right" },
            ]}
            rows={[
              { item: "Client dinner — Acme visit", category: "Travel & Meals", amount: "$142.00" },
              { item: "Conference ticket — SaaSCon", category: "Events", amount: "$399.00" },
              { item: "Design tool subscription", category: "Software", amount: "$24.00" },
              { item: "Airport transfer", category: "Travel & Meals", amount: "$56.00" },
            ]}
          />
        </div>
      </div>
    </>
  );
}

function MyFilesView() {
  return (
    <>
      <PageHeader
        title="My Files"
        description="Your personal file drive. Linked to your local workspace context."
        actions={
          <Button>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Upload File
          </Button>
        }
      />
      <DataTable
        caption="Recent Files"
        columns={[
          { key: "name", label: "Name" },
          { key: "size", label: "Size" },
          { key: "modified", label: "Last Modified" },
          { key: "type", label: "Type" },
        ]}
        rows={[
          {
            name: "Q3_Planning_Draft.docx",
            size: "2.4 MB",
            modified: "2 hours ago",
            type: "Document",
          },
          {
            name: "Competitor_Analysis.xlsx",
            size: "1.1 MB",
            modified: "Yesterday",
            type: "Spreadsheet",
          },
          { name: "Architecture_Diagram.png", size: "4.5 MB", modified: "Jul 12", type: "Image" },
          { name: "Client_Feedback_Raw.csv", size: "800 KB", modified: "Jul 10", type: "Data" },
        ]}
      />
    </>
  );
}

export const PERSONAL_VIEWS = {
  notes: NotesView,
  drafts: DraftsView,
  brainstorming: BrainstormingView,
  "my-files": MyFilesView,
};
