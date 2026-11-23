"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  EmptyState,
  cn,
} from "@spineworkspace/design-system/primitives";

export interface TableColumn<T> {
  id: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  width?: string;
}

interface OperationalTableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  onRowClick?: (row: T) => void;
  selectedId?: string | null;
  emptyMessage?: string;
}

export function OperationalTable<T>({
  columns,
  rows,
  getRowId,
  onRowClick,
  selectedId,
  emptyMessage = "No records found.",
}: OperationalTableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sorted = useMemo(() => {
    if (!sortCol) return rows;
    const col = columns.find((column) => column.id === sortCol);
    if (!col?.sortValue) return rows;
    const dir = sortDir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [rows, sortCol, sortDir, columns]);

  const handleSort = (colId: string) => {
    if (sortCol === colId) {
      setSortDir((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(colId);
      setSortDir("asc");
    }
  };

  if (rows.length === 0) {
    return <EmptyState title="No records found" description={emptyMessage} />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <CoreTable>
        <CoreTableHeader>
          <CoreTableRow className="bg-muted/40 hover:bg-muted/40">
            {columns.map((col) => (
              <CoreTableHead
                key={col.id}
                style={col.width ? { width: col.width } : undefined}
                className="uppercase tracking-wider"
              >
                {col.sortValue ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort(col.id)}
                    className="-ml-2 h-7 gap-1 px-2 text-xs uppercase tracking-wider text-muted-foreground"
                  >
                    {col.header}
                    {sortCol === col.id ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="size-3" aria-hidden />
                      ) : (
                        <ArrowDown className="size-3" aria-hidden />
                      )
                    ) : (
                      <ArrowUpDown className="size-3 opacity-40" aria-hidden />
                    )}
                    <span className="sr-only">Sort by {col.header}</span>
                  </Button>
                ) : (
                  col.header
                )}
              </CoreTableHead>
            ))}
          </CoreTableRow>
        </CoreTableHeader>
        <CoreTableBody>
          {sorted.map((row) => {
            const id = getRowId(row);
            const isSelected = selectedId === id;
            return (
              <CoreTableRow
                key={id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onRowClick(row);
                  }
                } : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                aria-selected={onRowClick ? isSelected : undefined}
                className={cn(
                  onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  isSelected && "bg-accent"
                )}
              >
                {columns.map((col) => (
                  <CoreTableCell key={col.id}>{col.accessor(row)}</CoreTableCell>
                ))}
              </CoreTableRow>
            );
          })}
        </CoreTableBody>
      </CoreTable>
    </div>
  );
}
