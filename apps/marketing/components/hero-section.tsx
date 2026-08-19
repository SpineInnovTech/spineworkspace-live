"use client";

import { useReducedMotion } from "framer-motion";
import { motion, useVariant } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { ArrowRight } from "lucide-react";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function HeroSection() {
  const mounted = useHasMounted();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      className={`relative flex min-h-[720px] w-full items-center overflow-hidden bg-gray-950 ${prefersReducedMotion ? "reduced-motion" : ""}`}
      style={{ background: "#05070A" }}
    >
      <div className="absolute inset-0 bg-grain" />

      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative hidden opacity-40 lg:block"
          style={{ width: "680px", height: "680px" }}
        >
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(27,167,132,0.06) 0%, transparent 50%)",
            }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.008)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.008)_1px,transparent_1px)] bg-[size:80px_80px] pointer-events-none [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_10%,transparent_100%)]" />
          <div
            className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(27,167,132,0.2), rgba(52,211,153,0.1))",
              border: "1px solid rgba(27,167,132,0.3)",
              boxShadow: "0 0 40px rgba(27,167,132,0.2), inset 0 0 20px rgba(27,167,132,0.1)",
            }}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path
                d="M14 3L14 25"
                stroke="rgba(52,211,153,0.8)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M7 8L14 3L21 8"
                stroke="rgba(52,211,153,0.8)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="14" r="3" fill="rgba(52,211,153,0.9)" />
              <path
                d="M5 14H9"
                stroke="rgba(52,211,153,0.5)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M19 14H23"
                stroke="rgba(52,211,153,0.5)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <SpineCore />

          {!prefersReducedMotion &&
            Array.from({ length: 8 }).map((_, i) => (
              <DataPulse key={i} fromAngle={i * 45} radius={160 + (i % 3) * 100} delay={i * 0.6} />
            ))}
        </div>
      </div>

      <motion.div
        className="absolute inset-0 z-20 flex items-center justify-center"
        transition={{ opacity: mounted ? 1 : 0, y: mounted ? 0 : 20 }}
        transition={{ duration: 1, delay: mounted ? 0.3 : 0, ease: [0.16, 1, 0.3, 1] }}
        style={{ pointerEvents: mounted ? "auto" : "none" }}
      >
        <div className="mx-auto w-full max-w-3xl px-6 py-24 text-center sm:py-28">
          <div className="inline-flex items-center justify-center rounded-full px-5 py-2 border border-white/008 bg-white/003 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[13px] font-medium tracking-wide text-white/60">
              {MARKETING_POSITIONING.category}
            </span>
          </div>

          <h1 className="text-[38px] sm:text-[60px] lg:text-[76px] font-semibold leading-[1.05] tracking-[-0.04em] text-white">
            {["Your", "connected", "workbench"].map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  type: "spring",
                  damping: 18,
                  stiffness: 60,
                  delay: 0.5 + i * 0.08,
                }}
                className="mr-[0.22em] inline-block"
              >
                {word}
              </motion.span>
            ))}
            <br className="hidden sm:block" />
            {["for", "people", "and", "AI"].map((word, i) => (
              <motion.span
                key={`h-${i}`}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  type: "spring",
                  damping: 18,
                  stiffness: 60,
                  delay: 0.74 + i * 0.08,
                }}
                className="mr-[0.22em] inline-block"
              >
                {word}
              </motion.span>
            ))}
            <br className="hidden sm:block" />
            {["that", "keeps", "you", "in", "control."].map((word, i) => (
              <motion.span
                key={`g-${i}`}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  type: "spring",
                  damping: 18,
                  stiffness: 60,
                  delay: 0.94 + i * 0.08,
                }}
                className="mr-[0.22em] inline-block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-300 text-glow-emerald"
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: mounted ? 1 : 0, y: mounted ? 0 : 16 }}
            transition={{ type: "spring", damping: 16, stiffness: 52, delay: mounted ? 1.2 : 0 }}
            className="mx-auto mt-8 max-w-2xl text-[17px] sm:text-[19px] font-medium leading-[1.6] tracking-[-0.01em] text-white/50"
          >
            {MARKETING_POSITIONING.summary}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: mounted ? 1 : 0, y: mounted ? 0 : 16 }}
            transition={{ type: "spring", damping: 16, stiffness: 52, delay: mounted ? 1.4 : 0 }}
            className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button
              size="lg"
              className="h-[52px] rounded-full px-8 text-[15px] font-semibold tracking-[-0.02em] shadow-[0_0_40px_rgba(52,211,153,0.2)] transition-shadow hover:shadow-[0_0_60px_rgba(52,211,153,0.35)]"
              style={{
                background: "var(--gradient-primary)",
                border: "2px solid rgba(52,211,153,0.2)",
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
              className="h-[52px] rounded-full border-white/10 bg-transparent px-8 text-[15px] font-semibold text-white/60 hover:border-white/25 hover:bg-white/[0.04] hover:text-white group"
              asChild
            >
              <Link href="#how">
                See How It Works
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent z-30 pointer-events-none" />
    </section>
  );
}

function SpineCore() {
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
      <motion.div
        className="relative flex items-center justify-center"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className="absolute w-[120px] h-[120px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(27,167,132,0.25) 0%, transparent 70%)",
            filter: "blur(30px)",
          }}
        />
        <div
          className="absolute w-[200px] h-[200px] rounded-full animate-pulse-glow"
          style={{
            background: "radial-gradient(circle, rgba(52,211,153,0.08) 0%, transparent 60%)",
          }}
        />
        <div
          className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, rgba(27,167,132,0.2), rgba(52,211,153,0.1))",
            border: "1px solid rgba(27,167,132,0.3)",
            boxShadow: "0 0 40px rgba(27,167,132,0.2), inset 0 0 20px rgba(27,167,132,0.1)",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path
              d="M14 3L14 25"
              stroke="rgba(52,211,153,0.8)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M7 8L14 3L21 8"
              stroke="rgba(52,211,153,0.8)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="14" cy="14" r="3" fill="rgba(52,211,153,0.9)" />
            <path
              d="M5 14H9"
              stroke="rgba(52,211,153,0.5)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M19 14H23"
              stroke="rgba(52,211,153,0.5)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

function DataPulse({
  fromAngle,
  radius,
  delay,
}: {
  fromAngle: number;
  radius: number;
  delay: number;
}) {
  const startX = Math.cos((fromAngle * Math.PI) / 180) * radius;
  const startY = Math.sin((fromAngle * Math.PI) / 180) * radius;

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full"
      style={{
        background: "rgb(52,211,153)",
        boxShadow: "0 0 8px rgba(52,211,153,0.6)",
      }}
      initial={{ x: startX, y: startY, opacity: 0, scale: 0 }}
      animate={{
        x: [startX, 0],
        y: [startY, 0],
        opacity: [0, 0.8, 0],
        scale: [0.5, 1, 0.3],
      }}
      transition={{
        duration: 2.5,
        delay,
        repeat: Infinity,
        repeatDelay: 3,
        ease: "easeInOut",
      }}
    />
  );
}
