"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

interface ConnectorSelectorProps {
  role: string
  selectedConnectors: string[]
  onSelect: (connectors: string[]) => void
  onBack: () => void
  onNext: () => void
}

const ROLE_SUGGESTED_CONNECTORS: Record<string, string[]> = {
  sales_rep: ["salesforce", "apollo", "gmail", "linkedin"],
  sales_manager: ["salesforce", "gmail", "slack", "zoom"],
  cs_manager: ["salesforce", "zendesk", "intercom", "slack"],
  cs_specialist: ["salesforce", "zendesk", "intercom"],
  finance_manager: ["quickbooks", "stripe", "razorpay", "salesforce"],
  support_lead: ["zendesk", "slack", "salesforce"],
  engineering_lead: ["github", "jira", "slack"],
  marketing_manager: ["hubspot", "google-analytics", "linkedin"],
  ops_manager: ["slack", "jira", "google-workspace"],
  ceo: ["salesforce", "stripe", "quickbooks", "slack"],
}

const CONNECTOR_DESCRIPTIONS: Record<string, { name: string; description: string; icon: string }> = {
  salesforce: { name: "Salesforce", description: "CRM for enterprise sales", icon: "☁️" },
  freshsales: { name: "Freshsales", description: "Lightweight CRM", icon: "🌱" },
  hubspot: { name: "HubSpot", description: "All-in-one platform", icon: "🎯" },
  apollo: { name: "Apollo", description: "Sales intelligence", icon: "🔍" },
  stripe: { name: "Stripe", description: "Payment processing", icon: "💳" },
  razorpay: { name: "Razorpay", description: "Indian payments", icon: "₹" },
  quickbooks: { name: "QuickBooks", description: "Accounting software", icon: "📊" },
  zendesk: { name: "Zendesk", description: "Customer support", icon: "🆘" },
  intercom: { name: "Intercom", description: "Customer messaging", icon: "💬" },
  gmail: { name: "Gmail", description: "Email integration", icon: "📧" },
  slack: { name: "Slack", description: "Team messaging", icon: "💭" },
  zoom: { name: "Zoom", description: "Video meetings", icon: "📹" },
  github: { name: "GitHub", description: "Code repository", icon: "🐙" },
  jira: { name: "Jira", description: "Issue tracking", icon: "🐛" },
  "google-analytics": { name: "Google Analytics", description: "Web analytics", icon: "📈" },
}

export function ConnectorSelector({
  role,
  selectedConnectors,
  onSelect,
  onBack,
  onNext,
}: ConnectorSelectorProps) {
  const suggestedConnectors = ROLE_SUGGESTED_CONNECTORS[role] || []

  const handleToggle = (connectorId: string) => {
    if (selectedConnectors.includes(connectorId)) {
      onSelect(selectedConnectors.filter((c) => c !== connectorId))
    } else {
      onSelect([...selectedConnectors, connectorId])
    }
  }

  const handleSelectAll = () => {
    onSelect(suggestedConnectors)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connect Your Tools</CardTitle>
        <CardDescription>
          Select which tools you want to integrate with IntegrateWise. You can add more later.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-blue-900">Recommended for your role</h3>
              <p className="text-sm text-blue-800 mt-1">
                {suggestedConnectors.length} tools recommended
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
            >
              Select All
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suggestedConnectors.map((connectorId) => {
            const connector = CONNECTOR_DESCRIPTIONS[connectorId]
            if (!connector) return null

            return (
              <div
                key={connectorId}
                className="flex items-start gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-gray-50 transition-all"
              >
                <Checkbox
                  checked={selectedConnectors.includes(connectorId)}
                  onCheckedChange={() => handleToggle(connectorId)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{connector.icon}</span>
                    <h4 className="font-semibold text-gray-900">{connector.name}</h4>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{connector.description}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex gap-3 justify-between">
          <Button
            variant="outline"
            onClick={onBack}
          >
            Back
          </Button>
          <Button
            onClick={onNext}
            disabled={selectedConnectors.length === 0}
          >
            Continue ({selectedConnectors.length} selected)
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
