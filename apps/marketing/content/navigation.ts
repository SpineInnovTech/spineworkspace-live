import type { FooterNavigationGroup, HeaderNavigation } from "./types";
import { SOLUTIONS } from "./solutions";

export const HEADER_NAVIGATION: HeaderNavigation = {
  product: [
    {
      label: "Platform",
      href: "/platform",
      description:
        "One Access, Adaptive Spine, Capability Fabric, Continuity Platform, and governed execution.",
    },
    {
      label: "Integrations",
      href: "/integrations",
      description: "Connect operational systems and capabilities into one governed workspace.",
    },
    {
      label: "Security",
      href: "/security",
      description: "Governance, trust boundaries, and controlled execution.",
    },
  ],
  solutions: [
    { label: "All solutions", href: "/solutions" },
    ...SOLUTIONS.map((solution) => ({
      label: solution.domainLabel,
      href: solution.path,
      description: solution.shortDescription,
    })),
  ],
  company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Docs", href: "/docs" },
  ],
  utility: [
    { label: "Pricing", href: "/pricing" },
    { label: "Login", href: "/login" },
    { label: "Sign up", href: "/signup" },
  ],
};

export const FOOTER_NAVIGATION: FooterNavigationGroup[] = [
  {
    title: "Product",
    items: [
      { label: "Platform", href: "/platform" },
      { label: "Pricing", href: "/pricing" },
      { label: "Integrations", href: "/integrations" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    title: "Solutions",
    items: [
      { label: "All solutions", href: "/solutions" },
      ...SOLUTIONS.map((solution) => ({
        label: solution.domainLabel,
        href: solution.path,
      })),
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Book a demo", href: "/book-demo" },
      { label: "Docs", href: "/docs" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Login", href: "/login" },
      { label: "Sign up", href: "/signup" },
    ],
  },
];
