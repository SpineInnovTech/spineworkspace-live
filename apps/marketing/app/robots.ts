import type { MetadataRoute } from "next";
import { SITE_LINKS } from "@/lib/site-links";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/thank-you", "/get-started", "/login", "/signup", "/workspace/"],
    },
    sitemap: new URL("/sitemap.xml", SITE_LINKS.product).toString(),
  };
}
