import { X, Plus } from "lucide-react";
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
}

export function ModuleCatalog({ onClose, availableModules, activeModules, onAdd, onRemove }: ModuleCatalogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm">Module Catalog</h2>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
        </div>
        <div className="p-4 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
          {availableModules.map((mod) => {
            const isActive = activeModules.includes(mod.id);
            return (
              <div key={mod.id} className="bg-card border border-border p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs">{mod.label}</div>
                    <div className="text-[10px] text-muted-foreground">{mod.dataKey}</div>
                  </div>
                  {isActive ? (
                    <Button variant="secondary" size="sm" className="h-7 text-[10px]" onClick={() => onRemove(mod.id)}>Remove</Button>
                  ) : (
                    <Button size="sm" className="h-7 text-[10px]" onClick={() => onAdd(mod.id)}><Plus className="w-3 h-3 mr-1" />Add</Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
