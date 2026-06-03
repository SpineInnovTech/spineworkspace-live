"use client";

import { useOnboarding } from "../onboarding-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Database, Plug, Cloud } from "lucide-react";

const DATA_SOURCES = [
  {
    id: "hubspot",
    name: "HubSpot",
    description: "CRM, deals, tickets, contacts",
    icon: Database,
    color: "#ff7a59",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Accounts, opportunities, cases",
    icon: Cloud,
    color: "#00a1e0",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Subscriptions, invoices, payments",
    icon: Database,
    color: "#635bff",
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    description: "Product analytics, events",
    icon: Database,
    color: "#7856ff",
  },
];

export default function ConnectDataStep() {
  const { data, updateData, nextStep, prevStep } = useOnboarding();

  const toggleSource = (sourceId: string) => {
    const current = data.connectedDataSources;
    const updated = current.includes(sourceId)
      ? current.filter((id) => id !== sourceId)
      : [...current, sourceId];
    updateData({ connectedDataSources: updated });
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2
          className="text-2xl font-bold"
          style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
        >
          Connect Your Data
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          Link your tools to build a unified account intelligence graph. You can add more later.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DATA_SOURCES.map((source) => {
          const isConnected = data.connectedDataSources.includes(source.id);
          return (
            <Card
              key={source.id}
              className="cursor-pointer transition-all border-2"
              onClick={() => toggleSource(source.id)}
              style={{
                borderColor: isConnected ? "var(--forest)" : "var(--border)",
                background: isConnected ? "var(--forest-muted)" : "var(--card)",
              }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: source.color + "20" }}
                    >
                      <source.icon className="w-5 h-5" style={{ color: source.color }} />
                    </div>
                    <div>
                      <CardTitle
                        className="text-sm font-semibold"
                        style={{ color: "var(--forest)" }}
                      >
                        {source.name}
                      </CardTitle>
                      <CardDescription className="text-xs">{source.description}</CardDescription>
                    </div>
                  </div>
                  {isConnected && (
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: "var(--forest)" }}
                    >
                      <Check className="w-4 h-4" style={{ color: "var(--gold)" }} />
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className="flex items-center gap-2 text-xs"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <Plug className="w-3 h-3" />
                  {isConnected ? "Connected" : "Click to connect"}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={prevStep}
          className="px-6"
          style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
        >
          ← Back
        </Button>
        <Button
          onClick={nextStep}
          className="px-6"
          style={{ background: "var(--forest)", color: "var(--gold)" }}
        >
          Continue →
        </Button>
      </div>
    </div>
  );
}
