"use client";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState, useMemo } from "react";
export interface TableColumn<T> { id: string; header: string; accessor: (row: T) => React.ReactNode; sortValue?: (row: T) => string | number; width?: string; }
interface OperationalTableProps<T> { columns: TableColumn<T>[]; rows: T[]; getRowId: (row: T) => string; onRowClick?: (row: T) => void; selectedId?: string | null; emptyMessage?: string; }
export function OperationalTable<T>({ columns, rows, getRowId, onRowClick, selectedId, emptyMessage = "No records found." }: OperationalTableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const sorted = useMemo(() => {
    if (!sortCol) return rows;
    const col = columns.find((c) => c.id === sortCol);
    if (!col?.sortValue) return rows;
    const dir = sortDir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => { const av = col.sortValue!(a); const bv = col.sortValue!(b); if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir; return String(av).localeCompare(String(bv)) * dir; });
  }, [rows, sortCol, sortDir, columns]);
  const handleSort = (colId: string) => { if (sortCol === colId) setSortDir((d) => (d === "asc" ? "desc" : "asc")); else { setSortCol(colId); setSortDir("asc"); } };
  if (rows.length === 0) return <div className="rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center"><p className="text-sm text-muted-foreground">{emptyMessage}</p></div>;
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-border bg-muted/40">{columns.map((col) => (<th key={col.id} style={col.width ? { width: col.width } : undefined} className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">{col.sortValue ? <button type="button" onClick={() => handleSort(col.id)} className="inline-flex items-center gap-1 hover:text-foreground">{col.header}{sortCol === col.id ? (sortDir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />) : <ArrowUpDown className="size-3 opacity-40" />}</button> : col.header}</th>))}</tr></thead>
        <tbody>{sorted.map((row) => { const id = getRowId(row); const isSelected = selectedId === id; return (<tr key={id} onClick={onRowClick ? () => onRowClick(row) : undefined} className={`border-b border-border last:border-0 ${onRowClick ? "cursor-pointer hover:bg-muted/50" : ""} ${isSelected ? "bg-accent" : ""}`}>{columns.map((col) => (<td key={col.id} className="px-3 py-2.5">{col.accessor(row)}</td>))}</tr>); })}</tbody>
      </table>
    </div>
  );
}
