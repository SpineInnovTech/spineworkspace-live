import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";
import { Plug, Brain, HandHelping, Shield, Sparkles } from "lucide-react";

const CONNECT_TOOLS = [
  "Salesforce",
  "QuickBooks",
  "Slack",
  "WhatsApp",
  "Shopify",
  "Jira",
  "Google Sheets",
];

const UNDERSTAND_BULLETS = [
  "Cleans incoming data",
  "Removes duplicates",
  "Connects records across tools",
  "Identifies patterns across operations",
];

const ASSIST_EXAMPLES = [
  "A delayed payment",
  "A support escalation",
  "A stalled sales deal",
  "A workflow bottleneck",
];

const HUMAN_LOOP_BULLETS = [
  "Observes patterns",
  "Detects signals",
  "Prepares possible actions",
];

const LIVING_SYSTEM_BULLETS = [
  "Your priorities",
  "Your response patterns",
  "Your workflows",
];

export function HowItWorksPage() {
  return (
    <div className="pb-20">
      {/* Section 1 — Hero */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            How IntegrateWise Works
          </h1>
          <p className="text-xl text-muted-foreground mb-10">
            One workspace that connects your tools, understands your business, and prepares the next best action—while you stay in control.
          </p>
          <Button size="lg" asChild>
            <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a>
          </Button>
        </div>
      </section>

      {/* Section 2 — The Simple Idea */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-foreground mb-6">The Simple Idea</h2>
          <p className="text-muted-foreground mb-4">
            Your business runs on many tools: CRM, accounting, messaging, support, project management. Each tool sees only one piece of the story.
          </p>
          <p className="text-foreground font-medium">
            IntegrateWise connects them into <strong>one system that understands the full picture.</strong>
          </p>
        </div>
      </section>

      {/* Section 3 — Three Steps */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">The Three Steps</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="p-6 rounded-xl border border-border bg-muted/30">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <Plug className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Step 1 — Connect</h3>
              <p className="text-muted-foreground mb-4">Link your tools, e.g.:</p>
              <ul className="text-sm text-foreground space-y-1 mb-4">
                {CONNECT_TOOLS.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground">No migrations. Your tools stay where they are.</p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-muted/30">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Step 2 — Understand</h3>
              <p className="text-muted-foreground mb-4">Once connected, IntegrateWise builds context. The platform:</p>
              <ul className="text-sm text-foreground space-y-1 mb-4">
                {UNDERSTAND_BULLETS.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
              <p className="text-sm text-foreground font-medium">Result: one connected operational view instead of separate tool data.</p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-muted/30">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <HandHelping className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Step 3 — Assist</h3>
              <p className="text-muted-foreground mb-4">The platform continuously analyzes signals. Examples:</p>
              <ul className="text-sm text-foreground space-y-1 mb-4">
                {ASSIST_EXAMPLES.map((e) => (
                  <li key={e}>• {e}</li>
                ))}
              </ul>
              <p className="text-sm text-foreground">
                IntegrateWise prepares <strong>recommended next actions</strong>. Nothing executes automatically—you review and decide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 — Human-in-the-Loop */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-8 w-8 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">Human-in-the-Loop AI</h2>
          </div>
          <p className="text-muted-foreground mb-6">
            Most automation tools act automatically. IntegrateWise works differently. The system:
          </p>
          <ul className="space-y-2 text-foreground mb-6">
            {HUMAN_LOOP_BULLETS.map((b) => (
              <li key={b}>• {b}</li>
            ))}
          </ul>
          <p className="text-lg font-semibold text-foreground">
            You stay in control. Every action is visible and reviewable before execution.
          </p>
          <p className="mt-4 text-primary font-semibold">AI proposes. Humans decide.</p>
        </div>
      </section>

      {/* Section 5 — The Living System */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="h-8 w-8 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">The Living System</h2>
          </div>
          <p className="text-muted-foreground mb-4">
            Over time the system learns how your team works. It adapts to:
          </p>
          <ul className="space-y-2 text-foreground mb-6">
            {LIVING_SYSTEM_BULLETS.map((b) => (
              <li key={b}>• {b}</li>
            ))}
          </ul>
          <p className="text-muted-foreground">
            This allows IntegrateWise to surface increasingly relevant insights and recommendations.
          </p>
        </div>
      </section>

      {/* Section 6 — Final CTA */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 text-center max-w-xl">
          <p className="text-xl text-foreground mb-8">
            Your tools already contain the answers. IntegrateWise simply connects them.
          </p>
          <Button size="lg" asChild>
            <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a>
          </Button>
          <p className="mt-6 text-sm text-muted-foreground">
            <Link to="/platform" className="text-primary hover:underline">Explore the full Living Loop →</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
