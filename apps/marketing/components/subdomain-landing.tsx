"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Shield,
  Zap,
  Eye,
  TrendingUp,
  Target,
  Users,
  BarChart3,
  Sparkles,
} from "lucide-react";

export interface SubdomainFeature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export interface SubdomainLandingProps {
  subdomain: string;
  headline: string;
  subheadline: string;
  description: string;
  features: SubdomainFeature[];
  color?: string;
  icon?: React.ReactNode;
}

export function SubdomainLanding({
  subdomain,
  headline,
  subheadline,
  description,
  features,
  color = "var(--iw-primary)",
  icon,
}: SubdomainLandingProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 sm:py-32 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background/95 to-muted/20" />
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <span
                className="px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full"
                style={{ backgroundColor: `${color}15`, color }}
              >
                {subdomain}
              </span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              {headline}
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
              {subheadline}
            </p>
            <p className="mt-4 text-sm text-muted-foreground/80 max-w-xl mx-auto">{description}</p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                href="https://app.spineworkspace.com/sign-up"
                className="rounded-lg px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
                style={{ backgroundColor: color }}
              >
                Get Started
                <ArrowRight className="inline-block ml-2 w-4 h-4" />
              </Link>
              <Link
                href="https://app.spineworkspace.com/sign-in"
                className="rounded-lg px-6 py-3 text-sm font-semibold border transition-all hover:bg-muted"
              >
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 rounded-xl border bg-card hover:shadow-md transition-shadow"
              >
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${color}15`, color }}
                >
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to transform your {subdomain} workflow?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            One Auth connects your entire ecosystem. The Spine discovers what you need. Your
            workbench projects it all.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="https://app.spineworkspace.com/sign-up"
              className="rounded-lg px-8 py-4 text-base font-semibold text-white shadow-sm transition-all hover:shadow-md"
              style={{ backgroundColor: color }}
            >
              Start Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 py-8 lg:px-8">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            © 2026 SpineWorkspace. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              Home
            </Link>
            <Link href="/platform" className="text-sm text-muted-foreground hover:text-foreground">
              Platform
            </Link>
            <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground">
              Pricing
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
