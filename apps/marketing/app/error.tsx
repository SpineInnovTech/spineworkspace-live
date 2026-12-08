"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function MarketingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("marketing route error", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F6FAFF] px-5 py-20 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#526479]">
        Something went wrong
      </p>
      <h1 className="mt-4 max-w-2xl text-balance text-3xl font-bold tracking-tight text-[#032D60] sm:text-4xl">
        This page could not be loaded.
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-[#3A506B]">
        Retry the page; if it keeps failing, contact us and include the reference below so support
        can find the exact request.
      </p>
      {error.digest ? (
        <p className="mt-4 font-mono text-xs text-[#526479]">Reference: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center rounded-xl bg-[#006FE8] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#0055B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006FE8]"
        >
          Retry
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-xl border border-[#C5D8EC] bg-white px-6 text-[14px] font-semibold text-[#032D60] transition-colors hover:border-[#006FE8] hover:bg-[#F3F8FE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006FE8]"
        >
          Back to home
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center px-4 text-[14px] font-semibold text-[#006FE8] hover:underline"
        >
          Contact support
        </Link>
      </div>
    </main>
  );
}
