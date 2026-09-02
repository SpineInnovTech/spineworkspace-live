"use client";

import { useState } from "react";

interface HeaderProps {
  organization?: string;
  workspace?: string;
  environment?: string;
}

export function Header({
  organization = "Acme Corp",
  workspace = "Production",
  environment = "Production",
}: HeaderProps) {
  const [showConsoleMenu, setShowConsoleMenu] = useState(false);

  const consoles = [
    { name: "Workspace", icon: "📊", current: false },
    { name: "Workbench", icon: "🛠️", current: false },
    { name: "Management Console", icon: "⚙️", current: true },
    { name: "Developer Console", icon: "👨‍💻", current: false },
    { name: "Network Console", icon: "🌐", current: false },
  ];

  return (
    <header className="bg-[var(--iw-surface-default)] border-b border-[var(--iw-border-default)] sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 py-4 gap-4">
        {/* Left: Context Selectors */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* Console Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowConsoleMenu(!showConsoleMenu)}
              className="px-3 py-2 rounded-lg bg-[var(--iw-surface-subtle)] text-sm font-semibold text-[var(--iw-text-default)] hover:bg-[var(--iw-surface-raised)] transition-colors flex items-center gap-2"
            >
              <span>⚙️</span>
              <span>Management</span>
              <span className="text-xs">▼</span>
            </button>
            {showConsoleMenu && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-[var(--iw-surface-raised)] border border-[var(--iw-border-default)] rounded-lg shadow-lg py-1 z-50">
                {consoles.map((console) => (
                  <button
                    key={console.name}
                    className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                      console.current
                        ? "bg-[var(--iw-primary)]/10 text-[var(--iw-primary)] font-semibold"
                        : "text-[var(--iw-text-default)] hover:bg-[var(--iw-surface-subtle)]"
                    }`}
                  >
                    <span className="mr-2">{console.icon}</span>
                    {console.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Context Info */}
          <div className="flex items-center gap-2 text-sm text-[var(--iw-text-muted)] border-l border-[var(--iw-border-subtle)] pl-4">
            <span>📍 {organization}</span>
            <span>•</span>
            <span>🏠 {workspace}</span>
            <span>•</span>
            <select className="bg-[var(--iw-surface-subtle)] text-[var(--iw-text-default)] text-sm rounded px-2 py-1 border border-[var(--iw-border-subtle)] cursor-pointer">
              <option>{environment}</option>
              <option>Staging</option>
              <option>Development</option>
            </select>
          </div>
        </div>

        {/* Right: Actions & Menu */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="hidden sm:flex items-center bg-[var(--iw-surface-subtle)] rounded-lg px-3 py-2 w-64">
            <span className="text-[var(--iw-text-muted)]">🔍</span>
            <input
              type="text"
              placeholder="Search connectors, users, policies..."
              className="flex-1 bg-transparent ml-2 text-sm text-[var(--iw-text-default)] placeholder-[var(--iw-text-muted)] outline-none"
            />
          </div>

          {/* Create Button */}
          <button className="px-4 py-2 bg-[var(--iw-primary)] text-white rounded-lg text-sm font-semibold hover:bg-[var(--iw-primary-hover)] transition-colors">
            + Create
          </button>

          {/* Approvals */}
          <button
            className="p-2 hover:bg-[var(--iw-surface-subtle)] rounded-lg transition-colors relative"
            title="Approvals"
          >
            <span className="text-lg">✅</span>
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--iw-status-warning)] text-white text-xs rounded-full flex items-center justify-center font-bold">
              3
            </span>
          </button>

          {/* Alerts */}
          <button
            className="p-2 hover:bg-[var(--iw-surface-subtle)] rounded-lg transition-colors relative"
            title="Alerts"
          >
            <span className="text-lg">🔔</span>
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--iw-status-danger)] text-white text-xs rounded-full flex items-center justify-center font-bold">
              1
            </span>
          </button>

          {/* Help */}
          <button
            className="p-2 hover:bg-[var(--iw-surface-subtle)] rounded-lg transition-colors"
            title="Help"
          >
            <span className="text-lg">❓</span>
          </button>

          {/* User Menu */}
          <button
            className="p-2 hover:bg-[var(--iw-surface-subtle)] rounded-lg transition-colors"
            title="User Menu"
          >
            <span className="text-lg">👤</span>
          </button>
        </div>
      </div>
    </header>
  );
}
