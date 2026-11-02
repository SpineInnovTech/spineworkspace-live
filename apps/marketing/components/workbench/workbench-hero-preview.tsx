"use client";

import { useState } from "react";
import Link from "@/components/marketing-link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  GitBranch,
  LayoutDashboard,
  Layers,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";

const storyScenes = [
  {
    id: "context",
    step: "01",
    label: "Connect Context",
    badge: "Spine Fabric · Context Layer",
    title: "Unify records around real business entities.",
    detail:
      "Connect CRM accounts, support tickets, contracts and billing records into one permissioned context graph before anyone—or any AI—takes action.",
    ctaLabel: "Explore Customer Journey",
    ctaHref: "/platform/workbench",
  },
  {
    id: "views",
    step: "02",
    label: "Work in Views",
    badge: "Workbench · Dashboards + Canvas",
    title: "Operate in editable dashboards and Canvas.",
    detail:
      "Run daily queues, KPIs and local drafts in role-based dashboards, or switch to Canvas for connected documents, live tables and context graphs.",
    ctaLabel: "Explore Dashboard Bento",
    ctaHref: "/platform/workbench",
  },
  {
    id: "governance",
    step: "03",
    label: "Review & Continue",
    badge: "Spine Twin · Governed Action",
    title: "AI prepares the next step. Humans approve.",
    detail:
      "Ask your AI Twin to summarize risks or draft a follow-up with linked evidence. Consequential writes stay behind your approval gate and carry across hosts.",
    ctaLabel: "Watch 26s Shell Walkthrough",
    ctaHref: "/platform/workbench",
  },
] as const;

