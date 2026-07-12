"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, Send, Bot, User, Paperclip, ChevronDown, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  citations?: string[];
}

const sampleChats = [
  { id: "1", title: "Acme analysis", preview: "What's Acme's health score?" },
  { id: "2", title: "Q2 planning", preview: "Help me plan Q2 quarterly reviews" },
  { id: "3", title: "Onboarding Jane", preview: "Onboard new employee Jane Smith" },
  { id: "4", title: "Churn prediction", preview: "Which accounts are at risk?" },
];

const sampleMessages: Message[] = [
  {
    id: "1",
    role: "user",
    content: "What's Acme's health score?",
  },
  {
    id: "2",
    role: "ai",
    content: "Acme's health score is **62**, down from 78 last month. The decline correlates with unresolved bug #8821 and a 23-day delay in response to their last support ticket.\n\n**Key factors:**\n- Open cases: 3 (1 critical)\n- Last touchpoint: 12 days ago\n- Renewal date: 2026-08-15 (45 days)\n\n**Recommendation:** Escalate to VP CS and schedule a recovery call within 48 hours.",
    citations: ["Memory: Acme health history", "Spine: Case #8821", "Timeline: Last touchpoint"],
  },
];

export default function AIHomePage() {
  const [messages, setMessages] = useState<Message[]>(sampleMessages);
  const [input, setInput] = useState("");
  const [activeChat, setActiveChat] = useState("1");
  const [model, setModel] = useState("GPT-4o Mini");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Simulate AI response
    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: "I can help you with that. Let me check the Spine for the relevant data...\n\nBased on the data, I found that Acme Corp's health has dropped 21% in the last 30 days. The primary driver is the unresolved bug #8821 which has been open for 47 days.\n\nWould you like me to draft a recovery email or schedule a call with their VP?",
        citations: ["Memory: Pattern analysis", "Spine: Health metrics"],
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 1500);
  };

  return (
    <div className="h-[calc(100vh-56px)] flex bg-[#F8F9FA]">
      {/* Chat History Sidebar */}
      <div className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col">
        <div className="p-4 border-b border-[#E5E7EB]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14px] text-[#6B7280] hover:text-[#374151] transition-colors mb-3"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Workbench
          </Link>
          <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            AI Chat
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <div className="flex flex-col gap-1">
            {sampleChats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => setActiveChat(chat.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-[13px] transition-colors ${
                  activeChat === chat.id
                    ? "bg-[#EFF6FF] text-[#2563EB]"
                    : "text-[#374151] hover:bg-[#F9FAFB]"
                }`}
              >
                <p className="font-medium truncate">{chat.title}</p>
                <p className="text-[12px] text-[#9CA3AF] truncate mt-0.5">{chat.preview}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Model Selector */}
        <div className="h-12 bg-white border-b border-[#E5E7EB] flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-[#6B7280]">Model:</span>
            <button className="flex items-center gap-1 text-[13px] font-medium text-[#1F2937] bg-[#F9FAFB] px-3 py-1 rounded-md border border-[#E5E7EB] hover:bg-[#F3F4F6] transition-colors">
              {model}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#22C55E]">● Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto flex flex-col gap-5">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === "user"
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#F3F4F6] text-[#6B7280]"
                }`}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4 text-[#F59E0B]" />}
                </div>
                <div className={`max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"}`}>
                  <div className={`rounded-xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-[#2563EB] text-white"
                      : "bg-white border border-[#E5E7EB] text-[#374151]"
                  }`}>
                    <p className="text-[14px] leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {msg.citations.map((cite, i) => (
                        <span key={i} className="text-[11px] text-[#6B7280] bg-[#F9FAFB] px-2 py-1 rounded-md border border-[#E5E7EB]">
                          {cite}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-[#E5E7EB]">
          <div className="max-w-3xl mx-auto flex items-center gap-2">
            <button className="p-2.5 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              placeholder="Ask AI anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="flex-1 h-11 px-4 text-[14px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
            />
            <button
              onClick={handleSend}
              className="p-2.5 rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
