"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";

import { cn } from "@/lib/utils";

export interface MagicCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "article" | "div";
  gradientSize?: number;
  gradientColor?: string;
  gradientOpacity?: number;
  gradientFrom?: string;
  gradientTo?: string;
  innerClassName?: string;
}

/** Pointer-aware card glow adapted to the local SpineWorkspace token system. */
export function MagicCard({
  as: Component = "article",
  children,
  className,
  innerClassName,
  gradientSize = 280,
  gradientColor = "rgba(1, 118, 211, 0.12)",
  gradientOpacity = 1,
  gradientFrom = "rgba(1, 118, 211, 0.10)",
  gradientTo = "rgba(235, 67, 121, 0.045)",
  style,
  ...props
}: MagicCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(-gradientSize);
  const mouseY = useMotionValue(-gradientSize);

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      const node = cardRef.current;
      if (!node) return;
      const { left, top } = node.getBoundingClientRect();
      mouseX.set(event.clientX - left);
      mouseY.set(event.clientY - top);
    },
    [mouseX, mouseY],
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(-gradientSize);
    mouseY.set(-gradientSize);
  }, [gradientSize, mouseX, mouseY]);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    node.addEventListener("mousemove", handleMouseMove);
    node.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      node.removeEventListener("mousemove", handleMouseMove);
      node.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [handleMouseLeave, handleMouseMove]);

  return (
    <Component
      ref={cardRef as React.RefObject<HTMLDivElement>}
      className={cn("ws-magic-card", className)}
      {...props}
      style={
        {
          ...style,
          "--ws-magic-opacity": gradientOpacity,
        } as React.CSSProperties
      }
    >
      <div className={cn("ws-magic-card-inner", innerClassName)}>{children}</div>
      <motion.div
        aria-hidden="true"
        className="ws-magic-card-glow"
        style={{
          background: useMotionTemplate`
            radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientColor}, transparent 72%)
          `,
        }}
      />
      <motion.div
        aria-hidden="true"
        className="ws-magic-card-glow ws-magic-card-glow-secondary"
        style={{
          background: useMotionTemplate`
            radial-gradient(${gradientSize * 0.78}px circle at ${mouseX}px ${mouseY}px, ${gradientFrom}, ${gradientTo}, transparent 76%)
          `,
        }}
      />
    </Component>
  );
}
