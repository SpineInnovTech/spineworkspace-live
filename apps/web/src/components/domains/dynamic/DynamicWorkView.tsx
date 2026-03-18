import React, { useState, useCallback, useMemo } from "react";
import {
  ArrowLeft,
  LayoutGrid,
  Plus,
  GripVertical,
  X,
  Package,
  ChevronDown,
  CheckSquare,
  Activity,
  StickyNote,
  Calendar,
  TrendingUp,
  Handshake,
  BarChart3,
  Target,
  LineChart,
  HeartPulse,
  RefreshCw,
  Ticket,
  Megaphone,
  Filter,
  Plug,
  Gauge,
  Users,
  ClipboardCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ModuleCatalog } from "./ModuleCatalog";
import { ModuleRenderer } from "./ModuleRenderer";
import {
  MODULE_REGISTRY,
  MODULE_PACKS,
  getDefaultLayoutForRole,
  getDefaultPackForRole,
} from "./module-data";
import type { WorkspaceModule, UserWorkspaceLayout, DomainId, ModulePack } from "../domain-types";

interface DynamicWorkViewProps {
  domainId: DomainId;
  onSwitchDomain?: () => void;
  userRole?: string; // For role-based module filtering
  onOpenIntelligence?: () => void;
}

// Icon mapping for lucide icon names
const ICON_MAP: Record<string, React.ReactNode> = {
  CheckSquare: <CheckSquare className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  StickyNote: <StickyNote className="w-4 h-4" />,
  Calendar: <Calendar className="w-4 h-4" />,
  TrendingUp: <TrendingUp className="w-4 h-4" />,
  Handshake: <Handshake className="w-4 h-4" />,
  BarChart3: <BarChart3 className="w-4 h-4" />,
  Target: <Target className="w-4 h-4" />,
  LineChart: <LineChart className="w-4 h-4" />,
  HeartPulse: <HeartPulse className="w-4 h-4" />,
  RefreshCw: <RefreshCw className="w-4 h-4" />,
  Ticket: <Ticket className="w-4 h-4" />,
  Megaphone: <Megaphone className="w-4 h-4" />,
  Filter: <Filter className="w-4 h-4" />,
  Plug: <Plug className="w-4 h-4" />,
  Gauge: <Gauge className="w-4 h-4" />,
  Users: <Users className="w-4 h-4" />,
  ClipboardCheck: <ClipboardCheck className="w-4 h-4" />,
};

function getModuleIcon(iconName: string): React.ReactNode {
  return ICON_MAP[iconName] || <Package className="w-4 h-4" />;
}

