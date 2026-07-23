/**
 * Marketing SEO helper — framework/runtime agnostic.
 *
 * Keeps SEO/tracking semantics out of page components. For production,
 * set `VITE_GA_MEASUREMENT_ID` or `VITE_GOOGLE_TAG_ID` in `.env.local`.
 * If unset, tagging is skipped safely rather than injecting mock IDs.
 */

const GA_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || "";

export interface MarketingMeta {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  keywords?: readonly string[];
}

export function applyMarketingMeta(meta: MarketingMeta): void {
  if (typeof document === "undefined") return;

  // Pages may already carry the brand suffix; never double it.
  const title = meta.title.includes("IntegrateWise") ? meta.title : `${meta.title} | IntegrateWise`;
  document.title = title;

  const desc = document.querySelector('meta[name="description"]');
  if (desc instanceof HTMLMetaElement) desc.setAttribute("content", meta.description);

  if (meta.canonical) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!(canonical instanceof HTMLLinkElement)) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", meta.canonical);
  }

  if (meta.keywords?.length) {
    let keywords = document.querySelector('meta[name="keywords"]');
    if (!(keywords instanceof HTMLMetaElement)) {
      keywords = document.createElement("meta");
      keywords.setAttribute("name", "keywords");
      document.head.appendChild(keywords);
    }
    keywords.setAttribute("content", meta.keywords.join(", "));
  }

  setMeta("property", "og:title", title);
  setMeta("property", "og:description", meta.description);
  setMeta("property", "og:type", "website");
  if (meta.canonical) setMeta("property", "og:url", meta.canonical);
  if (meta.ogImage) {
    setMeta("property", "og:image", meta.ogImage);
    setMeta("name", "twitter:image", meta.ogImage);
  }

  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", meta.description);
}

function setMeta(attrName: string, attrValue: string, content: string): void {
  if (typeof document === "undefined") return;
  let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!(meta instanceof HTMLMetaElement)) {
    meta = document.createElement("meta");
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

export function trackPageView(path: string): void {
  if (!GA_ID || typeof window === "undefined") return;
  const fn = window.gtag;
  if (typeof fn === "function") {
    fn("config", GA_ID, { page_path: path });
  }
}
