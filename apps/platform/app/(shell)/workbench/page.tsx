"use client";

import { useState } from "react";
import { FileText, ShieldCheck, Table2, X } from "lucide-react";
import {
  Button,
  ContextSection,
  EntityCard,
  EntityHeader,
  EvidenceList,
  EvidenceRef,
  Field,
  FieldGroup,
  IconButton,
  PageHeader,
  Panel,
  PlatformBadge,
  StatusPill,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TwinContextAssembly,
  TwinInvocation,
} from "@spineworkspace/design-system";
import { BlockEditor } from "@/components/workspace/block-editor";
import { EntityTable } from "@/components/workbench/entity-table";
import { GovernancePanel } from "@/components/governance/governance-panel";
import { useProjections } from "@/hooks/use-projections";

type WorkbenchTab = "canvas" | "entities" | "governance";

export default function WorkbenchPage() {
  const { data: projections, isLoading } = useProjections();
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("canvas");
  const [selectedEntity, setSelectedEntity] = useState<any>(null);
  const [twinInvoked, setTwinInvoked] = useState(false);
  const activeContext = projections?.activeContext;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workbench"
        title="Ops / Q3 Rollout"
        description="Canvas, entity projections, and governance in one authorized work context."
        actions={<StatusPill tone="success">Projection live</StatusPill>}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 lg:px-6">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as WorkbenchTab)}>
          <TabsList aria-label="Workbench views">
            <TabsTrigger value="canvas"><FileText className="size-4" aria-hidden />Canvas</TabsTrigger>
            <TabsTrigger value="entities"><Table2 className="size-4" aria-hidden />Entities</TabsTrigger>
            <TabsTrigger value="governance"><ShieldCheck className="size-4" aria-hidden />Governance</TabsTrigger>
          </TabsList>

          <TabsContent value="canvas" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <Panel title="Canvas" description="Edit blocks while preserving their workspace projection links.">
                  <BlockEditor />
                </Panel>
              </div>
              <div className="lg:col-span-2">
                <ActiveContextPanel
                  context={activeContext}
                  isLoading={isLoading}
                  twinInvoked={twinInvoked}
                  onInvoke={() => setTwinInvoked(true)}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="entities" className="mt-6">
            <div className="flex flex-col gap-6">
              <Panel
                title="Entity projection"
                description={projections?.entities ? `${projections.entities.length} projected entities` : "Loading entity projection"}
              >
                <EntityTable entities={projections?.entities} onSelect={setSelectedEntity} />
              </Panel>
              {selectedEntity ? (
                <EntityCard>
                  <EntityHeader
                    name={selectedEntity.name}
                    type={selectedEntity.type}
                    status={<PlatformBadge tone={selectedEntity.freshness === "live" ? "success" : "info"}>{selectedEntity.freshness}</PlatformBadge>}
                    meta={<span className="font-mono text-xs">{selectedEntity.source}</span>}
                    actions={<IconButton label="Close entity detail" onClick={() => setSelectedEntity(null)}><X className="size-4" /></IconButton>}
                  />
                  <ContextSection title="Entity context">
                    <FieldGroup columns={3}>
                      <Field label="Stage" value={selectedEntity.stage} />
                      <Field label="Source" value={selectedEntity.source} />
                      <Field label="Freshness" value={selectedEntity.freshness} />
                    </FieldGroup>
                    <EvidenceRef source={selectedEntity.source}>
                      <span className="font-mono">{selectedEntity.id ?? selectedEntity.name}</span>
                    </EvidenceRef>
                  </ContextSection>
                </EntityCard>
              ) : null}
            </div>
          </TabsContent>

          <TabsContent value="governance" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <GovernancePanel proposals={projections?.proposals} />
              </div>
              <div className="lg:col-span-2">
                <ActiveContextPanel
                  context={activeContext}
                  isLoading={isLoading}
                  twinInvoked={twinInvoked}
                  onInvoke={() => setTwinInvoked(true)}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ActiveContextPanel({
  context,
  isLoading,
  twinInvoked,
  onInvoke,
}: {
  context: any;
  isLoading: boolean;
  twinInvoked: boolean;
  onInvoke: () => void;
}) {
  return (
    <Panel
      title="Active context"
      description="The entity, evidence, and capabilities available to this work."
      actions={context ? <PlatformBadge tone="success">Live</PlatformBadge> : undefined}
    >
      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">Assembling active context…</p>
      ) : context ? (
        <div className="flex flex-col gap-4">
          <EntityCard>
            <EntityHeader
              name={context.entityLabel}
              type={context.entityType}
              meta={<span className="font-mono text-xs">{context.projectionId}</span>}
            />
            <ContextSection title="Available capabilities">
              <ul className="flex flex-col gap-2">
                {context.capabilities?.map((capability: any) => (
                  <li key={capability.key} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                    <code className="font-mono text-[11px] text-foreground">{capability.key}</code>
                    <PlatformBadge tone={capability.approval === "human" ? "danger" : capability.approval === "policy" ? "primary" : "success"}>
                      {capability.approval} approval
                    </PlatformBadge>
                  </li>
                ))}
              </ul>
            </ContextSection>
          </EntityCard>

          {context.evidence?.length ? (
            <EvidenceList>
              {context.evidence.map((item: any) => (
                <EvidenceRef key={item.id} source={item.source} timestamp={item.freshness}>
                  {item.label}
                </EvidenceRef>
              ))}
            </EvidenceList>
          ) : null}

          <TwinInvocation
            contextLabel={context.entityLabel}
            onAsk={onInvoke}
            onAssign={onInvoke}
          />

          {twinInvoked ? (
            <TwinContextAssembly
              defaultOpen
              summary={context.twinSignal}
              sources={context.evidence?.map((item: any) => ({
                id: item.id,
                label: item.label,
                detail: `${item.source} · ${item.freshness}`,
              })) ?? []}
            />
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">Select an entity to assemble its active context.</p>
          <Button variant="outline" size="sm" disabled>No entity selected</Button>
        </div>
      )}
    </Panel>
  );
}
