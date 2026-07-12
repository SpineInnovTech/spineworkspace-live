"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Search, Plus, User, Star, TrendingUp, ArrowUpRight,
  Globe, Mail, Phone, MoreHorizontal, ChevronLeft
} from "lucide-react";

const sampleLeads = [
  { id: "1", name: "Konstantin Lalafaryan", role: "CIO", company: "Picsart", location: "Yerevan, AM", score: 100, source: "Apollo", status: "New" as const, initials: "KL" },
  { id: "2", name: "Artavazd Yeghiazaryan", role: "CTO", company: "Krisp", location: "Yerevan, AM", score: 100, source: "Apollo", status: "New" as const, initials: "AY" },
  { id: "3", name: "Gevorg Karapetyan", role: "Software Engineer", company: "Adobe", location: "Yerevan, AM", score: 100, source: "Apollo", status: "New" as const, initials: "GK" },
  { id: "4", name: "Anush Muradyan", role: "VP Engineering", company: "Picsart", location: "Yerevan, AM", score: 95, source: "Apollo", status: "New" as const, initials: "AM" },
  { id: "5", name: "David Ayrapetyan", role: "Head of Product", company: "Krisp", location: "Yerevan, AM", score: 92, source: "Apollo", status: "Contacted" as const, initials: "DA" },
  { id: "6", name: "Lilit Hakobyan", role: "Director of Sales", company: "ServiceTitan", location: "Yerevan, AM", score: 88, source: "LinkedIn", status: "New" as const, initials: "LH" },
  { id: "7", name: "Hrant Tovmasyan", role: "CEO", company: "SuperAnnotate", location: "Yerevan, AM", score: 85, source: "Apollo", status: "Qualified" as const, initials: "HT" },
  { id: "8", name: "Satenik Ghazaryan", role: "CFO", company: "Disqo", location: "Yerevan, AM", score: 78, source: "Apollo", status: "Unqualified" as const, initials: "SG" },
];

const tabs = ["All", "New", "Contacted", "Qualified", "Unqualified"] as const;

const statCards = [
  { label: "Total", value: 30, icon: User, color: "text-gray-400", bg: "bg-gray-50" },
  { label: "New", value: 30, icon: Star, color: "text-[#2563EB]", bg: "bg-[#EFF6FF]" },
  { label: "Qualified", value: 0, icon: TrendingUp, color: "text-[#22C55E]", bg: "bg-[#F0FDF4]" },
  { label: "Converted", value: 0, icon: ArrowUpRight, color: "text-[#2563EB]", bg: "bg-[#EFF6FF]" },
];

export default function LeadsPage() {
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLeads = sampleLeads.filter((lead) => {
    if (activeTab !== "All" && lead.status !== activeTab) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.role.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Page Header */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">Leads</h1>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors">
            <Plus className="w-4 h-4" />
            Add Lead
          </button>
        </div>
        <p className="text-[14px] text-[#6B7280]">Manage your leads</p>
      </div>

      {/* Stat Cards */}
      <div className="px-6 mb-5">
        <div className="grid grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] text-[#6B7280] mb-1">{stat.label}</p>
                  <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{stat.value}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="px-6 mb-4 flex items-center gap-4">
        <div className="relative w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-[14px] font-medium rounded-lg transition-all ${
                activeTab === tab
                  ? "bg-[#2563EB] text-white"
                  : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Entity Cards */}
      <div className="px-6 pb-8">
        <div className="flex flex-col gap-3">
          {filteredLeads.map((lead) => (
            <Link
              key={lead.id}
              href={`/leads/${lead.id}`}
              className="group bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] hover:-translate-y-px transition-all duration-150"
            >
              <div className="flex items-center justify-between">
                {/* Left: Avatar + Info */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] flex items-center justify-center text-white text-[14px] font-semibold">
                    {lead.initials}
                  </div>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#1F2937] group-hover:text-[#2563EB] transition-colors">
                      {lead.name}
                    </h3>
                    <p className="text-[13px] text-[#6B7280] mt-0.5">
                      {lead.role} at {lead.company}
                    </p>
                    <p className="text-[12px] text-[#9CA3AF] mt-0.5">{lead.location}</p>
                  </div>
                </div>

                {/* Right: Score + Badges + Actions */}
                <div className="flex items-center gap-4">
                  {/* Score */}
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                        style={{ width: `${lead.score}%` }}
                      />
                    </div>
                    <span className="text-[14px] font-medium text-[#1F2937]">{lead.score}</span>
                  </div>

                  {/* Source Badge */}
                  <span className="text-[12px] text-[#374151] bg-[#F3F4F6] px-2.5 py-1 rounded-md border border-[#E5E7EB]">
                    {lead.source}
                  </span>

                  {/* Status Badge */}
                  <span
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                      lead.status === "New"
                        ? "bg-[#2563EB] text-white"
                        : lead.status === "Qualified"
                        ? "bg-[#22C55E] text-white"
                        : lead.status === "Contacted"
                        ? "bg-[#F3F4F6] text-[#374151] border border-[#E5E7EB]"
                        : "bg-[#F3F4F6] text-[#9CA3AF]"
                    }`}
                  >
                    {lead.status}
                  </span>

                  {/* Action Icons */}
                  <div className="flex items-center gap-1">
                    <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#0A66C2] transition-colors">
                    <Globe className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                      <Mail className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                      <Phone className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredLeads.length === 0 && (
          <div className="text-center py-16">
            <p className="text-[16px] text-[#6B7280] mb-2">No leads found</p>
            <p className="text-[13px] text-[#9CA3AF]">Try adjusting your filters or search query</p>
          </div>
        )}
      </div>
    </div>
  );
}
