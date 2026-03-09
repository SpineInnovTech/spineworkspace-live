import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

const LOOP_STAGES = [
  "Load",
  "Normalize",
  "Store",
  "Think",
  "Decide",
  "Act",
  "Adjust",
  "Repeat",
];

const PIPELINE_STAGES = [
  "Analyze — Identify what the data represents",
  "Classify — Tag by business function",
  "Filter — Remove duplicates",
  "Refine — Standardize formats",
  "Extract — Pull structured information from unstructured content",
  "Validate — Verify correctness",
  "Sanity Check — Detect anomalies",
  "Route — Send to the correct domain",
];

const ROLE_VIEWS = [
  { role: "Founders", view: "company-level health signals" },
  { role: "Sales", view: "pipeline activity" },
  { role: "Operations", view: "workflow efficiency" },
  { role: "Finance", view: "revenue and compliance indicators" },
];

const CHAOS_TO_CLARITY = [
  { phase: "Connect", timing: "Day 1", what: "Authorize tools. Data begins flowing." },
  { phase: "Clean", timing: "Day 1–2", what: "Historical data normalized; duplicates removed." },
  { phase: "Configure", timing: "Day 3", what: "Platform detects patterns and configures workspaces automatically." },
  { phase: "Learn", timing: "Week 1–2", what: "System observes how your team responds to signals." },
  { phase: "Intelligence", timing: "Week 3+", what: "Insights become proactive; teams anticipate issues and opportunities." },
];

export function PlatformPage() {
  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Your Tools Don&apos;t Talk to Each Other. IntegrateWise Makes Them.
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Your business already runs on many tools—CRM, accounting, messaging, support systems, and spreadsheets. Each tool stores data, but none of them see the whole picture.
          </p>
          <p className="text-foreground mb-10">
            IntegrateWise connects them into <strong>one intelligent system</strong> that understands context, surfaces insights, and prepares the next best action—while you stay in control.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild><a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a></Button>
            <Button variant="outline" asChild><Link to="/#problem-solution">Explore Integrations</Link></Button>
          </div>
        </div>
      </section>

      {/* Living Loop */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-bold text-foreground mb-4">The Living Loop</h2>
          <p className="text-muted-foreground mb-6">
            Think of your business data like blood flowing through the body. It must circulate, get cleaned, carry signals, and reach the brain before actions happen.
          </p>
          <p className="text-foreground mb-4">
            IntegrateWise runs your data through a continuous intelligence cycle:
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {LOOP_STAGES.map((s) => (
              <span key={s} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-medium text-sm">
                {s}
              </span>
            ))}
          </div>
          <p className="text-muted-foreground">
            Every step strengthens the system&apos;s understanding of your operations. This is called <strong className="text-foreground">The Living Loop.</strong>
          </p>
        </div>
      </section>

      {/* Stage 2 — Normalize (8-stage pipeline) */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="text-2xl font-bold text-foreground mb-2">Stage 2 — Normalize</h2>
          <h3 className="text-lg text-muted-foreground mb-6">Clean and Structure Data</h3>
          <p className="text-muted-foreground mb-6">
            IntegrateWise runs all incoming data through an <strong className="text-foreground">8-stage cognitive pipeline</strong>:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-foreground">
            {PIPELINE_STAGES.map((s) => (
              <li key={s} className="pl-2">{s}</li>
            ))}
          </ol>
          <p className="mt-6 text-foreground font-medium">Result: clean, structured, reliable data.</p>
        </div>
      </section>

      {/* Refinery */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">The Refinery</h2>
          <p className="text-muted-foreground">
            Just like crude oil must be refined before it powers machines, raw business data must be processed before it becomes useful. The IntegrateWise refinery transforms incoming data in milliseconds. Every insight and recommendation is built on <strong className="text-foreground">clean, verified, and structured information.</strong>
          </p>
        </div>
      </section>

      {/* Role-Specific Workspaces */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="text-3xl font-bold text-foreground mb-6">Role-Specific Workspaces</h2>
          <p className="text-muted-foreground mb-8">
            Once data is unified, IntegrateWise surfaces it in views designed for each role. Each workspace uses the same underlying data layer, presented for the role.
          </p>
          <ul className="space-y-3">
            {ROLE_VIEWS.map(({ role, view }) => (
              <li key={role} className="flex justify-between items-center p-4 rounded-lg border border-border bg-muted/30">
                <span className="font-semibold text-foreground">{role}</span>
                <span className="text-muted-foreground">{view}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* From Chaos to Clarity */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="text-3xl font-bold text-foreground mb-6">From Chaos to Clarity</h2>
          <p className="text-muted-foreground mb-8">Your first weeks with IntegrateWise.</p>
          <div className="space-y-4">
            {CHAOS_TO_CLARITY.map(({ phase, timing, what }) => (
              <div key={phase} className="flex gap-4 p-4 rounded-lg border border-border bg-background">
                <span className="font-semibold text-primary shrink-0">{phase}</span>
                <span className="text-muted-foreground shrink-0">{timing}</span>
                <span className="text-foreground">{what}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">Your Data Should Work With You</h2>
          <p className="text-muted-foreground mb-8">
            IntegrateWise turns disconnected tools into an operational intelligence system. Instead of manually searching across applications, teams get <strong className="text-foreground">context, insights, and recommended actions in one place.</strong> Your data connects, thinks, and helps your team move faster.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/app">Start Free</Link></Button>
            <Button variant="outline" asChild><a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a></Button>
          </div>
        </div>
      </section>
    </div>
  );
}
