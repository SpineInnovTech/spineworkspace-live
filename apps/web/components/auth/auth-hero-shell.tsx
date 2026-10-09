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
        {/* Left — product brand block, not marketing */}
        <div className="flex flex-1 flex-col justify-center gap-5 px-6 py-10 lg:px-12">
          <PlatformBrandLink />
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            SpineWorkspace by Spine InnovLabs
          </p>
          {caption ? (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {caption}
            </p>
          ) : null}
          <ul className="flex max-w-md flex-col gap-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              Business context
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              Governed work
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              Connected capabilities
            </li>
          </ul>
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
