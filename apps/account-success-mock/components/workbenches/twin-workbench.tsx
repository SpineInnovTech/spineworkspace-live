"use client";

import { useState } from "react";

export default function TwinWorkbench() {
  const [messages, setMessages] = useState([
    {
      from: "ai" as const,
      text: "Good morning. I'm your Digital Twin. I've analyzed today's signals across all connected domains. There are 3 items requiring your attention.",
    },
    {
      from: "user" as const,
      text: "Show me the at-risk accounts and what the system recommends.",
    },
    {
      from: "ai" as const,
      text: "Based on full spine context (15 layers per account, cross-department signals, and historical patterns):",
    },
    {
      from: "ai" as const,
      text: "1. **Vantage Telecom** — Health score 31, renewal in 11 days, champion departed. 89% churn probability without intervention.\n\n2. **MedCore Health** — API error rate elevated 3 weeks, NPS dropped to 38. Expansion pipeline at risk.\n\n3. **TechFlow Inc** — Usage declined 18%, support tickets up 34%. Early churn pattern detected.",
    },
  ]);
  const [input, setInput] = useState("");

  const send = () => {
    if (!input.trim()) return;
    setMessages((m) => [...m, { from: "user", text: input }]);
    setInput("");
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          from: "ai",
          text: "I've queued those actions for your approval. The Governance Workbench will surface any items requiring human-in-the-loop confirmation. All actions are within policy bounds.",
        },
      ]);
    }, 800);
  };

  return (
    <div className="flex h-full">
      {/* Main chat area */}
      <div className="flex-1 flex flex-col h-full" style={{ background: "var(--paper)" }}>
        <div
          className="px-6 py-5 border-b flex items-center justify-between"
          style={{ borderColor: "var(--border)", background: "var(--card)" }}
        >
          <div>
            <h2
              className="text-sm font-semibold"
              style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
            >
              Digital Twin
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
              Conversational · Personal · Organizational Memory
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
              Online · Multi-model active
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className="max-w-[70%] rounded-xl px-4 py-3 text-xs leading-relaxed whitespace-pre-line"
                style={{
                  background: msg.from === "user" ? "var(--forest)" : "var(--card)",
                  color: msg.from === "user" ? "var(--paper)" : "var(--forest)",
                  border: msg.from === "ai" ? "1px solid var(--border)" : "none",
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div
          className="p-4 border-t"
          style={{ borderColor: "var(--border)", background: "var(--card)" }}
        >
          <div className="flex gap-2 mb-3">
            {[
              "Summarize portfolio",
              "Health check all",
              "Draft QBR prep",
              "Next actions",
              "Churn forecast",
            ].map((q) => (
              <button
                key={q}
                onClick={() => {
                  setInput(q);
                }}
                className="text-[10px] px-2.5 py-1 rounded-md border transition-colors hover:bg-[#EAE5D8]"
                style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
              >
                {q}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask your Twin anything..."
              className="flex-1 text-xs px-4 py-2.5 rounded-lg border outline-none"
              style={{
                background: "var(--paper)",
                borderColor: "var(--border)",
                color: "var(--forest)",
              }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button
              onClick={send}
              className="px-4 py-2.5 rounded-lg text-xs font-medium transition-colors"
              style={{ background: "var(--forest)", color: "var(--paper)" }}
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Right panel — Memory & Capabilities */}
      <div
        className="w-72 shrink-0 border-l overflow-y-auto h-full p-4"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <p
          className="text-[10px] font-bold uppercase tracking-widest mb-3"
          style={{ color: "var(--ink-muted)" }}
        >
          Memory Layers
        </p>
        <div className="space-y-2 mb-6">
          {[
            { name: "Conversational", desc: "6 active sessions", status: "live" },
            { name: "Personal", desc: "23 private notes", status: "live" },
            { name: "Organizational", desc: "142 promoted insights", status: "live" },
          ].map((m) => (
            <div
              key={m.name}
              className="rounded-lg p-3"
              style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
                  {m.name}
                </p>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              </div>
              <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {m.desc}
              </p>
            </div>
          ))}
        </div>

        <p
          className="text-[10px] font-bold uppercase tracking-widest mb-3"
          style={{ color: "var(--ink-muted)" }}
        >
          Active Capabilities
        </p>
        <div className="space-y-2">
          {[
            "No Tool-Locked AI",
            "Self-Evolving System",
            "Folder Watcher",
            "Journey Notes",
            "Learn + Drift Protection",
            "Continuity Substrate",
          ].map((cap) => (
            <div
              key={cap}
              className="flex items-center gap-2 text-[11px]"
              style={{ color: "var(--forest)" }}
            >
              <span className="text-[10px]" style={{ color: "var(--gold)" }}>
                ✦
              </span>
              {cap}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
