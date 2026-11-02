import Link from "@/components/marketing-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";

type FinalCTAProps = {
  label?: string;
  headline?: string;
  body?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function FinalCTA({
  label = "SPINEWORKSPACE / WHAT'S NEXT",
  headline = "Build on shared context, not disconnected tools.",
  body = "Explore how SpineWorkspace connects business context, human judgment and governed AI capability across the tools your teams already use.",
  primaryHref = "/contact",
  primaryLabel = "Request Evaluation",
  secondaryHref = "/solutions",
  secondaryLabel = "Explore Solutions",
}: FinalCTAProps = {}) {
  return (
    <section aria-labelledby="cta-heading" className="relative overflow-hidden border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)]">
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="relative grid items-center gap-10 overflow-hidden rounded-[28px] border border-[var(--iw-border-accent)] bg-white p-8 shadow-[0_20px_55px_rgba(0,111,232,0.08)] sm:p-12 lg:grid-cols-[1.3fr_.7fr]">
          <BorderBeam size={240} duration={13} colorFrom="var(--iw-primary)" colorTo="#38BDF8" />
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[.2em] text-[var(--iw-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--iw-primary)]" />
              {label}
            </p>
            <h2 id="cta-heading" className="mt-5 max-w-[780px] text-[length:min(clamp(2rem,3.8vw,3.6rem),var(--marketing-heading-size))] font-semibold leading-[1.15] tracking-tight text-[var(--iw-text-primary)]">
              {headline}
            </h2>
            <p className="mt-6 max-w-[700px] text-[16px] leading-[1.8] text-[var(--iw-text-secondary)]">
              {body}
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-stretch">
            {primaryHref.startsWith("http") ? (
              <a
                href={primaryHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--iw-primary)] px-6 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(0,111,232,0.25)] transition-colors hover:bg-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
              >
                {primaryLabel} <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            ) : (
              <Link
                href={primaryHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--iw-primary)] px-6 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(0,111,232,0.25)] transition-colors hover:bg-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
              >
                {primaryLabel} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}

            {secondaryHref.startsWith("http") ? (
              <a
                href={secondaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--iw-primary)] bg-white px-6 py-3 text-sm font-semibold text-[var(--iw-text-primary)] transition-colors hover:bg-[var(--iw-ice)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
              >
                {secondaryLabel} <ArrowUpRight className="h-4 w-4 text-[var(--iw-primary)]" aria-hidden />
              </a>
            ) : (
              <Link
                href={secondaryHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--iw-primary)] bg-white px-6 py-3 text-sm font-semibold text-[var(--iw-text-primary)] transition-colors hover:bg-[var(--iw-ice)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
              >
                {secondaryLabel} <ArrowUpRight className="h-4 w-4 text-[var(--iw-primary)]" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
