/** Canonical public language for the marketing application. */
export const MARKETING_POSITIONING = {
  companyName: "IntegrateWise",
  productName: "Spine Workspace",
  category: "The Self-Organizing Workspace",
  platformCategory: "Operational Continuity Platform",
  tagline: "One spine. Every operation. Governed.",
  coreDoctrine: "Reasoning can be rented. Continuity must be owned.",
  summary:
    "Spine Workspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now. Not a dashboard. A compiled projection of work.",
  access: {
    href: "https://activation.spineworkspace.com",
    label: "Start Workspace Free",
  },
  cta: {
    primary: {
      href: "/spine-workspace",
      label: "Explore Spine Workspace",
    },
    secondary: {
      href: "/platform",
      label: "Explore IntegrateWise Platform",
    },
    demo: {
      href: "/demo",
      label: "See Guided Demo",
    },
    activation: {
      href: "https://activation.spineworkspace.com",
      label: "Start Activation",
    },
  },
} as const;
