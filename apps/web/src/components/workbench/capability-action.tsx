"use client";

/**
 * Navigation and action controls.
 *
 * An earlier revision of this file took a rich `Capability` with a five-state
 * decision. Discovery does not send one — `platform-discovery.ts` returns
 * `{ id, title, access }` and reports under `errors.capabilities` that nothing
 * resolved them. Building a decision UI on top of that would have been the
 * browser inventing an authority it does not have.
 *
 * What the Gateway *does* decide is navigation: `visibility` plus
 * `reasonDisabled`. So that is what these controls render. When a real
 * capability resolver lands behind discovery, extend `Capability` in
 * `contract.ts` first and these follow.
 */

import type { ReactNode } from "react";
import type { NavigationItem } from "@/lib/workbench/contract";
import { isNavigable } from "@/lib/workbench/contract";

export interface NavItemButtonProps {
  item: NavigationItem;
  active?: boolean;
  onSelect?: (item: NavigationItem) => void;
}

export function NavItemButton({ item, active, onSelect }: NavItemButtonProps) {
  const navigable = isNavigable(item);

  return (
    <button
      type="button"
      disabled={!navigable}
      aria-disabled={!navigable}
      aria-current={active ? "page" : undefined}
      // The reason travels with the control so assistive tech and the tooltip
      // give the same explanation. A disabled control with no stated reason is
      // indistinguishable from a bug.
      title={item.reasonDisabled}
      onClick={() => navigable && onSelect?.(item)}
      className={[
        "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
        !navigable
          ? "cursor-not-allowed text-slate-300"
          : active
            ? "bg-slate-100 font-medium text-slate-900"
            : "text-slate-700 hover:bg-slate-50",
      ].join(" ")}
    >
      <span className="truncate">{item.label}</span>
      {item.badge && item.badge.value > 0 && (
        <span
          className={[
            "shrink-0 rounded-full px-1.5 py-0.5 text-xs font-medium",
            item.badge.severity === "critical"
              ? "bg-red-100 text-red-700"
              : item.badge.severity === "warning"
                ? "bg-amber-100 text-amber-800"
                : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          {item.badge.value}
        </span>
      )}
    </button>
  );
}

/**
 * A control for one of the four canonical verbs.
 *
 * `gated` renders the approval requirement *before* the click. Discovering a
 * gate only after committing to an action is what makes governance feel like an
 * obstacle rather than a guarantee.
 */
export interface CanonicalControlButtonProps {
  label: CanonicalControl;
  onInvoke: () => void;
  disabled?: boolean;
  disabledReason?: string;
  gated?: boolean;
  icon?: ReactNode;
}

export function CanonicalControlButton({
  label,
  onInvoke,
  disabled,
  disabledReason,
  gated,
  icon,
}: CanonicalControlButtonProps) {
  return (
    <div className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={disabled}
        aria-disabled={disabled}
        title={disabledReason}
        onClick={() => !disabled && onInvoke()}
        className={[
          "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
          disabled
            ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400"
            : gated
              ? "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 focus-visible:outline-slate-900"
              : "bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline-slate-900",
        ].join(" ")}
      >
        {icon}
        <span>{label}</span>
        {gated && !disabled && (
          <span className="rounded bg-black/5 px-1.5 py-0.5 text-xs font-normal">
            Needs approval
          </span>
        )}
      </button>
      {disabled && disabledReason && (
        <p className="max-w-xs text-xs text-slate-500">{disabledReason}</p>
      )}
    </div>
  );
}

/**
 * The only verbs the product exposes for Twin and Spine interaction
 * (CLAUDE.md product rules). Twin is reached through these contextually — it is
 * a capability of the Workbench, not a panel and not a nav destination.
 */
export const CANONICAL_CONTROLS = {
  storeInSpine: "Store in Spine",
  askTwin: "Ask your Twin",
  assignTwin: "Assign your Twin",
  approveAction: "Approve Twin's Action",
} as const;

export type CanonicalControl =
  (typeof CANONICAL_CONTROLS)[keyof typeof CANONICAL_CONTROLS];
