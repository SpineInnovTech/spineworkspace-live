/**
 * Firm site pricing page content.
 * 
 * This file contains all content for the IntegrateWise pricing page.
 */

/**
 * Hero section content.
 */
export const pricingHero = {
  headline: "Simple, Transparent Pricing",
  subheadline:
    "Start free, scale as you grow. No hidden fees, no surprises.",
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

/**
 * Pricing overview section.
 */
export const pricingOverview = {
  headline: "Pricing That Scales With You",
  subheadline:
    "Whether you're a solo professional or a large enterprise, we have a plan that fits your needs and budget.",
  benefits: [
    {
      icon: "check",
      title: "No Hidden Fees",
      description:
        "All prices are transparent. No surprises, no hidden costs.",
    },
    {
      icon: "check",
      title: "Flexible Plans",
      description:
        "Choose the plan that fits your needs, and upgrade as you grow.",
    },
    {
      icon: "check",
      title: "No Long-Term Contracts",
      description:
        "Month-to-month billing with no long-term commitments required.",
    },
    {
      icon: "check",
      title: "Free Trial",
      description:
        "Try our Growth plan free for 14 days. No credit card required for Starter.",
    },
  ],
};

/**
 * Pricing tiers section.
 */
export const pricingTiers = {
  headline: "Choose Your Plan",
  subheadline: "All plans include our full platform with no feature limitations.",
  tiers: [
    {
      id: "starter",
      name: "Starter",
      price: "Free",
      period: "",
      description: "For individuals and small teams getting started.",
      tagline: "Perfect for trying out Spine Workspace",
      features: [
        { label: "Up to 5 users", included: true },
        { label: "Up to 10 connected tools", included: true },
        { label: "Basic AI assistance", included: true },
        { label: "Community support", included: true },
        { label: "Core platform features", included: true },
        { label: "Basic integrations", included: true },
        { label: "Up to 10GB storage", included: true },
        { label: "Standard security", included: true },
      ],
      limitations: [
        "No advanced automation",
        "No priority support",
        "No custom integrations",
        "No SSO",
      ],
      cta: {
        label: "Get Started",
        href: "https://activation.spineworkspace.com",
        external: true,
        variant: "primary",
      },
      popular: false,
    },
    {
      id: "growth",
      name: "Growth",
      price: "$29",
      period: "/user/month",
      description: "For growing teams that need more power.",
      tagline: "Most popular choice",
      features: [
        { label: "Up to 50 users", included: true },
        { label: "Up to 50 connected tools", included: true },
        { label: "Advanced AI assistance", included: true },
        { label: "Priority support", included: true },
        { label: "All platform features", included: true },
        { label: "Standard integrations", included: true },
        { label: "Up to 100GB storage", included: true },
        { label: "Enhanced security", included: true },
        { label: "Custom branding", included: true },
        { label: "Basic automation", included: true },
      ],
      limitations: [
        "No custom integrations",
        "No dedicated support",
        "No SLA guarantees",
      ],
      cta: {
        label: "Start Free Trial",
        href: "https://activation.spineworkspace.com",
        external: true,
        variant: "primary",
      },
      popular: true,
      discount: "14-day free trial",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "For organizations with complex needs.",
      tagline: "Custom pricing for your organization",
      features: [
        { label: "Unlimited users", included: true },
        { label: "Unlimited connected tools", included: true },
        { label: "Dedicated AI assistance", included: true },
        { label: "24/7 enterprise support", included: true },
        { label: "All platform features", included: true },
        { label: "All integrations", included: true },
        { label: "Unlimited storage", included: true },
        { label: "Enterprise-grade security", included: true },
        { label: "Custom development", included: true },
        { label: "SLA guarantees", included: true },
        { label: "Dedicated infrastructure", included: true },
        { label: "Custom integrations", included: true },
        { label: "SSO and SAML", included: true },
        { label: "Advanced automation", included: true },
        { label: "Custom reporting", included: true },
      ],
      limitations: [],
      cta: {
        label: "Book a Demo",
        href: "/company/contact",
        variant: "outline",
      },
      popular: false,
    },
  ],
  comparisonNote: "All features are available across plans. The difference is in scale and support.",
};

/**
 * Add-ons section.
 */
export const pricingAddons = {
  headline: "Optional Add-Ons",
  subheadline:
    "Enhance your plan with optional add-ons for specific needs.",
  addons: [
    {
      name: "Additional Storage",
      description: "Add more storage for your growing data needs.",
      pricing: "$10/GB/month",
      features: [
        "Scalable storage",
        "High availability",
        "Automatic backups",
        "Encrypted at rest",
      ],
      cta: {
        label: "Add Storage",
        href: "/company/contact",
      },
    },
    {
      name: "Custom Integrations",
      description: "Build custom integrations for your unique tools and systems.",
      pricing: "Custom",
      features: [
        "Dedicated integration development",
        "Custom connector development",
        "API development",
        "Ongoing maintenance",
      ],
      cta: {
        label: "Request a Quote",
        href: "/company/contact",
      },
    },
    {
      name: "Premium Support",
      description: "Get priority access to our support team.",
      pricing: "Custom",
      features: [
        "24/7 priority support",
        "Dedicated account manager",
        "Guaranteed response times",
        "Proactive monitoring",
      ],
      cta: {
        label: "Upgrade Support",
        href: "/company/contact",
      },
    },
    {
      name: "Training and Onboarding",
      description: "Get your team up to speed with comprehensive training.",
      pricing: "Custom",
      features: [
        "Custom training programs",
        "On-site training",
        "Documentation",
        "Certification",
      ],
      cta: {
        label: "Request Training",
        href: "/company/contact",
      },
    },
  ],
};

/**
 * Solution-specific pricing section.
 */
export const pricingSolutions = {
  headline: "Solution-Specific Pricing",
  subheadline:
    "Some solutions have specialized pricing models. All solutions are available across all plans.",
  note: "Solution workbenches are included with all plans. The following are optional enhancements:",
  solutionPricing: [
    {
      solution: "Customer Success",
      description: "Advanced features for Customer Success teams",
      features: [
        "Account health scoring",
        "Renewal tracking",
        "Automated workflows",
        "Custom dashboards",
      ],
      pricing: "Included in all plans",
    },
    {
      solution: "Revenue Operations",
      description: "Enhanced capabilities for RevOps teams",
      features: [
        "Pipeline management",
        "Forecasting",
        "Handoff automation",
        "Data quality monitoring",
      ],
      pricing: "Included in all plans",
    },
    {
      solution: "Finance",
      description: "Specialized tools for Finance teams",
      features: [
        "Revenue tracking",
        "Risk monitoring",
        "Collections management",
        "Audit trails",
      ],
      pricing: "Included in all plans",
    },
  ],
};

/**
 * FAQ section.
 */
export const pricingFaq = {
  headline: "Frequently Asked Questions",
  subheadline: "Get answers to common questions about our pricing.",
  questions: [
    {
      question: "Is there a free trial?",
      answer:
        "Yes! Our Starter plan is completely free with no time limit. Our Growth plan includes a 14-day free trial, and our Enterprise plan is available for evaluation through a demo.",
    },
    {
      question: "Do I need a credit card to start?",
      answer:
        "No credit card is required for our Starter plan. For our Growth plan's free trial, we do require a credit card, but you won't be charged until the trial period ends.",
    },
    {
      question: "Can I upgrade or downgrade my plan?",
      answer:
        "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and you'll be billed proportionally for the remaining time in your billing cycle.",
    },
    {
      question: "Are there any setup fees?",
      answer:
        "No, there are no setup fees. All our plans include free setup and onboarding.",
    },
    {
      question: "Do you offer discounts for non-profits or educational institutions?",
      answer:
        "Yes, we offer discounts for non-profits and educational institutions. Please contact us to learn more about our discount programs.",
    },
    {
      question: "Can I pay annually?",
      answer:
        "Yes! Annual payment is available for all plans and includes a discount. Contact us for a custom quote.",
    },
    {
      question: "What happens if I exceed my plan limits?",
      answer:
        "If you exceed your plan limits, we'll notify you and give you the option to upgrade. You won't be charged overage fees without your consent.",
    },
    {
      question: "Do you offer custom pricing for large organizations?",
      answer:
        "Yes, our Enterprise plan is designed for large organizations with custom needs. Contact us for a personalized quote.",
    },
    {
      question: "Are there any hidden fees?",
      answer:
        "No, all our prices are transparent. There are no hidden fees or surprise charges.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept all major credit cards, as well as bank transfers for Enterprise plans. We also support payment through various procurement systems.",
    },
    {
      question: "Do you offer a money-back guarantee?",
      answer:
        "Yes, we offer a 30-day money-back guarantee for all our paid plans. If you're not satisfied, we'll refund your payment in full.",
    },
    {
      question: "Can I cancel my subscription at any time?",
      answer:
        "Yes, you can cancel your subscription at any time. There are no long-term contracts or cancellation fees.",
    },
  ],
};

/**
 * Comparison table section.
 */
export const pricingComparison = {
  headline: "Plan Comparison",
  subheadline: "Compare our plans side by side to find the right fit for your needs.",
  comparisonTable: {
    plans: ["Starter", "Growth", "Enterprise"],
    categories: [
      {
        name: "Users",
        features: [
          { label: "Maximum Users", values: ["5", "50", "Unlimited"] },
        ],
      },
      {
        name: "Connections",
        features: [
          { label: "Connected Tools", values: ["10", "50", "Unlimited"] },
          { label: "Custom Integrations", values: ["No", "No", "Yes"] },
        ],
      },
      {
        name: "Storage",
        features: [
          { label: "Storage", values: ["10GB", "100GB", "Unlimited"] },
        ],
      },
      {
        name: "AI Features",
        features: [
          { label: "AI Assistance", values: ["Basic", "Advanced", "Dedicated"] },
          { label: "Automation", values: ["No", "Basic", "Advanced"] },
        ],
      },
      {
        name: "Support",
        features: [
          { label: "Support", values: ["Community", "Priority", "24/7 Enterprise"] },
          { label: "Dedicated Account Manager", values: ["No", "No", "Yes"] },
          { label: "SLA Guarantees", values: ["No", "No", "Yes"] },
        ],
      },
      {
        name: "Security",
        features: [
          { label: "Security Level", values: ["Standard", "Enhanced", "Enterprise"] },
          { label: "SSO/SAML", values: ["No", "No", "Yes"] },
        ],
      },
      {
        name: "Features",
        features: [
          { label: "All Platform Features", values: ["Yes", "Yes", "Yes"] },
          { label: "All Integrations", values: ["Basic", "Standard", "All"] },
          { label: "Custom Branding", values: ["No", "Yes", "Yes"] },
          { label: "Custom Development", values: ["No", "No", "Yes"] },
        ],
      },
    ],
  },
};

/**
 * Customer stories section.
 */
export const pricingStories = {
  headline: "What Our Customers Say",
  subheadline:
    "See how teams of all sizes are using Spine Workspace to transform their productivity.",
  stories: [
    {
      quote: "Spine Workspace has transformed how our team works. We've eliminated hours of tool-hopping each day and can now focus on what really matters.",
      author: "Sarah Johnson",
      title: "Head of Operations",
      company: "TechStart Inc.",
      plan: "Growth",
      savings: "$50,000/year in productivity gains",
    },
    {
      quote: "The Starter plan was perfect for getting our team on board. We were up and running in minutes, and the value was immediately clear.",
      author: "Mark Chen",
      title: "Founder",
      company: "GrowFast",
      plan: "Starter",
      savings: "20 hours/month in time savings",
    },
    {
      quote: "As a large enterprise, we needed a solution that could scale with our complex needs. Spine Workspace has exceeded our expectations.",
      author: "Lisa Rodriguez",
      title: "CTO",
      company: "Enterprise Co.",
      plan: "Enterprise",
      savings: "$200,000/year in efficiency gains",
    },
  ],
};

/**
 * Final CTA section.
 */
export const pricingFinalCta = {
  headline: "Ready to Get Started?",
  subheadline:
    "Join thousands of teams who are already using Spine Workspace to eliminate tool-hopping and focus on what matters.",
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
