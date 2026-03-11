import React from "react";
import { Layers } from "lucide-react";

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const navigate = (hash: string) => {
    if (onNavigate) {
      window.location.hash = hash;
      onNavigate(hash || "home");
    }
  };

  const footerLinks = {
    Product: [
      { label: "Platform", hash: "platform-overview" },
      { label: "Features", hash: "features" },
      { label: "Architecture", hash: "architecture" },
      { label: "How It Works", hash: "platform-overview" },
      { label: "Integrations", hash: "platform-overview" },
      { label: "Pricing", hash: "pricing" },
    ],
    "Use Cases": [
      { label: "Revenue Operations", hash: "use-cases" },
      { label: "Customer Success", hash: "use-cases" },
      { label: "Sales", hash: "use-cases" },
      { label: "Marketing", hash: "use-cases" },
    ],
    Resources: [
      { label: "Blog", hash: "blog" },
      { label: "Documentation", hash: "documentation" },
      { label: "Community", hash: "resources" },
    ],
    Company: [
      { label: "About", hash: "home" },
      { label: "Careers", hash: "careers" },
      { label: "Contact", hash: "contact" },
    ],
  };

  return (
    <footer className="bg-secondary border-t border-border">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 sm:gap-12 px-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <button
              onClick={() => onNavigate && navigate("home")}
              className="flex items-center gap-2 mb-5"
            >
              <div className="w-7 h-7 bg-primary rounded-[8px] flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <span
                className="text-foreground tracking-[-0.02em]"
                style={{ fontSize: "1rem", fontWeight: 600 }}
              >
                IntegrateWise
              </span>
            </button>
            <p
              className="text-muted-foreground max-w-[200px]"
              style={{ fontSize: "13px", lineHeight: 1.6 }}
            >
              The universal cognitive operating system for modern teams.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4
                className="text-foreground mb-4 font-semibold text-[13px]"
              >
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={`#${link.hash}`}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          navigate(link.hash);
                        }
                      }}
                      className="text-muted-foreground hover:text-foreground transition-colors text-[13px]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 px-8">
          <p className="text-muted-foreground text-[13px]">
            &copy; 2026 IntegrateWise. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {[
              { label: "Privacy", hash: "privacy" },
              { label: "Terms", hash: "terms" },
              { label: "Cookies", hash: "legal" },
            ].map((item) => (
              <a
                key={item.label}
                href={`#${item.hash}`}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    navigate(item.hash);
                  }
                }}
                className="text-muted-foreground hover:text-foreground transition-colors text-[13px]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
