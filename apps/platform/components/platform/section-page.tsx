"use client";
import { useState, useMemo } from "react";
import { PageHeader } from "./page-header";
import { PageToolbar } from "./page-toolbar";
import { DataStateBoundary, type DataState } from "./data-state-boundary";
import { OperationalTable, type TableColumn } from "./operational-table";
import { DetailDrawer } from "./detail-drawer";
import { EvidenceAndAuditPanel, type EvidenceItem, type AuditEntry } from "./evidence-audit-panel";
export interface SectionPageConfig<T> { title: string; description: string; breadcrumbs: Array<{ label: string; href?: string }>; searchPlaceholder: string; columns: TableColumn<T>[]; getRowId: (row: T) => string; filterRow?: (row: T, query: string) => boolean; renderDetail?: (row: T) => React.ReactNode; evidence?: (row: T) => EvidenceItem[]; audit?: (row: T) => AuditEntry[]; headerActions?: React.ReactNode; emptyAction?: React.ReactNode; }
interface SectionPageProps<T> { config: SectionPageConfig<T>; dataState: DataState; rows: T[]; notice?: string; onRetry?: () => void; toolbarFilters?: React.ReactNode; activeFilterCount?: number; onClearFilters?: () => void; }
export function SectionPage<T>({ config, dataState, rows, notice, onRetry, toolbarFilters, activeFilterCount, onClearFilters }: SectionPageProps<T>) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filtered = useMemo(() => { if (!query.trim() || !config.filterRow) return rows; const q = query.toLowerCase(); return rows.filter((r) => config.filterRow!(r, q)); }, [rows, query, config]);
  const selected = selectedId ? filtered.find((r) => config.getRowId(r) === selectedId) ?? null : null;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader title={config.title} description={config.description} breadcrumbs={config.breadcrumbs} actions={config.headerActions} />
      {dataState !== "ready" && dataState !== "catalog" ? (<div className="p-6"><DataStateBoundary state={dataState} notice={notice} onRetry={onRetry} emptyAction={config.emptyAction} /></div>) : (<><PageToolbar searchValue={query} onSearchChange={setQuery} searchPlaceholder={config.searchPlaceholder} filters={toolbarFilters} activeFilterCount={activeFilterCount} onClearFilters={onClearFilters} /><div className="flex-1 overflow-y-auto p-6"><OperationalTable columns={config.columns} rows={filtered} getRowId={config.getRowId} onRowClick={config.renderDetail ? (row) => setSelectedId(config.getRowId(row)) : undefined} selectedId={selectedId} emptyMessage={query ? `No results for "${query}".` : `No ${config.title.toLowerCase()} found.`} />{filtered.length > 0 && query ? <p className="mt-3 text-xs text-muted-foreground">Showing {filtered.length} of {rows.length} records</p> : null}</div></>)}
      {selected && config.renderDetail ? (<DetailDrawer open={!!selected} onClose={() => setSelectedId(null)} title={config.title}><div className="space-y-6">{config.renderDetail(selected)}{(config.evidence || config.audit) ? <EvidenceAndAuditPanel evidence={config.evidence?.(selected)} audit={config.audit?.(selected)} /> : null}</div></DetailDrawer>) : null}
    </div>
  );
}
