"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type BentoCellSize = "1x1" | "2x1" | "1x2" | "2x2";
export type BentoCardEmphasis = "featured" | "primary" | "secondary";
export type BentoLayoutPattern = "feature" | "symmetric" | "masonry";

const SIZE_SPANS: Record<BentoCellSize, string> = {
  "1x1": "col-span-1 row-span-1 min-h-[212px]",
  "2x1": "col-span-1 md:col-span-2 row-span-1 min-h-[212px]",
  "1x2": "col-span-1 md:col-span-1 lg:row-span-2 min-h-[212px] lg:min-h-[448px]",
  "2x2": "col-span-1 md:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[320px] lg:min-h-[448px]",
};

const EMPHASIS_STYLES: Record<BentoCardEmphasis, string> = {
  featured: "glass-surface-1 border-primary/25",
  primary: "glass-surface-1 border-border",
  secondary: "glass-surface-1",
};

const GRID_CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.03 },
  },
};

const CELL_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: [0.32, 0.72, 0, 1] as const },
  },
};

export function BentoGrid({
  pattern = "feature",
  className,
  children,
}: {
  pattern?: BentoLayoutPattern;
  className?: string;
  children: ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (pattern === "masonry") {
    return (
      <div className={cn("columns-1 gap-6 space-y-6 md:columns-2 lg:columns-3", className)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={GRID_CONTAINER_VARIANTS}
      data-bento-pattern={pattern}
      className={cn(
        "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(212px,auto)]",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function BentoCard({
  size = "1x1",
  emphasis,
  eyebrow,
  title,
  description,
  icon,
  visual,
  footer,
  masonryItem = false,
  onClick,
  className,
  children,
}: {
  size?: BentoCellSize;
  emphasis?: BentoCardEmphasis;
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  visual?: ReactNode;
  footer?: ReactNode;
  masonryItem?: boolean;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedEmphasis: BentoCardEmphasis =
    emphasis ?? (size === "2x2" ? "featured" : size === "2x1" ? "primary" : "secondary");

  return (
    <motion.article
      variants={prefersReducedMotion ? undefined : CELL_ITEM_VARIANTS}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      whileTap={prefersReducedMotion || !onClick ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
      onClick={onClick}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-foreground transition-[border-color,background-color] duration-200 ease-out hover:border-primary/25 hover:bg-primary/5",
        masonryItem ? "break-inside-avoid" : SIZE_SPANS[size],
        EMPHASIS_STYLES[resolvedEmphasis],
        onClick && "cursor-pointer",
        className
      )}
    >
      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          {icon ? (
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-primary/10 text-link">
              {icon}
            </div>
          ) : null}
          {eyebrow ? (
            <span className="text-right text-xs font-semibold text-muted-foreground">
              {eyebrow}
            </span>
          ) : null}
        </div>

        <div className="mt-1">
          <h3
            className={cn(
              "font-semibold tracking-tight text-foreground",
              size === "2x2" ? "text-2xl" : "text-lg"
            )}
          >
            {title}
          </h3>
          {description ? (
            <div className="glass-readable-well mt-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium leading-relaxed text-muted-foreground">
              {description}
            </div>
          ) : null}
        </div>
      </div>

      {visual ? <div className="relative z-10 mt-5">{visual}</div> : null}
      {children ? <div className="relative z-10 mt-5">{children}</div> : null}
      {footer ? (
        <div className="relative z-10 mt-5 border-t border-border pt-3.5 text-xs font-medium text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </motion.article>
  );
}
