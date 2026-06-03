"use client";

import { useOnboarding } from "../onboarding-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Users, TrendingUp, Shield } from "lucide-react";

export default function WelcomeStep() {
  const { nextStep } = useOnboarding();

  const features = [
    {
      icon: TrendingUp,
      title: "Portfolio Intelligence",
      description: "Track ARR, health scores, and renewal risk across all accounts in one view.",
    },
    {
      icon: Users,
      title: "15-Layer Account Graph",
      description: "From stakeholders to API health — complete visibility into every account.",
    },
    {
      icon: Sparkles,
      title: "AI-Generated Insights",
      description:
        "Twin proactively surfaces risks, expansion opportunities, and next best actions.",
    },
    {
      icon: Shield,
      title: "Governed Continuity",
      description: "Every decision logged, every handoff tracked, nothing falls through cracks.",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <h1
          className="text-3xl font-bold"
          style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
        >
          Welcome to Account Success
        </h1>
        <p className="text-base" style={{ color: "var(--ink-muted)" }}>
          The intelligence layer that turns customer data into revenue retention.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.map((feature) => (
          <Card
            key={feature.title}
            className="border-0 shadow-none"
            style={{ background: "var(--card)" }}
          >
            <CardHeader className="pb-3">
              <feature.icon className="w-5 h-5" style={{ color: "var(--forest)" }} />
              <CardTitle className="text-sm font-semibold" style={{ color: "var(--forest)" }}>
                {feature.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs leading-relaxed">
                {feature.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center pt-4">
        <Button
          onClick={nextStep}
          className="px-8 py-2.5 text-sm font-medium"
          style={{ background: "var(--forest)", color: "var(--gold)" }}
        >
          Get Started →
        </Button>
      </div>
    </div>
  );
}
