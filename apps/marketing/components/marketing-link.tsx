"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { isVercelPreview, marketingPreviewHref } from "@/lib/vercel-preview";

/** A full navigation crosses Next applications; ordinary Marketing links retain client routing. */
export default function MarketingLink({ href, ...props }: ComponentProps<typeof Link>) {
  const marketingHref = typeof href === "string" ? marketingPreviewHref(href) : href;
  const appEntry = typeof href === "string" && /^\/(?:login|signup|auth|workspace)(?:[/?#]|$)/.test(href);
  if (isVercelPreview() && typeof marketingHref === "string" && (marketingHref !== href || appEntry)) {
    const { as: _as, replace: _replace, scroll: _scroll, shallow: _shallow, passHref: _passHref,
      prefetch: _prefetch, locale: _locale, legacyBehavior: _legacy, onNavigate: _navigate, ...anchor } = props;
    return <a {...anchor} href={marketingHref} />;
  }
  return <Link href={href} {...props} />;
}
