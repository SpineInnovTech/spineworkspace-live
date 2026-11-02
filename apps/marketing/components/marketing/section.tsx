"use client";

import { BlurFade } from "@/components/ui/blur-fade";

type SectionProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
  variant?: "dark" | "muted" | "white" | "soft";
};

export function Section({ children, className = "", id, variant = "white" }: SectionProps) {
  const bg =
    variant === "muted" || variant === "soft"
      ? "bg-[var(--iw-ice)]"
      : variant === "dark"
      ? "bg-[var(--iw-navy)] text-white"
      : "bg-white";

  return (
    <section
      id={id}
      className={`relative -mt-px overflow-hidden border-t border-[var(--iw-border-accent)] py-20 md:py-24 ${bg} ${className}`}
    >
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">{children}</div>
    </section>
  );
}

export function SectionHeader({
  label,
  headline,
  body,
  align = "center",
}: {
  label?: string;
  headline: string;
  body?: string;
  align?: "center" | "left";
}) {
  const alignClass = align === "center" ? "text-center mx-auto max-w-3xl" : "max-w-3xl";

  return (
    <BlurFade inView className={`mb-14 ${alignClass}`}>
      {label && (
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--iw-border-accent)] bg-[#EAF5FC] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--iw-primary-hover)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--iw-primary)]" />
          {label}
        </div>
      )}
      <h2 className="text-[length:min(28px,var(--marketing-heading-size))] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--iw-text-primary)] sm:text-[length:min(34px,var(--marketing-heading-size))]">
        {headline}
      </h2>
      {body && <p className="mt-4 text-[16px] leading-[1.65] text-[var(--iw-text-secondary)]">{body}</p>}
    </BlurFade>
  );
}
