"use client";

import * as React from "react";
import {
  AlertTriangle,
  Brain,
  Calendar,
  Check,
  FileText,
  Mail,
  Receipt,
  Sparkles,
  Ticket,
  X,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useWorkspace,
  type LinkedRecord,
  type TimelineEvent,
  type TwinSuggestion,
  type WorkspaceEntity,
} from "@/components/iw/state/workspace-store";

const linkedIcon: Record<LinkedRecord["kind"], React.ComponentType<{ className?: string }>> = {
  email: Mail,
  meeting: Calendar,
  document: FileText,
  task: Check,
  invoice: Receipt,
  ticket: Ticket,
};

const channelDot: Record<TimelineEvent["channel"], string> = {
  crm: "bg-sky-400",
  email: "bg-amber-400",
  support: "bg-violet-400",
  billing: "bg-emerald-400",
  calendar: "bg-rose-400",
  docs: "bg-blue-400",
  twin: "bg-primary",
};

function healthTone(health: number) {
  if (health >= 80) return "text-emerald-400";
  if (health >= 60) return "text-amber-400";
  return "text-rose-400";
}

/* ------------------------------ Twin suggestion card ------------------------------ */

const twinIcon: Record<TwinSuggestion["tone"], React.ComponentType<{ className?: string }>> = {
  insight: Sparkles,
  risk: AlertTriangle,
  action: Zap,
};

const twinTone: Record<TwinSuggestion["tone"], string> = {
  insight: "border-sky-500/30 bg-sky-500/5",
  risk: "border-rose-500/30 bg-rose-500/5",
  action: "border-primary/30 bg-primary/5",
};

function TwinCard({ entity, suggestion }: { entity: WorkspaceEntity; suggestion: TwinSuggestion }) {
  const { sendCommand } = useWorkspace();
  const Icon = twinIcon[suggestion.tone];
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border p-3", twinTone[suggestion.tone])}>
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-medium leading-snug">{suggestion.title}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">{suggestion.detail}</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 pl-6">
        <Sparkles className="size-3 text-muted-foreground" aria-hidden="true" />
        <span className="text-[11px] text-muted-foreground">Source: {suggestion.source}</span>
      </div>
      <div className="flex items-center gap-2 pl-6">
        {suggestion.capability ? (
          <Button
            size="sm"
            className="h-7"
            onClick={() => {
              void sendCommand({
                commandType: "twin.suggestion.approve",
                projectionId: `entity.${entity.id}`,
                target: { entityType: entity.kind, entityId: entity.id },
                payload: {
                  suggestionId: suggestion.id,
                  capability: suggestion.capability ?? null,
                },
                optimisticActions: [
                  {
                    type: "apply-twin",
                    entityId: entity.id,
                    suggestionId: suggestion.id,
                  },
                ],
              });
              toast.success("Twin executed", { description: suggestion.capability });
            }}
          >
            Approve &amp; run
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          className="h-7"
          onClick={() => {
            void sendCommand({
              commandType: "twin.suggestion.dismiss",
              projectionId: `entity.${entity.id}`,
              target: { entityType: entity.kind, entityId: entity.id },
              payload: { suggestionId: suggestion.id },
              optimisticActions: [{ type: "dismiss-twin", id: suggestion.id }],
            });
          }}
        >
          Dismiss
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------ Editable field ------------------------------ */

function EditableField({
  entityId,
  label,
  value,
  editable,
}: {
  entityId: string;
  label: string;
  value: string;
  editable?: boolean;
}) {
  const { sendCommand } = useWorkspace();
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value);

  React.useEffect(() => setDraft(value), [value]);

  function commit() {
    setEditing(false);
    if (draft !== value) {
      void sendCommand({
        commandType: "entity.field.update",
        projectionId: `entity.${entityId}`,
        target: { entityType: "entity", entityId },
        payload: { label, value: draft },
        optimisticActions: [{ type: "update-entity-field", entityId, label, value: draft }],
      });
      toast.success("Field updated", { description: label });
    }
  }

  return (
    <div className="flex flex-col gap-1 border-b border-border/60 py-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      {editing ? (
        <Input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) commit();
            if (e.key === "Escape") {
              setDraft(value);
              setEditing(false);
            }
          }}
          className="h-8"
        />
      ) : (
        <button
          type="button"
          disabled={!editable}
          onClick={() => setEditing(true)}
          className={cn("rounded text-left text-sm", editable && "cursor-text hover:text-primary")}
        >
          {value}
        </button>
      )}
    </div>
  );
}

/* ------------------------------ Entity workspace drawer ------------------------------ */

const STAGES = ["Discovery", "Proposal", "Negotiation", "Renewal", "Closed Won"];

