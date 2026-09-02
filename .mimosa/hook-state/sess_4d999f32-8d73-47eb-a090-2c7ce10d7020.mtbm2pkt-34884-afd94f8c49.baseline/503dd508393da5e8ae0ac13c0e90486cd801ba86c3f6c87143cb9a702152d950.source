"use client";

import * as React from "react";
import { ArrowRight, Eye, FileText, Link2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, PageHeader, Stat, StatRow, StatusBadge } from "@/components/iw/primitives";
import { DEPT_MAP } from "@/components/iw/config/department-schema";
import { useWorkspace } from "@/components/iw/state/workspace-store";

function formatUpdatedAt(timestamp: number) {
  const diffMinutes = Math.max(1, Math.round((Date.now() - timestamp) / 60_000));
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.round(diffHours / 24)}d ago`;
}

function ViewsWorkbenchView() {
  const { views, articles, entities, dispatch, activeContext } = useWorkspace();
  const [selectedId, setSelectedId] = React.useState(
    () =>
      (activeContext.kind === "view" && views.some((view) => view.id === activeContext.id)
        ? activeContext.id
        : views[0]?.id) ?? ""
  );

  React.useEffect(() => {
    if (activeContext.kind === "view" && views.some((view) => view.id === activeContext.id)) {
      setSelectedId(activeContext.id);
    }
  }, [activeContext, views]);

  React.useEffect(() => {
    const selected = views.find((view) => view.id === selectedId);
    if (!selected) return;
    dispatch({
      type: "set-active-context",
      context: {
        kind: "view",
        id: selected.id,
        label: selected.name,
        description: selected.description,
      },
    });
  }, [dispatch, selectedId, views]);

  const selectedView = views.find((view) => view.id === selectedId) ?? null;
  const selectedEntities = selectedView
    ? entities.filter((entity) => selectedView.entityIds.includes(entity.id))
    : [];
  const linkedPages = selectedView
    ? articles.filter((article) => selectedView.linkedArticleIds.includes(article.id))
    : [];

  return (
    <>
      <PageHeader
        title="Views"
        description="Operational lenses over canonical truth. Tables stay internal; users work through routed views."
      />
      <StatRow>
        <Stat
          label="Live Views"
          value={String(views.filter((view) => view.status === "live").length)}
          hint="available now"
        />
        <Stat
          label="Draft Views"
          value={String(views.filter((view) => view.status === "draft").length)}
          hint="Twin proposed"
        />
        <Stat
          label="Linked Pages"
          value={String(articles.filter((article) => article.embeddedViewIds.length > 0).length)}
          hint="narrative embeds"
        />
        <Stat
          label="Projections Covered"
          value={String(new Set(views.map((view) => view.departmentId).filter(Boolean)).size)}
          hint="L1 + workbench catalog"
        />
        <Stat
          label="Projected Records"
          value={String(selectedEntities.length)}
          hint={selectedView?.name ?? "select a view"}
        />
      </StatRow>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(18rem,0.9fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Saved view lenses</CardTitle>
            <CardDescription>
              Each view is a governed lens over shared truth, tuned for role, workflow, and
              connector mix.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {views.map((view) => (
              <button
                key={view.id}
                type="button"
                onClick={() => setSelectedId(view.id)}
                className={`flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors ${selectedId === view.id ? "border-primary bg-primary/5" : "hover:border-primary/30"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{view.name}</span>
                  <StatusBadge tone={view.status === "live" ? "positive" : "warning"}>
                    {view.status}
                  </StatusBadge>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{view.description}</p>
                <div className="flex flex-wrap items-center gap-2">
                  {view.departmentId ? (
                    <Badge variant="outline">{DEPT_MAP[view.departmentId].workbenchLabel}</Badge>
                  ) : null}
                  <Badge variant="secondary">{view.primaryMetric}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatUpdatedAt(view.updatedAt)}
                  </span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-col gap-1">
                <CardTitle>{selectedView?.name ?? "Select a view"}</CardTitle>
                <CardDescription>
                  {selectedView?.description ?? "Choose a view to inspect the records it projects."}
                </CardDescription>
              </div>
              {selectedView ? (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedView.departmentId ? (
                    <Badge variant="outline">
                      {DEPT_MAP[selectedView.departmentId].workbenchLabel}
                    </Badge>
                  ) : null}
                  <Badge variant="outline" className="font-mono text-xs">
                    {selectedView.primaryMetric}
                  </Badge>
                </div>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {selectedView ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {selectedView.connectorCategories.map((category) => (
                    <Badge key={category} variant="secondary">
                      {category}
                    </Badge>
                  ))}
                </div>
                <DataTable
                  caption={`${selectedView.name} projected records`}
                  columns={[
                    { key: "entity", label: "Record" },
                    { key: "stage", label: "Stage" },
                    { key: "health", label: "Health" },
                    { key: "action", label: "Action", className: "text-right" },
                  ]}
                  rows={selectedEntities.map((entity) => ({
                    entity: (
                      <div className="flex flex-col">
                        <span className="font-medium">{entity.name}</span>
                        <span className="text-xs text-muted-foreground">{entity.subtitle}</span>
                      </div>
                    ),
                    stage: <StatusBadge tone="neutral">{entity.stage}</StatusBadge>,
                    health: (
                      <span className="text-sm font-medium tabular-nums">{entity.health}</span>
                    ),
                    action: (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => dispatch({ type: "open-entity", id: entity.id })}
                      >
                        Open canvas
                      </Button>
                    ),
                  }))}
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <FileText className="size-4 text-primary" aria-hidden="true" />
                      <h3 className="text-sm font-medium">Linked pages</h3>
                    </div>
                    <div className="flex flex-col gap-2">
                      {linkedPages.map((page) => (
                        <div key={page.id} className="rounded-lg border bg-secondary/30 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{page.title}</span>
                            <StatusBadge
                              tone={
                                page.status === "canonical"
                                  ? "positive"
                                  : page.status === "review"
                                    ? "warning"
                                    : "neutral"
                              }
                            >
                              {page.status}
                            </StatusBadge>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {page.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Sparkles className="size-4 text-primary" aria-hidden="true" />
                      <h3 className="text-sm font-medium">Twin routing</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Clicking this lens makes it the active context. Twin then assembles linked
                      records, embedded pages, and next actions without asking the user to search.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge variant="outline">{selectedEntities.length} entities in scope</Badge>
                      <Badge variant="outline">{linkedPages.length} pages inline</Badge>
                      <Badge variant="outline">Owner: {selectedView.owner}</Badge>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function PagesWorkbenchView() {
  const { articles, views, entities, dispatch, activeContext } = useWorkspace();
  const [selectedId, setSelectedId] = React.useState(
    () =>
      (activeContext.kind === "page" && articles.some((article) => article.id === activeContext.id)
        ? activeContext.id
        : articles[0]?.id) ?? ""
  );

  React.useEffect(() => {
    if (
      activeContext.kind === "page" &&
      articles.some((article) => article.id === activeContext.id)
    ) {
      setSelectedId(activeContext.id);
    }
  }, [activeContext, articles]);

  React.useEffect(() => {
    const selected = articles.find((article) => article.id === selectedId);
    if (!selected) return;
    dispatch({
      type: "set-active-context",
      context: {
        kind: "page",
        id: selected.id,
        label: selected.title,
        description: selected.summary,
      },
    });
  }, [articles, dispatch, selectedId]);

  const selected = articles.find((article) => article.id === selectedId) ?? null;
  const linkedEntities = selected
    ? entities.filter((entity) => selected.linkedEntityIds.includes(entity.id))
    : [];
  const embeddedViews = selected
    ? views.filter((view) => selected.embeddedViewIds.includes(view.id))
    : [];

  return (
    <>
      <PageHeader
        title="Pages"
        description="Narrative workspace linked to Spine entities and live view embeds. Twin can read here, but promotion stays governed."
      />
      <StatRow>
        <Stat label="Pages" value={String(articles.length)} hint="linked narratives" />
        <Stat
          label="Canonical"
          value={String(articles.filter((article) => article.status === "canonical").length)}
          hint="approved pages"
        />
        <Stat
          label="Embedded Views"
          value={String(
            articles.reduce((total, article) => total + article.embeddedViewIds.length, 0)
          )}
          hint="live projections"
        />
        <Stat
          label="Projections Covered"
          value={String(
            new Set(articles.map((article) => article.departmentId).filter(Boolean)).size
          )}
          hint="narrative coverage"
        />
        <Stat
          label="Linked Entities"
          value={String(linkedEntities.length)}
          hint={selected?.title ?? "select a page"}
        />
      </StatRow>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(18rem,0.85fr)_minmax(0,1.15fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Pages database</CardTitle>
            <CardDescription>
              Free-form context pages that stay connected to entities, evidence, and live view
              embeds.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {articles.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => setSelectedId(article.id)}
                className={`flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors ${selectedId === article.id ? "border-primary bg-primary/5" : "hover:border-primary/30"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{article.title}</span>
                  <StatusBadge
                    tone={
                      article.status === "canonical"
                        ? "positive"
                        : article.status === "review"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {article.status}
                  </StatusBadge>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{article.summary}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {article.departmentId ? (
                    <Badge variant="outline" className="text-[10px]">
                      {DEPT_MAP[article.departmentId].workbenchLabel}
                    </Badge>
                  ) : null}
                  <span>{article.linkedEntityIds.length} linked records</span>
                  <span>&middot;</span>
                  <span>{article.embeddedViewIds.length} embedded views</span>
                  <span>&middot;</span>
                  <span>{formatUpdatedAt(article.updatedAt)}</span>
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
                  <div className="flex flex-wrap items-center gap-2">
                    {selected.departmentId ? (
                      <Badge variant="outline">
                        {DEPT_MAP[selected.departmentId].workbenchLabel}
                      </Badge>
                    ) : null}
                    <Badge variant="outline" className="font-mono text-xs">
                      {selected.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <Input
                  value={selected.title}
                  onChange={(event) =>
                    dispatch({
                      type: "update-article",
                      id: selected.id,
                      patch: { title: event.target.value },
                    })
                  }
                  aria-label="Page title"
                  className="text-base font-medium"
                />
                <Textarea
                  value={selected.summary}
                  onChange={(event) =>
                    dispatch({
                      type: "update-article",
                      id: selected.id,
                      patch: { summary: event.target.value },
                    })
                  }
                  aria-label="Page summary"
                  className="min-h-24 resize-y"
                />
                <Textarea
                  value={selected.body}
                  onChange={(event) =>
                    dispatch({
                      type: "update-article",
                      id: selected.id,
                      patch: { body: event.target.value },
                    })
                  }
                  aria-label="Page body"
                  className="min-h-56 resize-y"
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Link2 className="size-4 text-primary" aria-hidden="true" />
                      <h3 className="text-sm font-medium">Linked records</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {linkedEntities.map((entity) => (
                        <Button
                          key={entity.id}
                          variant="outline"
                          size="sm"
                          className="justify-start"
                          onClick={() => dispatch({ type: "open-entity", id: entity.id })}
                        >
                          {entity.name}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Eye className="size-4 text-primary" aria-hidden="true" />
                      <h3 className="text-sm font-medium">Embedded views</h3>
                    </div>
                    <div className="flex flex-col gap-2">
                      {embeddedViews.map((view) => (
                        <div key={view.id} className="rounded-lg border bg-secondary/30 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{view.name}</span>
                            <Badge variant="secondary">{view.primaryMetric}</Badge>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {view.entityIds.length} live records · updated{" "}
                            {formatUpdatedAt(view.updatedAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" aria-hidden="true" />
                    <h3 className="text-sm font-medium">Twin usage</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    When this page is active, Twin can cite the narrative, resolve the linked
                    records, and reference the embedded live views while keeping approval gates in
                    place for any mutation or outbound action.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selected.sources.map((source) => (
                      <Badge key={source} variant="secondary">
                        {source}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex min-h-96 flex-col items-center justify-center gap-3 text-center">
              <FileText className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                Select a page to inspect or edit its narrative context.
              </p>
            </CardContent>
          )}
        </Card>
      </div>
    </>
  );
}

export const WORKSPACE_PRIMITIVE_VIEWS = {
  views: ViewsWorkbenchView,
  pages: PagesWorkbenchView,
};
