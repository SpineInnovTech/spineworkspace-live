/**
 * Firm site platform page content.
 * 
 * This file contains all content for the IntegrateWise platform page.
 */

/**
 * Hero section content.
 */
export const platformHero = {
  headline: "The Platform Behind Your Workspace",
  subheadline:
    "Spine Workspace is built on a powerful, extensible platform that connects, organizes, and presents your work in entirely new ways.",
  cta: {
    primary: {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      external: true,
    },
    secondary: {
      label: "See How It Works",
      href: "/how-it-works",
    },
  },
};

/**
 * Platform overview section.
 */
export const platformOverview = {
  headline: "A New Way to Work",
  subheadline:
    "Traditional workspaces force you to adapt to their structure. Spine Workspace adapts to you, assembling the work based on your context and needs.",
  pillars: [
    {
      icon: "connect",
      title: "Connect Once",
      description:
        "Connect all your tools once, and they work together seamlessly. No more duplicate data entry or manual syncing.",
      benefits: [
        "Hundreds of pre-built integrations",
        "Custom connector support",
        "Real-time data synchronization",
        "No code configuration",
      ],
    },
    {
      icon: "context",
      title: "Assemble Context",
      description:
        "Artificial intelligence automatically assembles the context you need for each task. No more hunting for information.",
      benefits: [
        "AI-powered context assembly",
        "Automatic relationship mapping",
        "Smart prioritization",
        "Provenance tracking",
      ],
    },
    {
      icon: "work",
      title: "Work From One Surface",
      description:
        "Do all your work from a single, unified interface. The workbench adapts to your current task and presents only what's relevant.",
      benefits: [
        "Task-specific workspaces",
        "Adaptive UI",
        "Focused work modes",
        "Distraction-free interface",
      ],
    },
    {
      icon: "secure",
      title: "Enterprise Security",
      description:
        "Built for the most demanding security requirements. Your data is always safe, secure, and under your control.",
      benefits: [
        "SOC 2 Type II compliant",
        "End-to-end encryption",
        "Fine-grained access control",
        "Comprehensive audit trails",
      ],
    },
  ],
};

/**
 * Architecture section.
 */
export const platformArchitecture = {
  headline: "Built for Scale and Flexibility",
  subheadline:
    "Our platform architecture is designed to handle the most complex enterprise environments while remaining simple for individuals.",
  layers: [
    {
      name: "Integration Layer",
      description:
        "Hundreds of pre-built connectors plus a flexible framework for custom integrations.",
      icon: "plug",
      features: [
        "REST API support",
        "GraphQL support",
        "Webhook support",
        "Database connectors",
        "File system connectors",
      ],
    },
    {
      name: "Data Layer",
      description:
        "Unified data model that normalizes information from all your connected sources.",
      icon: "database",
      features: [
        "Automatic schema mapping",
        "Real-time synchronization",
        "Historical data tracking",
        "Data quality monitoring",
        "Deduplication",
      ],
    },
    {
      name: "Context Layer",
      description:
        "Intelligent context assembly that understands relationships between your data.",
      icon: "network",
      features: [
        "Entity resolution",
        "Relationship mapping",
        "Temporal context",
        "Intent detection",
        "Automatic tagging",
      ],
    },
    {
      name: "Presentation Layer",
      description:
        "Adaptive user interfaces that present information in the most useful way for your current task.",
      icon: "monitor",
      features: [
        "Role-based views",
        "Task-specific layouts",
        "Context-aware UI",
        "Progressive disclosure",
        "Customizable dashboards",
      ],
    },
    {
      name: "Governance Layer",
      description:
        "Comprehensive governance features that ensure security, compliance, and control.",
      icon: "shield",
      features: [
        "Access control",
        "Audit logging",
        "Data classification",
        "Retention policies",
        "Compliance reporting",
      ],
    },
  ],
};

/**
 * Capabilities section.
 */
