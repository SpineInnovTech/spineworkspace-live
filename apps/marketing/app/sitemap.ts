import { publicSolutions } from "@spineworkspace/workbench-config";
import type { MetadataRoute } from "next";
import { productSitemapPaths } from "@/lib/product-paths";
import { SITE_LINKS } from "@/lib/site-links";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...productSitemapPaths().map((path) => ({ url: new URL(path, SITE_LINKS.product).toString() })), ...publicSolutions().map(solution => ({ url: solution.origin + "/" }))];
}
