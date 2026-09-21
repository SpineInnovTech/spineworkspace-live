"use client";

import {
  InteractiveCanvasSurface,
  type CanvasNode,
} from "@/components/canvas/interactive-canvas-surface";
import { useToast } from "@/hooks/use-toast";

const BRAINSTORM_NODES: CanvasNode[] = [
  {
    id: "brainstorm-1",
    type: "initiative",
    title: "AI-Native Go-to-Market Motion",
    description:
      "Multi-channel expansion powered by Cognitive Twin context gathering and automated signal detection.",
    x: 60,
    y: 80,
    status: "active",
    tags: ["Strategy", "Q3", "Growth"],
    connections: ["brainstorm-2", "brainstorm-3"],
    proposalsCount: 1,
  },
  {
    id: "brainstorm-2",
    type: "insight",
    title: "High Intent Developer Signals",
    description:
      "Documentation exploration and MCP integration traffic increased by 34% over 14 days.",
    x: 460,
    y: 60,
    status: "completed",
    tags: ["Telemetry", "Spine"],
    connections: ["brainstorm-4"],
  },
  {
    id: "brainstorm-3",
    type: "decision",
    title: "Unified Domain Projection Shell",
    description:
      "Normalize once in Spine, project dynamically across all subdomains with zero UI duplication.",
    x: 460,
    y: 300,
    status: "active",
    tags: ["Architecture", "Canon"],
    connections: ["brainstorm-4"],
  },
  {
    id: "brainstorm-4",
    type: "task",
    title: "Hermes Automated Execution Gate",
    description:
      "Cryptographic human-in-the-loop sign-off before any consequential mutation touches downstream systems.",
    x: 860,
    y: 180,
    status: "active",
    tags: ["Execution", "Governance"],
    proposalsCount: 2,
  },
];

export default function BrainstormingPage() {
  const { toast } = useToast();

  const handleStoreInSpine = (node: CanvasNode) => {
    toast({
      title: "Stored in Spine",
      description: `Saved "${node.title}" into canonical Digital Memory.`,
    });
  };

  const handleAskTwin = (node: CanvasNode, prompt?: string) => {
    toast({
      title: "Twin Context Grounded",
      description: `Querying Twin with context from "${node.title}": ${prompt || "Analyze relationships"}`,
    });
  };

  const handleAssignTwin = (node: CanvasNode, objective?: string) => {
    toast({
      title: "Twin Assignment Dispatched",
      description: `Assigned objective to Twin: "${objective || "Prepare execution plan"}" for ${node.title}.`,
    });
  };

  const handleApproveAction = (node: CanvasNode) => {
    toast({
      title: "Action Approved",
      description: `Cryptographic approval signed for ${node.title} proposal package.`,
    });
  };

  return (
    <div className="space-y-4 p-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">
            Personal & Team Ideation
          </span>
          <span className="text-[10px] text-muted-foreground">•</span>
          <span className="text-[10px] text-muted-foreground font-mono">Spine Canvas Runtime</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Brainstorming Canvas</h1>
        <p className="text-xs text-muted-foreground">
          Interactive strategy and ideation whiteboard. Drag, connect, and execute OODA actions
          (Store, Ask, Assign, Approve) directly on every node.
        </p>
      </div>

      <InteractiveCanvasSurface
        initialNodes={BRAINSTORM_NODES}
        domain="personal"
        title="Strategy & Architecture Brainstorm"
        onStoreInSpine={handleStoreInSpine}
        onAskTwin={handleAskTwin}
        onAssignTwin={handleAssignTwin}
        onApproveAction={handleApproveAction}
      />
    </div>
  );
}
