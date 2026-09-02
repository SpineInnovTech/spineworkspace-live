"use client";

import { useState } from "react";
import { useProfile } from "@/lib/contexts/profile-context";
import {
  onboardTenant,
  TenantOnboardingRequest,
  OnboardingResult,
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
        tier: formData.get("tier") as string as any,
      };

      const onboardingResult = await onboardTenant(request);
      setResult(onboardingResult);
      setStep("complete");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Onboarding failed";
      setError(message);
      console.error("[v0] Onboarding error:", err);
      setStep("form");
    }
  };

  if (step === "complete" && result) {
    return (
      <div className="max-w-2xl mx-auto p-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Onboarding Complete</h1>
          <p className="text-gray-600">Tenant ID: {result.tenantId}</p>
          <p className="text-sm text-gray-500">Duration: {result.duration}ms</p>
        </div>

        <div className="space-y-2">
          {result.steps.map((s) => (
            <div key={s.step} className="border rounded-lg p-4 flex items-center gap-4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-white ${
                  s.status === "completed"
                    ? "bg-green-600"
                    : s.status === "failed"
                      ? "bg-red-600"
                      : "bg-gray-400"
                }`}
              >
                {s.step}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{s.name}</div>
                {s.error && <div className="text-sm text-red-600">{s.error}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Onboard New Tenant</h1>
        <p className="text-gray-600">Profile: {activeProfile}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{error}</div>
      )}

      <form action={handleSubmit} className="space-y-4 border rounded-lg p-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Tenant Name</label>
          <input
            type="text"
            name="tenantName"
            required
            className="w-full px-4 py-2 border rounded-lg"
            placeholder="e.g., Acme Corp"
            disabled={step === "processing"}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Admin Email</label>
          <input
            type="email"
            name="adminEmail"
            required
            className="w-full px-4 py-2 border rounded-lg"
            placeholder="admin@example.com"
            disabled={step === "processing"}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Region</label>
            <select
              name="region"
              required
              className="w-full px-4 py-2 border rounded-lg"
              disabled={step === "processing"}
            >
              <option value="us-east">US East</option>
              <option value="eu-west">EU West</option>
              <option value="ap-south">Asia Pacific</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Tier</label>
            <select
              name="tier"
              required
              className="w-full px-4 py-2 border rounded-lg"
              disabled={step === "processing"}
            >
              <option value="starter">Starter</option>
              <option value="growth">Growth</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={step === "processing"}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {step === "processing" ? "Onboarding..." : "Start Onboarding"}
        </button>
      </form>
    </div>
  );
}
