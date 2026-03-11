/**
 * Analytics Accessibility Layer — Phase 2
 *
 * WCAG 2.1 AA compliance wrappers for analytics dashboards and AI interfaces.
 * Provides: 44px touch targets, ARIA labels, live regions for real-time updates,
 * keyboard navigation for filters, reduced-motion support.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  WCAG_COLORS,
  FOCUS_RING,
  AccessibleHeading,
  AccessibleIconButton,
  StatusAnnouncer,
} from '../ui/accessibility-utils';

// Re-export for convenience
export { WCAG_COLORS, FOCUS_RING, AccessibleHeading, AccessibleIconButton, StatusAnnouncer };

// ---------------------------------------------------------------------------
// Hook: useReducedMotion
// ---------------------------------------------------------------------------
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

// ---------------------------------------------------------------------------
// Analytics Dashboard Wrapper — live region + skip link + responsive
// ---------------------------------------------------------------------------
interface AnalyticsDashboardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  lastUpdated?: string;
}

export function AnalyticsDashboard({
  title,
  children,
  className = '',
  lastUpdated,
}: AnalyticsDashboardProps) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (lastUpdated) {
      setAnnouncement(`Dashboard updated at ${new Date(lastUpdated).toLocaleTimeString()}`);
    }
  }, [lastUpdated]);

  return (
    <section
      role="region"
      aria-label={title}
      className={`w-full ${className}`}
    >
      <a
        href="#analytics-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 z-50 bg-slate-900 text-white px-3 py-2 rounded-md"
      >
        Skip to analytics content
      </a>

      <AccessibleHeading level={2} className="text-xl font-semibold mb-4">
        {title}
      </AccessibleHeading>

      <div id="analytics-main" tabIndex={-1}>
        {children}
      </div>

      {/* Live region for real-time updates */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic
        className="sr-only"
      >
        {announcement}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// MetricCard — accessible card with 44px touch target
// ---------------------------------------------------------------------------
interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  onClick?: () => void;
  icon?: React.ReactNode;
}

export function MetricCard({ label, value, change, onClick, icon }: MetricCardProps) {
  const changeLabel = change
    ? `${change > 0 ? 'up' : 'down'} ${Math.abs(change)}%`
    : undefined;

  const content = (
    <>
      <div className="flex items-center gap-2 mb-1">
        {icon && <span aria-hidden="true">{icon}</span>}
        <span
          className="text-sm"
          style={{ color: WCAG_COLORS.secondary }}
        >
          {label}
        </span>
      </div>
      <div
        className="text-2xl font-bold"
        style={{ color: WCAG_COLORS.primary }}
      >
        {value}
      </div>
      {change !== undefined && (
        <span
          className="text-xs"
          style={{
            color: change >= 0 ? WCAG_COLORS.success : WCAG_COLORS.danger,
          }}
          aria-label={changeLabel}
        >
          {change >= 0 ? '+' : ''}{change}%
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={`text-left p-4 rounded-lg bg-slate-800/50 border border-slate-700 min-h-[44px] min-w-[44px] ${FOCUS_RING}`}
        aria-label={`${label}: ${value}${changeLabel ? `, ${changeLabel}` : ''}`}
        style={{ minHeight: 44, minWidth: 44 }}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
      role="group"
      aria-label={`${label}: ${value}${changeLabel ? `, ${changeLabel}` : ''}`}
    >
      {content}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ChartContainer — accessible chart wrapper with text alternative
// ---------------------------------------------------------------------------
interface ChartContainerProps {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartContainer({ title, description, children, className = '' }: ChartContainerProps) {
  return (
    <figure
      role="img"
      aria-label={title}
      aria-describedby={`chart-desc-${title.replace(/\s+/g, '-').toLowerCase()}`}
      className={`relative ${className}`}
    >
      <figcaption className="sr-only" id={`chart-desc-${title.replace(/\s+/g, '-').toLowerCase()}`}>
        {description}
      </figcaption>
      {children}
    </figure>
  );
}

// ---------------------------------------------------------------------------
// FilterBar — keyboard-navigable analytics filters
// ---------------------------------------------------------------------------
interface FilterOption {
  id: string;
  label: string;
}

interface FilterBarProps {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}

export function FilterBar({ label, options, value, onChange }: FilterBarProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, idx: number) => {
      let next: number | null = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = (idx + 1) % options.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = (idx - 1 + options.length) % options.length;
      } else if (e.key === 'Home') {
        next = 0;
      } else if (e.key === 'End') {
        next = options.length - 1;
      }
      if (next !== null) {
        e.preventDefault();
        onChange(options[next].id);
        (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus();
      }
    },
    [options, onChange],
  );

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-1 p-1 rounded-lg bg-slate-800/50"
    >
      {options.map((opt, i) => (
        <button
          key={opt.id}
          role="radio"
          aria-checked={value === opt.id}
          onClick={() => onChange(opt.id)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          tabIndex={value === opt.id ? 0 : -1}
          className={`px-3 py-2 text-sm rounded-md transition-colors min-h-[44px] ${FOCUS_RING} ${
            value === opt.id
              ? 'bg-emerald-600 text-white'
              : 'text-slate-300 hover:bg-slate-700'
          }`}
          style={{ minHeight: 44 }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RealTimeIndicator — accessible live data indicator
// ---------------------------------------------------------------------------
interface RealTimeIndicatorProps {
  connected: boolean;
  lastEvent?: number;
}

export function RealTimeIndicator({ connected, lastEvent }: RealTimeIndicatorProps) {
  const ago = lastEvent ? Math.round((Date.now() - lastEvent) / 1000) : null;
  const statusText = connected
    ? `Connected${ago !== null ? `, last event ${ago}s ago` : ''}`
    : 'Disconnected';

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-xs"
    >
      <span
        className={`inline-block w-2 h-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-400'}`}
        aria-hidden="true"
      />
      <span style={{ color: WCAG_COLORS.secondary }}>
        {statusText}
      </span>
    </div>
  );
}
