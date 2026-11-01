"use client";

/**
 * AuthHeroShell — 2026-10 design system auth surface.
 *
 * Split hero: brand/headline panel over the ice-gradient background on the
 * left; the glass auth card on the right. Used by /login and /signup so every
 * subdomain entry shares the same visual language.
 */

import type { ReactNode } from "react";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";

export function AuthHeroShell({
  caption,
  children,
}: {
  caption?: string;
  children: ReactNode;
}) {
  return (
    <main
      className="min-h-screen bg-gradient-to-br from-[#EAF4FF] via-[#F7FBFF] to-white dark:from-[#101722] dark:via-[#0d1420] dark:to-[#0b1019]"
    >
      {/* soft ice-blue glow — CSS-only decoration, no imagery */}
      <div
        aria-hidden
        className="pointer-events-none fixed left-[-10%] top-[-15%] h-[55vh] w-[55vw] rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(30,124,232,0.14), transparent)",
        }}
      />
      <div data-auth-layout className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        {/* Left — product brand block, not marketing */}
        <div className="flex flex-col gap-3 px-5 pt-8 pb-4 sm:px-8 lg:flex-1 lg:justify-center lg:gap-5 lg:px-12 lg:py-10">
          <PlatformBrandLink href="https://spineworkspace.com/" />
          <p className="hidden text-xs font-semibold uppercase tracking-[0.15em] text-primary lg:block">
            SpineWorkspace by Spine InnovTech
          </p>
          {caption ? (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {caption}
            </p>
          ) : null}

        </div>

        {/* Right — auth card */}
        <div className="flex w-full items-center justify-center px-5 pt-4 pb-10 sm:px-8 lg:w-[480px] lg:py-10">
          <div
            data-auth-card
            className="w-full max-w-md rounded-2xl border bg-card/80 p-5 sm:p-6 backdrop-blur-sm"
            style={{
              borderColor: "var(--iw-glass-border, color-mix(in srgb, var(--iw-info) 10%, transparent))",
              boxShadow: "var(--iw-shadow-hero, 0 8px 30px rgba(30,124,232,0.10), 0 2px 8px rgba(10,37,64,0.06))",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
