import { AlertCircle } from "lucide-react";

export function GovernedErrorPanel({
  error,
  onRetry,
}: {
  error: Error | string;
  onRetry?: () => void;
}) {
  const message = error instanceof Error ? error.message : error;

  return (
    <div
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="flex-1">
          <p className="font-semibold">Workbench data could not be loaded.</p>
          <p className="mt-1">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-md bg-red-900 px-3 py-1.5 text-xs text-white"
            >
              Retry
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
