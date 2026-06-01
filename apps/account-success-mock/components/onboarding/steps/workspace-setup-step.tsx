"use client"

import { useOnboarding } from "../onboarding-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Building2, UserPlus, Users } from "lucide-react"

export default function WorkspaceSetupStep() {
  const { data, updateData, nextStep, prevStep } = useOnboarding()

  const isValid = data.workspaceName.trim().length > 0 && data.role.length > 0

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold" style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}>
          Set Up Your Workspace
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          Tell us about your team so we can tailor Account Success to your needs.
        </p>
      </div>

      <div className="space-y-5">
        {/* Workspace Name */}
        <div className="space-y-2">
          <Label htmlFor="workspace-name" className="text-sm font-medium flex items-center gap-2">
            <Building2 className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Workspace Name
          </Label>
          <Input
            id="workspace-name"
            placeholder="e.g., Acme Corp"
            value={data.workspaceName}
            onChange={(e) => updateData({ workspaceName: e.target.value })}
            className="h-10"
            style={{ background: "var(--card)", borderColor: "var(--border)" }}
          />
        </div>

        {/* Role */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <UserPlus className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Your Role
          </Label>
          <RadioGroup
            value={data.role}
            onValueChange={(value) => updateData({ role: value })}
            className="grid grid-cols-2 gap-3"
          >
            {[
              { value: "csm", label: "Customer Success Manager" },
              { value: "head-cs", label: "Head of CS" },
              { value: "founder", label: "Founder / CEO" },
              { value: "ops", label: "Revenue Ops" },
            ].map((option) => (
              <div key={option.value}>
                <RadioGroupItem
                  value={option.value}
                  id={option.value}
                  className="peer sr-only"
                />
                <label
                  htmlFor={option.value}
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                  style={{
                    borderColor: data.role === option.value ? "var(--forest)" : "var(--border)",
                    background: data.role === option.value ? "var(--forest-muted)" : "var(--card)",
                  }}
                >
                  <span className="text-sm font-medium" style={{ color: "var(--forest)" }}>
                    {option.label}
                  </span>
                </label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Team Size */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Users className="w-4 h-4" style={{ color: "var(--forest)" }} />
            Team Size
          </Label>
          <RadioGroup
            value={data.teamSize}
            onValueChange={(value) => updateData({ teamSize: value })}
            className="flex gap-3"
          >
            {["1-5", "6-15", "16-50", "50+"].map((size) => (
              <div key={size}>
                <RadioGroupItem value={size} id={`team-${size}`} className="peer sr-only" />
                <label
                  htmlFor={`team-${size}`}
                  className="flex items-center justify-center rounded-lg border-2 px-4 py-2 cursor-pointer transition-all"
                  style={{
                    borderColor: data.teamSize === size ? "var(--forest)" : "var(--border)",
                    background: data.teamSize === size ? "var(--forest-muted)" : "var(--card)",
                    color: "var(--forest)",
                  }}
                >
                  <span className="text-sm font-medium">{size}</span>
                </label>
              </div>
            ))}
          </RadioGroup>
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
  )
}