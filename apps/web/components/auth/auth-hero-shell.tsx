"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, Check, Link2, PanelsTopLeft } from "lucide-react";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";

export const productHomeHref = process.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW === "1" ? "/" : "https://spineworkspace.com/";

/** One responsive visual language for account creation, sign-in and recovery. */
export function AuthHeroShell({
  caption,
  children,
  variant = "signup",
}: {
  caption?: string;
  children: ReactNode;
  variant?: "signup" | "login";
}) {
  return (
    <main className="min-h-screen bg-[#F5F8FC] text-foreground dark:bg-background">
      <div
        data-auth-layout
        className="mx-auto flex min-h-screen max-w-[1440px] flex-col lg:flex-row"
      >
        <aside className="relative flex flex-col overflow-hidden px-6 pt-7 pb-3 sm:px-10 lg:w-1/2 lg:bg-[#082C52] lg:px-14 lg:py-10 lg:text-white xl:px-20">
          <PlatformBrandLink
            href={productHomeHref}
            className="relative z-10 self-start lg:[&_svg_rect]:block"
            wordmarkClassName="text-base lg:text-white"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{
              backgroundImage:
                "radial-gradient(ellipse at 10% 85%, #1465a566, transparent 65%), linear-gradient(#ffffff04 1px, transparent 1px), linear-gradient(90deg, #ffffff04 1px, transparent 1px)",
              backgroundSize: "auto, 48px 48px, 48px 48px",
            }}
          />
          <div className="relative z-10 hidden max-w-lg flex-1 flex-col justify-center py-16 lg:flex">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#9BCFFF]">
              Your shared workspace
            </p>
            <p className="text-[44px] font-semibold leading-[1.12] tracking-[-0.04em] xl:text-[54px]">
              Your work.
              <br />
              <span className="text-[#9BCFFF]">Connected.</span>
            </p>
            <p className="mt-6 max-w-sm text-base leading-7 text-[#CCDCEA]">
              Bring your tools and business context together, then focus on the next step that
              matters.
            </p>
            <ol className="mt-12 space-y-6">
              {[
                {
                  icon: Check,
                  title: "Make it yours",
                  body: "Start with your account and business profile.",
                },
                {
                  icon: Link2,
                  title: "Connect what you use",
                  body: "Choose which tools and context to share.",
                },
                {
                  icon: PanelsTopLeft,
                  title: "See your work take shape",
                  body: "Check your first records in your workbench.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5">
                    <Icon className="size-4 text-[#ACD8FF]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#B9CDDF]">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="relative hidden text-xs text-[#B9CDDF] lg:block">
            SpineWorkspace · by Spine InnovTech
          </p>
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
              className="auth-entry-surface w-full max-w-[440px] rounded-2xl border border-border/60 bg-card p-6 shadow-sm sm:p-8 lg:border-0 lg:bg-transparent lg:shadow-none"
            >
              {caption && <p className="mb-4 text-sm font-medium text-primary">{caption}</p>}
              {children}
            </div>
          </div>
          <footer className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <span>
              {variant === "login"
                ? "Your workspace, ready when you are."
                : "Your tools. Your context. Your choice."}
            </span>
            <a
              href="https://spineworkspace.com/contact"
              className="inline-flex min-h-11 items-center hover:underline"
            >
              Get help
            </a>
            <a
              href="https://spineworkspace.com/security"
              className="inline-flex min-h-11 items-center hover:underline"
            >
              Security
            </a>
          </footer>
        </div>
      </div>
    </main>
  );
}
