/**
 * Metadata utilities for marketing site.
 * 
 * This file provides utilities for generating and managing metadata
 * across the marketing application.
 */

import { getCurrentSeoConfig, resolveSiteConfig } from "./site-resolver";
import type { BaseSeoConfig, PageSeoConfig } from "../config/seo";

/**
 * Metadata for Next.js static metadata API.
 */
export interface NextMetadata {
  title?: string;
  description?: string;
  keywords?: string[];
  authors?: { name: string }[];
  creator?: string;
  publisher?: string;
  openGraph?: {
    title?: string;
    description?: string;
    url?: string;
    siteName?: string;
    images?: { url: string; width?: number; height?: number; alt?: string }[];
    locale?: string;
    type?: string;
  };
  twitter?: {
    card?: string;
    title?: string;
    description?: string;
    site?: string;
    creator?: string;
    images?: string[];
  };
  robots?: {
    index?: boolean;
    follow?: boolean;
    googleBot?: {
      index?: boolean;
      follow?: boolean;
    };
  };
  alternates?: {
    canonical?: string;
    languages?: Record<string, string>;
  };
  icons?: {
    icon?: string | { url: string; type?: string; sizes?: string };
    shortcut?: string | { url: string; type?: string };
    apple?: string | { url: string; type?: string; sizes?: string };
    other?: Array<{
      url: string;
      type: string;
      sizes?: string;
    }>;
  };
}

/**
 * Generate metadata for a page based on hostname and path.
 */
export function generateMetadata(
  hostname: string,
  path: string,
  overrides?: Partial<NextMetadata>
): NextMetadata {
  const siteConfig = resolveSiteConfig(hostname);
  
  if (!siteConfig) {
    return getDefaultMetadata(hostname, path, overrides);
  }

  const seoConfig = getCurrentSeoConfig(hostname, path);
  
  // Build base metadata
  const title = overrides?.title || seoConfig.title || seoConfig.defaultTitle;
  const description = overrides?.description || seoConfig.description || seoConfig.defaultDescription;
  const keywords = overrides?.keywords || seoConfig.keywords || seoConfig.defaultKeywords;

  // Build OpenGraph metadata
  const ogTitle = overrides?.openGraph?.title || title;
  const ogDescription = overrides?.openGraph?.description || description;
  const ogUrl = overrides?.openGraph?.url || getCanonicalUrl(hostname, path);
  const ogSiteName = overrides?.openGraph?.siteName || seoConfig.openGraph.siteName;
  const ogImages = overrides?.openGraph?.images || seoConfig.openGraph.images || [];
  const ogLocale = overrides?.openGraph?.locale || seoConfig.openGraph.locale || "en_US";
  const ogType = overrides?.openGraph?.type || seoConfig.openGraph.type || "website";

  // Build Twitter metadata
  const twitterCard = overrides?.twitter?.card || seoConfig.twitter.card || "summary_large_image";
  const twitterTitle = overrides?.twitter?.title || title;
  const twitterDescription = overrides?.twitter?.description || description;
  const twitterSite = overrides?.twitter?.site || seoConfig.twitter.site;
  const twitterCreator = overrides?.twitter?.creator || seoConfig.twitter.creator;
  const twitterImages = overrides?.twitter?.images || seoConfig.twitter.images || [];

  // Build robots metadata
  const robotsIndex = overrides?.robots?.index !== undefined 
    ? overrides.robots.index 
    : seoConfig.robots.index;
  const robotsFollow = overrides?.robots?.follow !== undefined 
    ? overrides.robots.follow 
    : seoConfig.robots.follow;

  // Build alternates
  const canonical = overrides?.alternates?.canonical || getCanonicalUrl(hostname, path);

  return {
    title,
    description,
    keywords,
    authors: [{ name: seoConfig.defaultAuthor }],
    creator: seoConfig.defaultAuthor,
    publisher: seoConfig.defaultAuthor,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: ogUrl,
      siteName: ogSiteName,
      images: ogImages,
      locale: ogLocale,
      type: ogType,
    },
    twitter: {
      card: twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      site: twitterSite,
      creator: twitterCreator,
      images: twitterImages,
    },
    robots: {
      index: robotsIndex,
      follow: robotsFollow,
    },
    alternates: {
      canonical,
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon-16x16.png",
      apple: "/apple-touch-icon.png",
    },
  };
}

/**
 * Get canonical URL for a hostname and path.
 */
function getCanonicalUrl(hostname: string, path: string): string {
  const normalizedHost = hostname.toLowerCase().replace(/^www\./, "");
  return `https://${normalizedHost}${path === "/" ? "" : path}`;
}

/**
 * Get default metadata when site is not recognized.
 */
