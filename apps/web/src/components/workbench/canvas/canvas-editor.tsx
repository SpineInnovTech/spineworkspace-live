/**
 * Canvas — Coda/Notion-style composable block editor.
 *
 * Each Canvas is a collection of blocks that can contain:
 * - Text (headings, paragraphs, lists)
 * - Tables (linked to entity projections)
 * - Charts (from entity data)
 * - Twin panels (AI context)
 * - Embedded entity views
 *
 * Blocks are stored in D1, not in code.
 * The Canvas renders blocks from the store.
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { cn } from "@/components/ui/utils";

// ─── Block Types ───────────────────────────────────────────────────────────────

export type BlockType =
  | "heading"
  | "paragraph"
  | "list"
  | "table"
  | "chart"
  | "twin_panel"
  | "entity_view"
  | "divider"
  | "callout"
  | "image";

export interface Block {
  id: string;
  canvas_id: string;
  type: BlockType;
  content: BlockContent;
  position: number;
  created_at: string;
  updated_at: string;
}

export type BlockContent =
  | HeadingContent
  | ParagraphContent
  | ListContent
  | TableContent
  | ChartContent
  | TwinPanelContent
  | EntityViewContent
  | DividerContent
  | CalloutContent
  | ImageContent;

export interface HeadingContent {
  text: string;
  level: 1 | 2 | 3;
}

export interface ParagraphContent {
  text: string;
}

export interface ListContent {
  items: string[];
  ordered: boolean;
}

export interface TableContent {
  entity_type: string;
  filters?: Record<string, unknown>;
  columns?: string[];
  max_rows?: number;
}

export interface ChartContent {
  entity_type: string;
  metric: string;
  chart_type: "bar" | "line" | "pie" | "area";
  group_by?: string;
  time_range?: string;
}

export interface TwinPanelContent {
  entity_type?: string;
  entity_id?: string;
  context: string;
}

export interface EntityViewContent {
  entity_type: string;
  entity_id: string;
  view: "360" | "timeline" | "activity";
}

export interface DividerContent {}

export interface CalloutContent {
  text: string;
  variant: "info" | "warning" | "success" | "error";
}

export interface ImageContent {
  url: string;
  alt: string;
  caption?: string;
}

// ─── Canvas Store ──────────────────────────────────────────────────────────────

export interface Canvas {
  id: string;
  tenant_id: string;
  title: string;
  description?: string;
  owner_id: string;
  blocks: Block[];
  created_at: string;
  updated_at: string;
}

/**
 * Canvas Store — manages canvas CRUD and block operations.
 * All writes go through the Gateway to the Projection Engine.
 */
export class CanvasStore {
  private apiBase: string;

  constructor(apiBase: string) {
    this.apiBase = apiBase;
  }

