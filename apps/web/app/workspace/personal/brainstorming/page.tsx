"use client";

import {
  InteractiveCanvasSurface,
  type CanvasNode,
} from "@/components/canvas/interactive-canvas-surface";
import { useToast } from "@/hooks/use-toast";

/**
 * Brainstorming Canvas — personal, local-only ideation surface.
 *
 * Personal stays inside the user's own context boundary (it must not
 * silently become Business Context). The canvas starts empty — nodes are
 * whatever the user adds — and the Store/Ask/Assign/Approve actions are
 * honest about what is and is not wired yet: nothing here calls Spine, Twin,
 * or Hermes today, so no action claims a backend write, a Twin response, or
 * a governed approval that did not happen.
 */
const BRAINSTORM_NODES: CanvasNode[] = [];

export default function BrainstormingPage() {
  const { toast } = useToast();

  const handleStoreInSpine = (node: CanvasNode) => {
    toast({
      title: "Not yet connected",
      description: `"${node.title}" is saved locally in this canvas only. Spine storage for personal ideation isn't wired up yet.`,
    });
  };

  const handleAskTwin = (node: CanvasNode) => {
    toast({
      title: "Twin not available here",
      description: `This canvas doesn't have a live Twin connection yet. "${node.title}" was not sent anywhere.`,
    });
  };

  const handleAssignTwin = (node: CanvasNode) => {
    toast({
      title: "Assignment not available here",
      description: `There is no execution path wired to this canvas yet. "${node.title}" was not assigned to anything.`,
    });
  };

  const handleApproveAction = (node: CanvasNode) => {
    toast({
      title: "No approval recorded",
      description: `This canvas has no governed approval path. "${node.title}" was not approved anywhere outside this page.`,
    });
  };

  return (
    <div className="space-y-4 p-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">
            Personal Ideation
          </span>
          <span className="text-[10px] text-muted-foreground">•</span>
          <span className="text-[10px] text-muted-foreground font-mono">Local to this browser</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Brainstorming Canvas</h1>
        <p className="text-xs text-muted-foreground">
          A blank, local scratchpad for your own notes and ideas. Add nodes, drag, and connect them
          freely. Nothing here is saved to Spine, sent to Twin, or routed for approval yet.
        </p>
      </div>

      <InteractiveCanvasSurface
        initialNodes={BRAINSTORM_NODES}
        domain="personal"
        title="Your scratchpad"
        onStoreInSpine={handleStoreInSpine}
        onAskTwin={handleAskTwin}
        onAssignTwin={handleAssignTwin}
        onApproveAction={handleApproveAction}
      />
    </div>
  );
}
