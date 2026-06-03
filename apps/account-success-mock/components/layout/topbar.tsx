"use client";

import { useState } from "react";

interface TopBarProps {
  breadcrumbs: string[];
  onSearch?: (query: string) => void;
}

export default function TopBar({ breadcrumbs, onSearch }: TopBarProps) {
  const [search, setSearch] = useState("");

  return (
    <header
      className="flex items-center justify-between px-5 h-14 shrink-0 border-b"
      style={{ background: "var(--card)", borderColor: "var(--border)" }}
    >
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm">
        <span className="font-semibold" style={{ color: "var(--forest)" }}>
          IntegrateWise
        </span>
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-2">
            <span style={{ color: "var(--ink-muted)" }}>›</span>
            <span
              style={{ color: i === breadcrumbs.length - 1 ? "var(--forest)" : "var(--ink-muted)" }}
              className={i === breadcrumbs.length - 1 ? "font-medium" : ""}
            >
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md mx-6">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "var(--ink-muted)" }}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx={11} cy={11} r={8} />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search everything..."
            className="w-full pl-9 pr-10 py-1.5 text-sm rounded-lg border outline-none transition-colors"
            style={{
              background: "var(--paper)",
              borderColor: "var(--border)",
              color: "var(--forest)",
            }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              onSearch?.(e.target.value);
            }}
          />
          <kbd
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] px-1.5 py-0.5 rounded border font-mono"
            style={{
              borderColor: "var(--border)",
              color: "var(--ink-muted)",
              background: "var(--paper-dark)",
            }}
          >
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          className="relative p-2 rounded-lg transition-colors hover:bg-[#EAE5D8]"
          style={{ color: "var(--ink-muted)" }}
          title="Notifications"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
        </button>
        <button
          className="p-2 rounded-lg transition-colors hover:bg-[#EAE5D8]"
          style={{ color: "var(--ink-muted)" }}
          title="Toggle L2 (⌘J)"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275Z" />
          </svg>
        </button>
        <div
          className="flex items-center gap-2 pl-3 border-l"
          style={{ borderColor: "var(--border)" }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: "var(--forest)", color: "var(--gold)" }}
          >
            N
          </div>
        </div>
      </div>
    </header>
  );
}
