"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { TwinButton } from "./twin-button";
import { TwinPanel } from "./twin-panel";
import { twinRuntime, type TwinMode } from "@/lib/twin-runtime";

export type WorkspaceView = "PERSONAL" | "WORK";

interface WorkspaceShellNewProps {
  children?: React.ReactNode;
}

export function WorkspaceShellNew({ children }: WorkspaceShellNewProps) {
  const [twinOpen, setTwinOpen] = useState(false);
  const [twinMode, setTwinMode] = useState<TwinMode>("ask");
  const [checkBadgeCount, setCheckBadgeCount] = useState(0);

  useEffect(() => {
    twinRuntime.initialize("recovery-tenant", "recovery-user");
  }, []);

  useEffect(() => {
    setCheckBadgeCount(twinRuntime.getCheckBadgeCount());
    const interval = setInterval(() => {
      setCheckBadgeCount(twinRuntime.getCheckBadgeCount());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const openTwin = (mode: TwinMode) => {
    setTwinMode(mode);
    setTwinOpen(true);
  };

  const checkBadge =
    checkBadgeCount > 0
      ? `${checkBadgeCount} proposal${checkBadgeCount > 1 ? "s" : ""} waiting`
      : undefined;

  return (
    <div className="min-h-screen bg-[var(--iw-bg-page)]">
      <header className="h-14 px-6 border-b border-[var(--iw-gray-200)] flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2d5a3d] to-[#c79f4a] flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-[15px] text-[var(--iw-gray-800)]">
            L1 Workbench
          </span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <TwinButton label="Ask your Twin" mode="ask" onClick={() => openTwin("ask")} />
          <TwinButton label="Assign your Twin" mode="assign" onClick={() => openTwin("assign")} />
          <TwinButton
            label="Check with your Twin"
            mode="check"
            badge={checkBadge}
            onClick={() => openTwin("check")}
          />
        </div>

        <div className="bg-white border border-[var(--iw-gray-200)] rounded-xl p-6 min-h-[400px]">
          {children || (
            <div className="text-sm text-[var(--iw-gray-500)]">
              Workbench content renders here. No chat windows. No pop-ups.
            </div>
          )}
        </div>
      </div>

      {twinOpen && (
        <TwinPanel mode={twinMode} onClose={() => setTwinOpen(false)} entityType="workbench" />
      )}
    </div>
  );
}
