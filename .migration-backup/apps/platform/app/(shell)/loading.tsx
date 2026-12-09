/**
 * Route-transition skeleton for every console destination. It mirrors the shell's
 * page header and content rhythm so a slow Gateway read never flashes a blank frame.
 */
export default function ConsoleLoading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="flex min-h-full flex-col">
      <span className="sr-only">Loading workspace view…</span>
      <div className="border-b border-border bg-card px-4 py-4 sm:px-6 lg:px-7">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3">
          <div className="h-3 w-40 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-6 w-64 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-3 w-full max-w-xl rounded bg-muted motion-safe:animate-pulse" />
        </div>
      </div>
      <div className="flex-1 p-4 sm:p-6 lg:p-7">
        <div className="mx-auto grid w-full max-w-[1440px] gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm"
            >
              <div className="h-3 w-24 rounded bg-muted motion-safe:animate-pulse" />
              <div className="h-6 w-16 rounded bg-muted motion-safe:animate-pulse" />
              <div className="h-3 w-full rounded bg-muted motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
        <div className="mx-auto mt-4 w-full max-w-[1440px] space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="h-4 w-48 rounded bg-muted motion-safe:animate-pulse" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-3 w-full rounded bg-muted motion-safe:animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
