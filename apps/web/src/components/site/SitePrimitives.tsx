import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

export function SiteContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`mx-auto w-full max-w-7xl px-6 lg:px-10 ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow ? (
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-page-primary">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-3xl font-bold tracking-tight text-page-navy-dark sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-7 text-page-slate sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}

export function PrimaryLinkButton({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-page-primary px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-page-primary-dark"
    >
      {children}
      <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export function SecondaryLinkButton({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex items-center justify-center gap-2 rounded-full border border-page-border-primary bg-white px-6 py-3 text-sm font-semibold text-page-navy-dark transition-colors hover:bg-page-surface-hover"
    >
      {children}
    </Link>
  );
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  tone = "primary",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: "primary" | "accent" | "success";
}) {
  const toneClass =
    tone === "accent"
      ? "bg-page-accent/10 text-page-accent"
      : tone === "success"
        ? "bg-brand-success/10 text-brand-success"
        : "bg-page-primary/10 text-page-primary";

  return (
    <div className="rounded-3xl border border-page-border-light bg-white p-6 shadow-sm">
      <div className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${toneClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-semibold text-page-navy-dark">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-page-slate">{description}</p>
    </div>
  );
}

export function ListCard({
  title,
  description,
  items,
}: {
  title: string;
  description?: string;
  items: string[];
}) {
  return (
    <div className="rounded-3xl border border-page-border-light bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-page-navy-dark">{title}</h3>
      {description ? <p className="mt-2 text-sm text-page-slate">{description}</p> : null}
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm text-page-slate-dark">
            <span className="mt-1 h-2 w-2 rounded-full bg-page-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SpinePreview() {
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-page-border-light bg-white/85 p-5 shadow-[0_24px_80px_-40px_rgba(27,37,68,0.35)] backdrop-blur">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(235,67,121,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(65,84,163,0.14),transparent_45%)]" />
      <div className="relative">
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-page-border-light bg-page-surface-hover px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-page-primary">
              Live Spine
            </p>
            <p className="mt-1 text-sm text-page-slate">Unified truth, context, and approvals.</p>
          </div>
          <span className="rounded-full bg-page-primary px-3 py-1 text-xs font-semibold text-white">
            Active
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-page-border-light bg-white p-5">
            <p className="text-sm font-semibold text-page-navy-dark">Department-shaped L1</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Customer Success", "Health, renewals, risks"],
                ["Sales", "Pipeline, deal coaching"],
                ["RevOps", "Routing, data quality"],
              ].map(([title, copy]) => (
                <div key={title} className="rounded-2xl bg-page-surface-hover p-4">
                  <p className="text-sm font-semibold text-page-navy-dark">{title}</p>
                  <p className="mt-2 text-xs leading-5 text-page-slate">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-page-border-light bg-page-navy-dark p-5 text-white">
            <p className="text-sm font-semibold">Approval-controlled L2</p>
            <div className="mt-4 space-y-3">
              {[
                ["Signal detected", "Account health dropped across CRM, support, and email."],
                ["AI brief prepared", "Suggested action: escalate, brief CSM, draft save plan."],
                ["Awaiting approval", "No external action until a human approves."],
              ].map(([title, copy], index) => (
                <div
                  key={title}
                  className={`rounded-2xl border px-4 py-3 ${
                    index === 2
                      ? "border-page-accent/40 bg-page-accent/10"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-white/75">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
