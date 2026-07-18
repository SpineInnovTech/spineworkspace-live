"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  StickyScrollReveal,
  StickyScrollFallback,
  type StickyScrollStep,
} from "@/components/ui/sticky-scroll-reveal";
import { OrbitingCircles } from "@/components/ui/orbiting-circles";
import { AnimatedList } from "@/components/ui/animated-list";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import Image from "next/image";
import React, { useRef } from "react";

/* ── Visuals for each step ─────────────────────────────── */

const CONNECT_LEFT_TOOLS = [
  { src: "/logos/salesforce.svg", alt: "Salesforce" },
  { src: "/logos/hubspot.svg", alt: "HubSpot" },
  { src: "/logos/zendesk.svg", alt: "Zendesk" },
  { src: "/logos/stripe.svg", alt: "Stripe" },
];
const CONNECT_RIGHT_TOOLS = [
  { src: "/logos/slack.svg", alt: "Slack" },
  { src: "/logos/gmail.svg", alt: "Gmail" },
  { src: "/logos/jira.svg", alt: "Jira" },
  { src: "/logos/notion.svg", alt: "Notion" },
];

function ToolNode({
  nodeRef,
  tool,
}: {
  nodeRef: React.RefObject<HTMLDivElement>;
  tool: { src: string; alt: string };
}) {
  return (
    <div
      ref={nodeRef}
      className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/50 bg-white shadow-sm"
    >
      <Image src={tool.src} alt={tool.alt} width={22} height={22} />
    </div>
  );
}

function ToolBeam({
  containerRef,
  nodeRef,
  centerRef,
  curvature,
  reverse,
}: {
  containerRef: React.RefObject<HTMLDivElement>;
  nodeRef: React.RefObject<HTMLDivElement>;
  centerRef: React.RefObject<HTMLDivElement>;
  curvature: number;
  reverse?: boolean;
}) {
  return (
    <AnimatedBeam
      containerRef={containerRef}
      fromRef={nodeRef}
      toRef={centerRef}
      curvature={curvature}
      reverse={reverse}
    />
  );
}

function ConnectVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const leftRef0 = useRef<HTMLDivElement>(null);
  const leftRef1 = useRef<HTMLDivElement>(null);
  const leftRef2 = useRef<HTMLDivElement>(null);
  const leftRef3 = useRef<HTMLDivElement>(null);
  const rightRef0 = useRef<HTMLDivElement>(null);
  const rightRef1 = useRef<HTMLDivElement>(null);
  const rightRef2 = useRef<HTMLDivElement>(null);
  const rightRef3 = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex h-[340px] w-full max-w-[440px] items-center justify-between px-4"
    >
      {/* Left column */}
      <div className="flex flex-col gap-6">
        <ToolNode nodeRef={leftRef0} tool={CONNECT_LEFT_TOOLS[0]} />
        <ToolNode nodeRef={leftRef1} tool={CONNECT_LEFT_TOOLS[1]} />
        <ToolNode nodeRef={leftRef2} tool={CONNECT_LEFT_TOOLS[2]} />
        <ToolNode nodeRef={leftRef3} tool={CONNECT_LEFT_TOOLS[3]} />
      </div>

      {/* Center — The Spine */}
      <div ref={centerRef} className="flex flex-col items-center gap-1.5">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl text-white"
          style={{ background: "var(--gradient-primary)" }}
        >
          <Image
            src="/icon.svg"
            alt="IntegrateWise"
            width={28}
            height={28}
            className="brightness-0 invert"
          />
        </div>
        <span className="text-[11px] font-semibold text-muted-foreground">
          IntegrateWise
        </span>
      </div>

      {/* Right column */}
      <div className="flex flex-col gap-6">
        <ToolNode nodeRef={rightRef0} tool={CONNECT_RIGHT_TOOLS[0]} />
        <ToolNode nodeRef={rightRef1} tool={CONNECT_RIGHT_TOOLS[1]} />
        <ToolNode nodeRef={rightRef2} tool={CONNECT_RIGHT_TOOLS[2]} />
        <ToolNode nodeRef={rightRef3} tool={CONNECT_RIGHT_TOOLS[3]} />
      </div>

      {/* Animated beams */}
      <ToolBeam containerRef={containerRef} nodeRef={leftRef0} centerRef={centerRef} curvature={20} />
      <ToolBeam containerRef={containerRef} nodeRef={leftRef1} centerRef={centerRef} curvature={-20} />
      <ToolBeam containerRef={containerRef} nodeRef={leftRef2} centerRef={centerRef} curvature={20} />
      <ToolBeam containerRef={containerRef} nodeRef={leftRef3} centerRef={centerRef} curvature={-20} />
      <ToolBeam containerRef={containerRef} nodeRef={rightRef0} centerRef={centerRef} curvature={-20} reverse />
      <ToolBeam containerRef={containerRef} nodeRef={rightRef1} centerRef={centerRef} curvature={20} reverse />
      <ToolBeam containerRef={containerRef} nodeRef={rightRef2} centerRef={centerRef} curvature={-20} reverse />
      <ToolBeam containerRef={containerRef} nodeRef={rightRef3} centerRef={centerRef} curvature={20} reverse />
    </div>
  );
}

