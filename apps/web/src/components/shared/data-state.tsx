/**
 * DataState — Reusable loading/empty/error state components.
 *
 * Per FRONTEND_CREATOR_INSTRUCTIONS §17, every Platform-backed surface
 * must represent these states explicitly.
 *
 * Usage:
 *   import { DataState } from "@/components/shared/data-state";
 *
 *   if (state === "loading") return <DataState.Loading />;
 *   if (state === "error") return <DataState.Error error={error} onRetry={refetch} />;
 *   if (state === "empty") return <DataState.Empty message="No accounts found" />;
 *   if (state === "unauthorized") return <DataState.Unauthorized />;
 *   if (state === "forbidden") return <DataState.Forbidden />;
 *   if (state === "not-found") return <DataState.NotFound />;
 *   if (state === "offline") return <DataState.Offline onRetry={refetch} />;
 */

import React from "react";
import {
  Loader2,
  AlertCircle,
  SearchX,
  Shield,
  ShieldOff,
  FileQuestion,
  WifiOff,
  RefreshCw,
  Inbox,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Loading ───────────────────────────────────────────────────────────────

interface LoadingProps {
  message?: string;
  className?: string;
}

function Loading({ message = "Loading...", className }: LoadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <Loader2 className="w-8 h-8 animate-spin text-[var(--iw-forest)]" />
      <p className="text-sm text-[var(--iw-text-muted)]">{message}</p>
    </div>
  );
}

// ─── Skeleton ──────────────────────────────────────────────────────────────

interface SkeletonProps {
  rows?: number;
  className?: string;
}

function Skeleton({ rows = 3, className }: SkeletonProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 bg-[var(--iw-surface-subtle)] rounded-lg animate-pulse"
          style={{ width: `${70 + Math.random() * 30}%` }}
        />
      ))}
    </div>
  );
}

// ─── Empty ─────────────────────────────────────────────────────────────────

interface EmptyProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  className?: string;
}

function Empty({
  title = "Nothing here yet",
  message = "There's nothing to show right now.",
  icon,
  action,
  className,
}: EmptyProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-[var(--iw-surface-subtle)] flex items-center justify-center">
        {icon || <Inbox className="w-8 h-8 text-[var(--iw-text-faint)]" />}
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
          {title}
        </h3>
        <p className="text-sm text-[var(--iw-text-muted)] mt-1">{message}</p>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-lg transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// ─── Error ─────────────────────────────────────────────────────────────────

interface ErrorProps {
  title?: string;
  message?: string;
  error?: Error | null;
  onRetry?: () => void;
  className?: string;
}

function Error({
  title = "Something went wrong",
  message,
  error,
  onRetry,
  className,
}: ErrorProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
        <AlertCircle className="w-8 h-8 text-[var(--iw-status-danger)]" />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
          {title}
        </h3>
        <p className="text-sm text-[var(--iw-text-muted)] mt-1">
          {message || error?.message || "An unexpected error occurred."}
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-lg transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      )}
    </div>
  );
}

// ─── Unauthorized ──────────────────────────────────────────────────────────

function Unauthorized({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center">
        <Shield className="w-8 h-8 text-amber-600" />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
          Authentication Required
        </h3>
        <p className="text-sm text-[var(--iw-text-muted)] mt-1">
          Please sign in to access this content.
        </p>
      </div>
    </div>
  );
}

// ─── Forbidden ─────────────────────────────────────────────────────────────

function Forbidden({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
        <ShieldOff className="w-8 h-8 text-red-600" />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
          Access Denied
        </h3>
        <p className="text-sm text-[var(--iw-text-muted)] mt-1">
          You don't have permission to view this content.
        </p>
      </div>
    </div>
  );
}

// ─── Not Found ─────────────────────────────────────────────────────────────

function NotFound({
  resource = "Content",
  className,
}: {
  resource?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-[var(--iw-surface-subtle)] flex items-center justify-center">
        <FileQuestion className="w-8 h-8 text-[var(--iw-text-faint)]" />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
          {resource} Not Found
        </h3>
        <p className="text-sm text-[var(--iw-text-muted)] mt-1">
          The requested {resource.toLowerCase()} could not be found.
        </p>
      </div>
    </div>
  );
}

// ─── Offline ───────────────────────────────────────────────────────────────

function Offline({
  onRetry,
  className,
}: {
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 gap-4",
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-[var(--iw-surface-subtle)] flex items-center justify-center">
        <WifiOff className="w-8 h-8 text-[var(--iw-text-faint)]" />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
          You're Offline
        </h3>
        <p className="text-sm text-[var(--iw-text-muted)] mt-1">
          Check your internet connection and try again.
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-lg transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      )}
    </div>
  );
}

// ─── Stale Banner ──────────────────────────────────────────────────────────

function StaleBanner({
  lastUpdated,
  onRefresh,
  className,
}: {
  lastUpdated: Date;
  onRefresh: () => void;
  className?: string;
}) {
  const minutes = Math.round(
    (Date.now() - lastUpdated.getTime()) / 60000
  );

  return (
    <div
      className={cn(
        "flex items-center justify-between px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm",
        className
      )}
    >
      <span className="text-amber-800">
        Data may be stale ({minutes}m old)
      </span>
      <button
        onClick={onRefresh}
        className="text-amber-700 hover:text-amber-900 font-medium flex items-center gap-1"
      >
        <RefreshCw className="w-3 h-3" />
        Refresh
      </button>
    </div>
  );
}

// ─── Export ─────────────────────────────────────────────────────────────────

export const DataState = {
  Loading,
  Skeleton,
  Empty,
  Error,
  Unauthorized,
  Forbidden,
  NotFound,
  Offline,
  StaleBanner,
};

export default DataState;
