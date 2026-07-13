import { Button } from './ui/button';
import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';

export function LandingHero() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-background via-background-elevated to-background flex flex-col justify-center items-center px-4 py-20 text-center">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background-elevated border border-border">
          <span className="text-sm text-muted-foreground">AI-Powered Operational Intelligence</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight">
          Your work, <span className="text-accent">ready for you.</span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          IntegrateWise connects your tools, remembers your context, and has the hard work done before you start. You decide. It does the lifting.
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
            <Check className="w-4 h-4 text-success" />
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-success" />
            <span>Free tier — 1 user, 3 tools</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-success" />
            <span>Connect your tools in minutes</span>
          </div>
        </div>
      </div>
    </section>
  );
}