export function DynamicWorkView({
  domainId,
  onSwitchDomain,
  userRole,
  onOpenIntelligence,
}: DynamicWorkViewProps) {
  const effectiveRole = userRole || "admin";
  // Default to role-appropriate pack
  const [activePack, setActivePack] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`workspace-active-pack-${domainId}`);
      if (saved) return saved;
      const pack = getDefaultPackForRole(effectiveRole);
      return pack?.id || "founderPack";
    } catch {
      return "founderPack";
    }
  });

  const [layout, setLayout] = useState<UserWorkspaceLayout>(() => {
    try {
      const saved = localStorage.getItem(`workspace-layout-${domainId}`);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Failed to load saved layout", e);
    }
    return getDefaultLayoutForRole(effectiveRole);
  });

  const [catalogOpen, setCatalogOpen] = useState(false);
  const [packSelectorOpen, setPackSelectorOpen] = useState(false);
  const [draggedModuleId, setDraggedModuleId] = useState<string | null>(null);

  // Persist layout changes to localStorage (per domain)
  React.useEffect(() => {
    try {
      localStorage.setItem(`workspace-layout-${domainId}`, JSON.stringify(layout));
    } catch (e) {
      console.warn("Failed to save layout", e);
    }
  }, [layout, domainId]);

  // Persist active pack to localStorage (per domain)
  React.useEffect(() => {
    try {
      localStorage.setItem(`workspace-active-pack-${domainId}`, activePack);
    } catch (e) {
      console.warn("Failed to save pack", e);
    }
  }, [activePack, domainId]);

  const currentPack = MODULE_PACKS[activePack];

  // All modules as a lookup map
  const moduleMap = useMemo(() => {
    const map: Record<string, WorkspaceModule> = {};
    MODULE_REGISTRY.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, []);

  // Active modules resolved from layout
  const activeModules = useMemo(() => {
    return layout.attachedModules.map((id) => moduleMap[id]).filter(Boolean) as WorkspaceModule[];
  }, [layout.attachedModules, moduleMap]);

  // Module counts by sizeHint
  const moduleCounts = useMemo(() => {
    const counts = { card: 0, panel: 0, "full-width": 0 };
    activeModules.forEach((m) => {
      counts[m.sizeHint]++;
    });
    return counts;
  }, [activeModules]);

  const handleAddModule = useCallback(
    (moduleId: string) => {
      if (!layout.attachedModules.includes(moduleId)) {
        setLayout((prev) => ({
          ...prev,
          attachedModules: [...prev.attachedModules, moduleId],
        }));
      }
    },
    [layout.attachedModules]
  );

  const handleRemoveModule = useCallback((moduleId: string) => {
    setLayout((prev) => ({
      ...prev,
      attachedModules: prev.attachedModules.filter((id) => id !== moduleId),
    }));
  }, []);

  const handleSwitchPack = useCallback((packId: string) => {
    const pack = MODULE_PACKS[packId];
    if (pack) {
      setActivePack(packId);
      setLayout({
        baseSections: ["header", "summary"],
        attachedModules: [...pack.modules],
      });
      setPackSelectorOpen(false);
    }
  }, []);

  // Simple reorder via drag
  const handleDragStart = useCallback((moduleId: string) => {
    setDraggedModuleId(moduleId);
  }, []);

  const handleDragOver = useCallback(
    (e: React.DragEvent, targetId: string) => {
      e.preventDefault();
      if (!draggedModuleId || draggedModuleId === targetId) return;
    },
    [draggedModuleId]
  );

  const handleDrop = useCallback(
    (targetId: string) => {
      if (!draggedModuleId || draggedModuleId === targetId) {
        setDraggedModuleId(null);
        return;
      }
      setLayout((prev) => {
        const ids = [...prev.attachedModules];
        const fromIdx = ids.indexOf(draggedModuleId);
        const toIdx = ids.indexOf(targetId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        ids.splice(fromIdx, 1);
        ids.splice(toIdx, 0, draggedModuleId);
        return { ...prev, attachedModules: ids };
      });
      setDraggedModuleId(null);
    },
    [draggedModuleId]
  );

  return (
    <div className="flex flex-col h-screen w-full bg-background text-foreground overflow-hidden">
      {/* ── Top Bar ── */}
      <header className="h-14 border-b border-border flex items-center px-4 justify-between bg-card shrink-0">
        <div className="flex items-center gap-2">
          {onSwitchDomain && (
            <Button variant="ghost" size="icon" onClick={onSwitchDomain} className="mr-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          <div className="w-8 h-8 rounded-md bg-purple-500/20 flex items-center justify-center text-purple-400">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm">Dynamic Workspace</h1>
            <span className="text-[10px] text-muted-foreground">
              {activeModules.length} modules · {currentPack.label} pack
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Pack selector */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPackSelectorOpen(!packSelectorOpen)}
              className="text-xs"
            >
              <Package className="w-3.5 h-3.5 mr-1.5" />
              {currentPack.label}
              <ChevronDown className="w-3 h-3 ml-1.5" />
            </Button>
            {packSelectorOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPackSelectorOpen(false)} />
                <div className="absolute right-0 top-full mt-1 w-56 bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden">
                  <div className="p-2 border-b border-border bg-muted/30">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Switch Pack
                    </span>
                  </div>
                  <div className="p-1">
                    {Object.values(MODULE_PACKS).map((pack) => (
                      <button
                        key={pack.id}
                        onClick={() => handleSwitchPack(pack.id)}
                        className={`w-full text-left px-3 py-2 rounded-md text-xs hover:bg-secondary transition-colors flex justify-between items-center ${
                          activePack === pack.id ? "bg-primary/10 text-primary" : ""
                        }`}
                      >
                        <span>{pack.label}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {pack.modules.length} modules
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCatalogOpen(true)}
            className="text-xs"
          >
            <LayoutGrid className="w-3.5 h-3.5 mr-1.5" />
            Customize
          </Button>

          {onOpenIntelligence && (
            <Button
              variant="default"
              size="sm"
              onClick={onOpenIntelligence}
              className="text-xs flex items-center gap-1.5 ml-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Intelligence Drawer
            </Button>
          )}
        </div>
      </header>

      {/* ── Main Content ── */}
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-5">
          {/* Summary Bar */}
          <section className="p-4 bg-card border border-border rounded-xl flex flex-wrap items-center gap-4 md:gap-6">
            <div>
              <h2 className="text-sm mb-0.5">Hanging-Garden Workspace</h2>
              <p className="text-[11px] text-muted-foreground">
                Modules are data projections from the Unified Intelligence Layer (SSOT). Drag to
                reorder, or use Customize to add/remove.
              </p>
            </div>
            <div className="flex items-center gap-4 ml-auto text-[10px] text-muted-foreground">
              <span>{moduleCounts.card} cards</span>
              <span>{moduleCounts.panel} panels</span>
              <span>{moduleCounts["full-width"]} full-width</span>
            </div>
          </section>

          {/* Module Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeModules.map((mod) => {
              const colSpanClass =
                mod.sizeHint === "full-width"
                  ? "col-span-1 md:col-span-2 lg:col-span-3"
                  : mod.sizeHint === "panel"
                    ? "col-span-1 md:col-span-2"
                    : "col-span-1";

              const isDragging = draggedModuleId === mod.id;

              return (
                <Card
                  key={mod.id}
                  draggable
                  onDragStart={() => handleDragStart(mod.id)}
                  onDragOver={(e) => handleDragOver(e, mod.id)}
                  onDrop={() => handleDrop(mod.id)}
                  onDragEnd={() => setDraggedModuleId(null)}
                  className={`flex flex-col border-border bg-card shadow-sm transition-all ${colSpanClass} ${
                    isDragging ? "opacity-50 ring-2 ring-primary/50" : ""
                  }`}
                >
                  {/* Module Header */}
                  <div className="p-3 border-b border-border flex justify-between items-center">
                    <div className="flex items-center gap-2 min-w-0">
                      <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 cursor-grab shrink-0" />
                      <div className="w-6 h-6 rounded bg-secondary flex items-center justify-center text-muted-foreground shrink-0">
                        {getModuleIcon(mod.icon)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs truncate block">{mod.label}</span>
                        {mod.domainTags && (
                          <div className="flex gap-1 mt-0.5">
                            {mod.domainTags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="text-[8px] px-1 py-px rounded bg-secondary text-muted-foreground uppercase"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveModule(mod.id)}
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* Module Content — real data renderer */}
                  <div className="p-3 flex-1 min-h-[140px] overflow-auto">
                    <ModuleRenderer dataKey={mod.dataKey} domain={domainId} />
                  </div>
                </Card>
              );
            })}

            {/* Add Module CTA */}
            <button
              onClick={() => setCatalogOpen(true)}
              className="col-span-1 min-h-[200px] border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors cursor-pointer"
            >
              <Plus className="w-7 h-7 mb-2 opacity-50" />
              <span className="text-xs">Add Module</span>
              <span className="text-[10px] text-muted-foreground mt-0.5">
                {MODULE_REGISTRY.length - activeModules.length} available
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Modal */}
      {catalogOpen && (
        <ModuleCatalog
          onClose={() => setCatalogOpen(false)}
          availableModules={MODULE_REGISTRY}
          activeModules={layout.attachedModules}
          onAdd={handleAddModule}
          onRemove={handleRemoveModule}
          packs={MODULE_PACKS}
          activePack={activePack}
          userRole={userRole || "admin"}
        />
      )}
    </div>
  );
}
