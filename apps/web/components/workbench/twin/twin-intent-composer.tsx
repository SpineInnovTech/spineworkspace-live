"use client";

/**
 * Twin Intent Composer
 *
 * Full-width intent composer residing on the Spine Twin surface.
 * Allows human authority to set goals, attach authorized context references,
 * mention entities, or insert schema fields.
 */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, AtSign, Code2, Send, Sparkles, Database, FileText } from "lucide-react";

export interface TwinIntentComposerProps {
  onAssignGoal?: (intent: string, tags: string[]) => void;
  focalContextRef?: string;
  className?: string;
}

export function TwinIntentComposer({
  onAssignGoal,
  focalContextRef,
  className,
}: TwinIntentComposerProps) {
  const [input, setInput] = useState("");
  const [selectedPill, setSelectedPill] = useState<string | null>(null);
  const [attachedContexts, setAttachedContexts] = useState<string[]>(
    focalContextRef ? [focalContextRef] : []
  );

  const handleSubmit = () => {
    if (!input.trim()) return;
    onAssignGoal?.(input, attachedContexts);
    setInput("");
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-indigo-500/30 bg-card/90 shadow-sm p-4 space-y-3 backdrop-blur",
        className
      )}
      data-testid="twin-intent-composer"
    >
      {/* Context Pills Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 transition-colors",
              selectedPill === "context" && "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-600 dark:text-indigo-400"
            )}
            onClick={() => {
              setSelectedPill((prev) => (prev === "context" ? null : "context"));
              if (!attachedContexts.includes("r2://spine-documents/contracts/master-agreement.pdf")) {
                setAttachedContexts((prev) => [...prev, "r2://spine-documents/contracts/master-agreement.pdf"]);
              }
            }}
          >
            <Plus className="h-3.5 w-3.5 text-indigo-500" />
            <span>Add Context</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 transition-colors",
              selectedPill === "entity" && "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-600 dark:text-indigo-400"
            )}
            onClick={() => {
              setSelectedPill((prev) => (prev === "entity" ? null : "entity"));
              if (!attachedContexts.includes("spine.account:acc_acme_01")) {
                setAttachedContexts((prev) => [...prev, "spine.account:acc_acme_01"]);
              }
            }}
          >
            <AtSign className="h-3.5 w-3.5 text-emerald-500" />
            <span>Mention Entity</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 transition-colors",
              selectedPill === "field" && "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-600 dark:text-indigo-400"
            )}
            onClick={() => {
              setSelectedPill((prev) => (prev === "field" ? null : "field"));
              if (!attachedContexts.includes("field:renewal_date")) {
                setAttachedContexts((prev) => [...prev, "field:renewal_date"]);
              }
            }}
          >
            <Code2 className="h-3.5 w-3.5 text-amber-500" />
            <span>Schema Field</span>
          </Button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span>Twin coordinates background agents via Agent Harness</span>
        </div>
      </div>

      {/* Attached Context Badges */}
      {attachedContexts.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[11px] font-semibold text-muted-foreground">Attached Context:</span>
          {attachedContexts.map((ctx) => (
            <Badge
              key={ctx}
              variant="secondary"
              className="text-[11px] font-mono py-0.5 px-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 flex items-center gap-1"
            >
              {ctx.startsWith("spine") ? (
                <Database className="h-3 w-3" />
              ) : ctx.startsWith("r2") ? (
                <FileText className="h-3 w-3" />
              ) : (
                <Code2 className="h-3 w-3" />
              )}
              <span>{ctx}</span>
              <button
                type="button"
                className="ml-1 text-muted-foreground hover:text-foreground"
                onClick={() => setAttachedContexts((prev) => prev.filter((c) => c !== ctx))}
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-3">
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your objective, assign a goal, or ask Twin to synthesize business context..."
          className="flex-1 resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button
          size="sm"
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center gap-2 rounded-xl shrink-0"
          disabled={!input.trim()}
          onClick={handleSubmit}
        >
          <span>Assign Goal</span>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
