"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden" style={{ backgroundColor: "rgb(8, 7, 14)" }}>
      <div className="mx-auto max-w-[1100px] px-6 py-[100px] md:px-16">
        <div
          className="pointer-events-none absolute inset-0 rounded-[50px]"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, rgba(27,167,132,0.08) 0%, transparent 100%)",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          className="relative mx-auto max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 border border-emerald-400/20 bg-emerald-400/5 text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
            The First Workspace Is Yours
          </div>
          <h2 className="text-[40px] font-semibold tracking-[-0.05em] leading-[1.15] text-white sm:text-[48px] lg:text-[52px]">
            Give every role{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-300">
              a clearer place to work.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[16px] font-medium leading-[1.6] text-white/50">
            Start with Spine Workspace. Bring the systems you already trust, then let the workspace
            organize the work around each role.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="h-[48px] rounded-full px-8 text-[15px] font-semibold tracking-[-0.02em] shadow-[0_0_30px_rgba(52,211,153,0.25)]"
              style={{
                background: "var(--gradient-primary)",
                border: "2px solid rgba(248,248,250,0.12)",
              }}
              asChild
            >
              <Link href={MARKETING_POSITIONING.access.href}>
                {MARKETING_POSITIONING.access.label}
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-[48px] rounded-full border-white/10 bg-white/[0.02] px-8 text-[15px] font-semibold text-white/70 hover:border-white/20 hover:text-white"
              asChild
            >
              <Link href="/demo">See Guided Demo</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
