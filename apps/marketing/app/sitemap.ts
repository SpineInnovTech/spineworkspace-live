import type { MetadataRoute } from "next";
import { ALL_MARKETING_ROUTES } from "../content/routes";

const SITE_URL = "https://www.spineworkspace.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return ALL_MARKETING_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date().toISOString(),
    changeFrequency:
      path === "/" ? "weekly" : path.startsWith("/solutions/") ? "monthly" : "weekly",
    priority:
      path === "/"
        ? 1
        : path === "/pricing" || path === "/solutions"
          ? 0.9
          : path.startsWith("/solutions/")
            ? 0.8
            : 0.7,
  }));
}
