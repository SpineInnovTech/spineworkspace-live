"use client";

import { useRef } from "react";
import { FileText, MessageSquare, Network, ShieldCheck, Sparkles } from "lucide-react";
import { AnimatedBeam } from "@/components/ui/animated-beam";

/** Architecture illustration, never a claim of active connections. */
export function ContextVisual() {
  const container = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLDivElement>(null);
  const support = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const twin = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={container}
      className="relative mx-auto flex h-48 w-full max-w-lg items-center justify-between px-5 sm:px-9"
      aria-label="How records connect to shared context and Twin"
    >
      <div className="flex flex-col gap-7">
        <div
          ref={source}
          className="relative z-10 flex size-12 items-center justify-center rounded-2xl border border-[var(--iw-border)] bg-white text-[#7189a3] shadow-sm"
        >
          <FileText size={21} aria-hidden />
          <span className="sr-only">Records</span>
        </div>
        <div
          ref={support}
          className="relative z-10 flex size-12 items-center justify-center rounded-2xl border border-[var(--iw-border)] bg-white text-[#7189a3] shadow-sm"
        >
          <MessageSquare size={21} aria-hidden />
          <span className="sr-only">Conversations</span>
        </div>
      </div>
      <div
        ref={core}
        className="relative z-10 flex size-20 items-center justify-center rounded-[23px] border border-[#d4e2f8] bg-white text-[var(--iw-primary)] shadow-[0_0_0_8px_#f0f5ff,0_8px_30px_#006fe810]"
      >
        <Network size={31} aria-hidden />
        <span className="sr-only">Shared context</span>
      </div>
      <div
        ref={twin}
        className="relative z-10 flex size-14 items-center justify-center rounded-2xl border border-[var(--iw-border)] bg-white text-[#7e75cd] shadow-sm"
      >
        <Sparkles size={24} aria-hidden />
        <span className="sr-only">Twin</span>
      </div>
      <AnimatedBeam
        containerRef={container}
        fromRef={source}
        toRef={core}
        curvature={-18}
        gradientStartColor="#8bbaff"
        gradientStopColor="var(--iw-primary)"
      />
      <AnimatedBeam
        containerRef={container}
        fromRef={support}
        toRef={core}
        curvature={18}
        gradientStartColor="#8bbaff"
        gradientStopColor="var(--iw-primary)"
      />
      <AnimatedBeam
        containerRef={container}
        fromRef={core}
        toRef={twin}
        gradientStartColor="var(--iw-primary)"
        gradientStopColor="#b2a4e6"
      />
    </div>
  );
}

export function ReviewVisual() {
  return (
    <div
      className="mx-auto flex h-48 max-w-sm items-center justify-center gap-5 px-4"
      aria-label="Twin prepares, you review"
    >
      <div className="flex flex-col items-center gap-3 text-xs font-medium text-[var(--iw-text-muted)]">
        <span className="flex size-16 items-center justify-center rounded-2xl border border-[var(--iw-border)] bg-white text-[var(--iw-primary)]">
          <Sparkles size={26} aria-hidden />
        </span>
        Twin prepares
      </div>
      <span className="h-px w-10 bg-[#bfd5f3]" aria-hidden />
      <div className="flex flex-col items-center gap-3 text-xs font-medium text-[var(--iw-text-muted)]">
        <span className="flex size-16 items-center justify-center rounded-2xl border border-[var(--iw-border)] bg-white text-[var(--iw-primary)]">
          <ShieldCheck size={26} aria-hidden />
        </span>
        You review
      </div>
    </div>
  );
}
