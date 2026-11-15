import type { MetadataRoute } from "next";
import { SITE_LINKS } from "@/lib/site-links";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Section 26.H: keep /thank-you out of search. /get-started is a crawlable
      // product page. The app/auth paths are not part of this marketing site.
      disallow: ["/thank-you", "/login", "/signup", "/workspace/"],
    },
    sitemap: new URL("/sitemap.xml", SITE_LINKS.product).toString(),
  };
}
