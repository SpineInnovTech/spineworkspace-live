/**
 * Marketing analytics loader — inert unless an ID is present.
 *
 * Configures Google Analytics (GA4) and Google Ads through one gtag.js
 * load. This intentionally does NOT mock or synthesize analytics data.
 * If no measurement ID is configured, this is a no-op.
 *
 * Env:
 *   VITE_GA_MEASUREMENT_ID (or legacy VITE_GOOGLE_TAG_ID) — GA4 property (G-…)
 *   VITE_GOOGLE_ADS_ID — Google Ads conversion account (AW-…)
 */

const GA_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || "";
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";

const PRIMARY_ID = GA_ID || ADS_ID;

export function loadMarketingAnalytics(): void {
  if (!PRIMARY_ID || typeof document === "undefined") return;

  const existing = document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
  if (existing) return;

  const configs = [GA_ID, ADS_ID]
    .filter(Boolean)
    .map((id) => `gtag('config', '${id}');`)
    .join("\n    ");

  const inline = document.createElement("script");
  inline.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    ${configs}
  `;
  inline.setAttribute("async", "true");

  const remote = document.createElement("script");
  remote.setAttribute("async", "true");
  remote.setAttribute("src", `https://www.googletagmanager.com/gtag/js?id=${PRIMARY_ID}`);

  document.head.appendChild(inline);
  document.head.appendChild(remote);
}

export function trackPageView(path: string): void {
  if (!GA_ID || typeof window === "undefined") return;
  const fn = window.gtag;
  if (typeof fn === "function") {
    fn("config", GA_ID, { page_path: path });
  }
}

/**
 * Report a Google Ads conversion (e.g. signup, demo request).
 * `label` is the conversion label from the Ads account; inert unless
 * VITE_GOOGLE_ADS_ID is configured.
 */
export function trackConversion(label: string, params: Record<string, unknown> = {}): void {
  if (!ADS_ID || typeof window === "undefined") return;
  const fn = window.gtag;
  if (typeof fn === "function") {
    fn("event", "conversion", { send_to: `${ADS_ID}/${label}`, ...params });
  }
}
