"use client";

/**
 * AuthHeroShell — 2026-10 design system auth surface.
 *
 * Split hero: brand/headline panel over the ice-gradient background with the
 * Business-Context spine illustration on the left; the glass auth card on the
 * right. Used by /login and /signup so every subdomain entry shares the same
 * visual language as the marketing surface.
 */

import type { ReactNode } from "react";
import Image from "next/image";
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
      style={{ background: "var(--iw-bg-hero, linear-gradient(160deg,#EAF4FF 0%,#F7FBFF 55%,#FFFFFF 100%))" }}
    >
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        {/* Left — brand + headline + spine illustration */}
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
          <div className="relative mt-2 hidden max-w-lg lg:block">
            <Image
              src="/brand/spine-hero-glass.png"
              alt="Business Context spine connecting goals, work, decisions and evidence"
              width={1448}
              height={1086}
              className="h-auto w-full select-none"
              priority
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Humans govern the business. AI helps the business work.
          </p>
        </div>

        {/* Right — auth card */}
        <div className="flex w-full items-center justify-center px-6 py-10 lg:w-[440px] lg:px-10">
          <div
            className="w-full max-w-sm rounded-2xl border bg-card/80 p-6 backdrop-blur-sm"
            style={{
              borderColor: "var(--iw-glass-border, rgba(37,99,235,0.10))",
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
