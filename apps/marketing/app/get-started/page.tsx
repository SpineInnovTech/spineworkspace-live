import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { InquiryForm } from "@/components/inquiry-form";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
const hero = ROUTE_HERO["/get-started"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/get-started" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/get-started",
  },
};

const NEXT_STEPS = [
  { title: "Review the fit", body: "Discuss your workflow and the context it needs." },
  { title: "Agree the scope", body: "Confirm access, capabilities and commercial terms." },
  { title: "Define success", body: "Choose the evidence that will make the evaluation useful." },
] as const;

export default function GetStartedPage() {
  return (
    <ProductFrame>
      <section
        className="border-b border-[#D9E4EF] bg-gradient-to-b from-[#EBF7FF] to-[#F7FAFD] pt-28 pb-14 sm:pt-32 sm:pb-20"
        aria-labelledby="get-started-title"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="mb-8 max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#0055B8]">
              Request an evaluation
            </p>
            <h1
              id="get-started-title"
              className="text-3xl font-semibold tracking-tight text-[#032D60] sm:text-4xl"
            >
              Tell us where to begin.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#3A506B]">
              Choose one workflow and the outcome you want to improve.
            </p>
          </header>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
            <div className="min-w-0 rounded-2xl border border-[#D9E4EF] bg-white p-5 shadow-sm sm:p-8">
              <Suspense fallback={<p role="status">Loading inquiry form…</p>}>
                <InquiryForm variant="evaluation" />
              </Suspense>
            </div>
            <aside aria-labelledby="get-started-next-title" className="py-2">
              <h2 id="get-started-next-title" className="text-lg font-semibold text-[#032D60]">
                What happens next
              </h2>
              <ol className="mt-6 space-y-6">
                {NEXT_STEPS.map((step, index) => (
                  <li className="flex gap-3" key={step.title}>
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#C5D8EC] bg-white text-xs font-semibold text-[#0055B8]"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#032D60]">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#526479]">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 border-t border-[#D9E4EF] pt-5">
                <p className="text-sm leading-relaxed text-[#526479]">
                  Interested in being a design partner? Mention it in your request.
                </p>
                <Link
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#0055B8] underline-offset-4 hover:underline"
                  href="/contact"
                >
                  Ask a question first <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <ClaimNote />
    </ProductFrame>
  );
}