function NormalizeVisual() {
  const icons = [
    { src: "/logos/salesforce.svg", alt: "Salesforce" },
    { src: "/logos/slack.svg", alt: "Slack" },
    { src: "/logos/stripe.svg", alt: "Stripe" },
    { src: "/logos/jira.svg", alt: "Jira" },
    { src: "/logos/gmail.svg", alt: "Gmail" },
    { src: "/logos/zendesk.svg", alt: "Zendesk" },
    { src: "/logos/notion.svg", alt: "Notion" },
    { src: "/logos/hubspot.svg", alt: "HubSpot" },
  ];

  return (
    <div className="relative flex h-[340px] w-full max-w-[380px] items-center justify-center">
      <div className="z-10 flex flex-col items-center gap-1.5">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl text-white"
          style={{ background: "var(--gradient-primary)" }}
        >
          <Image
            src="/icon.svg"
            alt="IntegrateWise"
            width={32}
            height={32}
            className="brightness-0 invert"
          />
        </div>
        <span className="text-[11px] font-semibold text-muted-foreground">
          Cleaning data
        </span>
      </div>
      <OrbitingCircles radius={130} duration={25} iconSize={36} path>
        {icons.map((icon) => (
          <div
            key={icon.alt}
            className="flex h-[36px] w-[36px] items-center justify-center rounded-full border border-border/50 bg-white shadow-sm"
          >
            <Image src={icon.src} alt={icon.alt} width={20} height={20} />
          </div>
        ))}
      </OrbitingCircles>
    </div>
  );
}