export function WorkbenchHeroPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = storyScenes[activeIndex] ?? storyScenes[0];

  const stepScene = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + storyScenes.length) % storyScenes.length);
  };

  return (
    <div
      aria-label="SpineWorkspace visual architecture storyboard"
      className="relative overflow-hidden rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-[0_20px_60px_rgba(0,111,232,0.10)]"
    >
      <BorderBeam size={260} duration={14} colorFrom="var(--iw-primary)" colorTo="#38BDF8" />

      {/* Top Storyboard Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-3.5 py-2.5 sm:px-4">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Hero visual storyboard scenes">
          {storyScenes.map(({ id, step, label }, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--iw-primary)] ${
                  isActive
                    ? "bg-[var(--iw-primary)] text-white shadow-xs"
                    : "border border-[var(--iw-border-accent)] bg-white text-[var(--iw-text-primary)] hover:bg-[var(--iw-ice)]"
                }`}
              >
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-[var(--iw-ice)] text-[var(--iw-primary)]"
                  }`}
                >
                  {step}
                </span>
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden font-mono text-[11px] font-semibold text-[var(--iw-primary)] sm:inline">
            Story {current.step}/03
          </span>
          <button
            type="button"
            onClick={() => stepScene(-1)}
            aria-label="Previous storyboard scene"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--iw-border-accent)] bg-white text-[var(--iw-text-primary)] transition-colors hover:bg-[var(--iw-ice)] hover:text-[var(--iw-primary)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => stepScene(1)}
            aria-label="Next storyboard scene"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--iw-border-accent)] bg-white text-[var(--iw-text-primary)] transition-colors hover:bg-[var(--iw-ice)] hover:text-[var(--iw-primary)]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* Interactive Architectural Visual Story Canvas (No Screenshots) */}
      <div className="bg-gradient-to-b from-[var(--iw-ice)] via-[var(--iw-ice)] to-white p-4 sm:p-6">
        {/* Scene Header Pill */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--iw-border-accent)] bg-white px-3 py-1 text-[11px] font-semibold text-[var(--iw-primary)] shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[var(--iw-primary)]" />
            {current.badge}
          </span>
          <span className="font-mono text-[11px] font-medium text-[var(--iw-text-secondary)]">
            Interactive System Storyboard
          </span>
        </div>

        {/* SCENE 01: CONNECT CONTEXT (SPINE FABRIC VISUAL DIAGRAM) */}
        {current.id === "context" && (
          <div className="grid gap-3.5 sm:grid-cols-12">
            {/* Left Column: Connected Source Systems */}
            <div className="flex flex-col justify-between gap-2.5 sm:col-span-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                1. Permitted Sources
              </p>
              {[
                { icon: Users, name: "CRM & Accounts", meta: "Deals · Contacts · Stages" },
                { icon: Layers, name: "Service & Support", meta: "Tickets · SLA · Escalations" },
                { icon: FileText, name: "Contracts & Docs", meta: "MSA · Clauses · Renewals" },
                { icon: Database, name: "Finance & Billing", meta: "Invoices · ARR · Terms" },
              ].map(({ icon: Icon, name, meta }) => (
                <div
                  key={name}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--iw-border-accent)] bg-white p-2.5 shadow-2xs"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--iw-ice)] text-[var(--iw-primary)]">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--iw-text-primary)]">{name}</p>
                    <p className="truncate text-[10px] text-[var(--iw-text-muted)]">{meta}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Center/Right Column: Unified Entity Context Graph */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--iw-border-accent)] bg-white p-4 shadow-xs sm:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--iw-ice)] pb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                      2. Unified Entity Context · Spine Fabric
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-[var(--iw-text-primary)]">
                      Anchor Entity: Account in context
                    </h3>
                  </div>
                  <span className="rounded-full border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--iw-primary)]">
                    spine.account
                  </span>
                </div>

                {/* Connected Nodes */}
                <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-3">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--iw-primary)]">
                      <span>COMMERCIAL RECORD</span>
                      <span className="rounded bg-white px-1.5 py-0.5 font-mono">Negotiation</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[var(--iw-text-primary)]">Renewal agreement record</p>
                    <p className="mt-0.5 text-[11px] text-[var(--iw-text-secondary)]">
                      Linked to a contract clause &amp; an expansion record
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-3">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--iw-primary)]">
                      <span>OPERATIONAL SIGNAL</span>
                      <span className="rounded bg-white px-1.5 py-0.5 font-mono">tkt-501</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[var(--iw-text-primary)]">SSO Verification Follow-Up</p>
                    <p className="mt-0.5 text-[11px] text-[var(--iw-text-secondary)]">
                      Support queue context linked to account owner
                    </p>
                  </div>
                </div>
              </div>

              {/* Authority & Scope Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-ice)]/70 px-3 py-2 text-[11px] font-medium text-[var(--iw-text-primary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[var(--iw-primary)]" aria-hidden />
                  Source systems remain authoritative
                </span>
                <span className="font-mono text-[10px] font-semibold text-[var(--iw-primary)]">
                  Role-scoped access verified
                </span>
              </div>
            </div>
          </div>
        )}

        {/* SCENE 02: WORK IN SHARED VIEWS (DASHBOARDS + CANVAS BENTO PREVIEW) */}
        {current.id === "views" && (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {/* Peer 1: Editable Operational Dashboards */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--iw-border-accent)] bg-white p-4 shadow-xs">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--iw-ice)] px-2.5 py-1 text-[11px] font-bold text-[var(--iw-primary)]">
                    <LayoutDashboard className="h-3.5 w-3.5" aria-hidden />
                    Operational Dashboards
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[var(--iw-text-muted)]">
                    13 Domains
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-[var(--iw-text-primary)]">
                  Run daily queues, KPIs &amp; local drafts
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    ["Tracked", "Live Queue"],
                    ["Drafts", "Local Outbox"],
                    ["Filters", "By Status"],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-2">
                      <p className="text-[10px] text-[var(--iw-text-muted)]">{k}</p>
                      <p className="mt-0.5 text-xs font-bold text-[var(--iw-text-primary)]">{v}</p>
                    </div>
                  ))}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--iw-text-secondary)]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--iw-primary)]" aria-hidden />
                    Search, filter and inspect records in place
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--iw-primary)]" aria-hidden />
                    Create and edit scoped local drafts safely
                  </li>
                </ul>
              </div>
              <Link
                href="/platform/workbench"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--iw-primary)] hover:underline"
              >
                Open Dashboard Bento Grid <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>

            {/* Peer 2: Collaborative Canvas */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--iw-border-accent)] bg-white p-4 shadow-xs">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--iw-ice)] px-2.5 py-1 text-[11px] font-bold text-[var(--iw-primary)]">
                    <GitBranch className="h-3.5 w-3.5" aria-hidden />
                    Collaborative Canvas
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[var(--iw-text-muted)]">
                    10 UI Blocks
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-[var(--iw-text-primary)]">
                  Documents, database tables &amp; context graphs
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    ["Document", "Rich Context"],
                    ["Database", "Live Table"],
                    ["Graph", "Entity Links"],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-2">
                      <p className="text-[10px] text-[var(--iw-text-muted)]">{k}</p>
                      <p className="mt-0.5 text-xs font-bold text-[var(--iw-text-primary)]">{v}</p>
                    </div>
                  ))}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--iw-text-secondary)]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--iw-primary)]" aria-hidden />
                    Compose with reusable UI Library blocks
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--iw-primary)]" aria-hidden />
                    Same records as your operational dashboard
                  </li>
                </ul>
              </div>
              <Link
                href="/platform/workbench"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--iw-primary)] hover:underline"
              >
                Explore Canvas Views <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        )}

        {/* SCENE 03: GOVERNED AI TWIN & HOST CONTINUITY */}
        {current.id === "governance" && (
          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  step: "Step 1",
                  icon: Sparkles,
                  title: "Twin Prepares",
                  body: "Summarizes account signals, risks and agreement clauses into a reviewable draft.",
                },
                {
                  step: "Step 2",
                  icon: ShieldCheck,
                  title: "Human Approval Gate",
                  body: "Team reviews linked evidence and explicitly authorizes any external system change.",
                },
                {
                  step: "Step 3",
                  icon: Layers,
                  title: "Host Continuity",
                  body: "Carry context checkpoints across compatible AI hosts and the web shell.",
                },
              ].map(({ step, icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-xl border border-[var(--iw-border-accent)] bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[var(--iw-ice)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--iw-primary)]">
                      {step}
                    </span>
                    <Icon className="h-4 w-4 text-[var(--iw-primary)]" aria-hidden />
                  </div>
                  <h3 className="mt-2.5 text-xs font-bold text-[var(--iw-text-primary)]">{title}</h3>
                  <p className="mt-1 text-[11px] leading-5 text-[var(--iw-text-secondary)]">{body}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--iw-border-accent)] bg-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--iw-primary)] text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--iw-text-primary)]">
                    Portable context across AI hosts &amp; SpineWorkspace
                  </p>
                  <p className="text-[11px] text-[var(--iw-text-secondary)]">
                    Resume authorized work across compatible AI hosts and the web shell without moving private credentials.
                  </p>
                </div>
              </div>
              <Link
                href="/platform/spine-network"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--iw-ice)] px-3 py-1.5 text-xs font-semibold text-[var(--iw-primary)] hover:bg-[#D6ECFF]"
              >
                Explore Host Continuity <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Storyboard Narrative Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--iw-border-accent)] bg-white px-4 py-3 text-xs sm:px-5"
        aria-live="polite"
      >
        <p className="min-w-0 flex-1 text-[#355579]">
          <span className="mr-2 inline-block rounded bg-[var(--iw-ice)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--iw-primary)]">
            Scene {current.step}
          </span>
          <strong className="font-semibold text-[var(--iw-text-primary)]">{current.title}</strong>{" "}
          {current.detail}
        </p>
        <Link
          href={current.ctaHref}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-3 py-1.5 font-semibold text-[var(--iw-primary)] transition-colors hover:bg-[var(--iw-ice)]"
        >
          {current.ctaLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
