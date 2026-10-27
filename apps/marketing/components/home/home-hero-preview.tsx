import Link from "next/link";
import { ArrowRight, FileText, MessageSquare, Sparkles } from "lucide-react";

/** One explicitly illustrative decision; no invented connection or access status. */
export function HomeHeroPreview() {
  return (
    <div
      aria-label="Illustrative account review"
      className="overflow-hidden rounded-2xl border border-[#BBDDF8] bg-white shadow-[0_20px_60px_rgba(0,111,232,0.10)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E8F8] bg-[#F0F8FF] px-5 py-4">
        <span className="text-sm font-semibold text-[#032D60]">Account review</span>
        <span className="rounded-full border border-[#C5D8EC] bg-white px-2.5 py-1 text-xs text-[#526479]">
          Illustrative view
        </span>
      </div>
      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium text-[#526479]">Account Success</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#032D60]">
            Prepare the renewal conversation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#526479]">
            Bring the open commitment into the next account review.
          </p>
        </div>
        <ul className="divide-y divide-[#E1ECF5] rounded-xl border border-[#D6E8F8]">
          <li className="flex items-start gap-3 p-3.5">
            <FileText className="mt-0.5 size-4 shrink-0 text-[#0055B8]" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#032D60]">Renewal terms</p>
              <p className="mt-0.5 text-xs text-[#526479]">
                Contract · Review the customer's commitments
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-3.5">
            <MessageSquare className="mt-0.5 size-4 shrink-0 text-[#0055B8]" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#032D60]">Open support follow-up</p>
              <p className="mt-0.5 text-xs text-[#526479]">
                Support · Confirm who owns the next step
              </p>
            </div>
          </li>
        </ul>
        <div className="rounded-xl border border-[#CBE5FA] bg-[#F0F8FF] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-[#0055B8]">
            <Sparkles className="size-4" aria-hidden="true" />
            Twin suggestion · For your review
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#032D60]">
            Draft the account brief with the renewal terms and unresolved follow-up.
          </p>
          <p className="mt-3 text-xs text-[#526479]">
            You review the evidence and decide what happens next.
          </p>
        </div>
        <Link
          href="/platform/workbench"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#0055B8] underline-offset-4 hover:underline"
        >
          Explore workbench <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
