"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, Check, Link2, PanelsTopLeft, ShieldCheck } from "lucide-react";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { cn } from "@/lib/utils";

export const productHomeHref = process.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW === "1" ? "/" : "https://spineworkspace.com/";

const JOURNEY = [
  { icon: Check, title: "Make it yours", body: "Start with your account and business profile." },
  { icon: Link2, title: "Connect what you use", body: "Choose which tools and context to share." },
  { icon: PanelsTopLeft, title: "See your work take shape", body: "Check your first records in your workbench." },
] as const;

/** One responsive visual language for account creation, sign-in and recovery, matching the workbench frame. */
export function AuthHeroShell({
  caption,
  children,
  variant = "signup",
}: {
  caption?: string;
  children: ReactNode;
  variant?: "signup" | "login";
}) {
  const activeIndex = variant === "login" ? 2 : 0;

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div data-auth-layout className="mx-auto flex min-h-dvh max-w-[1440px] flex-col lg:flex-row">
        <aside className="relative flex flex-col overflow-hidden px-6 pt-7 pb-3 sm:px-10 lg:w-[44%] lg:bg-[var(--iw-navy,#0A2540)] lg:px-12 lg:py-10 lg:text-white xl:px-16">
          <PlatformBrandLink
            href={productHomeHref}
            className="relative z-10 self-start lg:[&_svg_rect]:block"
            wordmarkClassName="text-base lg:text-white"
          />

          <div className="relative z-10 hidden max-w-md flex-1 flex-col justify-center py-14 lg:flex">
            <p className="mb-4 text-sm font-medium text-[#9BCFFF]">Your shared workspace</p>
            <p className="text-[40px] font-semibold leading-[1.1] tracking-tight text-balance xl:text-5xl">
              Your work, connected and in context.
            </p>
            <p className="mt-5 max-w-sm text-base leading-7 text-white/70 text-pretty">
              Bring your tools and business context together, then focus on the next step that matters.
            </p>

            <nav aria-label="Getting started journey" className="mt-10">
              <ol className="space-y-1.5">
                {JOURNEY.map(({ icon: Icon, title, body }, index) => {
                  const active = index === activeIndex;
                  return (
                    <li
                      key={title}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "flex items-start gap-3 rounded-xl px-3.5 py-3 transition-colors",
                        active ? "bg-primary text-primary-foreground shadow-sm" : "text-white/80",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg",
                          active ? "bg-white/15" : "bg-white/5",
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{title}</p>
                        <p className={cn("mt-0.5 text-sm leading-6", active ? "text-white/85" : "text-white/55")}>
                          {body}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#9BCFFF]" />
              <p className="text-sm leading-6 text-white/75">
                Access follows your role. You only see the views and sources your workspace grants you.
              </p>
            </div>
          </div>

          <p className="relative hidden text-xs text-white/50 lg:block">SpineWorkspace · by Spine InnovTech</p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col px-5 pt-5 pb-8 sm:px-10 lg:px-12 lg:py-10">
          <a
            href={productHomeHref}
            className="hidden min-h-11 items-center gap-1.5 self-end text-sm text-muted-foreground hover:text-foreground lg:inline-flex"
          >
            Back to home
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
          <div className="flex flex-1 items-center justify-center py-4 lg:py-10">
            <div
              data-auth-card
              className="auth-entry-surface w-full max-w-[460px] rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
            >
              {caption && (
                <p className="mb-5 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {caption}
                </p>
              )}
              {children}
            </div>
          </div>
          <footer className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <span>
              {variant === "login" ? "Your workspace, ready when you are." : "Your tools. Your context. Your choice."}
            </span>
            <a href="https://spineworkspace.com/contact" className="inline-flex min-h-11 items-center hover:underline">
              Get help
            </a>
            <a href="https://spineworkspace.com/security" className="inline-flex min-h-11 items-center hover:underline">
              Security
            </a>
          </footer>
        </div>
      </div>
    </main>
  );
}
