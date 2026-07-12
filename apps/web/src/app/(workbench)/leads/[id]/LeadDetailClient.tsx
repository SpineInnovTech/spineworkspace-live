"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, Globe, Mail, Phone, PhoneCall, Check, Star, ArrowUpRight,
  Activity, Send, AlertTriangle, Info, Sparkles, X
} from "lucide-react";

const sampleLead = {
  id: "1",
  name: "Konstantin Lalafaryan",
  role: "CIO",
  company: "Picsart",
  location: "Yerevan, Armenia",
  score: 100,
  source: "Apollo",
  status: "New" as const,
  initials: "KL",
};

const intelligenceCards = [
  { question: "Why qualified?", answer: "unknown — needs enrichment" },
  { question: "What problem does the user have?", answer: "unknown — needs enrichment" },
  { question: "How do they solve it now?", answer: "unknown — needs enrichment" },
  { question: "What is the buyer's journey?", answer: "unknown — needs enrichment" },
  { question: "What is the decision-making process?", answer: "unknown — needs enrichment" },
];

export default function LeadDetailPage({ id }: { id: string }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activityInput, setActivityInput] = useState("");
  const [activities, setActivities] = useState<string[]>([]);

  const handleLogActivity = () => {
    if (activityInput.trim()) {
      setActivities([...activities, activityInput.trim()]);
      setActivityInput("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <div className="flex">
        {/* Main Content */}
        <div className={`flex-1 transition-all duration-200 ${sidebarOpen ? "mr-0" : "mr-0"}`}>
          {/* Back Link */}
          <div className="px-6 py-4">
            <Link
              href="/leads"
              className="inline-flex items-center gap-1.5 text-[14px] text-[#6B7280] hover:text-[#374151] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Leads
            </Link>
          </div>

          {/* Header */}
          <div className="px-6 pb-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] flex items-center justify-center text-white text-[16px] font-semibold">
                  {sampleLead.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-[20px] font-semibold text-[#1F2937]">{sampleLead.name}</h1>
                    <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#2563EB] text-white">
                      {sampleLead.status}
                    </span>
                  </div>
                  <p className="text-[14px] text-[#6B7280] mt-0.5">
                    {sampleLead.role} at {sampleLead.company}
                  </p>
                  <p className="text-[13px] text-[#9CA3AF] mt-0.5">{sampleLead.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2.5 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#0A66C2] transition-colors">
                  <Globe className="w-5 h-5" />
                </button>
                <button className="p-2.5 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                  <Mail className="w-5 h-5" />
                </button>
                <button className="p-2.5 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2.5 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                  <PhoneCall className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Card */}
          <div className="px-6 pb-5">
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full"
                      style={{ width: `${sampleLead.score}%` }}
                    />
                  </div>
                  <span className="text-[14px] font-medium text-[#1F2937]">{sampleLead.score}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 bg-white text-[#374151] text-[14px] font-medium rounded-md border border-[#D1D5DB] hover:bg-[#F9FAFB] transition-colors">
                    Mark Contacted
                  </button>
                  <button className="px-4 py-2 bg-white text-[#374151] text-[14px] font-medium rounded-md border border-[#D1D5DB] hover:bg-[#F9FAFB] transition-colors">
                    <Check className="w-4 h-4 inline mr-1" />
                    Qualify
                  </button>
                  <button className="px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors">
                    <Star className="w-4 h-4 inline mr-1" />
                    Convert to Client
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Card */}
          <div className="px-6 pb-8">
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-[#374151]" />
                <h2 className="text-[16px] font-semibold text-[#1F2937]">Activity</h2>
              </div>

              {/* Input */}
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Log a call, email, note, or meeting..."
                  value={activityInput}
                  onChange={(e) => setActivityInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogActivity()}
                  className="flex-1 h-10 px-3 text-[14px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                />
                <button
                  onClick={handleLogActivity}
                  className="px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
                >
                  <Send className="w-4 h-4 inline mr-1" />
                  Log
                </button>
              </div>

              {/* Activity List */}
              {activities.length === 0 ? (
                <p className="text-[14px] text-[#9CA3AF] py-8 text-center">
                  No activity has been logged yet. Log your first interaction above.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {activities.map((activity, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-[#F9FAFB]">
                      <div className="w-2 h-2 mt-1.5 rounded-full bg-[#2563EB]" />
                      <p className="text-[14px] text-[#374151]">{activity}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Toggle (mobile) */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed right-4 top-20 z-40 lg:hidden p-2 bg-white border border-[#E5E7EB] rounded-lg shadow-md"
        >
          <Sparkles className="w-5 h-5 text-[#F59E0B]" />
        </button>

        {/* Intelligence Sidebar */}
        <div
          className={`fixed right-0 top-14 bottom-0 w-[380px] bg-white border-l border-[#E5E7EB] overflow-y-auto transition-transform duration-200 z-30 lg:relative lg:top-0 lg:flex-shrink-0 ${
            sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0 lg:hidden"
          }`}
        >
          <div className="p-6">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#F59E0B]" />
                <h2 className="text-[14px] font-semibold text-[#1F2937]">Lead Intelligence</h2>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Warning Banner */}
            <div className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-lg p-3 mb-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F59E0B] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-[#92400E]">Live intelligence not connected</p>
                  <p className="text-[12px] text-[#B45309] mt-0.5">
                    Connect to Apollo, LinkedIn, or other data sources to enrich this lead.
                  </p>
                </div>
              </div>
            </div>

            {/* Intelligence Cards */}
            <div className="flex flex-col gap-3">
              {intelligenceCards.map((card, i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E5E7EB] rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[13px] font-medium text-[#374151]">{card.question}</h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#6B7280]">
                      <Info className="w-3 h-3" />
                      Unknown
                    </span>
                  </div>
                  <p className="text-[13px] text-[#9CA3AF] italic">{card.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
