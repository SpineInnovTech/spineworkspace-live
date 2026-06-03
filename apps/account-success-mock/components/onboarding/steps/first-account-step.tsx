"use client";

import { useOnboarding } from "../onboarding-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, DollarSign, User, Briefcase } from "lucide-react";

const INDUSTRIES = [
  "Financial Services",
  "Healthcare",
  "Technology",
  "Manufacturing",
  "Retail & Commerce",
  "Telecommunications",
  "Energy",
  "Education",
  "Government",
  "Other",
];

export default function FirstAccountStep() {
  const { data, updateData, nextStep, prevStep } = useOnboarding();
  const { firstAccount } = data;

  const isValid =
    firstAccount.name.trim().length > 0 &&
    firstAccount.industry.length > 0 &&
    firstAccount.arr.trim().length > 0 &&
    firstAccount.csm.trim().length > 0;

  const updateFirstAccount = (partial: Partial<typeof firstAccount>) => {
    updateData({
      firstAccount: { ...firstAccount, ...partial },
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2
          className="text-2xl font-bold"
          style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
        >
          Add Your First Account
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          Start with your most critical customer. We'll build the 15-layer intelligence graph around
          it.
        </p>
      </div>

      <div className="space-y-5">
        {/* Account Name */}
        <div className="space-y-2">
          <Label htmlFor="account-name" className="text-sm font-medium flex items-center gap-2">
            <Building2 className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Account Name
          </Label>
          <Input
            id="account-name"
            placeholder="e.g., Axiom Financial"
            value={firstAccount.name}
            onChange={(e) => updateFirstAccount({ name: e.target.value })}
            className="h-10"
            style={{ background: "var(--card)", borderColor: "var(--border)" }}
          />
        </div>

        {/* Industry */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Briefcase className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Industry
          </Label>
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map((industry) => (
              <button
                key={industry}
                onClick={() => updateFirstAccount({ industry })}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all border"
                style={{
                  borderColor:
                    firstAccount.industry === industry ? "var(--forest)" : "var(--border)",
                  background: firstAccount.industry === industry ? "var(--forest)" : "var(--card)",
                  color: firstAccount.industry === industry ? "var(--gold)" : "var(--forest)",
                }}
              >
                {industry}
              </button>
            ))}
          </div>
        </div>

        {/* ARR */}
        <div className="space-y-2">
          <Label htmlFor="account-arr" className="text-sm font-medium flex items-center gap-2">
            <DollarSign className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Annual Recurring Revenue (ARR)
          </Label>
          <div className="relative">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
              style={{ color: "var(--ink-muted)" }}
            >
              $
            </span>
            <Input
              id="account-arr"
              type="number"
              placeholder="420000"
              value={firstAccount.arr}
              onChange={(e) => updateFirstAccount({ arr: e.target.value })}
              className="h-10 pl-7"
              style={{ background: "var(--card)", borderColor: "var(--border)" }}
            />
          </div>
        </div>

        {/* CSM */}
        <div className="space-y-2">
          <Label htmlFor="account-csm" className="text-sm font-medium flex items-center gap-2">
            <User className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Assigned CSM
          </Label>
          <Input
            id="account-csm"
            placeholder="e.g., Sarah Chen"
            value={firstAccount.csm}
            onChange={(e) => updateFirstAccount({ csm: e.target.value })}
            className="h-10"
            style={{ background: "var(--card)", borderColor: "var(--border)" }}
          />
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
          disabled={!isValid}
          className="px-6"
          style={{
            background: isValid ? "var(--forest)" : "var(--border)",
            color: isValid ? "var(--gold)" : "var(--ink-muted)",
          }}
        >
          Continue →
        </Button>
      </div>
    </div>
  );
}
