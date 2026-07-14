/**
 * WorkbenchShell — The outermost wrapper for the L1 operational surface.
 *
 * Contains: context lens switcher (top), global search, sidebar nav,
 * main content area. All entity surfaces render inside this shell.
 */

import { useState, useMemo } from "react";
import {
  Search,
  Bell,
  Settings,
  LogOut,
  TrendingUp,
  Heart,
  GitBranch,
  CheckSquare,
  ChevronDown,
  X,
} from "lucide-react";
import { logoSrc } from "@/components/common/brand/logo";
import {
  CONTEXT_LENSES,
  LENS_DEFAULT_ENTITY,
  type ContextLens,
  type EntityType,
} from "@/lib/platform";

// ─── Icon map ────────────────────────────────────────────────────────────────

const LENS_ICONS: Record<string, React.ElementType> = {
  TrendingUp,
  Heart,
  GitBranch,
  CheckSquare,
};

// ─── Context lens tab ────────────────────────────────────────────────────────

function LensTab({
  lens,
  active,
  onClick,
}: {
  lens: ContextLens;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = LENS_ICONS[lens.icon] ?? TrendingUp;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {lens.label}
    </button>
  );
}

// ─── Global search overlay ───────────────────────────────────────────────────

function GlobalSearch({
  value,
  onChange,
  onClear,
}: {
  value: string;
  onChange: (v: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="relative w-64">
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search..."
        className="w-full rounded-lg border border-border bg-card py-1.5 pl-8 pr-7 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

// ─── WorkbenchShell ──────────────────────────────────────────────────────────

export interface WorkbenchShellProps {
  /** Currently active lens id */
  activeLensId: string;
  onLensChange: (lensId: string, entityType: EntityType) => void;
  /** Global search query — lifted to parent for filtering */
  search: string;
  onSearchChange: (q: string) => void;
  /** User display info */
  userName?: string;
  role?: string;
  industry?: string;
  onLogout?: () => void;
  children: React.ReactNode;
}

export function WorkbenchShell({
  activeLensId,
  onLensChange,
  search,
  onSearchChange,
  userName = "You",
  role,
  industry,
  onLogout,
  children,
}: WorkbenchShellProps) {
  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden font-sans">
      {/* ── Top bar ── */}
      <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4 shrink-0">
        {/* Left: logo + lens tabs */}
        <div className="flex items-center gap-4 min-w-0">
          <img src={logoSrc} alt="IntegrateWise" className="w-24 h-auto shrink-0" />
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {CONTEXT_LENSES.map((lens) => (
              <LensTab
                key={lens.id}
                lens={lens}
                active={lens.id === activeLensId}
                onClick={() => onLensChange(lens.id, LENS_DEFAULT_ENTITY[lens.id] ?? "lead")}
              />
            ))}
          </div>
        </div>

        {/* Right: search + actions + user */}
        <div className="flex items-center gap-2 shrink-0">
          <GlobalSearch
            value={search}
            onChange={onSearchChange}
            onClear={() => onSearchChange("")}
          />
          <button
            type="button"
            className="rounded-lg border border-border bg-card p-1.5 text-muted-foreground hover:text-foreground"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="rounded-lg border border-border bg-card p-1.5 text-muted-foreground hover:text-foreground"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* User chip */}
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {initials}
            </span>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-medium text-foreground leading-none">{userName}</p>
              {role && (
                <p className="text-[10px] text-muted-foreground leading-none mt-0.5">{role}</p>
              )}
            </div>
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </div>
        </div>
      </header>

      {/* ── Context indicator bar ── */}
      {industry && (
        <div className="h-7 flex items-center gap-2 border-b border-border bg-muted/40 px-4 text-xs text-muted-foreground shrink-0">
          <span className="font-medium text-foreground">{industry}</span>
          <span aria-hidden>·</span>
          <span>Sample data</span>
        </div>
      )}

      {/* ── Main content area ── */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
