/**
 * Operations Palette — ⌘K command palette for workspace operations.
 *
 * Quick access to all available operations via keyboard.
 * Groups by family, filters by search, executes via capability system.
 */
"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import {
  Search,
  Phone,
  Video,
  Mail,
  MessageCircle,
  MessageSquare,
  Hash,
  Calendar,
  UserPlus,
  Share2,
  Eye,
  CheckSquare,
  Bell,
  Clock,
  Bookmark,
  Upload,
  Paperclip,
  FileText,
  Download,
  TrendingUp,
  Ticket,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Brain,
  BarChart,
  PenTool,
  Lightbulb,
  Command,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useWorkspaceOperations,
  type ResolvedOperation,
} from "@/lib/operations/use-workspace-operations";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import {
  prepareWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
  type WorkbenchCapabilityPlan,
} from "@/lib/workbench-capabilities-client";

// ─── Icon Map ────────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Phone,
  Video,
  Mail,
  MessageCircle,
  MessageSquare,
  Hash,
  Calendar,
  UserPlus,
  Share2,
  Eye,
  CheckSquare,
  Bell,
  Clock,
  Bookmark,
  Upload,
  Paperclip,
  FileText,
  Download,
  TrendingUp,
  Ticket,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Brain,
  BarChart,
  PenTool,
  Lightbulb,
};

function getIcon(iconName: string) {
  return ICON_MAP[iconName] || Command;
}

const FAMILY_LABELS: Record<string, string> = {
  communication: "Communication",
  collaboration: "Collaboration",
  productivity: "Productivity",
  documents: "Documents",
  business: "Business",
  ai: "AI",
};

// ─── Operations Palette ──────────────────────────────────────────────────────

interface OperationsPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function OperationsPalette({ open, onClose }: OperationsPaletteProps) {
  const { operations, loading } = useWorkspaceOperations();
  const { context } = useActiveContext();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Filter operations by search query
  const filtered = useMemo(() => {
    if (!query.trim()) return operations.filter((op) => op.available);
    const q = query.toLowerCase();
    return operations.filter(
      (op) =>
        op.available &&
        (op.label.toLowerCase().includes(q) ||
          op.family.toLowerCase().includes(q) ||
          op.id.toLowerCase().includes(q))
    );
  }, [operations, query]);

  // Group filtered operations by family
  const grouped = useMemo(() => {
    const groups: Record<string, ResolvedOperation[]> = {};
    for (const op of filtered) {
      if (!groups[op.family]) groups[op.family] = [];
      groups[op.family].push(op);
    }
    return groups;
  }, [filtered]);

  // Flatten for keyboard navigation
  const flatList = useMemo(() => filtered, [filtered]);

  // Reset on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) => Math.min(i + 1, flatList.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) => Math.max(i - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (flatList[selectedIndex]) {
            executeOperation(flatList[selectedIndex]);
          }
          break;
        case "Escape":
          onClose();
          break;
      }
    },
    [flatList, selectedIndex, onClose]
  );

  // Scroll selected item into view
  useEffect(() => {
    const item = listRef.current?.children[selectedIndex] as HTMLElement;
    item?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  // Execute operation
  const executeOperation = useCallback(
    async (op: ResolvedOperation) => {
      if (!op.available || !op.capabilityId) return;
      onClose();

      try {
        const result = await prepareWorkbenchCapability(op.capabilityId, {});
        const approved = await approveWorkbenchCapabilityPlan(result.plan.id);
        // TODO: Show success toast
        console.log("Operation executed:", op.label, approved);
      } catch (err) {
        // TODO: Show error toast
        console.error("Operation failed:", op.label, err);
      }
    },
    [onClose]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Palette */}
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search operations..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[300px] overflow-y-auto p-2">
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Loading operations...
            </div>
          ) : flatList.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              {query ? "No matching operations" : "No operations available"}
            </div>
          ) : (
            Object.entries(grouped).map(([family, ops]) => (
              <div key={family} className="mb-2">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {FAMILY_LABELS[family] || family}
                </div>
                {ops.map((op) => {
                  const Icon = getIcon(op.icon);
                  const globalIndex = flatList.indexOf(op);
                  return (
                    <button
                      key={op.id}
                      onClick={() => executeOperation(op)}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      className={cn(
                        "flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm transition-colors",
                        globalIndex === selectedIndex
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1 text-left">{op.label}</span>
                      {op.provider && (
                        <span className="text-[10px] text-muted-foreground">{op.provider}</span>
                      )}
                      {op.requiresApproval && <CheckCircle className="h-3 w-3 text-amber-500" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border px-4 py-2 flex items-center gap-4 text-[10px] text-muted-foreground">
          <span>
            <kbd className="rounded border border-border bg-muted px-1 py-0.5">↑↓</kbd> navigate
          </span>
          <span>
            <kbd className="rounded border border-border bg-muted px-1 py-0.5">↵</kbd> execute
          </span>
          <span>
            <kbd className="rounded border border-border bg-muted px-1 py-0.5">esc</kbd> close
          </span>
          {context?.entity?.name && <span className="ml-auto">Context: {context.entity.name}</span>}
        </div>
      </div>
    </div>
  );
}

/**
 * Hook to open/close the operations palette.
 * Register ⌘K keyboard shortcut.
 */
export function useOperationsPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return { open, setOpen };
}
