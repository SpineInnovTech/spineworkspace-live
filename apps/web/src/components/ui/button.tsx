"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "icon";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "focus-visible:ring-[var(--iw-primary-500)]",
          "disabled:pointer-events-none disabled:opacity-50",
          variant === "default" &&
            "bg-[var(--iw-primary-500)] text-white hover:bg-[var(--iw-primary-600)]",
          variant === "outline" &&
            "border border-[var(--iw-gray-200)] bg-white text-[var(--iw-gray-800)] hover:bg-[var(--iw-gray-50)]",
          variant === "ghost" && "text-[var(--iw-gray-700)] hover:bg-[var(--iw-gray-100)]",
          variant === "destructive" && "bg-[var(--iw-danger-500)] text-white hover:bg-[#DC2626]",
          size === "default" && "h-9 px-4 py-2",
          size === "sm" && "h-7 px-3 text-xs",
          size === "icon" && "h-9 w-9",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
