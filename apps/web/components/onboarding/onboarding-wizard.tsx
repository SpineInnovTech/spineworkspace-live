"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { RoleSelector } from "./role-selector"
import { ConnectorSelector } from "./connector-selector"

interface OnboardingWizardProps {
  isNewUser: boolean
  initialStep?: number
}

export function OnboardingWizard({ isNewUser, initialStep = 1 }: OnboardingWizardProps) {
  const [step, setStep] = useState(initialStep)
  const [selectedRole, setSelectedRole] = useState<string>("")
  const [selectedConnectors, setSelectedConnectors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>("")

  if (!isNewUser) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Redirecting to your workspace...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role)
    setStep(2)
  }

  const handleConnectorsSelect = (connectors: string[]) => {
    setSelectedConnectors(connectors)
  }

  const handleComplete = async () => {
    if (!selectedRole) {
      setError("Please select a role")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/v1/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedRole,
          selectedConnectors,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error || "Failed to complete onboarding")
        setLoading(false)
        return
      }

      // Redirect to workspace
      window.location.href = data.redirectTo
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome to IntegrateWise</h1>
        <p className="text-gray-600">
          Let's get you set up with the right tools and workspace for your role.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`flex-1 h-2 rounded-full transition-colors ${
              s <= step ? "bg-blue-500" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {error}
        </div>
      )}

      {/* Step 1: Role Selection */}
      {step === 1 && (
        <RoleSelector onSelect={handleRoleSelect} />
      )}

      {/* Step 2: Connector Selection */}
      {step === 2 && selectedRole && (
        <ConnectorSelector
          role={selectedRole}
          selectedConnectors={selectedConnectors}
          onSelect={handleConnectorsSelect}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Review Your Setup</CardTitle>
            <CardDescription>
              Confirm your selections before completing onboarding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-600">Your Role</label>
                <p className="text-lg font-semibold mt-1">{selectedRole}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Connectors</label>
                <p className="text-lg font-semibold mt-1">{selectedConnectors.length} selected</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Selected Connectors</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedConnectors.map((c) => (
                  <div
                    key={c}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-sm"
                  >
                    {c}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-900">
                You'll be taken to your workspace dashboard. You can add or remove connectors anytime from Settings.
              </p>
            </div>

            <div className="flex gap-3 justify-between">
              <Button
                variant="outline"
                onClick={() => setStep(2)}
              >
                Back
              </Button>
              <Button
                onClick={handleComplete}
                disabled={loading}
              >
                {loading ? "Completing..." : "Complete Onboarding"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