export const platformCapabilities = {
  headline: "Platform Capabilities",
  subheadline: "Everything you need to build your ideal workspace.",
  capabilities: [
    {
      icon: "extensions",
      title: "Extensible Architecture",
      description:
        "Build custom extensions, integrations, and workflows on top of our platform.",
      features: [
        "Plugin architecture",
        "Custom workflows",
        "API access",
        "Webhook support",
      ],
    },
    {
      icon: "ai",
      title: "Artificial Intelligence",
      description:
        "AI is at the core of our platform, powering context assembly, automation, and insights.",
      features: [
        "Natural language processing",
        "Machine learning models",
        "Predictive analytics",
        "Automated workflows",
      ],
    },
    {
      icon: "automation",
      title: "Automation Engine",
      description:
        "Automate repetitive tasks and workflows to free up your time for high-value work.",
      features: [
        "Visual workflow builder",
        "Trigger-based automation",
        "Scheduled tasks",
        "Error handling",
      ],
    },
    {
      icon: "collaboration",
      title: "Collaboration Features",
      description:
        "Work together with your team in real-time, with full context and visibility.",
      features: [
        "Real-time collaboration",
        "Shared workspaces",
        "Task assignment",
        "Comments and discussions",
      ],
    },
    {
      icon: "analytics",
      title: "Analytics and Insights",
      description:
        "Gain deep insights into your work patterns, productivity, and business metrics.",
      features: [
        "Usage analytics",
        "Productivity metrics",
        "Custom reports",
        "Real-time dashboards",
      ],
    },
    {
      icon: "mobile",
      title: "Mobile Access",
      description:
        "Access your workbench from anywhere, on any device.",
      features: [
        "Responsive design",
        "Mobile apps",
        "Offline support",
        "Push notifications",
      ],
    },
  ],
};

/**
 * Integration ecosystem section.
 */
export const platformIntegrations = {
  headline: "Connect to Your World",
  subheadline:
    "We connect to the tools you already use, plus thousands more through our marketplace.",
  categories: [
    {
      name: "CRM",
      description: "Customer relationship management systems",
      examples: ["Salesforce", "HubSpot", "Pipedrive", "Zoho CRM"],
      icon: "users",
    },
    {
      name: "Email",
      description: "Email platforms and services",
      examples: ["Gmail", "Outlook", "Exchange", "IMAP"],
      icon: "mail",
    },
    {
      name: "Support",
      description: "Customer support and ticketing systems",
      examples: ["Zendesk", "Intercom", "Freshdesk", "Help Scout"],
      icon: "headphones",
    },
    {
      name: "Billing",
      description: "Billing, invoicing, and payment systems",
      examples: ["Stripe", "Zuora", "Chargebee", "Recurly"],
      icon: "credit-card",
    },
    {
      name: "Project Management",
      description: "Project and task management tools",
      examples: ["Jira", "Asana", "Trello", "Linear"],
      icon: "check-square",
    },
    {
      name: "Communication",
      description: "Team communication and collaboration tools",
      examples: ["Slack", "Microsoft Teams", "Discord", "Zoom"],
      icon: "message-square",
    },
    {
      name: "Databases",
      description: "Database and data storage systems",
      examples: ["PostgreSQL", "MySQL", "MongoDB", "Snowflake"],
      icon: "database",
    },
    {
      name: "Cloud Storage",
      description: "Cloud storage and file sharing services",
      examples: ["Google Drive", "Dropbox", "Box", "OneDrive"],
      icon: "cloud",
    },
  ],
  cta: {
    label: "Explore Integrations",
    href: "/integrations",
  },
};

/**
 * Developer resources section.
 */
