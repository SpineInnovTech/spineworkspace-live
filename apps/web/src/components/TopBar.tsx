"use client";

import Link from "next/link";
import { Search, Moon, Building2 } from "lucide-react";

export function TopBar() {
  return (
    <header className="h-14 bg-white border-b border-[#E5E7EB] flex items-center px-6 sticky top-0 z-50">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mr-6">
        <div className="w-5 h-5 rounded bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6]" />
        <span className="font-semibold text-[15px] text-[#1F2937]">IntegrateWise</span>
      </Link>

      {/* Search */}
      <div className="relative flex-1 max-w-[400px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
        <input
          type="text"
          placeholder="Search this workspace..."
          className="w-full h-9 pl-9 pr-3 text-[13px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
        />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Workspace Pills */}
      <div className="flex items-center gap-2 mr-4">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1 rounded-md bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
          Business Ops
        </span>
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1 rounded-md bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE]">
          <Building2 className="w-3 h-3" />
          SaaS / Software
        </span>
      </div>

      {/* Navigation */}
      <div className="flex items-center mr-4 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#F3F4F6] text-[#1F2937]">
        Workbench
      </div>

      {/* Theme Toggle */}
      <button className="p-2 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] transition-colors">
        <Moon className="w-4 h-4" />
      </button>
    </header>
  );
}
