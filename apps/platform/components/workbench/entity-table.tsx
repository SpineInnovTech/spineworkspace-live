"use client";

import { useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "@/components/ui/table";
import { Eye, Edit, Trash2, ChevronRight } from "lucide-react";

interface EntityTableProps {
  entities?: Array<{
    id: string;
    name: string;
    type: string;
    stage: string;
    freshness: "live" | "fresh" | "stale";
    source: string;
  }>;
  onSelect?: (entity: any) => void;
}

export function EntityTable({ entities = [], onSelect }: EntityTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({
    key: "freshness",
    direction: "desc",
  });

  const freshnessOrder = { live: 3, fresh: 2, stale: 1 };

  const sortedEntities = [...entities].sort((a, b) => {
    const aVal = freshnessOrder[a.freshness];
    const bVal = freshnessOrder[b.freshness];
    return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
  });

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => handleSort("name")}
            >
              <div className="flex items-center gap-1.5">
                Name
                {sortConfig.key === "name" &&
                  (sortConfig.direction === "asc" ? (
                    <ChevronRight className="size-3.5 rotate-90" />
                  ) : (
                    <ChevronRight className="size-3.5 rotate-[-90deg]" />
                  ))}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => handleSort("type")}
            >
              <div className="flex items-center gap-1.5">
                Type
                {sortConfig.key === "type" &&
                  (sortConfig.direction === "asc" ? (
                    <ChevronRight className="size-3.5 rotate-90" />
                  ) : (
                    <ChevronRight className="size-3.5 rotate-[-90deg]" />
                  ))}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => handleSort("stage")}
            >
              Stage
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => handleSort("freshness")}
            >
              <div className="flex items-center gap-1.5">
                Freshness
                {sortConfig.key === "freshness" &&
                  (sortConfig.direction === "asc" ? (
                    <ChevronRight className="size-3.5 rotate-90" />
                  ) : (
                    <ChevronRight className="size-3.5 rotate-[-90deg]" />
                  ))}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => handleSort("source")}
            >
              Source
            </TableHead>
            <TableHead className="w-24">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedEntities.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                No entities in this projection
              </TableCell>
            </TableRow>
          ) : (
            sortedEntities.map((entity) => (
              <TableRow
                key={entity.id}
                onClick={() => onSelect?.(entity)}
                className="cursor-pointer hover:bg-accent/40 transition-colors"
              >
                <TableCell className="font-medium">{entity.name}</TableCell>
                <TableCell>{entity.type}</TableCell>
                <TableCell>{entity.stage}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      entity.freshness === "live"
                        ? "bg-success/10 text-success"
                        : entity.freshness === "fresh"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted-foreground/10 text-muted-foreground"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        entity.freshness === "live"
                          ? "bg-success"
                          : entity.freshness === "fresh"
                            ? "bg-primary"
                            : "bg-muted-foreground"
                      }`}
                      aria-hidden
                    />
                    {entity.freshness}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-[11px] text-muted-foreground">
                  {entity.source}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      className="size-7 rounded hover:bg-accent/60"
                      title="View"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect?.(entity);
                      }}
                    >
                      <Eye className="size-3.5 text-muted-foreground" />
                    </button>
                    <button
                      className="size-7 rounded hover:bg-accent/60"
                      title="Edit"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Edit className="size-3.5 text-muted-foreground" />
                    </button>
                    <button
                      className="size-7 rounded hover:bg-destructive/10"
                      title="Remove"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Trash2 className="size-3.5 text-destructive/60" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
