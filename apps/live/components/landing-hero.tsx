import { Button } from './ui/button';
import { ArrowRight, Zap, Brain, Workflow } from 'lucide-react';
import Link from 'next/link';

export function LandingHero() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-background via-background-elevated to-background flex flex-col justify-center items-center px-4 py-20 text-center">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background-elevated border border-border">
          <Zap className="w-4 h-4 text-accent" />
          <span className="text-sm text-muted-foreground">AI-Powered Operational Intelligence</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight">
          Your <span className="text-accent">Operational Twin</span> Awaits
        </h1>

        {/* Subheadline */}
        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          IntegrateWise unifies your data, discovers capabilities, and orchestrates workflows across every department. One platform. Infinite possibilities.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link href="/signup">
            <Button size="lg" className="gap-2 text-base">
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/demo">
            <Button size="lg" variant="outline" className="text-base">
              Watch Demo
            </Button>
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="flex items-center justify-center gap-8 pt-8 text-sm text-muted-foreground flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full" />
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full" />
            <span>30-day free trial</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full" />
            <span>Full feature access</span>
          </div>
        </div>
      </div>

      {/* Feature callout at bottom */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="text-muted-foreground text-sm">Discover more below</div>
      </div>
    </section>
  );
}
