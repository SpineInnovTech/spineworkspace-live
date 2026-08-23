"use client";

import { forwardRef, InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        className={cn(
          "flex h-9 w-full rounded-md border border-[var(--iw-gray-300)] bg-transparent px-3 py-1",
          "text-sm shadow-sm transition-colors",
          "placeholder:text-[var(--iw-gray-400)]",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--iw-primary-500)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
