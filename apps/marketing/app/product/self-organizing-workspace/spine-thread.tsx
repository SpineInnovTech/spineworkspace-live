"use client";

import { useTransform, useScroll, useReducedMotion, motion, type MotionValue } from "framer-motion";

const MARKERS = [10, 28, 46, 64, 78, 90];

export function SpineThread({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 hidden md:block"
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
      >
        <motion.path
          d="M 50 0 C 50 8, 26 16, 26 26 S 74 36, 74 48 S 26 58, 26 70 S 74 80, 74 90 S 54 95, 50 100"
          stroke="rgba(52,211,153,0.14)"
          strokeWidth="0.35"
          strokeLinecap="round"
          pathLength={shouldReduceMotion ? 1 : pathLength}
          initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
          fill="none"
        />
      </svg>

      {MARKERS.map((y) => (
        <Marker
          key={y}
          y={y}
          progress={scrollYProgress}
          reduced={shouldReduceMotion ?? false}
        />
      ))}
    </div>
  );
}

function Marker({
  y,
  progress,
  reduced,
}: {
  y: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const normalized = y / 100;
  const opacity = useTransform(
    progress,
    [Math.max(0, normalized - 0.08), normalized + 0.04],
    [0, 1]
  );

  return (
    <motion.div
      className="absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full border border-emerald-400/40 bg-emerald-400/70 shadow-[0_0_12px_rgba(52,211,153,0.35)]"
      style={{ top: `${y}%`, opacity: reduced ? 1 : opacity }}
    />
  );
}
