/**
 * Firm site security page content.
 * 
 * This file contains all content for the IntegrateWise security page.
 */

/**
 * Hero section content.
 */
export const securityHero = {
  headline: "Enterprise-Grade Security",
  subheadline:
    "Your data is safe, secure, and always under your control. We've built security into every layer of our platform.",
  cta: {
    primary: {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      external: true,
    },
    secondary: {
      label: "View Compliance Reports",
      href: "/legal/security",
    },
  },
};

/**
 * Security overview section.
 */
export const securityOverview = {
  headline: "Security First, Always",
  subheadline:
    "Security isn't an afterthought—it's the foundation of everything we build. From infrastructure to application, security is baked in at every level.",
  principles: [
    {
      icon: "shield",
      title: "Defense in Depth",
      description:
        "Multiple layers of security controls protect your data at every level of our infrastructure.",
    },
    {
      icon: "lock",
      title: "Zero Trust Architecture",
      description:
        "We verify every request, regardless of where it originates. No implicit trust, ever.",
    },
    {
      icon: "eye",
      title: "Transparency",
      description:
        "We believe in radical transparency. You always know where your data is and how it's protected.",
    },
    {
      icon: "key",
      title: "Customer Control",
      description:
        "You own your data. You control access. You decide what's shared and with whom.",
    },
  ],
};

/**
 * Security layers section.
 */
export const securityLayers = {
  headline: "Multiple Layers of Protection",
  subheadline:
    "We protect your data with industry-leading security controls at every layer.",
  layers: [
    {
      name: "Infrastructure Security",
      description:
        "Our infrastructure is built on a secure, isolated foundation with multiple layers of protection.",
      icon: "server",
      features: [
        "Isolated network segments",
        "DDoS protection",
        "Intrusion detection and prevention",
        "Automated vulnerability scanning",
        "24/7 security monitoring",
      ],
    },
    {
      name: "Network Security",
      description:
        "All network traffic is encrypted and protected with multiple layers of security.",
      icon: "globe",
      features: [
        "TLS 1.3 encryption for all traffic",
        "Mutual TLS for internal service communication",
        "Network segmentation",
        "Firewall protection",
        "VPN for internal access",
      ],
    },
    {
      name: "Application Security",
      description:
        "Our applications are built with security best practices and regularly audited.",
      icon: "app",
      features: [
        "Regular security audits",
        "Penetration testing",
        "Code reviews",
        "Dependency scanning",
        "Runtime protection",
      ],
    },
    {
      name: "Data Security",
      description:
        "Your data is encrypted at rest and in transit, with strict access controls.",
      icon: "database",
      features: [
        "AES-256 encryption at rest",
        "TLS 1.3 encryption in transit",
        "Customer-managed encryption keys",
        "Automatic key rotation",
        "Data masking and tokenization",
      ],
    },
    {
      name: "Access Security",
      description:
        "Fine-grained access controls ensure users can only access what they're authorized to see.",
      icon: "lock",
      features: [
        "Role-based access control (RBAC)",
        "Attribute-based access control (ABAC)",
        "Multi-factor authentication (MFA)",
        "Single sign-on (SSO) integration",
        "Session management",
      ],
    },
    {
      name: "Operational Security",
      description:
        "Our operations follow strict security protocols and best practices.",
      icon: "settings",
      features: [
        "24/7 security operations center",
        "Incident response team",
        "Regular security training",
        "Background checks for all employees",
        "Secure development lifecycle",
      ],
    },
  ],
};

/**
 * Encryption section.
 */
export const securityEncryption = {
  headline: "End-to-End Encryption",
  subheadline:
    "All your data is encrypted at rest and in transit using industry-standard encryption algorithms.",
  encryptionTypes: [
    {
      name: "Data at Rest",
      description:
        "All data stored in our systems is encrypted using AES-256 encryption.",
      icon: "hard-drive",
      details: [
        "AES-256 encryption algorithm",
        "Customer-managed encryption keys",
        "Automatic key rotation every 90 days",
        "Hardware security modules (HSMs)",
        "Secure key management",
      ],
    },
    {
      name: "Data in Transit",
      description:
        "All network traffic is encrypted using TLS 1.3, the most secure version of the TLS protocol.",
      icon: "network",
      details: [
        "TLS 1.3 encryption",
        "Perfect Forward Secrecy (PFS)",
        "Strong cipher suites",
        "Certificate pinning",
        "Automatic certificate management",
      ],
    },
    {
      name: "Data in Use",
      description:
        "We're investing in confidential computing technologies to encrypt data while it's being processed.",
      icon: "cpu",
      details: [
        "Confidential computing (coming soon)",
        "Secure enclaves",
        "Memory encryption",
        "Trusted execution environments",
      ],
    },
  ],
};

/**
 * Access control section.
 */
