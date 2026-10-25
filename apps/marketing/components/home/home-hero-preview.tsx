"use client";

import Link from "next/link";
import { ArrowRight, Database, FileText, Layers, Lock, Users } from "lucide-react";

import { BorderBeam } from "@/components/ui/border-beam";

const SOURCES = [
  { icon: Users, name: "CRM & Accounts", meta: "Deals · Contacts" },
  { icon: Layers, name: "Service & Support", meta: "Tickets · SLA" },
  { icon: FileText, name: "Contracts & Docs", meta: "MSA · Renewals" },
  { icon: Database, name: "Finance & Billing", meta: "Invoices · ARR" },
] as const;

/**
 * Homepage product frame: one calm context scene (not the full storyboard carousel).
 */
export function HomeHeroPreview() {
  return (
    <div
      aria-label="Account context in Spine Fabric"
      className="relative overflow-hidden rounded-2xl border border-[#BBDDF8] bg-white shadow-[0_20px_60px_rgba(0,111,232,0.10)]"
    >
      <BorderBeam size={260} duration={14} colorFrom="#006FE8" colorTo="#38BDF8" />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E8F8] bg-[#F0F8FF] px-4 py-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#006FE8]">
          <span className="h-2 w-2 rounded-full bg-[#006FE8]" aria-hidden="true" />
          Spine Fabric · Account context
        </span>
        <Link
          href="/platform/workbench"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#082B5E] hover:text-[#006FE8]"
        >
          Explore workbench <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="bg-gradient-to-b from-[#F4FAFF] via-[#F0F8FF] to-white p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="flex flex-col gap-2 sm:col-span-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#006FE8]">
              Permitted sources
            </p>
            {SOURCES.map(({ icon: Icon, name, meta }) => (
              <div
                key={name}
                className="flex items-center gap-2.5 rounded-xl border border-[#CBE5FA] bg-white p-2.5 shadow-2xs"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EBF7FF] text-[#006FE8]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 text-left">
                  <p className="truncate text-xs font-semibold text-[#082B5E]">{name}</p>
                  <p className="truncate text-[10px] text-[#577592]">{meta}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#96C7F2] bg-white p-4 shadow-xs sm:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E6F2FC] pb-3">
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#006FE8]">
                  Unified entity context
                </p>
                <h3 className="mt-0.5 text-sm font-bold text-[#082B5E]">
                  Anchor: account in context
                </h3>
              </div>
              <span className="rounded-full border border-[#BBDDF8] bg-[#EBF7FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#006FE8]">
                spine.account
              </span>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D6E8F8] bg-[#F0F8FF] p-3 text-left">
                <p className="text-[10px] font-semibold text-[#006FE8]">COMMERCIAL RECORD</p>
                <p className="mt-1 text-xs font-bold text-[#082B5E]">Renewal agreement record</p>
                <p className="mt-0.5 text-[11px] text-[#4E607A]">Linked clause and expansion record</p>
              </div>
              <div className="rounded-xl border border-[#D6E8F8] bg-[#F0F8FF] p-3 text-left">
                <p className="text-[10px] font-semibold text-[#006FE8]">OPERATIONAL SIGNAL</p>
                <p className="mt-1 text-xs font-bold text-[#082B5E]">SSO verification follow-up</p>
                <p className="mt-0.5 text-[11px] text-[#4E607A]">Support queue tied to account owner</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#CBE5FA] bg-[#EBF7FF]/70 px-3 py-2 text-[11px] font-medium text-[#082B5E]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#006FE8]" aria-hidden="true" />
                Source systems remain authoritative
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#006FE8]">
                Role-scoped access verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