export const platformDevelopers = {
  headline: "Build on Our Platform",
  subheadline:
    "Extend, customize, and integrate with our platform using our comprehensive developer tools.",
  resources: [
    {
      icon: "code",
      title: "Developer Documentation",
      description:
        "Comprehensive documentation for building integrations and extensions.",
      href: "/docs",
      external: true,
    },
    {
      icon: "api",
      title: "REST API",
      description:
        "Full-featured REST API for programmatic access to our platform.",
      href: "/docs/api",
      external: true,
    },
    {
      icon: "sdk",
      title: "SDKs",
      description:
        "Official SDKs for popular programming languages and frameworks.",
      href: "/docs/sdks",
      external: true,
    },
    {
      icon: "cli",
      title: "CLI Tools",
      description:
        "Command-line tools for managing your workspace and integrations.",
      href: "/docs/cli",
      external: true,
    },
    {
      icon: "plugins",
      title: "Plugin Development",
      description:
        "Build and publish custom plugins to extend our platform's functionality.",
      href: "/docs/plugins",
      external: true,
    },
    {
      icon: "webhooks",
      title: "Webhooks",
      description:
        "Receive real-time notifications for events in your workspace.",
      href: "/docs/webhooks",
      external: true,
    },
  ],
  cta: {
    label: "Developer Portal",
    href: "/docs",
    external: true,
  },
};

/**
 * Security section.
 */
export const platformSecurity = {
  headline: "Enterprise-Grade Security",
  subheadline:
    "Your data is safe, secure, and always under your control.",
  principles: [
    {
      icon: "lock",
      title: "Data Encryption",
      description:
        "All data is encrypted at rest and in transit using industry-standard encryption algorithms.",
      details: [
        "AES-256 encryption for data at rest",
        "TLS 1.3 for data in transit",
        "Automatic key rotation",
        "Customer-managed encryption keys",
      ],
    },
    {
      icon: "key",
      title: "Access Control",
      description:
        "Fine-grained access control ensures that users can only access the data and features they're authorized to see.",
      details: [
        "Role-based access control (RBAC)",
        "Attribute-based access control (ABAC)",
        "Temporary access grants",
        "Access request workflows",
      ],
    },
    {
      icon: "eye",
      title: "Audit and Compliance",
      description:
        "Comprehensive audit logging and compliance features to meet the most stringent requirements.",
      details: [
        "Complete audit trails",
        "SOC 2 Type II compliance",
        "GDPR compliance",
        "HIPAA compliance (available)",
        "Custom compliance frameworks",
      ],
    },
    {
      icon: "shield",
      title: "Data Protection",
      description:
        "Your data is protected with multiple layers of security controls and monitoring.",
      details: [
        "DDoS protection",
        "Intrusion detection",
        "Anomaly detection",
        "Data loss prevention",
      ],
    },
  ],
  certifications: [
    { name: "SOC 2 Type II", icon: "soc2" },
    { name: "ISO 27001", icon: "iso27001" },
    { name: "GDPR Compliant", icon: "gdpr" },
    { name: "HIPAA Compliant", icon: "hipaa" },
  ],
};

/**
 * Pricing section (repeated from homepage for consistency).
 */
export const platformPricing = {
  headline: "Platform Pricing",
  subheadline:
    "Our platform is available as part of all Spine Workspace plans. Enterprise pricing available for custom deployments.",
  tiers: [
    {
      id: "platform-starter",
      name: "Platform Access",
      price: "Included",
      description: "Full platform access with all core features.",
      features: [
        "Unlimited integrations",
        "AI-powered context assembly",
        "Basic automation",
        "Standard support",
      ],
      cta: {
        label: "Included with all plans",
        href: "/pricing",
        variant: "outline",
      },
    },
    {
      id: "platform-enterprise",
      name: "Enterprise Platform",
      price: "Custom",
      description: "Custom platform deployment with enterprise features.",
      features: [
        "Dedicated infrastructure",
        "Custom integrations",
        "Advanced automation",
        "Priority support",
        "SLA guarantees",
      ],
      cta: {
        label: "Contact Sales",
        href: "/company/contact",
        variant: "primary",
      },
    },
  ],
};

/**
 * Final CTA section.
 */
export const platformFinalCta = {
  headline: "Ready to Build Your Ideal Workspace?",
  subheadline:
    "Our platform gives you the foundation to create a workspace that works the way you do.",
  cta: {
    primary: {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      external: true,
    },
    secondary: {
      label: "Book a Demo",
      href: "/company/contact",
    },
  },
};