export function EntityWorkspace() {
  const { openEntity, openEntityId, dispatch } = useWorkspace();

  return (
    <Sheet open={!!openEntityId} onOpenChange={(o) => !o && dispatch({ type: "close-entity" })}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-3xl">
        {openEntity ? (
          <EntityBody entity={openEntity} />
        ) : (
          <SheetHeader className="p-6">
            <SheetTitle>Entity</SheetTitle>
            <SheetDescription>No entity selected.</SheetDescription>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  );
}

function EntityBody({ entity }: { entity: WorkspaceEntity }) {
  const { dispatch, sendCommand, twinDismissed, articles, views } = useWorkspace();
  const activeSuggestions = entity.suggestions.filter((s) => !twinDismissed.includes(s.id));
  const linkedPages = articles.filter((article) => article.linkedEntityIds.includes(entity.id));
  const relatedViews = views.filter((view) => view.entityIds.includes(entity.id));

  return (
    <>
      <SheetHeader className="border-b p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <SheetTitle className="text-lg">{entity.name}</SheetTitle>
            <SheetDescription>{entity.subtitle}</SheetDescription>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={cn("text-2xl font-semibold tabular-nums", healthTone(entity.health))}>
              {entity.health}
            </span>
            <span className="text-[11px] text-muted-foreground">Health score</span>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => {
                void sendCommand({
                  commandType: "entity.stage.update",
                  projectionId: `entity.${entity.id}`,
                  target: { entityType: entity.kind, entityId: entity.id },
                  payload: { stage },
                  optimisticActions: [
                    { type: "advance-stage", entityId: entity.id, stage },
                    {
                      type: "add-timeline",
                      entityId: entity.id,
                      event: {
                        id: `st-${Date.now()}`,
                        actor: "You",
                        action: `Moved to ${stage}`,
                        time: "just now",
                        channel: "crm",
                      },
                    },
                  ],
                });
                toast.success("Stage updated", { description: stage });
              }}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs transition-colors",
                entity.stage === stage
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {stage}
            </button>
          ))}
        </div>
      </SheetHeader>

      <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="mx-5 mt-3 w-fit">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="twin">
            Twin
            {activeSuggestions.length > 0 ? (
              <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px]">
                {activeSuggestions.length}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="pages">
            Pages
            {linkedPages.length > 0 ? (
              <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px]">
                {linkedPages.length}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="linked">Linked</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <ScrollArea className="min-h-0 flex-1">
          <div className="p-5">
            <TabsContent value="overview" className="mt-0">
              <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {entity.fields.map((f) => (
                  <EditableField
                    key={f.label}
                    entityId={entity.id}
                    label={f.label}
                    value={f.value}
                    editable={f.editable}
                  />
                ))}
              </div>
              {activeSuggestions.length > 0 ? (
                <div className="mt-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Brain className="size-4 text-primary" aria-hidden="true" />
                    <h3 className="text-sm font-medium">Twin is watching this account</h3>
                  </div>
                  {activeSuggestions.slice(0, 1).map((s) => (
                    <TwinCard key={s.id} entity={entity} suggestion={s} />
                  ))}
                </div>
              ) : null}
            </TabsContent>

            <TabsContent value="twin" className="mt-0 flex flex-col gap-3">
              {activeSuggestions.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <Check className="size-8 text-emerald-400" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">
                    No open suggestions. Twin will surface new signals as data changes.
                  </p>
                </div>
              ) : (
                activeSuggestions.map((s) => <TwinCard key={s.id} entity={entity} suggestion={s} />)
              )}
            </TabsContent>

            <TabsContent value="pages" className="mt-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-primary" aria-hidden="true" />
                  <h3 className="text-sm font-medium">Narrative pages linked to this record</h3>
                </div>
                {linkedPages.length > 0 ? (
                  linkedPages.map((page) => (
                    <div key={page.id} className="rounded-lg border p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-1">
                          <span className="text-sm font-medium">{page.title}</span>
                          <span className="text-xs leading-relaxed text-muted-foreground">
                            {page.summary}
                          </span>
                        </div>
                        <Badge variant="outline">{page.status}</Badge>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {page.sources.map((source) => (
                          <Badge key={source} variant="secondary">
                            {source}
                          </Badge>
                        ))}
                        {page.embeddedViewIds.map((viewId) => {
                          const embeddedView = views.find((view) => view.id === viewId);
                          return embeddedView ? (
                            <Badge key={embeddedView.id} variant="outline">
                              {embeddedView.name}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No linked pages yet. Twin can propose a narrative page when enough context
                    accumulates.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" aria-hidden="true" />
                  <h3 className="text-sm font-medium">Views projecting this record</h3>
                </div>
                {relatedViews.length > 0 ? (
                  relatedViews.map((view) => (
                    <div key={view.id} className="rounded-lg border p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-1">
                          <span className="text-sm font-medium">{view.name}</span>
                          <span className="text-xs leading-relaxed text-muted-foreground">
                            {view.description}
                          </span>
                        </div>
                        <Badge variant="outline">{view.status}</Badge>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {view.connectorCategories.map((category) => (
                          <Badge key={category} variant="secondary">
                            {category}
                          </Badge>
                        ))}
                        <Badge variant="outline">{view.primaryMetric}</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No active view is projecting this record yet.
                  </p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="linked" className="mt-0 flex flex-col gap-2">
              {entity.linked.map((rec) => {
                const Icon = linkedIcon[rec.kind];
                return (
                  <div
                    key={rec.id}
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:border-primary/40"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary">
                      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">{rec.label}</span>
                      <span className="truncate text-xs text-muted-foreground">{rec.meta}</span>
                    </div>
                    <Badge variant="outline" className="ml-auto capitalize">
                      {rec.kind}
                    </Badge>
                  </div>
                );
              })}
            </TabsContent>

            <TabsContent value="timeline" className="mt-0">
              <ol className="flex flex-col gap-4">
                {entity.timeline.map((ev) => (
                  <li key={ev.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className={cn("mt-1 size-2 rounded-full", channelDot[ev.channel])} />
                      <span className="mt-1 w-px flex-1 bg-border" />
                    </div>
                    <div className="flex flex-col pb-1">
                      <span className="text-sm">
                        <span className="font-medium">{ev.actor}</span>{" "}
                        <span className="text-muted-foreground">{ev.action}</span>
                      </span>
                      <span className="text-xs text-muted-foreground">{ev.time}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </>
  );
}

/* ------------------------------ Health bar (used in tables) ------------------------------ */

export function HealthBar({ health }: { health: number }) {
  return (
    <div className="flex items-center gap-2">
      <Progress value={health} className="h-1.5 w-16" />
      <span className={cn("text-xs tabular-nums", healthTone(health))}>{health}</span>
    </div>
  );
}
