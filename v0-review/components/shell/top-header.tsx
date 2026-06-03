"use client";

import { Search, Bell, RefreshCw } from "lucide-react";
import Link from "next/link";

export function TopHeader() {
  return (
    <header
      className="h-12 flex items-center justify-between px-5 shrink-0"
      style={{
        background: "#FFFFFF",
        borderBottom: "1px solid #DDD8CE",
      }}
    >
      {/* Left: date */}
      <div className="flex items-center gap-3">
        <span
          className="text-xs font-medium tracking-wide"
          style={{ color: "#8A9E94", fontFamily: "Georgia, serif" }}
        >
          Monday, 2 June 2026
        </span>
      </div>

      {/* Center: global search */}
      <div
        className="flex items-center gap-2 rounded-md px-3 py-1.5 w-64 transition-colors cursor-text"
        style={{
          background: "#F5F2EB",
          border: "1px solid #DDD8CE",
        }}
      >
        <Search className="h-3.5 w-3.5" style={{ color: "#B8C8C0" }} />
        <span className="text-xs" style={{ color: "#B8C8C0" }}>
          Search everything...
        </span>
        <span className="ml-auto text-[10px] font-mono" style={{ color: "#DDD8CE" }}>
          ⌘K
        </span>
      </div>

      {/* Right: status + notifications */}
      <div className="flex items-center gap-3">
        {/* Triage Bot status */}
        <Link href="/bots">
          <button
            className="flex items-center gap-2 rounded-md px-2.5 py-1.5 transition-colors hover:opacity-80 cursor-pointer"
            style={{
              background: "#FBF5E8",
              border: "1px solid #E8D5A0",
            }}
          >
            <div
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ background: "#B8943F" }}
            />
            <span className="text-xs font-medium" style={{ color: "#8A6A2A" }}>
              Triage Bot
            </span>
            <span className="text-[10px]" style={{ color: "#B8A070" }}>
              3 tasks
            </span>
          </button>
        </Link>

        {/* Twin status */}
        <Link href="/bots">
          <button
            className="flex items-center gap-2 rounded-md px-2.5 py-1.5 transition-colors hover:opacity-80 cursor-pointer"
            style={{
              background: "#EAF0EC",
              border: "1px solid #C0D4C8",
            }}
          >
            <div className="h-1.5 w-1.5 rounded-full" style={{ background: "#1A3A2A" }} />
            <span className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
              Twin
            </span>
            <span className="text-[10px]" style={{ color: "#4A6458" }}>
              ready
            </span>
          </button>
        </Link>

        {/* Sync */}
        <div className="flex items-center gap-1.5" style={{ color: "#B8C8C0" }}>
          <RefreshCw className="h-3.5 w-3.5" />
          <span className="text-[11px]">Live</span>
        </div>

        {/* Notifications */}
        <button className="relative p-1.5 rounded-md transition-colors hover:bg-[#F5F2EB]">
          <Bell className="h-4 w-4" style={{ color: "#8A9E94" }} />
          <span
            className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full ring-1 ring-white"
            style={{ background: "#B8943F" }}
          />
        </button>
      </div>
    </header>
  );
}
