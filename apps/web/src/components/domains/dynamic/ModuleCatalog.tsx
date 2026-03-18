import React, { useState, useMemo } from "react";
import { X, Plus, Check, Search, Package, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorkspaceModule, ModulePack } from "../domain-types";

interface ModuleCatalogProps {
  onClose: () => void;
  availableModules: WorkspaceModule[];
  activeModules: string[];
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  packs?: Record<string, ModulePack>;
  activePack?: string;
  userRole?: string; // User's role for filtering role-constrained modules
}

type FilterTab = "all" | "pack" | "available";

const SIZE_LABELS: Record<string, string> = {
  card: "Card",
  panel: "Panel (2-col)",
  "full-width": "Full Width (3-col)",
};

export function ModuleCatalog({
  onClose,
  availableModules,
  activeModules,
  onAdd,
  onRemove,
  packs,
  activePack,
  userRole,
}: ModuleCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  // Collect all unique domain tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    availableModules.forEach((m) => m.domainTags?.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [availableModules]);

  // Get pack module IDs
  const packModuleIds = useMemo(() => {
    if (!packs || !activePack) return new Set<string>();
    return new Set(packs[activePack]?.modules || []);
  }, [packs, activePack]);

  // Filter modules
  const filteredModules = useMemo(() => {
    let modules = [...availableModules];

    // Tab filter
    if (filterTab === "pack") {
      modules = modules.filter((m) => packModuleIds.has(m.id));
    } else if (filterTab === "available") {
      modules = modules.filter((m) => !activeModules.includes(m.id));
    }

    // Tag filter
    if (tagFilter) {
      modules = modules.filter((m) => m.domainTags?.includes(tagFilter));
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      modules = modules.filter(
        (m) =>
          m.label.toLowerCase().includes(q) ||
          m.description?.toLowerCase().includes(q) ||
          m.dataKey.toLowerCase().includes(q) ||
          m.domainTags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Role constraint filter
    if (userRole) {
      modules = modules.filter((m) => !m.roleConstraints || m.roleConstraints.includes(userRole));
    }

    return modules;
  }, [availableModules, filterTab, tagFilter, searchQuery, activeModules, packModuleIds, userRole]);

  const activeCount = activeModules.length;
  const availableCount = availableModules.length - activeCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h2 className="text-sm">Module Catalog</h2>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {activeCount} active · {availableCount} available · {availableModules.length} total
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="px-4 py-3 border-b border-border bg-muted/30 space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-background border border-border rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-[#3F5185]/50"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Tabs */}
            <div className="flex bg-secondary rounded-md p-0.5 text-[10px]">
              {(["all", "pack", "available"] as FilterTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterTab(tab)}
                  className={`px-2.5 py-1 rounded transition-colors capitalize ${
                    filterTab === tab
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "pack" ? `${packs?.[activePack || ""]?.label || "Pack"}` : tab}
                </button>
              ))}
            </div>

            {/* Domain tag chips */}
            <div className="flex items-center gap-1 ml-2">
              <Filter className="w-3 h-3 text-muted-foreground" />
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                  className={`px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider transition-colors ${
                    tagFilter === tag
                      ? "bg-[#3F5185]/20 text-[#5A6FA0]"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Module Grid */}
        <div className="p-4 overflow-y-auto flex-1">
          {filteredModules.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs">No modules match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredModules.map((mod) => {
                const isActive = activeModules.includes(mod.id);
                const isInPack = packModuleIds.has(mod.id);

                return (
                  <div
                    key={mod.id}
                    className={`bg-card border p-3 rounded-lg flex flex-col gap-2 transition-all ${
                      isActive ? "border-[#3F5185]/30 bg-[#3F5185]/5" : "border-border"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-2 min-w-0">
                        <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center text-muted-foreground shrink-0 mt-0.5">
                          <Package className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-xs truncate">{mod.label}</h3>
                            {isInPack && (
                              <span className="text-[8px] px-1 py-px rounded bg-purple-500/15 text-purple-400 shrink-0">
                                PACK
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-muted-foreground">
                            {SIZE_LABELS[mod.sizeHint]} · {mod.dataKey}
                          </p>
                        </div>
                      </div>
                      {isActive ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onRemove(mod.id)}
                          className="h-7 text-[10px] text-destructive hover:bg-destructive/10 shrink-0"
                        >
                          Remove
                        </Button>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => onAdd(mod.id)}
                          className="h-7 text-[10px] bg-[#2E3D66] hover:bg-[#1E2A4A] text-white shrink-0"
                        >
                          <Plus className="w-3 h-3 mr-0.5" /> Add
                        </Button>
                      )}
                    </div>
                    {mod.description && (
                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                        {mod.description}
                      </p>
                    )}
                    {/* Tags */}
                    <div className="flex gap-1 flex-wrap">
                      {mod.domainTags?.map((tag) => (
                        <span
                          key={tag}
                          className="text-[8px] px-1.5 py-px rounded bg-secondary text-muted-foreground uppercase tracking-wider"
                        >
                          {tag}
                        </span>
                      ))}
                      {mod.roleConstraints && mod.roleConstraints.length > 0 && (
                        <span className="text-[8px] px-1.5 py-px rounded bg-amber-500/10 text-amber-400">
                          {mod.roleConstraints.join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-card flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">
            {filteredModules.length} modules shown
          </span>
          <Button onClick={onClose} size="sm" className="text-xs">
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
