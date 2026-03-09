/**
 * Figma Workspace-Live: Intelligence overlay (⌘J) — reference
 * Source: get_design_context pnwJsfafZHLDCzcCT6OGeY
 * Full implementation in Figma Make: bottom-up panel, Think/Spine/HITL/Act/Govern/Digital Twin tabs.
 */

import { type CTXEnum } from "./spine-types";

interface IntelligenceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  activeCtx: CTXEnum;
}

export function IntelligenceOverlay({ isOpen, onClose, activeCtx }: IntelligenceOverlayProps) {
  if (!isOpen) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 z-[70] max-h-[85vh] bg-background border-t border-border rounded-t-3xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Intelligence Engine · {activeCtx}</h2>
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">Close ⌘J</button>
        </div>
        <p className="text-sm text-muted-foreground">Think, Spine, HITL, Act, Govern, Digital Twin tabs — see Figma Make source or apps/web L2 drawer.</p>
      </div>
    </>
  );
}
