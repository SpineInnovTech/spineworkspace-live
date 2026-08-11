"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Briefcase, Heart, RefreshCw, Target, AlertTriangle, Users } from "lucide-react";
import { PricingSection } from "@/components/pricing-section";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { type: "spring", bounce: 0.2, duration: 0.6, delay },
});

const features = [
  {
    icon: Briefcase,
    title: "Account 360 View",
    description: "Unified customer profile across all connected tools",
  },
  {
    icon: Heart,
    title: "Health Scoring",
    description: "0-100 confidence score on every account health metric",
  },
  {
    icon: RefreshCw,
    title: "Renewal Tracking",
    description: "Automated renewal pipeline with risk alerts",
  },
  {
    icon: Target,
    title: "Whitespace Mapping",
    description: "Identify expansion opportunities across accounts",
  },
  {
    icon: AlertTriangle,
    title: "Churn Detection",
    description: "Early warning signals from cross-tool behavior patterns",
  },
  {
    icon: Users,
    title: "Success Plans",
    description: "Track milestones and outcomes for key accounts",
  },
];

const useCases = [
  {
    num: "01",
    title: "Cross-CRM entity matching",
    description:
      "Records from Salesforce, HubSpot, and Stripe matched by name, domain, and email signals.",
  },
  {
    num: "02",
    title: "Duplicate detection at ingest",
    description: "New records scored against existing entities before entering the Spine.",
  },
  {
    num: "03",
    title: "Human review queue",
    description:
      "Low-confidence matches surfaced in a resolution UI. You decide, not the algorithm.",
  },
  {
    num: "04",
    title: "Canonical entity assembly",
    description: "Approved matches merge into one Entity 360 view across every tool.",
  },
];

export function AccountSuccessContent() {
  return (
    <>
      <section className="relative overflow-hidden bg-dark-section">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 75% 50%, rgba(60,104,217,0.06) 0%, transparent 100%)",
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-6 pt-[160px] pb-[100px] md:px-16">
          <div className="text-center lg:text-left">
            <motion.div
              {...fade(0.2)}
              className="mb-6 inline-flex items-center gap-2.5 rounded-[40px] border border-white/10 bg-white/[0.04] px-4 py-1.5"
            >
              <Briefcase className="h-3.5 w-3.5 text-primary" />
              <span className="text-[14px] font-semibold tracking-[-0.03em] text-white/70">
                Account Success
              </span>
            </motion.div>
            <motion.h1
              {...fade(0.4)}
              className="text-[40px] font-semibold leading-[1.1em] tracking-[-0.05em] text-white sm:text-[52px] lg:text-[60px]"
            >
              One customer. <span className="text-primary">One record.</span>
            </motion.h1>
            <motion.p
              {...fade(0.6)}
              className="mx-auto mt-8 max-w-2xl text-[17px] font-medium leading-[1.5] tracking-[-0.02em] text-white/55 lg:mx-0"
            >
              Detect churn signals across 4+ tools before it&apos;s too late. Cross-tool entity
              matching, confidence scoring, and human-approved merges.
            </motion.p>
            <motion.div
              {...fade(0.8)}
              className="mt-10 flex flex-col items-center gap-2.5 sm:flex-row lg:justify-start justify-center"
            >
              <Button
                size="lg"
                className="h-[42px] rounded-xl px-6 text-[15px] font-semibold"
                style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-button)" }}
                asChild
              >
                <Link href="https://app.spineworkspace.com/app?signup=1">
                  Activate Account Success
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-[42px] rounded-xl border-2 border-white/15 bg-transparent px-6 text-[15px] font-semibold text-white hover:bg-white/10"
                asChild
              >
                <Link href="/pricing">See pricing</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="arvio-section dark-section">
        <div className="mx-auto max-w-[1100px]">
          <motion.div {...fade()} className="mx-auto max-w-2xl text-center">
            <h2 className="section-heading">
              Account Success <span className="text-primary">capabilities</span>
            </h2>
          </motion.div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }, i) => (
              <motion.div key={title} {...fade(i * 0.06)} className="arvio-card p-6">
                <Icon className="mb-3 h-5 w-5 text-primary" />
                <h3 className="text-[15px] font-semibold tracking-[-0.03em]">{title}</h3>
                <p className="mt-2 text-[13px] font-medium leading-[1.6] text-muted-foreground">
                  {description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="arvio-section dark-section">
        <div className="mx-auto max-w-[1100px]">
          <motion.div {...fade()} className="mx-auto max-w-2xl text-center">
            <h2 className="section-heading">
              How teams use <span className="text-primary">Account Success</span>
            </h2>
          </motion.div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {useCases.map(({ num, title, description }, i) => (
              <motion.div key={num} {...fade(i * 0.08)} className="arvio-card p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold text-white"
                    style={{ background: "var(--gradient-primary-icon)" }}
                  >
                    {num}
                  </span>
                  <h3 className="text-[15px] font-semibold tracking-[-0.03em]">{title}</h3>
                </div>
                <p className="text-[13px] font-medium leading-[1.6] text-foreground/70">
                  {description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <PricingSection hideHeading={false} />

      <section className="arvio-section dark-section">
        <div className="mx-auto max-w-[1100px]">
          <motion.div {...fade()} className="mx-auto max-w-2xl text-center">
            <h2 className="section-heading">
              Stop guessing which record is real. <span className="text-primary">Resolve it.</span>
            </h2>
            <p className="mt-6 text-[17px] font-medium leading-[1.5] tracking-[-0.02em] text-muted-foreground">
              Confidence-scored matching. Human-approved merges. One canonical truth.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <Button
                size="lg"
                className="h-[42px] rounded-xl px-6 text-[15px] font-semibold"
                style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-button)" }}
                asChild
              >
                <Link href="https://app.spineworkspace.com/app?signup=1">Start free trial</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-[42px] rounded-xl border-2 border-white/20 bg-transparent px-6 text-[15px] font-semibold text-white hover:bg-white/10"
                asChild
              >
                <Link href="https://app.spineworkspace.com/app">Login</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
