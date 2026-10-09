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
  eyebrow,
  headline,
  subcopy,
  children,
}: {
  eyebrow: string;
  headline: ReactNode;
  subcopy?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "var(--iw-bg-hero, linear-gradient(160deg,#EAF4FF 0%,#F7FBFF 55%,#FFFFFF 100%))",
      }}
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
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        {/* Left — brand + headline */}
        <div className="flex flex-1 flex-col justify-center gap-6 px-6 py-10 lg:px-12">
          <PlatformBrandLink />
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            {eyebrow}
          </p>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
            {headline}
          </h1>
          {subcopy ? (
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              {subcopy}
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            Humans govern the business. AI helps the business work.
          </p>
        </div>

        {/* Right — auth card */}
        <div className="flex w-full items-center justify-center px-6 py-10 lg:w-[480px] lg:px-8">
          <div
            className="w-full max-w-md rounded-2xl border bg-card/80 p-6 backdrop-blur-sm"
            style={{
              borderColor: "var(--iw-glass-border, color-mix(in srgb, var(--iw-info) 10%, transparent))",
              boxShadow: "var(--iw-shadow-hero, 0 8px 30px rgba(30,124,232,0.10), 0 2px 8px rgba(10,37,64,0.06))",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
