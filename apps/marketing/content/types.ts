export type SharedRouteSlug =
  | "home"
  | "platform"
  | "pricing"
  | "login"
  | "signup"
  | "solutions"
  | "about"
  | "contact"
  | "book-demo"
  | "security"
  | "integrations"
  | "docs";

export type SolutionSlug =
  | "founderops"
  | "sales"
  | "account-success"
  | "technical-account-success"
  | "businessops"
  | "finance"
  | "revops"
  | "marketing"
  | "content"
  | "service"
  | "productengineering"
  | "personal"
  | "humanresources"
  | "legal"
  | "support"
  | "ops"
  | "brandstore"
  | "orgmemory";

export type RoutePath =
  | "/"
  | "/platform"
  | "/pricing"
  | "/login"
  | "/signup"
  | "/solutions"
  | `/solutions/${SolutionSlug}`
  | "/about"
  | "/contact"
  | "/book-demo"
  | "/security"
  | "/integrations"
  | "/docs";

export interface SEOContent {
  title: string;
  description: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
}

export interface CTA {
  label: string;
  href: RoutePath | string;
  variant?: "primary" | "secondary" | "ghost";
}

export interface HeroContent {
  eyebrow?: string;
  title: string;
  subtitle: string;
  primaryCta: CTA;
  secondaryCta?: CTA;
}

export interface FeatureItem {
  title: string;
  description: string;
}

export interface OutcomeItem {
  title: string;
  description: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface PricingPlanSummary {
  id: "starter" | "growth" | "enterprise";
  name: string;
  priceLabel: string;
  description: string;
  highlights: string[];
  cta: CTA;
}

export interface DomainPricingBlock {
  eyebrow?: string;
  title: string;
  description: string;
  recommendedPlanId: PricingPlanSummary["id"];
  startingPriceLabel: string;
  includes: string[];
  enterpriseNote?: string;
  cta: CTA;
}

export interface SolutionPageContent {
  slug: SolutionSlug;
  path: `/solutions/${SolutionSlug}`;
  domainLabel: string;
  shortDescription: string;
  seo: SEOContent;
  hero: HeroContent;
  audience: string[];
  challenges: string[];
  features: FeatureItem[];
  workflows: string[];
  outcomes: OutcomeItem[];
  pricing: DomainPricingBlock;
  faqs: FAQItem[];
}

export interface StaticPageContent {
  slug: SharedRouteSlug;
  path: RoutePath;
  seo: SEOContent;
  hero?: HeroContent;
  sections?: Array<{
    id: string;
    title: string;
    body?: string;
    bullets?: string[];
    features?: FeatureItem[];
    ctas?: CTA[];
  }>;
}

export interface NavItem {
  label: string;
  href: RoutePath | string;
  description?: string;
}

export interface HeaderNavigation {
  product: NavItem[];
  solutions: NavItem[];
  company: NavItem[];
  utility: NavItem[];
}

export interface FooterNavigationGroup {
  title: string;
  items: NavItem[];
}
