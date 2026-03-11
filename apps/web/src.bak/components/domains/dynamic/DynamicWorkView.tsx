import React, { useState, useMemo } from "react";
import { ArrowLeft, LayoutGrid, Package, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ModuleCatalog } from "./ModuleCatalog";
import { ModuleRenderer } from "./ModuleRenderer";
import { MODULE_REGISTRY, MODULE_PACKS, getDefaultLayoutForRole } from "./module-data";
import type { DomainId, WorkspaceModule, UserWorkspaceLayout } from "../domain-types";

interface DynamicWorkViewProps {
  domainId: DomainId;
  onSwitchDomain?: () => void;
}

export function DynamicWorkView({ domainId, onSwitchDomain }: DynamicWorkViewProps) {
  const [layout, setLayout] = useState<UserWorkspaceLayout>(() => getDefaultLayoutForRole("admin"));
  const [catalogOpen, setCatalogOpen] = useState(false);

  const moduleMap = useMemo(() => {
    const map: Record<string, WorkspaceModule> = {};
    MODULE_REGISTRY.forEach((m) => { map[m.id] = m; });
    return map;
  }, []);

  const activeModules = useMemo(
    () => layout.attachedModules.map((id) => moduleMap[id]).filter(Boolean) as WorkspaceModule[],
    [layout.attachedModules, moduleMap]
  );

  const handleAddModule = (moduleId: string) => {
    if (!layout.attachedModules.includes(moduleId)) {
      setLayout((prev) => ({ ...prev, attachedModules: [...prev.attachedModules, moduleId] }));
    }
  };

  const handleRemoveModule = (moduleId: string) => {
    setLayout((prev) => ({ ...prev, attachedModules: prev.attachedModules.filter((id) => id !== moduleId) }));
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background text-foreground overflow-hidden">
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
            <span className="text-[10px] text-muted-foreground">{domainId}</span>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCatalogOpen(true)} className="text-xs">
          <LayoutGrid className="w-3.5 h-3.5 mr-1.5" /> Customize
        </Button>
      </header>

      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeModules.map((mod) => (
            <Card key={mod.id} className="flex flex-col border-border bg-card shadow-sm">
              <div className="p-3 border-b border-border flex justify-between items-center">
                <span className="text-xs">{mod.label}</span>
                <button className="text-muted-foreground hover:text-destructive" onClick={() => handleRemoveModule(mod.id)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-3 flex-1 min-h-[140px] overflow-auto">
                <ModuleRenderer dataKey={mod.dataKey} />
              </div>
            </Card>
          ))}
        </div>
      </div>

      {catalogOpen && (
        <ModuleCatalog
          onClose={() => setCatalogOpen(false)}
          availableModules={MODULE_REGISTRY}
          activeModules={layout.attachedModules}
          onAdd={handleAddModule}
          onRemove={handleRemoveModule}
          packs={MODULE_PACKS}
          activePack="founderPack"
        />
      )}
    </div>
  );
}
