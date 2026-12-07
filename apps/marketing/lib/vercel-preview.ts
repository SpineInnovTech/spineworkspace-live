/** Public build flag only. Runtime service-binding URLs never enter browser bundles. */
export function isVercelPreview(): boolean {
  return process.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW === "1";
}

/** The browser keeps the service prefix while Next's server sees the rewritten path. */
export function marketingPathname(pathname: string): string {
  return isVercelPreview() ? pathname.replace(/^\/_marketing(?=\/|$)/, "") || "/" : pathname;
}

/** These public paths overlap with a different app in the existing preview router. */
export function marketingPreviewHref(href: string): string {
  return isVercelPreview() && (/^\/(?:platform|marketplace)(?:[/?#]|$)/.test(href) || /^\/workspace\/?(?:[?#]|$)/.test(href))
    ? `/_marketing${href}` : href;
}
