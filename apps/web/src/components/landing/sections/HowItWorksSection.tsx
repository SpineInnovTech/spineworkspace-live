import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Plug, Brain, HandHelping } from "lucide-react";

const STEPS = [
  { icon: Plug, title: "Connect", body: "Link tools (Salesforce, Jira, Slack, etc.)" },
  { icon: Brain, title: "Understand", body: "System builds business context" },
  { icon: HandHelping, title: "Assist", body: "Surfaces insights and suggestions" },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-4">
          How It Works
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-lg mx-auto">
          Human always approves actions.
        </p>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <div key={title} className="text-center p-6 rounded-xl border border-border bg-background">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">
                Step {i + 1} — {title}
              </h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Button variant="outline" asChild>
            <Link to="/how-it-works">See full flow</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
