import {
  ArrowDown,
  BrainCircuit,
  Database,
  FileText,
  Layers3,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";

import { GlassPanel } from "@/components/glass/liquid-glass";

export function ContextDiagram() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-lg select-none"
      role="img"
      aria-label="Conceptual architecture: your existing tools connect to shared business context, used by people and Twin under human approval."
    >
      <div aria-hidden="true" className="absolute inset-8 rounded-full border border-primary/15" />
      <div aria-hidden="true" className="absolute inset-18 rounded-full border border-border" />
      <svg
        viewBox="0 0 560 560"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-primary"
      >
        <path
          d="M92 138H150C192 138 180 280 230 280M92 280H230M92 422H150C192 422 180 280 230 280"
          className="stroke-primary/45"
        />
        <path
          d="M330 280C384 280 348 176 410 176H456M330 280C384 280 348 340 410 340H456M280 330V454"
          className="stroke-primary/60"
        />
        <path
          d="M92 146H148C183 146 171 288 230 288M330 288C391 288 355 184 410 184H456"
          className="stroke-spine/25"
        />
        <circle cx="168" cy="173" r="3" fill="currentColor" />
        <circle cx="172" cy="392" r="3" fill="currentColor" />
        <circle cx="368" cy="214" r="3" fill="currentColor" />
        <circle cx="280" cy="402" r="3" fill="currentColor" />
      </svg>

      <p className="absolute top-6 left-2 font-mono text-xs font-semibold text-muted-foreground">
        YOUR TOOLS
      </p>
      {[
        { Icon: Database, label: "CRM & records", position: "top-[18%]" },
        { Icon: Mail, label: "Email & calendar", position: "top-1/2 -translate-y-1/2" },
        { Icon: FileText, label: "Docs & knowledge", position: "bottom-[18%]" },
      ].map(({ Icon, label, position }) => (
        <GlassPanel
          key={label}
          className={`glass-readable-well absolute left-0 flex w-28 items-center gap-2 rounded-xl p-2.5 sm:w-38 sm:gap-3 sm:p-3.5 ${position}`}
        >
          <Icon className="size-4 shrink-0 text-link sm:size-5" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-tight text-foreground sm:text-xs">
            {label}
          </span>
        </GlassPanel>
      ))}

      <GlassPanel
        surface={2}
        className="glass-readable-well absolute top-1/2 left-1/2 flex aspect-square w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-2.5 rounded-3xl p-3 sm:w-42 sm:gap-3.5"
      >
        <div className="flex size-11 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 sm:size-13">
          <Layers3 className="size-6 text-link sm:size-7" aria-hidden="true" />
        </div>
        <div className="text-center">
          <p className="text-xs font-semibold tracking-tight text-foreground sm:text-sm">
            Business Context
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
            One shared spine
          </p>
        </div>
      </GlassPanel>

      <p className="absolute top-6 right-2 font-mono text-xs font-semibold text-muted-foreground">
        PEOPLE + AI
      </p>
      <GlassPanel className="glass-readable-well absolute top-[22%] right-0 w-28 rounded-2xl p-2.5 sm:w-38 sm:p-3.5">
        <Users className="size-4 text-link sm:size-5" aria-hidden="true" />
        <p className="mt-2 text-xs font-semibold text-foreground sm:text-sm">Human Workbench</p>
        <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
          Your work, in context
        </p>
      </GlassPanel>
      <GlassPanel className="glass-readable-well absolute right-0 bottom-[22%] w-28 rounded-2xl p-2.5 sm:w-38 sm:p-3.5">
        <BrainCircuit className="size-4 text-link sm:size-5" aria-hidden="true" />
        <p className="mt-2 text-xs font-semibold text-foreground sm:text-sm">Your Twin</p>
        <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">AI, on your terms</p>
      </GlassPanel>
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <div className="flex flex-col items-center gap-2">
          <ArrowDown className="size-4 text-link" aria-hidden="true" />
          <GlassPanel className="glass-readable-well flex items-center gap-2.5 rounded-full px-4 py-2">
            <ShieldCheck className="size-4 text-link" aria-hidden="true" />
            <span className="text-xs font-semibold text-foreground">People stay in control</span>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
