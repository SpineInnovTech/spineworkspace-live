import { AlertCircle, RefreshCw } from "lucide-react";

export function GovernedErrorPanel({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void | Promise<void>;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-sm">
      <div className="flex min-w-0 items-start gap-2">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
        <p className="text-muted-foreground">{String(error || "Unable to load this view.")}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={() => void onRetry()}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-muted"
        >
          <RefreshCw className="h-3 w-3" />
          Retry
        </button>
      ) : null}
    </div>
  );
}