  async getCanvas(canvasId: string): Promise<Canvas | null> {
    const res = await fetch(`${this.apiBase}/api/v1/workspace/canvases/${canvasId}`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    return res.json();
  }

  async listCanvases(tenantId: string): Promise<Canvas[]> {
    const res = await fetch(`${this.apiBase}/api/v1/workspace/canvases?tenant_id=${tenantId}`, {
      credentials: "include",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.canvases || [];
  }

  async createCanvas(title: string, description?: string): Promise<Canvas> {
    const res = await fetch(`${this.apiBase}/api/v1/workspace/canvases`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });
    return res.json();
  }

  async addBlock(canvasId: string, block: Omit<Block, "id" | "canvas_id" | "created_at" | "updated_at">): Promise<Block> {
    const res = await fetch(`${this.apiBase}/api/v1/workspace/canvases/${canvasId}/blocks`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(block),
    });
    return res.json();
  }

  async updateBlock(canvasId: string, blockId: string, content: BlockContent): Promise<Block> {
    const res = await fetch(`${this.apiBase}/api/v1/workspace/canvases/${canvasId}/blocks/${blockId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    return res.json();
  }

  async deleteBlock(canvasId: string, blockId: string): Promise<void> {
    await fetch(`${this.apiBase}/api/v1/workspace/canvases/${canvasId}/blocks/${blockId}`, {
      method: "DELETE",
      credentials: "include",
    });
  }

  async moveBlock(canvasId: string, blockId: string, newPosition: number): Promise<void> {
    await fetch(`${this.apiBase}/api/v1/workspace/canvases/${canvasId}/blocks/${blockId}/move`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ position: newPosition }),
    });
  }
}

// ─── Block Renderers ───────────────────────────────────────────────────────────

function HeadingBlock({ content }: { content: HeadingContent }) {
  const Tag = `h${content.level}` as "h1" | "h2" | "h3";
  return <Tag className="font-bold">{content.text}</Tag>;
}

function ParagraphBlock({ content }: { content: ParagraphContent }) {
  return <p className="text-sm leading-relaxed">{content.text}</p>;
}

function ListBlock({ content }: { content: ListContent }) {
  const Tag = content.ordered ? "ol" : "ul";
  return (
    <Tag className="list-inside text-sm space-y-1">
      {content.items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}

function DividerBlock() {
  return <hr className="border-gray-200 my-4" />;
}

function CalloutBlock({ content }: { content: CalloutContent }) {
  const variants = {
    info: "bg-blue-50 border-blue-200 text-blue-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
  };
  return (
    <div className={cn("p-3 border rounded text-sm", variants[content.variant])}>
      {content.text}
    </div>
  );
}

function TableBlock({ content }: { content: TableContent }) {
  // Placeholder — real implementation fetches from Projection Engine
  return (
    <div className="border rounded p-4 text-sm text-gray-500">
      📊 Table: {content.entity_type} ({content.max_rows || 10} rows)
      <br />
      <span className="text-xs">Connected to Projection Engine</span>
    </div>
  );
}

function ChartBlock({ content }: { content: ChartContent }) {
  return (
    <div className="border rounded p-4 text-sm text-gray-500">
      📈 Chart: {content.chart_type} of {content.metric}
      <br />
      <span className="text-xs">Connected to Projection Engine</span>
    </div>
  );
}

function TwinPanelBlock({ content }: { content: TwinPanelContent }) {
  return (
    <div className="border border-purple-200 bg-purple-50 rounded p-4 text-sm">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-purple-600">🤖</span>
        <span className="font-medium text-purple-800">Twin Context</span>
      </div>
      <p className="text-purple-700">{content.context}</p>
      {content.entity_type && (
        <span className="text-xs text-purple-500 mt-2 block">
          Entity: {content.entity_type}/{content.entity_id}
        </span>
      )}
    </div>
  );
}

function EntityViewBlock({ content }: { content: EntityViewContent }) {
  return (
    <div className="border rounded p-4 text-sm text-gray-500">
      🔗 Entity {content.view}: {content.entity_type}/{content.entity_id}
      <br />
      <span className="text-xs">Connected to Projection Engine</span>
    </div>
  );
}

// ─── Main Canvas Component ─────────────────────────────────────────────────────

export function CanvasEditor({
  canvas,
  onBlockUpdate,
  onBlockAdd,
  onBlockDelete,
  onBlockMove,
}: {
  canvas: Canvas;
  onBlockUpdate?: (blockId: string, content: BlockContent) => void;
  onBlockAdd?: (type: BlockType, position: number) => void;
  onBlockDelete?: (blockId: string) => void;
  onBlockMove?: (blockId: string, newPosition: number) => void;
}) {
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);

  const sortedBlocks = [...canvas.blocks].sort((a, b) => a.position - b.position);

  const handleDoubleClick = useCallback((block: Block) => {
    if (block.type === "heading" || block.type === "paragraph") {
      setEditingBlockId(block.id);
      const content = block.content as HeadingContent | ParagraphContent;
      setEditingText(content.text);
      setTimeout(() => textRef.current?.focus(), 0);
    }
  }, []);

  const handleSave = useCallback(() => {
    if (!editingBlockId || !onBlockUpdate) return;
    const block = canvas.blocks.find((b) => b.id === editingBlockId);
    if (!block) return;

    if (block.type === "heading") {
      onBlockUpdate(editingBlockId, { text: editingText, level: (block.content as HeadingContent).level });
    } else if (block.type === "paragraph") {
      onBlockUpdate(editingBlockId, { text: editingText });
    }
    setEditingBlockId(null);
  }, [editingBlockId, editingText, canvas.blocks, onBlockUpdate]);

  return (
    <div className="space-y-2">
      {/* Canvas header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold">{canvas.title}</h2>
        {canvas.description && (
          <p className="text-sm text-gray-500 mt-1">{canvas.description}</p>
        )}
      </div>

      {/* Blocks */}
      {sortedBlocks.map((block) => (
        <div
          key={block.id}
          className={cn(
            "group relative p-2 rounded hover:bg-gray-50",
            editingBlockId === block.id && "bg-blue-50 ring-1 ring-blue-200"
          )}
          onDoubleClick={() => handleDoubleClick(block)}
        >
          {/* Block controls */}
          <div className="absolute -left-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              className="text-gray-400 hover:text-gray-600 text-xs"
              title="Drag to reorder"
            >
              ⠿
            </button>
          </div>

          {/* Block content */}
          {editingBlockId === block.id ? (
            <textarea
              ref={textRef}
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === "Escape") setEditingBlockId(null);
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSave();
                }
              }}
              className="w-full p-2 border rounded text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-300"
              rows={Math.max(2, editingText.split("\n").length)}
            />
          ) : (
            <>
              {block.type === "heading" && <HeadingBlock content={block.content as HeadingContent} />}
              {block.type === "paragraph" && <ParagraphBlock content={block.content as ParagraphContent} />}
              {block.type === "list" && <ListBlock content={block.content as ListContent} />}
              {block.type === "divider" && <DividerBlock />}
              {block.type === "callout" && <CalloutBlock content={block.content as CalloutContent} />}
              {block.type === "table" && <TableBlock content={block.content as TableContent} />}
              {block.type === "chart" && <ChartBlock content={block.content as ChartContent} />}
              {block.type === "twin_panel" && <TwinPanelBlock content={block.content as TwinPanelContent} />}
              {block.type === "entity_view" && <EntityViewBlock content={block.content as EntityViewContent} />}
            </>
          )}
        </div>
      ))}

      {/* Add block button */}
      {onBlockAdd && (
        <div className="pt-4 border-t">
          <div className="flex gap-2 flex-wrap">
            {(["heading", "paragraph", "list", "table", "chart", "twin_panel", "divider", "callout"] as BlockType[]).map((type) => (
              <button
                key={type}
                onClick={() => onBlockAdd(type, sortedBlocks.length)}
                className="px-2 py-1 text-xs border rounded hover:bg-gray-100"
              >
                + {type.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
