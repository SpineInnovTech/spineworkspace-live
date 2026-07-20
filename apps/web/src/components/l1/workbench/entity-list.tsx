/**
 * Entity List / Table View — high-density data grid for working surfaces
 * Like Linear's issue list, Notion's table, Asana's list view
 */

"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Columns,
  MoreHorizontal,
  CheckSquare,
  Eye,
  Edit,
  Copy,
  Trash2,
  Download,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  BusinessObject,
  WorkspaceOperation,
  ColumnDef,
} from "@/lib/workspace/business-object";

export type EntityListProps<T extends BusinessObject = BusinessObject> = {
  entities: T[];
  columns: ColumnDef<T>[];
  title: string;
  emptyMessage?: string;
  loading?: boolean;
  onEntityClick?: (entity: T) => void;
  onSelectionChange?: (selected: T[]) => void;
  getOperations?: (entity: T) => WorkspaceOperation[];
  defaultSort?: { column: string; direction: "asc" | "desc" };
  pageSize?: number;
  showSelection?: boolean;
  showOperations?: boolean;
  className?: string;
  toolbarActions?: React.ReactNode;
};

export function EntityList<T extends BusinessObject = BusinessObject>({
  entities,
  columns,
  title,
  emptyMessage = "No items found",
  loading = false,
  onEntityClick,
  onSelectionChange,
  getOperations,
  defaultSort,
  pageSize = 50,
  showSelection = true,
  showOperations = true,
  className,
  toolbarActions,
}: EntityListProps<T>) {
  const [sortConfig, setSortConfig] = useState<{
    column: string;
    direction: "asc" | "desc";
  } | null>(defaultSort || null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(
    columns.reduce((acc, c) => ({ ...acc, [c.id]: !c.hidden }), {})
  );
  const [search, setSearch] = useState("");
  const tableRef = useRef<HTMLDivElement>(null);

  const visibleColumns = useMemo(
    () => columns.filter((c) => columnVisibility[c.id]),
    [columns, columnVisibility]
  );

  const filteredEntities = useMemo(() => {
    let result = [...entities];

    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((e) =>
        Object.values(e).some((v) =>
          String(v ?? "")
            .toLowerCase()
            .includes(lower)
        )
      );
    }

    if (sortConfig) {
      const column = columns.find((c) => c.id === sortConfig.column);
      if (column?.sort) {
        result.sort((a, b) => {
          const aVal = (a as any)[column.accessor];
          const bVal = (b as any)[column.accessor];
          const cmp =
            typeof aVal === "number" && typeof bVal === "number"
              ? aVal - bVal
              : String(aVal).localeCompare(String(bVal));
          return sortConfig.direction === "asc" ? cmp : -cmp;
        });
      }
    }

    return result;
  }, [entities, search, sortConfig, columns]);

  const selectedEntities = useMemo(
    () => entities.filter((e) => selectedIds.has(e.id)),
    [entities, selectedIds]
  );

  useEffect(() => {
    onSelectionChange?.(selectedEntities);
  }, [selectedEntities, onSelectionChange]);

  const totalPages = Math.max(1, Math.ceil(filteredEntities.length / pageSize));
  const paginatedEntities = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEntities.slice(start, start + pageSize);
  }, [filteredEntities, currentPage, pageSize]);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.size === filteredEntities.length) return new Set();
      return new Set(filteredEntities.map((e) => e.id));
    });
  }, [filteredEntities.length]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSort = useCallback((columnId: string) => {
    setSortConfig((prev) => {
      if (prev?.column === columnId && prev.direction === "asc") {
        return { column: columnId, direction: "desc" };
      }
      return { column: columnId, direction: "asc" };
    });
  }, []);

  if (loading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <span className="text-xs text-muted-foreground">Loading...</span>
        </div>
        <div className="border border-border rounded-lg overflow-hidden">
          <div
            className="grid border-b border-border bg-muted/50"
            style={{ gridTemplateColumns: visibleColumns.map(() => "1fr").join(" ") }}
          >
            {visibleColumns.map((col) => (
              <div key={col.id} className="px-3 py-2 h-10 animate-pulse bg-muted" />
            ))}
          </div>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="grid border-b border-border"
              style={{ gridTemplateColumns: visibleColumns.map(() => "1fr").join(" ") }}
            >
              {visibleColumns.map((col) => (
                <div key={col.id} className="px-3 py-3 h-12 animate-pulse bg-muted/30" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex-shrink-0 border-b border-border p-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h2 className="text-lg font-semibold truncate">{title}</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
            {filteredEntities.length} {filteredEntities.length === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-64 pl-8 pr-3 py-1.5 text-sm rounded-lg bg-secondary border-none outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border bg-card hover:bg-muted transition-colors">
              <Columns className="h-3.5 w-3.5" />
              Columns
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:block z-50 rounded-xl border border-border bg-card p-2 shadow-xl min-w-[200px]">
              {columns.map((col) => (
                <label
                  key={col.id}
                  className="flex items-center gap-2 px-2 py-1.5 text-sm rounded-lg hover:bg-muted transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={columnVisibility[col.id]}
                    onChange={(e) =>
                      setColumnVisibility((prev) => ({ ...prev, [col.id]: e.target.checked }))
                    }
                    className="rounded border-border text-primary"
                  />
                  <span>{col.header}</span>
                </label>
              ))}
            </div>
          </div>
          {toolbarActions}
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="flex-shrink-0 border-b border-border bg-primary/5 px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-primary">{selectedIds.size} selected</span>
            {showOperations && (
              <span className="text-xs text-muted-foreground">
                Quick actions available in detail view
              </span>
            )}
          </div>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        </div>
      )}

      <div className="flex-1 overflow-auto relative" ref={tableRef}>
        {filteredEntities.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <Eye className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          <div className="min-w-max">
            <div
              className="sticky top-0 z-10 grid border-b border-border bg-muted/50 backdrop-blur"
              style={{ gridTemplateColumns: visibleColumns.map((c) => c.width || "1fr").join(" ") }}
              role="row"
            >
              {showSelection && (
                <div className="px-3 py-2 h-10 flex items-center">
                  <button
                    onClick={toggleSelectAll}
                    className="rounded border border-border px-1.5 py-0.5 text-[10px]"
                    aria-label="Select all"
                  >
                    {selectedIds.size === filteredEntities.length && filteredEntities.length > 0
                      ? "✓"
                      : "○"}
                  </button>
                </div>
              )}
              {visibleColumns.map((col) => (
                <div
                  key={col.id}
                  className={cn(
                    "px-3 py-2 h-10 flex items-center cursor-pointer select-none",
                    col.align === "right" && "justify-end",
                    col.align === "center" && "justify-center"
                  )}
                  onClick={() => handleSort(col.id)}
                  role="columnheader"
                >
                  <div className="flex items-center gap-1 w-full">
                    <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider truncate">
                      {col.header}
                    </span>
                    {sortConfig?.column === col.id &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUp className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-primary" />
                      ))}
                  </div>
                </div>
              ))}
              {showOperations && <div className="px-3 py-2 h-10" />}
            </div>

            <div role="rowgroup">
              {paginatedEntities.map((entity) => (
                <div
                  key={entity.id}
                  className={cn(
                    "grid border-b border-border/50 transition-colors hover:bg-muted/30",
                    selectedIds.has(entity.id) && "bg-primary/5"
                  )}
                  style={{
                    gridTemplateColumns: visibleColumns.map((c) => c.width || "1fr").join(" "),
                  }}
                  onClick={() => onEntityClick?.(entity)}
                  role="row"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && onEntityClick?.(entity)}
                >
                  {showSelection && (
                    <div className="px-3 py-3 h-12 flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(entity.id);
                        }}
                        className="rounded border border-border px-1.5 py-0.5 text-[10px]"
                        aria-label={`Select ${entity.name}`}
                      >
                        {selectedIds.has(entity.id) ? "✓" : "○"}
                      </button>
                    </div>
                  )}
                  {visibleColumns.map((col) => {
                    const accessor = typeof col.accessor === "string" ? col.accessor : "";
                    return (
                      <div
                        key={col.id}
                        className={cn(
                          "px-3 py-3 overflow-hidden",
                          col.align === "right" && "text-right",
                          col.align === "center" && "text-center"
                        )}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {col.render
                          ? col.render((entity as any)[accessor], entity)
                          : String((entity as any)[accessor] ?? "—")}
                      </div>
                    );
                  })}
                  {showOperations && (
                    <div className="px-3 py-3 flex items-center justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEntityClick?.(entity);
                        }}
                        className="rounded-lg p-1.5 hover:bg-muted transition-colors text-muted-foreground"
                        aria-label="Open details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex-shrink-0 border-t border-border px-3 py-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Page {currentPage} of {totalPages} · {filteredEntities.length} total
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2 py-1 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-50 text-xs"
            >
              Prev
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2 py-1 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-50 text-xs"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export type { ColumnDef } from "@/lib/workspace/business-object";
