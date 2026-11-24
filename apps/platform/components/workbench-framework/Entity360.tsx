"use client";

import {
  Panel,
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Progress,
} from "@spineworkspace/design-system/primitives";

export interface Entity360Shape {
  entity: {
    id: string;
    name: string;
    type: "account" | "contact" | "opportunity" | "ticket";
    status: string;
    owner: string;
    createdAt: string;
    updatedAt: string;
  };
  relationships: Array<{ type: string; targetId: string; targetName: string; strength: number }>;
  events: Array<{ id: string; type: string; timestamp: string; description: string }>;
  evidence: Array<{ id: string; source: string; type: string; timestamp: string; summary: string }>;
  projections: Record<string, unknown>;
  twinProposals: Array<{ id: string; title: string; status: string; createdAt: string }>;
}

/** Entity360 shell — structure only; production data arrives via authorized Gateway reads. */
export function Entity360({ entity360 }: { entity360: Entity360Shape }) {
  return (
    <Panel
      title={`Entity360 · ${entity360.entity.name}`}
      description={`${entity360.entity.type} · ${entity360.entity.id}`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Status" value={entity360.entity.status} />
          <Field label="Owner" value={entity360.entity.owner} />
          <Field label="Created" value={entity360.entity.createdAt} />
          <Field label="Updated" value={entity360.entity.updatedAt} />
        </div>

        <Tabs defaultValue="relationships">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
            <TabsTrigger value="relationships">Relationships ({entity360.relationships.length})</TabsTrigger>
            <TabsTrigger value="events">Events ({entity360.events.length})</TabsTrigger>
            <TabsTrigger value="evidence">Evidence ({entity360.evidence.length})</TabsTrigger>
            <TabsTrigger value="projections">Projections</TabsTrigger>
            <TabsTrigger value="twin">Twin ({entity360.twinProposals.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="relationships">
            <div className="mt-4 space-y-2">
              {entity360.relationships.length === 0 ? (
                <Empty label="No relationships projected for this entity." />
              ) : (
                entity360.relationships.map((rel) => (
                  <div
                    key={`${rel.type}:${rel.targetId}`}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <Badge variant="outline">{rel.type}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium break-words">{rel.targetName}</p>
                      <p className="text-sm text-muted-foreground break-all">{rel.targetId}</p>
                    </div>
                    <div className="w-28">
                      <Progress value={Math.round(rel.strength * 100)} />
                      <p className="mt-1 text-xs text-muted-foreground">
                        {Math.round(rel.strength * 100)}%
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="events">
            <div className="mt-4 space-y-2">
              {entity360.events.length === 0 ? (
                <Empty label="No events projected for this entity." />
              ) : (
                entity360.events.map((event) => (
                  <div
                    key={event.id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <Badge variant="outline">{event.type}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium break-words">{event.description}</p>
                      <p className="text-sm text-muted-foreground">{event.timestamp}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="evidence">
            <div className="mt-4 space-y-2">
              {entity360.evidence.length === 0 ? (
                <Empty label="No evidence attached." />
              ) : (
                entity360.evidence.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <Badge variant="outline">{item.source}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium break-words">{item.summary}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.type} · {item.timestamp}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="projections">
            <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-muted/40 p-4 text-sm">
              {JSON.stringify(entity360.projections, null, 2)}
            </pre>
          </TabsContent>

          <TabsContent value="twin">
            <div className="mt-4 space-y-2">
              {entity360.twinProposals.length === 0 ? (
                <Empty label="No Twin proposals for this entity." />
              ) : (
                entity360.twinProposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <Badge variant="outline">{proposal.status}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium break-words">{proposal.title}</p>
                      <p className="text-sm text-muted-foreground">{proposal.createdAt}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Panel>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="break-all font-medium">{value}</p>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <p className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
      {label}
    </p>
  );
}
