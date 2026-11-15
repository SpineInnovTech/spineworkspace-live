"use client";

/**
 * Entry route — renders domain-specific landing pages from the domain catalog.
 *
 * URL pattern: /entry/{slug}
 *
 * Design: left-aligned editorial layout using design tokens.
 * Consistent with the workspace design language — same palette, typography, spacing.
 * Spine is a data store, not a biological spine.
 */

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { SpineLogo } from "@/components/brand/spine-logo";
import {
  resolveSurface, 
  type DomainLandingDefinition,
  type SurfaceDefinition} from "@spineworkspace/workbench-config";

import {
  HeartPulse, RefreshCw, TrendingUp, AlertTriangle, Users, Shield,
  DollarSign, Target, BarChart, Activity, FileText, Megaphone,
  Globe, Zap, Map, Code, Rocket, LifeBuoy, Book, Lightbulb} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  HeartPulse, RefreshCw, TrendingUp, AlertTriangle, Users, Shield,
  DollarSign, Target, BarChart, Activity, FileText, Megaphone,
  Globe, Zap, Map, Code, Rocket, LifeBuoy, Book, Lightbulb,
};

function entryAuthHref(action: "signup" | "login", slug: string): string {
  const view = slug === "founderops" ? "company-overview" : "dashboard";
  const params = new URLSearchParams({
    entry_domain: slug,
    next: `/workspace/work/${slug}/${view}`,
  });
  return `/${action}?${params.toString()}`;
}

/* ─── Header ────────────────────────────────────────────────────── */

function EntryHeader({ title, slug }: { title: string; slug: string }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <SpineLogo variant="on-light" className="size-6 text-foreground" />
          <span className="font-semibold text-foreground text-sm tracking-tight">SpineWorkspace</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href={entryAuthHref("login", slug)} className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:inline">
            Sign in
          </Link>
          <Link
            href={entryAuthHref("signup", slug)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Start {title}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ─── Feature list ──────────────────────────────────────────────── */

function FeatureList({ features }: { features: DomainLandingDefinition["features"] }) {
  return (
    <div className="space-y-4">
      {features.map((f) => {
        const Icon = ICON_MAP[f.icon] || Activity;
        return (
          <div key={f.title} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{f.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Main landing ──────────────────────────────────────────────── */

function DomainLanding({ landing, surface }: { landing: DomainLandingDefinition; surface: SurfaceDefinition }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <EntryHeader title={landing.title} slug={surface.slug} />

      {/* Hero — left-aligned editorial */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
          <p className="text-xs font-medium text-primary tracking-wide mb-4">{landing.title}</p>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground leading-tight max-w-3xl">
            {landing.headline}
          </h1>
          <p className="mt-4 text-base text-muted-foreground max-w-xl leading-relaxed">
            {landing.description}
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link
              href={entryAuthHref("signup", surface.slug)}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {landing.ctaText || `Start ${landing.title}`}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Metrics */}
          {landing.metrics && landing.metrics.length > 0 && (
            <div className="mt-10 flex items-center gap-6">
              {landing.metrics.map((m) => (
                <div key={m.label}>
                  <p className="text-lg font-bold text-foreground tabular-nums">{m.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features — left-aligned list */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <h2 className="text-sm font-medium text-muted-foreground mb-6">What {landing.title} delivers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            <FeatureList features={landing.features.slice(0, Math.ceil(landing.features.length / 2))} />
            <FeatureList features={landing.features.slice(Math.ceil(landing.features.length / 2))} />
          </div>
        </div>
      </section>

      {/* How it works — numbered steps, left-aligned */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <h2 className="text-sm font-medium text-muted-foreground mb-6">How it works</h2>
          <div className="space-y-6">
            {[
              { n: "1", title: "Connect", desc: "Use supported connections under your authorization. Existing host connections can be reused where the host permits it." },
              { n: "2", title: "Discover", desc: "Explore the capabilities a connected host makes available. Discovery does not grant permission to use them." },
              { n: "3", title: "Context", desc: "Supported sources provide business context with source and access information." },
              { n: "4", title: "Work", desc: "Review Twin proposals before consequential actions. Supported execution routes require independent outcome verification." },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-4">
                <span className="text-xs font-mono text-primary font-semibold w-4 shrink-0 pt-0.5">{s.n}</span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <h2 className="text-xl font-semibold text-foreground max-w-xl">
            Ready to get started with {landing.title}?
          </h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl">
            Start with supported connections and authorized context. The integrated workflow is being verified in controlled beta.
          </p>
          <Link
            href={entryAuthHref("signup", surface.slug)}
            className="inline-flex items-center gap-2 mt-4 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Start {landing.title}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SpineLogo variant="on-light" className="size-5 text-foreground" />
            <span className="text-xs text-muted-foreground">© 2026 Spine InnovTech Private Limited. All rights reserved.</span>
          </div>
          <span className="text-xs text-muted-foreground">Context you own. AI you rent. Approval in between.</span>
        </div>
      </footer>
    </div>
  );
}

// ── Page component ────────────────────────────────────────────────────────

export default function EntryPage() {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  if (!slug) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-primary" />
      </div>
    );
  }

  const surface = resolveSurface(slug);

  if (!surface || surface.class !== "work-domain" || !surface.landing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-md">
          <h1 className="text-xl font-semibold text-foreground">Domain not found</h1>
          <p className="text-sm text-muted-foreground">
            {slug} is not a recognized work domain.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return <DomainLanding landing={surface.landing} surface={surface} />;
}
