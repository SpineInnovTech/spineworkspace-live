"use client";

import { useOnboarding } from "../onboarding-context";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Activity, HeartPulse, Zap, MessageSquare } from "lucide-react";

export default function HealthMetricsStep() {
  const { data, updateData, nextStep, prevStep } = useOnboarding();
  const { healthMetrics } = data;

  const updateMetrics = (partial: Partial<typeof healthMetrics>) => {
    updateData({
      healthMetrics: { ...healthMetrics, ...partial },
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2
          className="text-2xl font-bold"
          style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
        >
          Configure Health Metrics
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          Set thresholds that trigger alerts and surface accounts needing attention.
        </p>
      </div>

      <div className="space-y-8">
        {/* NPS Threshold */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <HeartPulse className="w-4 h-4" style={{ color: "var(--health-red)" }} />
              NPS Alert Threshold
            </Label>
            <span
              className="text-sm font-bold px-2 py-0.5 rounded"
              style={{
                background:
                  healthMetrics.npsThreshold < 50 ? "var(--health-red)" : "var(--health-green)",
                color: "white",
              }}
            >
              {healthMetrics.npsThreshold}
            </span>
          </div>
          <Slider
            value={[healthMetrics.npsThreshold]}
            onValueChange={([value]) => updateMetrics({ npsThreshold: value })}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Accounts with NPS below this value will be flagged as At Risk.
          </p>
        </div>

        {/* API Uptime Threshold */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Zap className="w-4 h-4" style={{ color: "var(--gold)" }} />
              API Uptime Threshold
            </Label>
            <span
              className="text-sm font-bold px-2 py-0.5 rounded"
              style={{
                background:
                  healthMetrics.apiUptimeThreshold < 99
                    ? "var(--health-red)"
                    : "var(--health-green)",
                color: "white",
              }}
            >
              {healthMetrics.apiUptimeThreshold}%
            </span>
          </div>
          <Slider
            value={[healthMetrics.apiUptimeThreshold]}
            onValueChange={([value]) => updateMetrics({ apiUptimeThreshold: value })}
            min={90}
            max={100}
            step={0.1}
            className="w-full"
          />
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            API uptime below this percentage triggers a platform health alert.
          </p>
        </div>

        {/* Engagement Days Threshold */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <MessageSquare className="w-4 h-4" style={{ color: "var(--forest)" }} />
              Engagement Silence Alert
            </Label>
            <span
              className="text-sm font-bold px-2 py-0.5 rounded"
              style={{ background: "var(--forest)", color: "var(--gold)" }}
            >
              {healthMetrics.engagementDaysThreshold} days
            </span>
          </div>
          <Slider
            value={[healthMetrics.engagementDaysThreshold]}
            onValueChange={([value]) => updateMetrics({ engagementDaysThreshold: value })}
            min={7}
            max={60}
            step={1}
            className="w-full"
          />
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            No engagement for this many days flags the account for CSM outreach.
          </p>
        </div>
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
