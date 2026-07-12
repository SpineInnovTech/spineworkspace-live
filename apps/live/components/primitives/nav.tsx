"use client";

import type { ReactNode } from "react";
import { cn } from "@/components/ui/utils";

export interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  badge?: number | string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface NavSectionProps {
  label?: string;
  items: NavItem[];
  className?: string;
}

export function NavSection({ label, items, className }: NavSectionProps) {
  return (
    <nav className={cn("flex flex-col gap-0.5", className)} aria-label={label}>
      {label ? (
        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-[#8a8580]">
          {label}
        </div>
      ) : null}

      <div className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NavItemButton key={item.id} item={item} />
        ))}
      </div>
    </nav>
  );
}

function NavItemButton({ item }: { item: NavItem }) {
  const base =
    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors";
  const active =
    item.active && !item.disabled
      ? "bg-[#f4f0e8] text-[#0c0c0c] font-medium"
      : "text-[#5a5550] hover:bg-[#f4f0e8] hover:text-[#0c0c0c]";
  const disabled = item.disabled ? "opacity-50 cursor-not-allowed" : "";

  const content = (
    <>
      {item.icon ? <span className="shrink-0 text-[#8a8580]">{item.icon}</span> : null}
      <span className="truncate">{item.label}</span>
      {item.badge !== undefined ? (
        <span className="ml-auto inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-[#ebe5d8] px-1.5 text-[10px] font-semibold text-[#5a5550]">
          {item.badge}
        </span>
      ) : null}
    </>
  );

  if (item.href && !item.disabled) {
    return (
      <a
        href={item.href}
        className={cn(base, active, disabled)}
        aria-current={item.active ? "page" : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={item.onClick}
      disabled={item.disabled}
      className={cn(base, active, disabled)}
      aria-current={item.active ? "page" : undefined}
    >
      {content}
    </button>
  );
}
