"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "@/components/legacy-link";
import { ArrowRight, Play } from "lucide-react";

// Rotating inbox items to simulate live activity
const INBOX_ITEMS = [
  {
    title: "Acme Corp renewal — risk flagged by Twin",
    tag: "Approval",
    tagColor: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  },
  {
    title: "Q3 pipeline review prepared and ready",
    tag: "Ready",
    tagColor: "bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400",
  },
  {
    title: "Follow-up with Jordan scheduled",
    tag: "Done",
    tagColor: "bg-primary/10 text-primary border-primary/20",
  },
  {
    title: "SLA breach risk — Zendesk #40291",
    tag: "Urgent",
    tagColor: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  {
    title: "Sprint 14 shipped — 3 incidents resolved",
    tag: "Done",
    tagColor: "bg-primary/10 text-primary border-primary/20",
  },
  {
    title: "Offer letter drafted for Senior PM role",
    tag: "Review",
    tagColor: "bg-secondary text-secondary-foreground border-border",
  },
];

// Source app logos shown in the workbench preview header
const SOURCE_LOGOS = ["salesforce", "slack", "github", "hubspot", "zendesk", "stripe"];

function logoUrl(slug: string) {
  return `https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/${slug}/default.svg`;
}

export function Hero() {
  const [activeRow, setActiveRow] = useState(0);

  // Cycle through inbox rows every 2s to show "live" activity
  useEffect(() => {
    const t = setInterval(() => {
      setActiveRow((p) => (p + 1) % INBOX_ITEMS.length);
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const visibleItems = [
    INBOX_ITEMS[activeRow % INBOX_ITEMS.length],
    INBOX_ITEMS[(activeRow + 1) % INBOX_ITEMS.length],
    INBOX_ITEMS[(activeRow + 2) % INBOX_ITEMS.length],
  ];

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center bg-background overflow-hidden">
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, oklch(0.55 0.18 265 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, oklch(0.55 0.18 265 / 0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      {/* Radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-5xl mx-auto px-6 py-24 text-center space-y-10">
        {/* Eyebrow — fade in */}
        <p className="animate-fade-up stagger-1 inline-flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-widest">
          <span className="w-4 h-px bg-primary" />
          A self-organizing work environment
          <span className="w-4 h-px bg-primary" />
        </p>

        {/* Headline — fade up staggered */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="animate-fade-up stagger-2 text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] text-balance text-foreground">
            Your work arrives organized.
          </h1>
          <p className="animate-fade-up stagger-3 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed text-pretty">
            SpineWorkspace brings work from every connected application into one adaptive Workbench —
            so you can immediately see what changed, what matters, what is blocked, and what your AI
            Co-worker can handle next.
          </p>
        </div>

        {/* CTAs */}
        <div className="animate-fade-up stagger-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 h-12 transition-transform hover:scale-[1.02] active:scale-[0.98]"
            asChild
          >
            <Link href="/workspace">
              Activate Workspace
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground h-12 gap-2"
            asChild
          >
            <Link href="/workspace">
              <Play className="w-4 h-4" />
              See It in Action
            </Link>
          </Button>
        </div>

        {/* Supporting pills */}
        <div className="animate-fade-up stagger-5 flex flex-wrap items-center justify-center gap-3 pt-2">
          {["One connected ecosystem", "One adaptive Workbench", "One contextual Twin"].map(
            (item) => (
              <span
                key={item}
                className="text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground bg-muted/40"
              >
                {item}
              </span>
            )
          )}
        </div>

        {/* Workbench preview card — scale in + float */}
        <div className="animate-scale-in stagger-6 animate-float mt-12 rounded-xl border border-border bg-card shadow-xl overflow-hidden max-w-3xl mx-auto">
          {/* Window chrome */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-border" />
                <span className="w-3 h-3 rounded-full bg-border" />
                <span className="w-3 h-3 rounded-full bg-border" />
              </div>
              <span className="text-xs text-muted-foreground ml-2 font-mono">
                SpineWorkspace Workbench
              </span>
            </div>
            {/* Source app logos */}
            <div className="flex items-center gap-1.5">
              {SOURCE_LOGOS.map((slug) => (
                <img
                  key={slug}
                  src={logoUrl(slug)}
                  alt={slug}
                  width={16}
                  height={16}
                  className="h-4 w-4 object-contain opacity-50 grayscale"
                  loading="lazy"
                />
              ))}
              <span className="text-[10px] text-muted-foreground ml-1">+12 more</span>
            </div>
          </div>

          {/* KPI strip */}
          <div className="p-4 grid grid-cols-3 gap-4 border-b border-border">
            {[
              { label: "What changed", value: "14 updates", color: "text-primary" },
              {
                label: "Requires attention",
                value: "3 items",
                color: "text-amber-500 dark:text-amber-400",
              },
              {
                label: "Co-worker handling",
                value: "7 tasks",
                color: "text-green-500 dark:text-green-400",
              },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1 text-left">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className={`text-lg font-semibold ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Live rotating inbox rows */}
          <div className="p-4 space-y-2">
            {visibleItems.map((item, i) => (
              <div
                key={`${item.title}-${i}`}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border transition duration-500"
                style={{
                  opacity: i === 0 ? 1 : i === 1 ? 0.85 : 0.55,
                  transform: `translateY(${i * 1}px)`,
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Live pulse dot on newest */}
                  {i === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-dot flex-shrink-0" />
                  )}
                  <span className="text-sm text-foreground truncate">{item.title}</span>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ml-3 ${item.tagColor}`}
                >
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