function getDefaultMetadata(
  hostname: string,
  path: string,
  overrides?: Partial<NextMetadata>
): NextMetadata {
  const normalizedHost = hostname.toLowerCase().replace(/^www\./, "");
  const canonicalUrl = `https://${normalizedHost}${path === "/" ? "" : path}`;

  return {
    title: overrides?.title || "Spine Workspace - One Workbench for All Your Work",
    description: overrides?.description || 
      "Stop switching tools. Start doing work. One workbench where you do all your work.",
    keywords: overrides?.keywords || ["workspace", "productivity", "workbench"],
    authors: [{ name: "IntegrateWise" }],
    creator: "IntegrateWise",
    publisher: "IntegrateWise",
    openGraph: {
      title: overrides?.openGraph?.title || "Spine Workspace - One Workbench for All Your Work",
      description: overrides?.openGraph?.description || 
        "Stop switching tools. Start doing work. One workbench where you do all your work.",
      url: canonicalUrl,
      siteName: "Spine Workspace",
      images: [{ url: "/og/spineworkspace.png", width: 1200, height: 630, alt: "Spine Workspace" }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: overrides?.twitter?.title || "Spine Workspace - One Workbench for All Your Work",
      description: overrides?.twitter?.description || 
        "Stop switching tools. Start doing work. One workbench where you do all your work.",
      site: "@spineworkspace",
      creator: "@spineworkspace",
      images: ["/og/spineworkspace.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon-16x16.png",
      apple: "/apple-touch-icon.png",
    },
  };
}

/**
 * Generate metadata for a solution page.
 */
export function generateSolutionMetadata(
  hostname: string,
  solutionId: string,
  overrides?: Partial<NextMetadata>
): NextMetadata {
  const siteConfig = resolveSiteConfig(hostname);
  
  // For solution pages, we can provide more specific metadata
  const title = overrides?.title || `Solution: ${solutionId} | Spine Workspace`;
  const description = overrides?.description || 
    `A dedicated workbench for ${solutionId}. All the context you need, in one place.`;

  return generateMetadata(hostname, `/solutions/${solutionId}`, {
    ...overrides,
    title,
    description,
    keywords: overrides?.keywords || ["solution", "workbench", "context", solutionId],
  });
}

/**
 * Generate metadata for a blog post.
 */
export function generateBlogMetadata(
  hostname: string,
  slug: string,
  postData: {
    title: string;
    description?: string;
    date?: string;
    author?: string;
    tags?: string[];
  },
  overrides?: Partial<NextMetadata>
): NextMetadata {
  const siteConfig = resolveSiteConfig(hostname);
  
  return generateMetadata(hostname, `/blog/${slug}`, {
    ...overrides,
    title: postData.title,
    description: postData.description || overrides?.description,
    keywords: postData.tags || overrides?.keywords,
    authors: postData.author ? [{ name: postData.author }] : undefined,
  });
}

/**
 * Generate metadata for a changelog entry.
 */
export function generateChangelogMetadata(
  hostname: string,
  version: string,
  changelogData: {
    title: string;
    description?: string;
    date?: string;
    changes?: string[];
  },
  overrides?: Partial<NextMetadata>
): NextMetadata {
  return generateMetadata(hostname, `/changelog/${version}`, {
    ...overrides,
    title: `${changelogData.title} | Changelog | Spine Workspace`,
    description: changelogData.description || overrides?.description,
  });
}

/**
 * Generate JSON-LD structured data for a page.
 */
export function generateJsonLd(
  hostname: string,
  path: string,
  type: "Organization" | "WebSite" | "WebPage" | "BlogPosting" | "Product" | "Service" = "WebPage",
  data?: Record<string, unknown>
): string {
  const siteConfig = resolveSiteConfig(hostname);
  const canonicalUrl = getCanonicalUrl(hostname, path);

  const baseData = {
    "@context": "https://schema.org",
    "@type": type,
    url: canonicalUrl,
  };

  switch (type) {
    case "Organization":
      return JSON.stringify({
        ...baseData,
        name: "IntegrateWise",
        description: "The Self-Organizing Workspace",
        logo: "https://integratewise.ai/brand/integratewise/logo.svg",
        sameAs: [
          "https://twitter.com/integratewise",
          "https://linkedin.com/company/integratewise",
        ],
        ...data,
      });

    case "WebSite":
      return JSON.stringify({
        ...baseData,
        name: "Spine Workspace",
        description: "One Workbench for All Your Work",
        potentialAction: {
          "@type": "SearchAction",
          target: `${canonicalUrl}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
        ...data,
      });

    case "WebPage":
      return JSON.stringify({
        ...baseData,
        name: data?.name || "Spine Workspace",
        description: data?.description || "One Workbench for All Your Work",
        inLanguage: "en",
        ...data,
      });

    case "BlogPosting":
      return JSON.stringify({
        ...baseData,
        headline: data?.headline || "",
        description: data?.description || "",
        datePublished: data?.datePublished || "",
        dateModified: data?.dateModified || "",
        author: data?.author || {
          "@type": "Organization",
          name: "IntegrateWise",
        },
        publisher: {
          "@type": "Organization",
          name: "IntegrateWise",
          logo: "https://integratewise.ai/brand/integratewise/logo.svg",
        },
        ...data,
      });

    case "Product":
      return JSON.stringify({
        ...baseData,
        name: data?.name || "Spine Workspace",
        description: data?.description || "One Workbench for All Your Work",
        brand: {
          "@type": "Brand",
          name: "Spine Workspace",
        },
        offers: data?.offers || {
          "@type": "Offer",
          priceCurrency: "USD",
          price: "0",
          description: "Start Free",
        },
        ...data,
      });

    case "Service":
      return JSON.stringify({
        ...baseData,
        name: data?.name || "Spine Workspace",
        description: data?.description || "One Workbench for All Your Work",
        provider: {
          "@type": "Organization",
          name: "IntegrateWise",
        },
        ...data,
      });

    default:
      return JSON.stringify(baseData);
  }
}

/**
 * Generate breadcrumb JSON-LD for a page.
 */
export function generateBreadcrumbJsonLd(
  hostname: string,
  path: string,
  breadcrumbs: { name: string; path: string }[]
): string {
  const canonicalUrl = getCanonicalUrl(hostname, path);

  const items = breadcrumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: `${canonicalUrl}${crumb.path === "/" ? "" : crumb.path}`,
  }));

  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  });
}