function Entity360Visual() {
  return (
    <div className="w-full max-w-[380px]">
      <div
        className="rounded-[20px] border border-border/50 bg-white p-6"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{ background: "var(--gradient-primary-icon)" }}
          >
            <span className="text-[14px] font-bold text-white">A</span>
          </div>
          <div>
            <div className="text-[15px] font-semibold tracking-[-0.02em]">
              Acme Corp
            </div>
            <div className="text-[12px] font-medium text-muted-foreground">
              Enterprise Account
            </div>
          </div>
          <div className="ml-auto rounded-full bg-emerald-50 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-600">
            Healthy
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { label: "Health", value: "92", color: "text-emerald-600" },
            { label: "NPS", value: "74", color: "text-primary" },
            { label: "Tickets", value: "3", color: "text-amber-600" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-muted p-3 text-center">
              <div
                className={`text-[22px] font-semibold tracking-[-0.03em] ${s.color}`}
              >
                {s.value}
              </div>
              <div className="text-[11px] font-medium text-muted-foreground">
                {s.label}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {[
            {
              system: "Salesforce",
              event: "Renewal in 45 days",
              time: "2h ago",
            },
            { system: "Zendesk", event: "P1 ticket opened", time: "4h ago" },
            { system: "Stripe", event: "Invoice paid ($24K)", time: "1d ago" },
            {
              system: "Slack",
              event: "Champion mentioned competitor",
              time: "2d ago",
            },
          ].map((e) => (
            <div
              key={e.event}
              className="flex items-center gap-2 rounded-lg border border-border/30 px-3 py-2"
            >
              <div
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--gradient-primary-icon)" }}
              />
              <div className="flex-1">
                <span className="text-[12px] font-semibold">{e.system}</span>
                <span className="text-[12px] text-muted-foreground">
                  {" "}
                  — {e.event}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {e.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const approvalItems = [
  {
    title: "Draft renewal email for Acme Corp",
    status: "Awaiting approval",
    type: "action",
  },
  {
    title: "Escalate P1 ticket to VP Support",
    status: "Awaiting approval",
    type: "alert",
  },
  {
    title: "Update health score: 92 → 87",
    status: "Auto-approved",
    type: "update",
  },
  {
    title: "Schedule QBR with champion",
    status: "Awaiting approval",
    type: "action",
  },
  {
    title: "Flag competitor mention in #acme",
    status: "Auto-logged",
    type: "signal",
  },
  {
    title: "Generate weekly portfolio report",
    status: "Awaiting approval",
    type: "action",
  },
];

function ApprovalItem({
  title,
  status,
  type,
}: {
  title: string;
  status: string;
  type: string;
}) {
  return (
    <div
      className="flex items-start gap-3 rounded-xl border border-border/50 bg-white px-4 py-3"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white"
        style={{
          background:
            type === "alert"
              ? "linear-gradient(135deg, #f59e0b, #ef4444)"
              : type === "signal"
                ? "linear-gradient(135deg, #8b5cf6, #6366f1)"
                : "var(--gradient-primary-icon)",
        }}
      >
        {type === "action"
          ? "AI"
          : type === "alert"
            ? "!!"
            : type === "signal"
              ? "S"
              : "U"}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-semibold tracking-[-0.02em]">
          {title}
        </div>
        <div className="text-[11px] font-medium text-muted-foreground">
          {status}
        </div>
      </div>
    </div>
  );
}

function GovernVisual() {
  return (
    <div className="w-full max-w-[380px]">
      <AnimatedList delay={1800} className="max-h-[340px]">
        {approvalItems.map((item, i) => (
          <ApprovalItem key={i} {...item} />
        ))}
      </AnimatedList>
    </div>
  );
}

/* ── Step data ─────────────────────────────────────────── */

const steps: StickyScrollStep[] = [
  {
    label: "Step 01 — Connect",
    title: "Plug in your apps",
    description:
      "CRM, billing, support, project management, docs, email, and chat all flow into the Spine and show up in one workspace. No data migration. No engineering team needed.",
    visual: <ConnectVisual />,
  },
  {
    label: "Step 02 — The Spine",
    title: "The Spine keeps truth aligned",
    description:
      "The Spine turns scattered records into one consistent operational picture for each account, project, invoice, or ticket. Duplicates merge. Conflicts resolve. One truth per entity.",
    visual: <NormalizeVisual />,
  },
  {
    label: "Step 03 — AI in context",
    title: "AI thinks in context",
    description:
      "AI scans the connected picture through the Spine, finds risks and opportunities, and prepares recommendations with evidence. Truth + Context + Session Summaries = Entity 360.",
    visual: <Entity360Visual />,
  },
  {
    label: "Step 04 — You approve",
    title: "You approve what happens",
    description:
      "Suggested actions appear in the Workspace for review. Nothing updates until you approve. Approved actions write back and enter the Spine's memory.",
    visual: <GovernVisual />,
  },
];

const sectionHeading = (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
    className="mx-auto max-w-2xl text-center"
  >
    <h2 className="text-[36px] font-semibold leading-[1.15] tracking-[-0.04em] text-white sm:text-[44px]">
      How it{" "}
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-300">actually works</span>
    </h2>
    <p className="mt-4 text-[16px] font-medium leading-[1.6] text-white/50">
      Four steps. One workspace. You stay in control.
    </p>
  </motion.div>
);

/* ── Exported section ──────────────────────────────────── */

export function HowItWorksSection() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isMobile) {
    return (
      <StickyScrollFallback
        id="how-it-works"
        steps={steps}
        heading={sectionHeading}
        className="bg-dark-section"
      />
    );
  }

  return (
    <StickyScrollReveal
      id="how-it-works"
      steps={steps}
      heading={sectionHeading}
      className="bg-dark-section"
    />
  );
}
