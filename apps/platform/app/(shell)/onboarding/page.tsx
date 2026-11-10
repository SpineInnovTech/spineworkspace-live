"use client";

import { useState } from "react";
import {
  Banner,
  Button,
  Input,
  Label,
  PageHeader,
  Panel,
  PlatformBadge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@spineworkspace/design-system";
import { useProfile } from "@/lib/contexts/profile-context";
import {
  onboardTenant,
  type OnboardingResult,
  type TenantOnboardingRequest,
} from "@/lib/services/tenant-onboarding";

type Step = "form" | "processing" | "complete";

export default function OnboardingPage() {
  const { activeProfile } = useProfile();
  const [step, setStep] = useState<Step>("form");
  const [result, setResult] = useState<OnboardingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setStep("processing");
    setError(null);

    try {
      const request: TenantOnboardingRequest = {
        tenantName: formData.get("tenantName") as string,
        adminEmail: formData.get("adminEmail") as string,
        profile: activeProfile,
        region: formData.get("region") as string,
        tier: formData.get("tier") as TenantOnboardingRequest["tier"],
      };
      const onboardingResult = await onboardTenant(request);
      setResult(onboardingResult);
      setStep("complete");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Onboarding failed");
      console.error("[v0] Onboarding error:", caught);
      setStep("form");
    }
  };

  if (step === "complete" && result) {
    return (
      <div className="flex flex-col gap-6 pb-8">
        <PageHeader
          breadcrumb="Administration"
          title="Onboarding complete"
          description={`Tenant ${result.tenantId} completed onboarding in ${result.duration}ms.`}
        />
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 lg:px-6">
          <Banner variant="success" title="Tenant provisioned">
            The onboarding workflow returned a completed result for {result.tenantId}.
          </Banner>
          <Panel title="Provisioned steps" description="Outcome returned by the onboarding service.">
            <ol className="flex flex-col gap-3">
              {result.steps.map((item) => (
                <li key={item.step} className="flex items-center justify-between gap-4 rounded-md border border-border bg-background p-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-7 items-center justify-center rounded-md bg-muted font-mono text-xs">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      {item.error ? <p className="text-xs text-destructive">{item.error}</p> : null}
                    </div>
                  </div>
                  <PlatformBadge tone={item.status === "completed" ? "success" : item.status === "failed" ? "danger" : "neutral"}>
                    {item.status}
                  </PlatformBadge>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Administration"
        title="Onboard new tenant"
        description="Provision a tenant through the existing onboarding service."
        actions={<PlatformBadge tone="neutral">{activeProfile}</PlatformBadge>}
      />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 lg:px-6">
        {error ? <Banner variant="destructive" title="Onboarding failed">{error}</Banner> : null}
        <Panel title="Tenant details" description="All fields are required.">
          <form action={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="tenantName">Tenant name</Label>
              <Input id="tenantName" name="tenantName" required placeholder="e.g., Acme Corp" disabled={step === "processing"} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="adminEmail">Admin email</Label>
              <Input id="adminEmail" name="adminEmail" type="email" required placeholder="admin@example.com" disabled={step === "processing"} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="region">Region</Label>
                <Select name="region" defaultValue="us-east" disabled={step === "processing"}>
                  <SelectTrigger id="region" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="us-east">US East</SelectItem>
                    <SelectItem value="eu-west">EU West</SelectItem>
                    <SelectItem value="ap-south">Asia Pacific</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="tier">Tier</Label>
                <Select name="tier" defaultValue="starter" disabled={step === "processing"}>
                  <SelectTrigger id="tier" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="growth">Growth</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={step === "processing"} className="w-full">
              {step === "processing" ? "Onboarding…" : "Start onboarding"}
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
