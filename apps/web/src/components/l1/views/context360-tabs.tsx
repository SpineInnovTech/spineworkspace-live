/**
 * Context360 Tabs — §8.4 Spec Compliance
 *
 * The canonical tab set includes 9 tabs:
 * 1. Overview, 2. Work, 3. Relationships, 4. Timeline, 5. Meetings,
 * 6. Knowledge, 7. Files, 8. Decisions, 9. Systems
 *
 * Tabs depend on context type. Progressive loading per §8.5.
 */

import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Clock,
  Calendar,
  BookOpen,
  FolderOpen,
  Shield,
  Plug,
  Loader2,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type Context360Tab =
  | "overview"
  | "work"
  | "relationships"
  | "timeline"
  | "meetings"
  | "knowledge"
  | "files"
  | "decisions"
  | "systems";

export interface Context360TabsProps {
  /** Which context type — determines available tabs */
  contextType: string;
  /** Currently active tab */
  activeTab: Context360Tab;
  /** Tab change handler */
  onTabChange: (tab: Context360Tab) => void;
  /** Badge counts per tab */
  tabCounts?: Partial<Record<Context360Tab, number>>;
  /** Tab content */
  children: React.ReactNode;
  /** Loading state for progressive loading */
  loadingTabs?: Context360Tab[];
  className?: string;
}

// ─── Tab Definitions ─────────────────────────────────────────────────────────

interface TabDef {
  id: Context360Tab;
  label: string;
  icon: React.ReactNode;
  /** Context types that include this tab (empty = all) */
  contextTypes?: string[];
}

const ALL_TABS: TabDef[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
  { id: "work", label: "Work", icon: <Briefcase className="w-3.5 h-3.5" /> },
  { id: "relationships", label: "Relationships", icon: <Users className="w-3.5 h-3.5" /> },
  { id: "timeline", label: "Timeline", icon: <Clock className="w-3.5 h-3.5" /> },
  { id: "meetings", label: "Meetings", icon: <Calendar className="w-3.5 h-3.5" /> },
  { id: "knowledge", label: "Knowledge", icon: <BookOpen className="w-3.5 h-3.5" /> },
  { id: "files", label: "Files", icon: <FolderOpen className="w-3.5 h-3.5" /> },
  { id: "decisions", label: "Decisions", icon: <Shield className="w-3.5 h-3.5" /> },
  { id: "systems", label: "Systems", icon: <Plug className="w-3.5 h-3.5" /> },
];

/** Tabs that appear for all context types */
const UNIVERSAL_TABS: Context360Tab[] = ["overview", "work", "relationships", "timeline"];

/** Tabs per context type */
const CONTEXT_TYPE_TABS: Record<string, Context360Tab[]> = {
  account: ["meetings", "knowledge", "files", "decisions", "systems"],
  contact: ["meetings", "knowledge", "decisions"],
  opportunity: ["decisions", "systems", "files"],
  project: ["meetings", "knowledge", "files", "decisions"],
  incident: ["systems", "decisions", "knowledge"],
  ticket: ["systems", "knowledge"],
  product: ["files", "knowledge", "systems"],
  campaign: ["knowledge", "files", "decisions"],
  employee: ["meetings", "knowledge", "decisions"],
  vendor: ["systems", "decisions", "files"],
  contract: ["files", "decisions", "systems"],
  invoice: ["systems", "decisions"],
};

function getAvailableTabs(contextType: string): TabDef[] {
  const universal = UNIVERSAL_TABS;
  const specific = CONTEXT_TYPE_TABS[contextType] || ["knowledge", "files", "decisions", "systems"];
  const available = [...new Set([...universal, ...specific])];
  return ALL_TABS.filter((tab) => available.includes(tab.id));
}

// ─── Loading Indicator ───────────────────────────────────────────────────────

function TabLoadingIndicator({ tab }: { tab: Context360Tab }) {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="w-5 h-5 animate-spin text-violet-500 mr-2" />
      <span className="text-sm text-muted-foreground">
        Loading {tab}...
      </span>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function Context360Tabs({
  contextType,
  activeTab,
  onTabChange,
  tabCounts = {},
  children,
  loadingTabs = [],
  className,
}: Context360TabsProps) {
  const availableTabs = getAvailableTabs(contextType);

  // Auto-select first available tab if current tab not available
  useEffect(() => {
    if (!availableTabs.find((t) => t.id === activeTab)) {
      onTabChange(availableTabs[0]?.id || "overview");
    }
  }, [contextType, activeTab, availableTabs, onTabChange]);

  return (
    <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as Context360Tab)} className={className}>
      <TabsList className="h-auto flex-wrap gap-1 bg-transparent p-0 justify-start">
        {availableTabs.map((tab) => {
          const count = tabCounts[tab.id];
          const isLoading = loadingTabs.includes(tab.id);

          return (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className={cn(
                "flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg",
                "data-[state=active]:bg-[var(--iw-forest)]/10 data-[state=active]:text-[var(--iw-forest)]"
              )}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
              {count !== undefined && count > 0 && (
                <span className="ml-1 text-[10px] opacity-60">{count}</span>
              )}
              {isLoading && (
                <Loader2 className="w-3 h-3 animate-spin ml-1 opacity-50" />
              )}
            </TabsTrigger>
          );
        })}
      </TabsList>

      {availableTabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id}>
          {loadingTabs.includes(tab.id) ? (
            <TabLoadingIndicator tab={tab.id} />
          ) : (
            children
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
