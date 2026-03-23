import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

const STEPS = [
  "Connect tools",
  "Workspace fills with insights",
  "Start making decisions",
];

export function ConversionSection() {
  return (
    <section id="demo" className="py-20 md:py-28 scroll-mt-20">
      <div className="container mx-auto px-4 text-center max-w-2xl">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          60-Second Setup
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-muted-foreground mb-10 text-left max-w-sm mx-auto">
          {STEPS.map((step) => (
            <li key={step} className="pl-2">{step}</li>
          ))}
        </ol>
        <Button size="lg" asChild>
          <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book Demo</a>
        </Button>
      </div>
    </section>
  );
}
