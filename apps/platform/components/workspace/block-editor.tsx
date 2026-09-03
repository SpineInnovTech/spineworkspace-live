"use client";

import { useState, useRef, useEffect } from "react";
import {
  Plus,
  GripVertical,
  Trash2,
  Type,
  Heading2,
  CheckSquare,
  Megaphone,
  Minus,
  ArrowUp,
  ArrowDown,
  Sparkles,
} from "lucide-react";
import { initialBlocks, type Block, type BlockType } from "@/lib/data";

const blockTypes: Array<{ type: BlockType; label: string; icon: typeof Type }> = [
  { type: "text", label: "Text", icon: Type },
  { type: "heading", label: "Heading", icon: Heading2 },
  { type: "todo", label: "To-do", icon: CheckSquare },
  { type: "callout", label: "Callout", icon: Megaphone },
  { type: "divider", label: "Divider", icon: Minus },
];

let nextId = 100;

export function BlockEditor() {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuFor) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuFor(null);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuFor]);

  const updateBlock = (id: string, patch: Partial<Block>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const addBlock = (afterId: string, type: BlockType) => {
    const block: Block = {
      id: `b${nextId++}`,
      type,
      content: "",
      ...(type === "todo" ? { checked: false } : {}),
    };
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === afterId);
      const next = [...prev];
      next.splice(idx + 1, 0, block);
      return next;
    });
    setMenuFor(null);
  };

  const moveBlock = (id: string, dir: -1 | 1) => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-0.5">
      {blocks.map((block, i) => (
        <div key={block.id} className="group relative flex items-start gap-1">
          <div className="mt-1 flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuFor(menuFor === block.id ? null : block.id)}
                className="flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label="Add block below"
              >
                <Plus className="size-3.5" />
              </button>
              {menuFor === block.id && (
                <div
                  ref={menuRef}
                  className="absolute left-0 top-7 z-20 w-40 rounded-md border border-border bg-popover p-1 shadow-lg"
                  role="menu"
                >
                  <span className="block px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    Insert below
                  </span>
                  {blockTypes.map((bt) => {
                    const Icon = bt.icon;
                    return (
                      <button
                        key={bt.type}
                        type="button"
                        role="menuitem"
                        onClick={() => addBlock(block.id, bt.type)}
                        className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-foreground hover:bg-accent"
                      >
                        <Icon className="size-3.5 text-muted-foreground" />
                        {bt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => moveBlock(block.id, -1)}
                disabled={i === 0}
                className="flex size-4 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                aria-label="Move block up"
              >
                <ArrowUp className="size-3" />
              </button>
              <button
                type="button"
                onClick={() => moveBlock(block.id, 1)}
                disabled={i === blocks.length - 1}
                className="flex size-4 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                aria-label="Move block down"
              >
                <ArrowDown className="size-3" />
              </button>
            </div>
          </div>

          <div className="min-w-0 flex-1 py-0.5">
            <BlockView block={block} onChange={updateBlock} />
          </div>

          <button
            type="button"
            onClick={() => removeBlock(block.id)}
            className="mt-1.5 flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-destructive group-hover:opacity-100"
            aria-label="Delete block"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

function BlockView({
  block,
  onChange,
}: {
  block: Block;
  onChange: (id: string, patch: Partial<Block>) => void;
}) {
  if (block.type === "divider") {
    return <hr className="my-2 border-border" />;
  }

  if (block.type === "callout") {
    return (
      <div className="flex items-start gap-2.5 rounded-md border border-primary/25 bg-primary/5 px-3 py-2.5">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
        <input
          value={block.content}
          onChange={(e) => onChange(block.id, { content: e.target.value })}
          placeholder="Callout…"
          className="w-full bg-transparent text-sm leading-relaxed text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
          aria-label="Callout block"
        />
      </div>
    );
  }

  if (block.type === "todo") {
    return (
      <label className="flex cursor-pointer items-start gap-2.5 rounded px-1 py-0.5">
        <input
          type="checkbox"
          checked={block.checked ?? false}
          onChange={(e) => onChange(block.id, { checked: e.target.checked })}
          className="mt-1 size-3.5 accent-[var(--primary)]"
        />
        <input
          value={block.content}
          onChange={(e) => onChange(block.id, { content: e.target.value })}
          placeholder="To-do…"
          className={`w-full bg-transparent text-sm leading-relaxed outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground ${
            block.checked ? "text-muted-foreground line-through" : "text-foreground"
          }`}
          aria-label="To-do block"
        />
      </label>
    );
  }

  if (block.type === "heading") {
    return (
      <input
        value={block.content}
        onChange={(e) => onChange(block.id, { content: e.target.value })}
        placeholder="Heading"
        className="w-full bg-transparent px-1 text-lg font-semibold tracking-tight text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
        aria-label="Heading block"
      />
    );
  }

  return (
    <textarea
      value={block.content}
      onChange={(e) => onChange(block.id, { content: e.target.value })}
      placeholder="Type something…"
      rows={Math.max(1, Math.ceil(block.content.length / 90))}
      className="w-full resize-none bg-transparent px-1 text-sm leading-relaxed text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
      aria-label="Text block"
    />
  );
}
