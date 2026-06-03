"use client";

import { useOnboarding } from "../onboarding-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, ArrowRight, Sparkles, Loader2, AlertTriangle, Plug } from "lucide-react";
import { useState, useEffect } from "react";

export default function CompleteStep() {
  const { data, completeOnboarding } = useOnboarding();
  const [connectorStatus, setConnectorStatus] = useState<"loading" | "connected" | "failed">(
    "loading"
  );
  const [connectorError, setConnectorError] = useState<string | null>(null);

  useEffect(() => {
    // Try to initialize connectors
    const initConnectors = async () => {
      try {
        // In a real implementation, this would call the API
        // For now, simulate a check
        const hasConnectors = data.connectedDataSources && data.connectedDataSources.length > 0;

        if (!hasConnectors) {
          setConnectorStatus("connected"); // No connectors to load is OK
          return;
        }

        // Simulate connector initialization
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Simulate occasional failure for demo
        const shouldFail = Math.random() > 0.7;
        if (shouldFail) {
          throw new Error("Failed to load connectors");
        }

        setConnectorStatus("connected");
      } catch (err) {
        setConnectorStatus("failed");
        setConnectorError(err instanceof Error ? err.message : "Failed to load connectors");
      }
    };

    initConnectors();
  }, [data.connectedDataSources]);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "var(--health-green)" }}
          >
            <CheckCircle className="w-8 h-8" style={{ color: "white" }} />
          </div>
        </div>
        <h2
          className="text-2xl font-bold"
          style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
        >
          You're All Set
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          Account Success is configured and ready. Here's what happens next:
        </p>
      </div>

      <div className="space-y-3">
        <Card style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold"
                style={{ background: "var(--forest)", color: "var(--gold)" }}
              >
                1
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--forest)" }}>
                  Sync your first account
                </p>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {data.firstAccount.name} is queued for the 15-layer intelligence build.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold"
                style={{ background: "var(--forest)", color: "var(--gold)" }}
              >
                2
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--forest)" }}>
                  Twin starts watching
                </p>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  AI monitors health signals and surfaces insights automatically.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              {connectorStatus === "loading" ? (
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  <Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--forest)" }} />
                </div>
              ) : connectorStatus === "failed" ? (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "var(--health-red)" }}
                >
                  <AlertTriangle className="w-4 h-4" style={{ color: "white" }} />
                </div>
              ) : (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold"
                  style={{ background: "var(--forest)", color: "var(--gold)" }}
                >
                  3
                </div>
              )}
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: "var(--forest)" }}>
                  {connectorStatus === "loading"
                    ? "Initializing connectors..."
                    : connectorStatus === "failed"
                      ? "Connector initialization failed"
                      : "Connectors ready"}
                </p>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {connectorStatus === "loading"
                    ? "Setting up your data connections..."
                    : connectorStatus === "failed"
                      ? connectorError ||
                        "Failed to load connectors. You can retry in Account Settings."
                      : data.connectedDataSources.length > 0
                        ? `${data.connectedDataSources.length} source(s) connected and ready.`
                        : "No connectors configured. Add them in Account Settings."}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col items-center gap-3 pt-4">
        <Button
          onClick={completeOnboarding}
          disabled={connectorStatus === "loading"}
          className="px-8 py-2.5 text-sm font-medium flex items-center gap-2"
          style={{
            background: connectorStatus === "loading" ? "var(--border)" : "var(--forest)",
            color: connectorStatus === "loading" ? "var(--ink-muted)" : "var(--gold)",
          }}
        >
          {connectorStatus === "loading" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Initializing...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          You can always adjust these settings later in Account Settings.
        </p>
      </div>
    </div>
  );
}
