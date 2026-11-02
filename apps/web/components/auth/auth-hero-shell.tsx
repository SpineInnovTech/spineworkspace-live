"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, Check, Link2, PanelsTopLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    <main className="min-h-svh bg-background text-foreground">
      <div
        data-auth-layout
        className="mx-auto flex min-h-svh max-w-[1440px] flex-col lg:flex-row"
      >
        <aside className="relative flex flex-col overflow-hidden px-6 pt-7 pb-3 sm:px-10 lg:w-1/2 lg:bg-sidebar lg:px-14 lg:py-10 lg:text-sidebar-accent-foreground xl:px-20">
          <PlatformBrandLink
            href={productHomeHref}
            className="relative z-10 self-start lg:[&_svg_rect]:block"
            wordmarkClassName="text-base lg:text-sidebar-accent-foreground"
          />
          <div className="relative z-10 hidden max-w-lg flex-1 flex-col justify-center py-16 lg:flex">
            <p className="mb-5 text-sm font-medium text-sidebar-foreground">
              Your shared workspace
            </p>
            <p className="text-[44px] font-semibold leading-[1.12] tracking-[-0.04em] xl:text-[54px]">
              Your work.
              <br />
              <span className="text-sidebar-foreground">Connected.</span>
            </p>
            <p className="mt-6 max-w-sm text-base leading-7 text-sidebar-foreground">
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
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sidebar-border bg-sidebar-accent">
                    <Icon className="size-4 text-sidebar-accent-foreground" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-sidebar-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="relative hidden text-xs text-sidebar-foreground lg:block">
            SpineWorkspace · by Spine InnovTech
          </p>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col px-5 pt-5 pb-8 sm:px-10 lg:px-12 lg:py-10">
          <Button asChild variant="ghost" className="hidden min-h-11 self-end text-muted-foreground lg:inline-flex">
            <a href={productHomeHref}>Back to home<ArrowUpRight aria-hidden="true" className="size-4" /></a>
          </Button>
          <div className="flex flex-1 items-center justify-center py-4 lg:py-10">
            <Card
              data-auth-card
              className="auth-entry-surface w-full min-w-0 max-w-[440px] gap-0 p-6 sm:p-8"
            >
              {caption && <p className="mb-4 text-sm font-medium text-primary">{caption}</p>}
              {children}
            </Card>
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