export const securityAccessControl = {
  headline: "Fine-Grained Access Control",
  subheadline:
    "Control exactly who can access what, with granular permissions and policies.",
  features: [
    {
      icon: "users",
      title: "Role-Based Access Control (RBAC)",
      description:
        "Define roles with specific permissions, and assign users to those roles.",
      capabilities: [
        "Custom role definitions",
        "Role inheritance",
        "Temporary role assignments",
        "Role-based approval workflows",
      ],
    },
    {
      icon: "filter",
      title: "Attribute-Based Access Control (ABAC)",
      description:
        "Define access policies based on user attributes, resource attributes, and context.",
      capabilities: [
        "Custom attribute definitions",
        "Context-aware policies",
        "Temporal constraints",
        "Location-based restrictions",
      ],
    },
    {
      icon: "clock",
      title: "Temporary Access",
      description:
        "Grant temporary access to users or systems without permanent permissions.",
      capabilities: [
        "Time-limited access grants",
        "One-time access tokens",
        "Access request workflows",
        "Automatic expiration",
      ],
    },
    {
      icon: "shield",
      title: "Privileged Access Management",
      description:
        "Special controls for privileged accounts and sensitive operations.",
      capabilities: [
        "Privileged session monitoring",
        "Just-in-time access",
        "Session recording",
        "Approval workflows",
      ],
    },
  ],
};

/**
 * Authentication section.
 */
export const securityAuthentication = {
  headline: "Secure Authentication",
  subheadline:
    "Multiple authentication options to fit your security requirements.",
  methods: [
    {
      name: "Password Authentication",
      description:
        "Secure password-based authentication with strong password policies.",
      icon: "key",
      features: [
        "Minimum password complexity requirements",
        "Password expiration policies",
        "Password history tracking",
        "Breached password detection",
      ],
    },
    {
      name: "Multi-Factor Authentication (MFA)",
      description:
        "Add an extra layer of security with MFA using various authentication factors.",
      icon: "mobile",
      features: [
        "Time-based one-time passwords (TOTP)",
        "SMS-based authentication",
        "Push notifications",
        "Hardware security keys",
        "Backup codes",
      ],
    },
    {
      name: "Single Sign-On (SSO)",
      description:
        "Allow users to authenticate using your existing identity provider.",
      icon: "link",
      features: [
        "SAML 2.0 support",
        "OIDC support",
        "LDAP integration",
        "Active Directory integration",
        "Custom identity providers",
      ],
    },
    {
      name: "Social Authentication",
      description:
        "Allow users to authenticate using their social accounts.",
      icon: "users",
      features: [
        "Google authentication",
        "Microsoft authentication",
        "Apple authentication",
        "GitHub authentication",
        "Other OAuth providers",
      ],
    },
  ],
};

/**
 * Compliance section.
 */
export const securityCompliance = {
  headline: "Compliance and Certifications",
  subheadline:
    "We meet the most stringent compliance requirements and undergo regular audits.",
  certifications: [
    {
      name: "SOC 2 Type II",
      description:
        "We undergo regular SOC 2 Type II audits to verify our security, availability, and confidentiality controls.",
      icon: "soc2",
      status: "Certified",
      report: "Available upon request",
    },
    {
      name: "ISO 27001",
      description:
        "Our information security management system is certified to ISO 27001 standards.",
      icon: "iso27001",
      status: "Certified",
      report: "Available upon request",
    },
    {
      name: "GDPR",
      description:
        "We are fully compliant with the General Data Protection Regulation (GDPR).",
      icon: "gdpr",
      status: "Compliant",
      features: [
        "Data subject rights support",
        "Data processing agreements",
        "Privacy by design",
        "Right to be forgotten",
      ],
    },
    {
      name: "HIPAA",
      description:
        "Our platform can be configured to meet HIPAA compliance requirements for healthcare organizations.",
      icon: "hipaa",
      status: "Available",
      features: [
        "Business associate agreements",
        "PHI protection",
        "Audit controls",
        "Access controls",
      ],
    },
    {
      name: "PCI DSS",
      description:
        "We maintain PCI DSS compliance for handling payment card data.",
      icon: "credit-card",
      status: "Compliant",
      features: [
        "Secure payment processing",
        "Tokenization",
        "Encryption",
        "Access controls",
      ],
    },
  ],
  complianceFeatures: [
    {
      icon: "file",
      title: "Compliance Reports",
      description:
        "Access comprehensive compliance reports and audit documentation.",
    },
    {
      icon: "check",
      title: "Automated Compliance Checks",
      description:
        "Continuous monitoring and automated compliance verification.",
    },
    {
      icon: "user",
      title: "Compliance Training",
      description:
        "Regular security and compliance training for all employees.",
    },
    {
      icon: "bell",
      title: "Compliance Alerts",
      description:
        "Automated alerts for compliance issues and potential violations.",
    },
  ],
};

/**
 * Data protection section.
 */
