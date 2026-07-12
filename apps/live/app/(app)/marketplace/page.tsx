"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { ConnectorCard } from "@/components/patterns/connector-card";
import { seedConnections, seedConnectors } from "@/lib/data/seed/connectors";
import type { ConnectorCategory } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const categories: { id: ConnectorCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "crm", label: "CRM" },
  { id: "support", label: "Support" },
  { id: "communication", label: "Communication" },
  { id: "productivity", label: "Productivity" },
  { id: "data_warehouse", label: "Data Warehouse" },
  { id: "devops", label: "DevOps" },
  { id: "finance", label: "Finance" },
  { id: "storage", label: "Storage" },
];

export default function ConnectorMarketplacePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ConnectorCategory | "all">("all");

  const filtered = useMemo(() => {
    return seedConnectors.filter((c) => {
      const matchesCategory = category === "all" || c.category === category;
      const matchesQuery = c.name.toLowerCase().includes(query.toLowerCase()) || c.description.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Operate"
        title="Connector Marketplace"
        description="Browse every provider available to your workspace. Selecting a connector opens its connection detail and authorization flow."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search connectors…" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={category === c.id ? "default" : "outline"}
              className={cn("rounded-full", category === c.id && "shadow-none")}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((connector) => (
          <ConnectorCard
            key={connector.id}
            connector={connector}
            connection={seedConnections.find((c) => c.connectorId === connector.id)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-12 text-center text-sm text-muted-foreground">No connectors match your search.</p>
        )}
      </div>
    </PageShell>
  );
}
