"use client";

import { Children, cloneElement, Fragment, isValidElement, type ReactNode, type ReactElement } from "react";

export interface ActionMenuItem {
  id: string;
  label: string;
  capabilityId: string;
  description?: string;
  icon?: ReactNode;
}

export interface ActionMenuPanelProps {
  title: string;
  subtitle?: string;
  items: readonly ActionMenuItem[];
  selectedItemId?: string | null;
  onSelect: (item: ActionMenuItem) => void;
  onClose: () => void;
  renderItemContent?: (item: ActionMenuItem) => ReactNode;
  isOpen: boolean;
}

export function ActionMenuPanel({
  title,
  subtitle,
  items,
  selectedItemId,
  onSelect,
  onClose,
  renderItemContent,
  isOpen,
}: ActionMenuPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="rounded-xl border border-border bg-card/85 shadow-[0_1px_0_rgba(12,12,12,0.04)]">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-foreground">{title}</p>
          {subtitle ? (
            <p className="text-[11px] text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Close actions menu"
        >
          <span aria-hidden>×</span>
        </button>
      </div>

      <div className="px-4 pb-4">
        <div className="flex flex-wrap gap-2">
          {items.map((item) => {
            const active = selectedItemId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibution transition-colors ${
                  active
                    ? "border-border bg-secondary"
                    : "border-border/70 bg-background hover:bg-secondary"
                }`}
                style={{ fontWeight: 500 }}
              >
                {item.icon ? <span className="text-sm">{item.icon as ReactElement}</span> : null}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {selectedItemId && renderItemContent ? (
          <div className="mt-3">
            {items
              .filter((item) => item.id === selectedItemId)
              .map((item) => (
                <Fragment key={item.id}>{renderItemContent(item)}</Fragment>
              ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
