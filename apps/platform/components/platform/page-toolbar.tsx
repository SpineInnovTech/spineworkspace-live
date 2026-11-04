"use client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import { Input } from "@spineworkspace/design-system/components/ui/input";
interface PageToolbarProps { searchValue: string; onSearchChange: (value: string) => void; searchPlaceholder?: string; filters?: ReactNode; actions?: ReactNode; activeFilterCount?: number; onClearFilters?: () => void; }
export function PageToolbar({ searchValue, onSearchChange, searchPlaceholder = "Search…", filters, actions, activeFilterCount, onClearFilters }: PageToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-6 py-3">
      <div className="relative min-w-0 flex-1 max-w-sm">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={searchValue} onChange={(e) => onSearchChange(e.target.value)} placeholder={searchPlaceholder} className="h-8 pl-8 text-sm" aria-label="Search" />
        {searchValue ? <button type="button" onClick={() => onSearchChange("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted" aria-label="Clear search"><X className="size-3.5" /></button> : null}
      </div>
      {filters ? <div className="flex items-center gap-2"><SlidersHorizontal className="size-4 text-muted-foreground" />{filters}{activeFilterCount !== undefined && activeFilterCount > 0 && onClearFilters ? <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onClearFilters}>Clear ({activeFilterCount})</Button> : null}</div> : null}
      {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
