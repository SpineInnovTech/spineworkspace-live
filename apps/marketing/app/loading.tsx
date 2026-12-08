export default function MarketingLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[60vh] items-center justify-center bg-[#F6FAFF] px-5 py-20"
    >
      <span className="sr-only">Loading page…</span>
      <div className="w-full max-w-3xl space-y-4 text-center">
        <div className="mx-auto h-3 w-40 rounded bg-[#D6E8F8] motion-safe:animate-pulse" />
        <div className="mx-auto h-10 w-full max-w-xl rounded bg-[#D6E8F8] motion-safe:animate-pulse" />
        <div className="mx-auto h-4 w-full max-w-lg rounded bg-[#E4F0FB] motion-safe:animate-pulse" />
        <div className="mx-auto h-4 w-2/3 rounded bg-[#E4F0FB] motion-safe:animate-pulse" />
        <div className="pt-4">
          <div className="mx-auto h-11 w-40 rounded-xl bg-[#D6E8F8] motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}
