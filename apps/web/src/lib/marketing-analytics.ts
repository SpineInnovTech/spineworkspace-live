/**
 * Marketing analytics loader — inert unless an ID is present.
 *
 * This intentionally does NOT mock or synthesize analytics data.
 * If no measurement ID is configured, this is a no-op.
 */

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || import.meta.env.VITE_GOOGLE_TAG_ID || "";

export function loadMarketingAnalytics(): void {
  if (!GA_ID || typeof document === "undefined") return;

  const existing = document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GA_ID}"]`);
  if (existing) return;

  const inline = document.createElement("script");
  inline.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  `;
  inline.setAttribute("async", "true");

  const remote = document.createElement("script");
  remote.setAttribute("async", "true");
  remote.setAttribute("src", `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);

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
