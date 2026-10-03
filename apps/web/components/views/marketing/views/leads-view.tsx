"use client";

import { useMemo } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  Download,
  UserPlus,
  Mail,
  Phone,
  Calendar,
} from "lucide-react";

type LeadRow = {
  id: string;
  name: string;
  company: string;
  title: string;
  score: number;
  status: string;
  source: string;
  lastTouch: string;
  owner: string;
};

function mapLead(entity: Record<string, unknown>, index: number): LeadRow {
  return {
    id: String(entity.source_id ?? entity.id ?? `lead-${index}`),
    name: String(entity.name ?? entity.full_name ?? "Unknown lead"),
    company: String(entity.company_name ?? entity.company ?? "—"),
    title: String(entity.title ?? entity.job_title ?? "—"),
    score: Number(entity.score ?? entity.lead_score ?? 0),
    status: String(entity.status ?? entity.lifecycle_stage ?? "Lead"),
    source: String(entity.source ?? entity.lead_source ?? "—"),
    lastTouch: String(entity.last_touch ?? entity.updated_at ?? "—"),
    owner: String(entity.owner ?? entity.assignee ?? "Unassigned"),
  };
}

export function LeadsView() {
  const { data, status } = useHydrateProjection<{
    leads?: Array<Record<string, unknown>>;
    contacts?: Array<Record<string, unknown>>;
  }>("marketing");

  const isLive = shouldRenderView(status);

  const leads = useMemo(() => {
    if (!isLive) return [] as LeadRow[];
    const entities = (data?.leads ?? data?.contacts ?? []) as Array<Record<string, unknown>>;
    return entities.map(mapLead);
  }, [data, isLive]);

  if (!isLive) {
    return <ProjectionStateView state={status.state} message={status.message} />;
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Lead Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Qualify, route, and analyze incoming leads from authorized marketing projections.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" disabled>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
          <Button disabled>
            <UserPlus className="mr-2 h-4 w-4" /> Add Lead
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {["Total Leads", "New This Week", "MQLs", "SQLs"].map((label) => (
            <Card key={label}>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground">{label}</div>
                <div className="text-3xl font-bold mt-2 text-muted-foreground">—</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="flex-1">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search leads by name, company..." className="pl-8" disabled />
            </div>
            <Button variant="outline" size="icon" disabled>
              <Filter className="h-4 w-4" />
            </Button>
          </CardHeader>
          {leads.length === 0 ? (
            <CardContent className="p-8 text-center text-muted-foreground">
              No leads in this projection yet.
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Lead</th>
                    <th className="px-6 py-3 font-medium">Score</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Source</th>
                    <th className="px-6 py-3 font-medium">Last Touch</th>
                    <th className="px-6 py-3 font-medium">Owner</th>
                    <th className="px-6 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="[&_tr]:border-b [&_tr:last-child]:border-0">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-muted/50 transition-colors group">
                      <td className="px-6 py-3">
                        <div className="font-medium text-foreground">{lead.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {lead.title} at {lead.company}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <div className="font-bold text-foreground">{lead.score || "—"}</div>
                      </td>
                      <td className="px-6 py-3">
                        <Badge variant="outline">{lead.status}</Badge>
                      </td>
                      <td className="px-6 py-3 text-muted-foreground">{lead.source}</td>
                      <td className="px-6 py-3 text-muted-foreground">{lead.lastTouch}</td>
                      <td className="px-6 py-3">
                        <span className="text-xs">{lead.owner}</span>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                            <Mail className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                            <Calendar className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
