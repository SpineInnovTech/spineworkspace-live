"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const ESCALATION_STATUSES = new Set(["escalated", "escalation", "critical"]);
const ESCALATION_PRIORITIES = new Set(["critical", "high", "urgent"]);

function isEscalated(ticket: any): boolean {
  const status = String(ticket.status ?? "").toLowerCase();
  const priority = String(ticket.priority ?? "").toLowerCase();
  return (
    ticket.escalated === true ||
    ESCALATION_STATUSES.has(status) ||
    ESCALATION_PRIORITIES.has(priority)
  );
}

export function ServiceEscalationsView() {
  const { data: proj, loading } = useHydrateProjection<any>("service");
  const [search, setSearch] = useState("");

  const escalations = useMemo(() => {
    const tickets = proj?.tickets ?? [];
    return tickets.filter(isEscalated);
  }, [proj]);

  const filtered = useMemo(() => {
    if (!search.trim()) return escalations;
    const q = search.toLowerCase();
    return escalations.filter(
      (ticket: any) =>
        ticket.subject?.toLowerCase().includes(q) ||
        ticket.ticket_id?.toLowerCase().includes(q) ||
        ticket.customer_name?.toLowerCase().includes(q)
    );
  }, [escalations, search]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading escalations…
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold">Escalations</h2>
          </div>
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search escalations…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-6">
        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No escalated tickets right now. High-priority and escalated cases appear here when
            connectors feed the support projection.
          </p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((ticket: any) => (
              <li
                key={ticket.id ?? ticket.ticket_id}
                className="flex items-center justify-between rounded-md border px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{ticket.subject ?? "Escalated ticket"}</p>
                  <p className="text-xs text-muted-foreground">
                    {ticket.customer_name ?? ticket.account ?? "Customer"} ·{" "}
                    {ticket.ticket_id ?? ticket.id}
                  </p>
                </div>
                <Badge variant="destructive">{ticket.priority ?? "escalated"}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
