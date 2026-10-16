"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table as TableIcon,
  Search,
  Filter,
  ArrowUpDown,
  Building2,
  ChevronRight,
  ExternalLink,
  Plus,
} from "lucide-react";

export interface TableModeProps {
  selectedAccount?: string;
  onSelectAccount?: (accountName: string) => void;
  onOpenCanvas?: (accountName: string) => void;
  className?: string;
}

interface TableRecord {
  id: string;
  account: string;
  domain: string;
  health: "Strong" | "Neutral" | "At Risk";
  arr: string;
  renewal: string;
  owner: string;
  status: string;
}

const TABLE_DATA: TableRecord[] = [
  { id: "1", account: "Acme Corp", domain: "Customer Success", health: "Strong", arr: "$1,200,000", renewal: "Dec 15, 2025", owner: "Sarah Chen", status: "Active" },
  { id: "2", account: "Globex Corporation", domain: "Sales", health: "At Risk", arr: "$950,000", renewal: "Dec 15, 2025", owner: "Michael Torres", status: "In Negotiation" },
  { id: "3", account: "Initech LLC", domain: "Product", health: "Neutral", arr: "$450,000", renewal: "Jan 10, 2026", owner: "Priya Desai", status: "Proposal Sent" },
  { id: "4", account: "Umbrella Corporation", domain: "Customer Success", health: "Strong", arr: "$620,000", renewal: "Jan 22, 2026", owner: "Sarah Chen", status: "Active" },
  { id: "5", account: "Hooli", domain: "Operations", health: "Neutral", arr: "$450,000", renewal: "Feb 5, 2026", owner: "Alex Wong", status: "Discovery" },
  { id: "6", account: "Stark Industries", domain: "Engineering", health: "Strong", arr: "$2,100,000", renewal: "Mar 12, 2026", owner: "David Kim", status: "Committed" },
  { id: "7", account: "Wayne Enterprises", domain: "Legal", health: "Strong", arr: "$1,850,000", renewal: "Apr 1, 2026", owner: "Rachel Green", status: "Contract Review" },
];

export function TableMode({
  selectedAccount = "Acme Corp",
  onSelectAccount,
  onOpenCanvas,
  className,
}: TableModeProps) {
  const [search, setSearch] = useState("");

  const filtered = TABLE_DATA.filter((r) =>
    r.account.toLowerCase().includes(search.toLowerCase()) ||
    r.owner.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="table-mode">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Spine Fabric Entity Table
            </h1>
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20" data-testid="table-active-account-badge">
              Active Account: {selectedAccount}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Two-way synchronized relational data connected directly to Spine Fabric CRM entities
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter accounts or owners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>
          <Button size="sm" className="h-8 text-xs gap-1 bg-primary text-primary-foreground">
            <Plus className="size-3" />
            <span>Add Record</span>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden border-border/80 bg-card/60 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 text-muted-foreground border-b border-border/60">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Account</th>
                <th className="py-2.5 px-4 font-semibold">Domain</th>
                <th className="py-2.5 px-4 font-semibold">Health</th>
                <th className="py-2.5 px-4 font-semibold">ARR</th>
                <th className="py-2.5 px-4 font-semibold">Renewal Date</th>
                <th className="py-2.5 px-4 font-semibold">Owner</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map((r) => {
                const isSelected = r.account.toLowerCase() === selectedAccount.toLowerCase();
                return (
                  <tr
                    key={r.id}
                    data-testid={`table-row-${r.id}`}
                    onClick={() => onSelectAccount?.(r.account)}
                    className={cn(
                      "hover:bg-muted/30 transition-colors cursor-pointer",
                      isSelected && "bg-primary/5"
                    )}
                  >
                    <td className="py-3 px-4 font-semibold text-foreground flex items-center gap-2">
                      <Building2 className={cn("size-3.5", isSelected ? "text-primary" : "text-muted-foreground")} />
                      <span>{r.account}</span>
                      {isSelected && (
                        <Badge variant="secondary" className="text-[9px] px-1.5 py-0">
                          Selected
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{r.domain}</td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-medium border",
                          r.health === "Strong" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                          r.health === "Neutral" && "bg-amber-500/10 text-amber-600 border-amber-500/20",
                          r.health === "At Risk" && "bg-red-500/10 text-red-600 border-red-500/20"
                        )}
                      >
                        {r.health}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-foreground">{r.arr}</td>
                    <td className="py-3 px-4 text-muted-foreground">{r.renewal}</td>
                    <td className="py-3 px-4 text-foreground">{r.owner}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className="text-[10px]">
                        {r.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="sm"
                          variant={isSelected ? "secondary" : "outline"}
                          data-testid={`select-account-${r.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectAccount?.(r.account);
                          }}
                          className="h-6 text-[11px] px-2"
                        >
                          {isSelected ? "Active Context" : "Select Account"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          data-testid={`open-canvas-${r.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectAccount?.(r.account);
                            onOpenCanvas?.(r.account);
                          }}
                          className="h-6 text-xs text-primary gap-1"
                        >
                          <span>Open Canvas</span>
                          <ChevronRight className="size-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
