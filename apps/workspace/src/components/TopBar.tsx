"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Moon, Building2, Zap, ChevronDown } from "lucide-react";

export function TopBar() {
  const pathname = usePathname();
  const isAIWorkbench = pathname?.startsWith("/ai-workbench");
  const isAIHome = pathname?.startsWith("/ai-home");
  const isWorkbench = !isAIWorkbench && !isAIHome;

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
      <nav className="flex items-center gap-1 mr-4">
        <Link
          href="/"
          className={`px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
            isWorkbench ? "bg-[#F3F4F6] text-[#1F2937]" : "text-[#6B7280] hover:text-[#374151] hover:bg-[#F9FAFB]"
          }`}
        >
          Workbench
        </Link>
        <Link
          href="/ai-workbench"
          className={`px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
            isAIWorkbench ? "bg-[#F3F4F6] text-[#1F2937]" : "text-[#6B7280] hover:text-[#374151] hover:bg-[#F9FAFB]"
          }`}
        >
          <Zap className="w-3.5 h-3.5 inline mr-1" />
          AI Workbench
        </Link>
      </nav>

      {/* Theme Toggle */}
      <button className="p-2 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] transition-colors">
        <Moon className="w-4 h-4" />
      </button>
    </header>
  );
}
