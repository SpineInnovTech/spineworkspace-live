"use client";

import Link from "next/link";
import { Brain, Shield, BookOpen } from "lucide-react";
import type { ContextChip as ContextChipType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ContextChipProps {
  chips: ContextChipType;
  className?: string;
  onOpen?: () => void;
  memoryHref?: string;
}

export function ContextChip({
  chips,
  className,
  onOpen,
  memoryHref = "/memory",
}: ContextChipProps) {
  const items = [
    chips.memories && chips.memories > 0
      ? {
          icon: Brain,
          label: `${chips.memories} mem`,
          style: { color: "#1A3A2A", background: "#EAF0EC", border: "1px solid #C0D4C8" },
        }
      : null,
    chips.rulesApplied && chips.rulesApplied > 0
      ? {
          icon: Shield,
          label: `${chips.rulesApplied} rule${chips.rulesApplied > 1 ? "s" : ""}`,
          style: { color: "#8A6A2A", background: "#FBF5E8", border: "1px solid #E8D5A0" },
        }
      : null,
    chips.governanceEvents && chips.governanceEvents > 0
      ? {
          icon: Shield,
          label: `${chips.governanceEvents} gov`,
          style: { color: "#8A6A2A", background: "#FBF5E8", border: "1px solid #E8D5A0" },
        }
      : null,
    chips.knowledgeArticles && chips.knowledgeArticles > 0
      ? {
          icon: BookOpen,
          label: `${chips.knowledgeArticles} kb`,
          style: { color: "#2D6A4F", background: "#E8F3ED", border: "1px solid #C0D8CA" },
        }
      : null,
  ].filter(Boolean);

  if (items.length === 0) return null;

  const inner = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors",
        className
      )}
      style={{ background: "#F5F2EB", border: "1px solid #DDD8CE" }}
    >
      {items.map((item, i) => {
        if (!item) return null;
        const Icon = item.icon;
        return (
          <span key={i} className="flex items-center gap-1" style={item.style}>
            <Icon className="h-3 w-3" />
            {item.label}
          </span>
        );
      })}
      <span style={{ color: "#B8C8C0" }} className="ml-0.5">
        · context
      </span>
    </span>
  );

  if (onOpen) {
    return (
      <button onClick={onOpen} className="inline-flex">
        {inner}
      </button>
    );
  }

  return (
    <Link href={memoryHref} className="inline-flex hover:opacity-80 transition-opacity">
      {inner}
    </Link>
  );
}
