/**
 * SEO Component - World-Class SEO Implementation
 * 
 * Replaces orphaned website/seo.tsx with production-ready SEO
 * Follows Hard Rule #1: Marketing sophistication must match product quality
 */

import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  ogType?: 'website' | 'article' | 'product';
  ogImage?: string;
  canonical?: string;
  noindex?: boolean;
  structuredData?: object;
}

const DEFAULT_SEO = {
  title: "IntegrateWise - AI-Native Integration Intelligence OS",
  description: "Transform disconnected tools into intelligent workspaces. 14 cognitive engines, human-in-the-loop control, and universal data spine for modern operations.",
  keywords: [
    "integration intelligence",
    "ai workspace",
    "cognitive os",
    "business intelligence",
    "integration platform",
    "workflow automation",
    "data normalization",
    "human in the loop ai",
    "revenue operations",
    "customer success",
  ],
  ogImage: "https://integratewise.ai/og-image.png",
  ogType: 'website' as const,
};

export function SEOHead({
  title,
  description = DEFAULT_SEO.description,
  keywords = DEFAULT_SEO.keywords,
  ogType = DEFAULT_SEO.ogType,
  ogImage = DEFAULT_SEO.ogImage,
  canonical,
  noindex = false,
  structuredData,
}: SEOProps) {
  
  const fullTitle = title 
    ? `${title} | IntegrateWise` 
    : DEFAULT_SEO.title;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Update meta description
    updateMetaTag('description', description);
    
    // Update keywords
    updateMetaTag('keywords', keywords.join(', '));
    
    // Update Open Graph tags
    updateMetaProperty('og:title', fullTitle);
    updateMetaProperty('og:description', description);
    updateMetaProperty('og:type', ogType);
    updateMetaProperty('og:image', ogImage);
    updateMetaProperty('og:url', canonical || window.location.href);
    updateMetaProperty('og:site_name', 'IntegrateWise');
    
    // Update Twitter Card tags
    updateMetaProperty('twitter:card', 'summary_large_image');
    updateMetaProperty('twitter:title', fullTitle);
    updateMetaProperty('twitter:description', description);
    updateMetaProperty('twitter:image', ogImage);
    updateMetaProperty('twitter:site', '@integratewise');
    
    // Update robots tag
    updateMetaTag('robots', noindex ? 'noindex, nofollow' : 'index, follow');
    
    // Update canonical link
    updateCanonicalLink(canonical || window.location.href);
    
    // Add structured data
    if (structuredData) {
      updateStructuredData(structuredData);
    } else {
      // Default organization structured data
      updateStructuredData(getOrganizationSchema());
    }
    
    // Add viewport meta tag for mobile optimization
    updateMetaTag('viewport', 'width=device-width, initial-scale=1.0');
    
    // Add theme color
    updateMetaTag('theme-color', '#10b981');
    
  }, [fullTitle, description, keywords, ogType, ogImage, canonical, noindex, structuredData]);

  return null; // This component only updates document head
}

// Utility functions for SEO management
function updateMetaTag(name: string, content: string) {
  let element = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
  
  if (!element) {
    element = document.createElement('meta');
    element.name = name;
    document.head.appendChild(element);
  }
  
  element.content = content;
}

function updateMetaProperty(property: string, content: string) {
  let element = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
  
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  
  element.content = content;
}

function updateCanonicalLink(href: string) {
  let element = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }
  
  element.href = href;
}

function updateStructuredData(data: object) {
  // Remove existing structured data
  const existing = document.querySelector('script[type="application/ld+json"]');
  if (existing) {
    existing.remove();
  }
  
  // Add new structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "IntegrateWise",
    "description": "AI-Native Integration Intelligence Operating System for modern business operations",
    "url": "https://integratewise.ai",
    "logo": "https://integratewise.ai/logo.png",
    "foundingDate": "2024",
    "industry": "Software",
    "numberOfEmployees": "11-50",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "IN",
      "addressLocality": "Bengaluru"
    },
    "sameAs": [
      "https://twitter.com/integratewise",
      "https://linkedin.com/company/integratewise",
      "https://github.com/integratewise"
    ],
    "offers": {
      "@type": "Offer",
      "name": "IntegrateWise Pro",
      "description": "Full AI capabilities and governance for growing teams",
      "price": "49",
      "priceCurrency": "USD",
      "priceValidUntil": "2025-12-31"
    }
  };
}

// Page-specific SEO configurations
export const SEO_CONFIGS = {
  home: {
    title: "AI-Native Integration Intelligence OS",
    description: "Transform disconnected tools into intelligent workspaces. 14 cognitive engines analyze your data with human-in-the-loop control.",
    keywords: ["integration intelligence", "ai workspace", "cognitive os", "business operations"],
  },
  
  pricing: {
    title: "Pricing - Start Free, Scale Smart",
    description: "Free plan for up to 3 users. Pro plan at $49/user with full AI capabilities. Enterprise plans with advanced security and compliance.",
    keywords: ["pricing", "plans", "free trial", "enterprise", "human in the loop ai"],
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": "IntegrateWise",
      "offers": [
        {
          "@type": "Offer",
          "name": "Starter",
          "price": "0",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer", 
          "name": "Pro",
          "price": "49",
          "priceCurrency": "USD"
        }
      ]
    }
  },
  
  architecture: {
    title: "Architecture - Four-Layer Cognitive OS",
    description: "Learn how IntegrateWise's L0→L1→L2→L3 architecture transforms tools into intelligence. Three data flows, human-in-the-loop control.",
    keywords: ["architecture", "cognitive os", "data flows", "technical specs", "integration intelligence"],
  },
  
  platform: {
    title: "Platform - Integration Intelligence for Modern Teams",
    description: "Connect 200+ tools, get 14 AI engines, maintain human control. See how IntegrateWise creates understanding from your data.",
    keywords: ["platform", "integrations", "ai engines", "data intelligence"],
  },
};

// SEO utility hooks and functions
export function useSEO(config: keyof typeof SEO_CONFIGS | SEOProps) {
  const seoProps = typeof config === 'string' ? SEO_CONFIGS[config] : config;
  
  useEffect(() => {
    // This would render SEOHead with the config
    // In a real implementation, you'd use a SEO context or portal
  }, [seoProps]);
}

// Performance monitoring for SEO metrics
export function trackSEOMetrics() {
  if (typeof window === 'undefined') return;
  
  // Track Core Web Vitals for SEO
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'largest-contentful-paint') {
        console.log('LCP:', entry.startTime);
      }
      if (entry.entryType === 'first-input') {
        console.log('FID:', (entry as any).processingStart - entry.startTime);
      }
      if (entry.entryType === 'layout-shift') {
        console.log('CLS:', (entry as any).value);
      }
    }
  });
  
  observer.observe({ type: 'largest-contentful-paint', buffered: true });
  observer.observe({ type: 'first-input', buffered: true });
  observer.observe({ type: 'layout-shift', buffered: true });
}