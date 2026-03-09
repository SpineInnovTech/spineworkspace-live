import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Shield, FileCheck, UserCheck } from "lucide-react";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

export function HeroSection() {
  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      <div className="container mx-auto px-4 text-center max-w-4xl">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
          Your tools don&apos;t talk to each other.{" "}
          <span className="text-primary">We make them.</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          One unified workspace that connects CRM, finance, messaging, and operations—so RevOps, BizOps, CS, and Ops get one source of truth.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <Button size="lg" asChild>
            <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book Demo</a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/how-it-works">See How It Works</Link>
          </Button>
        </div>
        <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> RBAC
          </span>
          <span className="flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-primary" /> Audit trails
          </span>
          <span className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" /> Human approvals
          </span>
        </div>
      </div>
    </section>
  );
}
