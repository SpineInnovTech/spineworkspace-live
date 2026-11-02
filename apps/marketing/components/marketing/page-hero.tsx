import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { DotPattern } from "@/components/ui/dot-pattern";
import { BorderBeam } from "@/components/ui/border-beam";
import type { RouteHero } from "@/lib/route-content";

export type PageHeroProps = {
  hero?: RouteHero;
  badge?: string;
  headline?: ReactNode;
  subhead?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  art?: ReactNode;
  work?: ReactNode;
  principle?: string;
  tone?: "default" | "ice";
  compact?: boolean;
};
export const heroGlassClass =
  "relative overflow-hidden rounded-2xl border border-[#dbe5ef] bg-white shadow-[0_24px_80px_-32px_rgba(15,52,90,0.28)]";

/** Product-led hero: one message, one next step, and an optional actual visual. */
export function PageHero({
  hero,
  badge,
  headline,
  subhead,
  primaryCta,
  secondaryCta,
  art,
  work,
  principle,
  compact = false,
}: PageHeroProps) {
  const primary = primaryCta ?? hero?.primary;
  const secondary = secondaryCta ?? hero?.secondary;
  const eyebrow = badge ?? hero?.eyebrow;
  return (
    <section className={`ws-page-hero mk-hero relative isolate overflow-hidden bg-white px-5 sm:px-8 ${compact ? "py-8" : "pb-14 pt-14 sm:pt-20"}`}>
      <DotPattern className="pointer-events-none -z-10 fill-[#c5d9ef] opacity-70 [mask-image:linear-gradient(to_bottom,transparent,white_35%,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-80 bg-gradient-to-t from-[#edf5ff]/70 to-transparent" />
      <div className="mx-auto max-w-[1180px]">
        <div className="ws-page-hero-copy mx-auto max-w-[1000px] text-center">
          {eyebrow && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dbe5ef] bg-white px-3.5 py-1.5 text-xs font-medium text-[#53657c]">
              <span className="size-1.5 rounded-full bg-[var(--iw-primary)]" />
              <AnimatedShinyText>{eyebrow}</AnimatedShinyText>
            </div>
          )}
          <h1 className={`text-balance font-semibold leading-[1.05] tracking-[-0.055em] text-[#0e2745] ${compact ? "text-3xl sm:text-4xl" : "text-[clamp(2.35rem,5.2vw,4.4rem)]"}`}>
            {headline ?? hero?.heading}
          </h1>
          {(subhead ?? hero?.intro?.[0]) && (
            <p className="ws-page-lead mx-auto mt-6 max-w-[620px] text-pretty text-base leading-relaxed text-[#64748b] sm:text-lg">
              {subhead ?? hero?.intro?.[0]}
            </p>
          )}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {primary && (
              <Link
                href={primary.href}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--iw-primary)] px-5 text-sm font-semibold text-white shadow-[0_4px_12px_#006fe825] transition hover:bg-[var(--iw-primary-hover)]"
              >
                {primary.label}
                <ArrowRight size={16} aria-hidden />
              </Link>
            )}
            {secondary && (
              <Link
                href={secondary.href}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#dbe5ef] bg-white px-5 text-sm font-semibold text-[#30455f] transition hover:bg-[#f5f8fc]"
              >
                {secondary.label}
              </Link>
            )}
          </div>
          {principle && <p className="mt-5 text-xs text-[#64748b]">{principle}</p>}
        </div>
        {art && (
          <div className={`mt-12 ${heroGlassClass}`}>
            <BorderBeam size={180} duration={14} colorFrom="var(--iw-primary)" colorTo="#a3caff" />
            {art}
          </div>
        )}
        {work && <div className="mt-10">{work}</div>}
      </div>
    </section>
  );
}
