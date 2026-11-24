"use client";

import { Panel, Badge, Tabs, TabsList, TabsTrigger, TabsContent } from "@spineworkspace/design-system/primitives";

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

export function Entity360({ entity360 }: { entity360: Entity360Shape }) {
  return (
    <Panel title={`Entity360: ${entity360.entity.name} (${entity360.entity.type})`}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-muted-foreground">ID</p>
            <p className="font-mono">{entity360.entity.id}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-muted-foreground">Status</p>
            <p className="font-medium">{entity360.entity.status}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-muted-foreground">Owner</p>
            <p>{entity360.entity.owner}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-muted-foreground">Updated</p>
            <p>{entity360.entity.updatedAt}</p>
          </div>
        </div>

        <Tabs defaultValue="relationships">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="relationships">Relationships ({entity360.relationships.length})</TabsTrigger>
            <TabsTrigger value="events">Events ({entity360.events.length})</TabsTrigger>
            <TabsTrigger value="evidence">Evidence ({entity360.evidence.length})</TabsTrigger>
            <TabsTrigger value="projections">Projections</TabsTrigger>
            <TabsTrigger value="twin">Twin Proposals ({entity360.twinProposals.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="relationships">
            <div className="space-y-2 mt-4">
              {entity360.relationships.map((rel, i) => (
                <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
                  <Badge variant="outline">{rel.type}</Badge>
                  <div className="flex-1">
                    <p className="font-medium">{rel.targetName}</p>
                    <p className="text-sm text-muted-foreground">{rel.targetId}</p>
                  </div>
                  <div className="w-24">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: `${rel.strength * 100}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Strength: {Math.round(rel.strength * 100)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="events">
            <div className="space-y-2 mt-4">
              {entity360.events.map((event, i) => (
                <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
                  <Badge variant="outline">{event.type}</Badge>
                  <div className="flex-1">
                    <p className="font-medium">{event.description}</p>
                    <p className="text-sm text-muted-foreground">{event.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="evidence">
            <div className="space-y-2 mt-4">
              {entity360.evidence.map((ev, i) => (
                <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
                  <Badge variant="outline">{ev.source}</Badge>
                  <div className="flex-1">
                    <p className="font-medium">{ev.summary}</p>
                    <p className="text-sm text-muted-foreground">{ev.type} · {ev.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="projections">
            <pre className="mt-4 p-4 bg-gray-50 rounded-lg text-sm overflow-x-auto">
              {JSON.stringify(entity360.projections, null, 2)}
            </pre>
          </TabsContent>

          <TabsContent value="twin">
            <div className="space-y-2 mt-4">
              {entity360.twinProposals.map((proposal, i) => (
                <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
                  <Badge variant="outline">{proposal.status}</Badge>
                  <div className="flex-1">
                    <p className="font-medium">{proposal.title}</p>
                    <p className="text-sm text-muted-foreground">Created: {proposal.createdAt}</p>
                  </div>
                </div>
              ))}
              {entity360.twinProposals.length === 0 && (
                <p className="text-muted-foreground text-center py-8">No Twin proposals for this entity</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Panel>
  );
}