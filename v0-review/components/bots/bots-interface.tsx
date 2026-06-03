"use client";

import { useState } from "react";
import {
  MessageSquare,
  Brain,
  Sparkles,
  Send,
  ChevronDown,
  Plus,
  BookOpen,
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type BotMode = "triage" | "twin";

export function BotsInterface() {
  const [activeBot, setActiveBot] = useState<BotMode>("triage");
  const [message, setMessage] = useState("");

  return (
    <div className="h-screen flex flex-col bg-[#FAF8F5]">
      {/* Header */}
      <header className="border-b border-[#DDD8CE] bg-white">
        <div className="h-16 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-[#1A3A2A]">Twin & Triage Bot</h1>
            <p className="text-sm text-[#8A9E94]">AI-native reasoning and risk assessment</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-sm text-[#8A9E94] hover:bg-[#F5F2EB] rounded transition-colors">
              Settings
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar */}
        <aside className="w-80 border-r border-[#DDD8CE] bg-white flex flex-col">
          {/* Bot selector */}
          <div className="p-6 border-b border-[#DDD8CE]">
            <div className="space-y-3">
              <button
                onClick={() => setActiveBot("triage")}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors border",
                  activeBot === "triage"
                    ? "bg-[#FBF5E8] border-[#B8943F] text-[#1A3A2A]"
                    : "bg-[#F5F2EB] border-[#DDD8CE] text-[#8A9E94] hover:bg-[#FAF8F5]"
                )}
              >
                <AlertTriangle className="h-5 w-5 text-[#B8943F]" />
                <div className="text-left">
                  <div className="font-medium">Triage Bot</div>
                  <div className="text-xs opacity-75">Risk & opportunities</div>
                </div>
              </button>

              <button
                onClick={() => setActiveBot("twin")}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors border",
                  activeBot === "twin"
                    ? "bg-[#EAF0EC] border-[#1A3A2A] text-[#1A3A2A]"
                    : "bg-[#F5F2EB] border-[#DDD8CE] text-[#8A9E94] hover:bg-[#FAF8F5]"
                )}
              >
                <Brain className="h-5 w-5 text-[#1A3A2A]" />
                <div className="text-left">
                  <div className="font-medium">Twin</div>
                  <div className="text-xs opacity-75">Reasoning & planning</div>
                </div>
              </button>
            </div>
          </div>

          {/* Knowledge & context panel */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Knowledge base section - ready for expansion */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#1A3A2A] flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#8A9E94]" />
                  Knowledge Base
                </h3>
                <button className="p-1 hover:bg-[#F5F2EB] rounded transition-colors">
                  <Plus className="h-4 w-4 text-[#8A9E94]" />
                </button>
              </div>
              <div className="space-y-2">
                <div className="text-xs text-[#8A9E94] bg-[#F5F2EB] rounded p-2.5">
                  Memories: 12 active
                </div>
                <div className="text-xs text-[#8A9E94] bg-[#F5F2EB] rounded p-2.5">
                  Rules: 8 configured
                </div>
                <div className="text-xs text-[#8A9E94] bg-[#F5F2EB] rounded p-2.5">
                  Context: Live sync
                </div>
              </div>
            </div>

            {/* Thread history - ready for expansion */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#1A3A2A] flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#8A9E94]" />
                  Recent Threads
                </h3>
                <button className="p-1 hover:bg-[#F5F2EB] rounded transition-colors">
                  <Plus className="h-4 w-4 text-[#8A9E94]" />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="text-[#8A9E94] hover:text-[#1A3A2A] cursor-pointer py-2 px-2 rounded hover:bg-[#F5F2EB] transition-colors">
                  Q2 pipeline forecast
                </div>
                <div className="text-[#8A9E94] hover:text-[#1A3A2A] cursor-pointer py-2 px-2 rounded hover:bg-[#F5F2EB] transition-colors">
                  Atlas Corp strategy
                </div>
                <div className="text-[#8A9E94] hover:text-[#1A3A2A] cursor-pointer py-2 px-2 rounded hover:bg-[#F5F2EB] transition-colors">
                  Risk assessment
                </div>
              </div>
            </div>

            {/* Additional fields section - placeholder for future expansion */}
            <div>
              <h3 className="text-sm font-semibold text-[#1A3A2A] mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#B8943F]" />
                Additional Fields
              </h3>
              <div className="text-xs text-[#8A9E94] bg-[#F5F2EB] rounded p-3 text-center">
                Ready for expansion
              </div>
            </div>
          </div>
        </aside>

        {/* Main chat area */}
        <main className="flex-1 flex flex-col">
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6 max-w-4xl mx-auto w-full">
            {activeBot === "triage" ? (
              <>
                {/* Triage Bot messages */}
                <div className="space-y-4">
                  <div className="flex gap-4 items-start">
                    <div className="h-8 w-8 rounded-lg bg-[#FBF5E8] border border-[#B8943F] flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="h-4 w-4 text-[#B8943F]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-[#1A3A2A] mb-2">
                        Good morning. Deal stale rate is at 58% — your highest in 6 months. Atlas
                        Corp pricing decision is overdue.
                      </p>
                      <p className="text-xs text-[#8A9E94]">7:00 am</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="h-8 w-8 rounded-lg bg-[#ECFDF5] border border-[#10B981] flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-4 w-4 text-[#10B981]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-[#1A3A2A] mb-2">
                        Meridian Ltd shows expansion signals — 3 departments using workarounds for
                        Growth plan features.
                      </p>
                      <p className="text-xs text-[#8A9E94]">7:05 am</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="h-8 w-8 rounded-lg bg-[#FAF8F5] border border-[#DDD8CE] flex items-center justify-center flex-shrink-0">
                      <Sparkles className="h-4 w-4 text-[#8A9E94]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-[#1A3A2A] mb-2">
                        2 HITL approvals pending. I've queued them at the top of your Priorities
                        surface.
                      </p>
                      <p className="text-xs text-[#8A9E94]">7:10 am</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Twin Bot messages */}
                <div className="space-y-4">
                  <div className="flex gap-4 items-start justify-end mb-6">
                    <div className="flex-1 text-right">
                      <div className="inline-block bg-[#1A3A2A] text-white rounded-lg px-4 py-3">
                        <p className="text-sm">Show me Q2 pipeline scenarios</p>
                      </div>
                      <p className="text-xs text-[#8A9E94] mt-2">5 days ago</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="h-8 w-8 rounded-lg bg-[#EAF0EC] border border-[#1A3A2A] flex items-center justify-center flex-shrink-0">
                      <Brain className="h-4 w-4 text-[#1A3A2A]" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-white border border-[#DDD8CE] rounded-lg p-4 mb-2">
                        <p className="text-sm text-[#1A3A2A] leading-relaxed">
                          I've generated three Q2 pipeline forecast scenarios based on current deal
                          velocity and historical win rates.
                        </p>
                        <div className="mt-3 space-y-2 text-xs text-[#8A9E94]">
                          <div className="flex justify-between p-2 bg-[#F5F2EB] rounded">
                            <span>Pessimistic</span>
                            <span className="font-medium">$1.6M</span>
                          </div>
                          <div className="flex justify-between p-2 bg-[#FAF8F5] rounded">
                            <span>Base case</span>
                            <span className="font-medium">$2.1M</span>
                          </div>
                          <div className="flex justify-between p-2 bg-[#F5F2EB] rounded">
                            <span>Optimistic</span>
                            <span className="font-medium">$2.8M</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-[#8A9E94]">5 days ago</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Input area */}
          <div className="border-t border-[#DDD8CE] bg-white p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Ask ${activeBot === "triage" ? "Triage Bot" : "Twin"}...`}
                  className="flex-1 bg-[#F5F2EB] border border-[#DDD8CE] rounded-lg px-4 py-3 text-sm text-[#1A3A2A] placeholder-[#8A9E94] focus:outline-none focus:ring-2 focus:ring-[#1A3A2A] focus:border-transparent"
                />
                <button className="h-10 w-10 rounded-lg bg-[#1A3A2A] text-white hover:bg-[#0E2218] flex items-center justify-center transition-colors">
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-[#8A9E94] mt-2">
                {activeBot === "triage"
                  ? "Triage Bot surfaces risks, opportunities, and actions."
                  : "Twin provides reasoning, planning, and decision support."}
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
