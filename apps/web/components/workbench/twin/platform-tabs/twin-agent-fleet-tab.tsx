"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";
import { useTwinOpen } from "@/lib/twin-context";
import { resolveRoleDomainTriad } from "@/lib/agents/role-domain-provisioner";

export interface TwinAgentFleetTabProps { userRole?: string; domain?: string }

/** Definitions establish available specialisms, never a running deployment or worker telemetry. */
export function TwinAgentFleetTab({ userRole, domain }: TwinAgentFleetTabProps) {
  const { user } = useAuthenticatedUser();
  const { slug } = useDepartment();
  const openTwin = useTwinOpen();
  const activeRole = userRole || user?.workProfile?.role || user?.roles?.[0] || "member";
  const activeDomain = domain || (typeof slug === "string" ? slug : undefined) || user?.workProfile?.projectionId || "personal";
  const agents = useMemo(() => {
    const triad = resolveRoleDomainTriad(activeRole, activeDomain);
    const definitions = [triad.agents.primaryTwin, ...triad.agents.domainSpecialists, ...triad.agents.core.slice(0, 3)].filter((agent): agent is NonNullable<typeof agent> => agent !== undefined);
    return [...new Map(definitions.map((agent) => [agent.id, agent])).values()];
  }, [activeRole, activeDomain]);
  return <div className="space-y-5" data-testid="twin-agent-fleet-tab">
    <h2 className="text-sm font-semibold text-foreground">Domain Specialist Agents & Twin Swarm</h2>
    <Card data-testid="fleet-deploy-bar">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <p className="font-medium">Role-gated swarm active for {activeRole} · {activeDomain}</p>
          <p className="text-sm text-muted-foreground">Agents for your work</p>
        </div>
        <Button data-testid="deploy-agent-btn" onClick={() => openTwin?.()} disabled={!openTwin}>Open Twin</Button>
      </CardContent>
    </Card>
    <Card data-testid="agent-fleet-card">
      <CardHeader><CardTitle>Available specialisms</CardTitle><CardDescription>Choose work with Twin to check an agent’s availability and authority.</CardDescription></CardHeader>
      <CardContent><ul className="grid gap-3 sm:grid-cols-2" data-testid="agent-list">
        {agents.map((agent) => <li key={agent.id} className="flex items-start justify-between gap-3 rounded-lg border p-3" data-testid={`agent-card-${agent.id}`}>
          <div><p className="text-sm font-medium">{agent.name}</p></div>
          <Badge variant="outline">Defined</Badge>
        </li>)}
      </ul></CardContent>
    </Card>
    <Card data-testid="worker-nodes-card"><CardHeader><CardTitle>Runtime activity</CardTitle></CardHeader>
      <CardContent><p role="status" className="text-sm text-muted-foreground">Live agent and worker status is unavailable.</p></CardContent>
    </Card>
  </div>;
}
