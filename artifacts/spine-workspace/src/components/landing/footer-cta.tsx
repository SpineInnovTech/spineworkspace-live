"use client";

import { Button } from "@/components/ui/button";
import Link from "@/components/legacy-link";
import { ArrowRight } from "lucide-react";

const activationSteps = [
  "Create or join your workspace",
  "Connect the first application",
  "Reuse existing eligible connections",
  "Select permitted capabilities",
  "Hydrate the Workbench",
  "Review your organized work",
  "Activate your Twin",
  "Assign the first objective",
];

export function FooterCTA() {
  return (
    <footer className="border-t border-border">
      {/* Activation section */}
      <div className="py-20 bg-card border-b border-border">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                Activation
              </p>
              <h2 className="text-3xl font-bold text-balance">
                Start with the tools you already use.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Connect your ecosystem. Organize your work. Assign the heavy lifting.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                  asChild
                >
                  <Link href="/workspace">
                    Activate Workspace
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/login">Sign In</Link>
                </Button>
              </div>
            </div>
            <ol className="space-y-2">
              {activationSteps.map((step, i) => (
                <li key={step} className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-semibold">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-20 bg-background">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold text-balance leading-tight">
            Your tools already contain the work.
          </h2>
          <p className="text-xl text-muted-foreground text-balance">
            SpineWorkspace turns it into a working environment.
          </p>
          <div className="flex flex-wrap justify-center gap-3 py-2 text-sm text-muted-foreground">
            {[
              "See what changed",
              "Understand the complete situation",
              "Decide what matters",
              "Assign the heavy lifting",
              "Stay in control",
            ].map((item) => (
              <span key={item} className="px-3 py-1 rounded-full border border-border bg-muted/30">
                {item}
              </span>
            ))}
          </div>
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-10"
            asChild
          >
            <Link href="/workspace">Activate Workspace</Link>
          </Button>
          <p className="text-xs text-muted-foreground pt-2">
            SpineWorkspace — where work arrives organized and AI works in context.
          </p>
        </div>
      </div>

      {/* Footer nav */}
      <div className="py-8 border-t border-border">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-sm font-semibold text-foreground">SpineWorkspace</span>
          <div className="flex flex-wrap justify-center gap-6 text-xs text-muted-foreground">
            <Link href="/workspace" className="hover:text-foreground transition-colors">
              Product
            </Link>
            <Link href="/#how-it-works" className="hover:text-foreground transition-colors">
              How It Works
            </Link>
            <Link href="/workspace" className="hover:text-foreground transition-colors">
              Workbenches
            </Link>
            <Link
              href="/workspace/work/account-success/dashboard"
              className="hover:text-foreground transition-colors"
            >
              Solutions
            </Link>
            <Link href="/platform/integrations" className="hover:text-foreground transition-colors">
              Integrations
            </Link>
            <Link href="/platform" className="hover:text-foreground transition-colors">
              Platform
            </Link>
            <Link href="/pricing" className="hover:text-foreground transition-colors">
              Pricing
            </Link>
          </div>
          <span className="text-xs text-muted-foreground">© 2026 SpineWorkspace</span>
        </div>
      </div>
    </footer>
  );
}
