"use client";

import { Check, Link as LinkIcon, Plug, ShieldCheck, Zap } from "lucide-react";

export function PlatformFeatures() {
  const features = [
    {
      title: "Connect Once, Use Everywhere",
      description:
        "Connect your tools once through our secure gateway. Your workbench can then access all the data you need without requiring separate logins.",
      icon: LinkIcon,
      color: "#d4a574",
    },
    {
      title: "Assemble Context Automatically",
      description:
        "The platform pulls together information from all your connected tools and assembles it into the context you need for the work in front of you.",
      icon: Zap,
      color: "#7a9e8b",
    },
    {
      title: "Work From One Surface",
      description:
        "Reply to emails, update records, take actions - all from the workbench. The platform routes your actions to the right tool and verifies completion.",
      icon: Plug,
      color: "#8ec7e8",
    },
    {
      title: "Enterprise-Grade Security",
      description:
        "Your data stays secure with zero client credentials, policy-gated actions, and end-to-end verification. Built for trust from the ground up.",
      icon: ShieldCheck,
      color: "#b9ee72",
    },
  ];

  const capabilities = [
    "Unlimited connectors",
    "Real-time context assembly",
    "Action verification",
    "Role-based views",
    "AI assistance",
    "Audit trails",
    "Team collaboration",
    "Cross-tool search",
  ];

  return (
    <section
      id="features"
      className="py-20 sm:py-32 bg-[#100f0d] border-t border-b border-[rgba(255,248,235,0.04)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Headline */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            What makes it possible.
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto">
            The platform features that power your self-organizing workspace.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="p-8 rounded-2xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[color:var(--color)]/10 flex items-center justify-center">
                    <Icon
                      className="w-6 h-6 text-[color:var(--color)]"
                      style={{ color: feature.color }}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#f5efe6] mb-3">{feature.title}</h3>
                    <p className="text-[#a89f91] text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Capabilities */}
        <div className="text-center">
          <p className="text-sm text-[#6b6358] mb-6">Platform Capabilities:</p>
          <div className="flex flex-wrap justify-center gap-3">
            {capabilities.map((capability, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7a9e8b]/10 border border-[#7a9e8b]/20 text-[#7a9e8b] text-sm font-medium"
              >
                <Check className="w-4 h-4" />
                <span>{capability}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
