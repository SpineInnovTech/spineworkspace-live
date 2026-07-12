"use client";

import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium transition-colors",
        variant === "default" && "bg-[var(--iw-primary-500)] text-white",
        variant === "secondary" && "bg-[var(--iw-gray-100)] text-[var(--iw-gray-700)]",
        variant === "destructive" && "bg-[var(--iw-danger-500)] text-white",
        variant === "outline" && "border border-[var(--iw-gray-200)] text-[var(--iw-gray-700)]",
        className
      )}
      {...props}
    />
  );
}