export const securityDataProtection = {
  headline: "Data Protection and Privacy",
  subheadline:
    "We take data protection seriously and implement comprehensive measures to protect your information.",
  protections: [
    {
      icon: "shield",
      title: "Data Residency",
      description:
        "Choose where your data is stored with our data residency options.",
      features: [
        "Multiple geographic regions",
        "Region-specific data storage",
        "Data sovereignty compliance",
        "Cross-border data transfer controls",
      ],
    },
    {
      icon: "lock",
      title: "Data Encryption",
      description:
        "All data is encrypted using industry-standard encryption algorithms.",
      features: [
        "AES-256 encryption at rest",
        "TLS 1.3 encryption in transit",
        "Customer-managed encryption keys",
        "Automatic key rotation",
      ],
    },
    {
      icon: "database",
      title: "Data Retention",
      description:
        "Control how long your data is retained with customizable retention policies.",
      features: [
        "Custom retention periods",
        "Automatic data deletion",
        "Legal hold support",
        "Retention policy enforcement",
      ],
    },
    {
      icon: "trash",
      title: "Data Deletion",
      description:
        "Permanently delete data when it's no longer needed, with full audit trails.",
      features: [
        "Secure data deletion",
        "Verification of deletion",
        "Audit trails",
        "Compliance with right to be forgotten",
      ],
    },
    {
      icon: "user",
      title: "Data Privacy",
      description:
        "We respect your privacy and implement strict data privacy controls.",
      features: [
        "Data minimization",
        "Purpose limitation",
        "Data subject rights",
        "Privacy impact assessments",
      ],
    },
  ],
};

/**
 * Security practices section.
 */
export const securityPractices = {
  headline: "Our Security Practices",
  subheadline:
    "We follow industry best practices and continuously improve our security posture.",
  practices: [
    {
      icon: "code",
      title: "Secure Development",
      description:
        "We follow secure development practices throughout our software development lifecycle.",
      details: [
        "Secure coding standards",
        "Code reviews",
        "Static application security testing (SAST)",
        "Dynamic application security testing (DAST)",
        "Dependency scanning",
        "Security training for developers",
      ],
    },
    {
      icon: "server",
      title: "Secure Deployment",
      description:
        "Our deployment processes include multiple layers of security controls.",
      details: [
        "Automated security testing",
        "Manual security reviews",
        "Staged deployments",
        "Rollback capabilities",
        "Immutable infrastructure",
      ],
    },
    {
      icon: "monitor",
      title: "Security Monitoring",
      description:
        "We monitor our systems 24/7 for security threats and anomalies.",
      details: [
        "Real-time threat detection",
        "Anomaly detection",
        "Intrusion detection",
        "Log analysis",
        "Security information and event management (SIEM)",
      ],
    },
    {
      icon: "bell",
      title: "Incident Response",
      description:
        "We have a dedicated incident response team ready to handle security incidents.",
      details: [
        "24/7 incident response",
        "Dedicated security team",
        "Incident response plan",
        "Communication protocols",
        "Post-incident reviews",
      ],
    },
    {
      icon: "user",
      title: "Security Training",
      description:
        "All employees receive regular security training and awareness programs.",
      details: [
        "New hire security training",
        "Ongoing security awareness",
        "Phishing simulations",
        "Role-specific training",
        "Security certification programs",
      ],
    },
    {
      icon: "check",
      title: "Compliance Audits",
      description:
        "We undergo regular audits to verify our security controls and compliance.",
      details: [
        "Internal security audits",
        "External penetration testing",
        "Compliance audits",
        "Customer security assessments",
        "Continuous improvement",
      ],
    },
  ],
};

/**
 * Trust center section.
 */
export const securityTrustCenter = {
  headline: "Security Trust Center",
  subheadline:
    "Access our comprehensive security documentation and resources.",
  resources: [
    {
      icon: "file",
      title: "Security Whitepaper",
      description:
        "Detailed overview of our security architecture and controls.",
      href: "/legal/security-whitepaper",
    },
    {
      icon: "check",
      title: "Compliance Reports",
      description:
        "Access our latest compliance reports and certifications.",
      href: "/legal/compliance-reports",
    },
    {
      icon: "shield",
      title: "Security FAQ",
      description:
        "Frequently asked questions about our security practices.",
      href: "/legal/security-faq",
    },
    {
      icon: "bell",
      title: "Security Advisories",
      description:
        "Stay informed about security updates and advisories.",
      href: "/legal/security-advisories",
    },
    {
      icon: "user",
      title: "Responsible Disclosure",
      description:
        "Report security vulnerabilities through our responsible disclosure program.",
      href: "/legal/responsible-disclosure",
    },
    {
      icon: "globe",
      title: "Trust Center",
      description:
        "Visit our Trust Center for comprehensive security information.",
      href: "https://trust.integratewise.ai",
      external: true,
    },
  ],
};

/**
 * Final CTA section.
 */
export const securityFinalCta = {
  headline: "Security You Can Trust",
  subheadline:
    "We're committed to providing the highest level of security for your data and applications.",
  cta: {
    primary: {
      label: "Start Free",
      href: "https://activation.spineworkspace.com",
      external: true,
    },
    secondary: {
      label: "View Compliance Reports",
      href: "/legal/security",
    },
  },
};
