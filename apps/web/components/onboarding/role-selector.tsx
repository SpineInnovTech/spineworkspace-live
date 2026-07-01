"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface RoleSelectorProps {
  onSelect: (role: string) => void
}

const ROLE_OPTIONS = [
  {
    role: "sales_rep",
    title: "Sales Representative",
    description: "Manage your personal pipeline, leads, and deals",
    icon: "📊",
  },
  {
    role: "sales_manager",
    title: "Sales Manager",
    description: "Oversee team performance, forecasts, and coaching",
    icon: "👥",
  },
  {
    role: "cs_manager",
    title: "CS Manager",
    description: "Track account health, renewal calendar, and NRR",
    icon: "❤️",
  },
  {
    role: "cs_specialist",
    title: "CS Specialist",
    description: "Manage customer accounts and success plans",
    icon: "🎯",
  },
  {
    role: "finance_manager",
    title: "Finance Manager",
    description: "Monitor cash flow, MRR, and financial forecasts",
    icon: "💰",
  },
  {
    role: "support_lead",
    title: "Support Lead",
    description: "Manage ticket queue and team performance",
    icon: "🆘",
  },
  {
    role: "engineering_lead",
    title: "Engineering Lead",
    description: "Track project velocity and deployments",
    icon: "⚙️",
  },
  {
    role: "marketing_manager",
    title: "Marketing Manager",
    description: "Monitor campaigns and lead sources",
    icon: "📢",
  },
  {
    role: "ops_manager",
    title: "Operations Manager",
    description: "System health and process monitoring",
    icon: "🔧",
  },
  {
    role: "ceo",
    title: "CEO / Executive",
    description: "Complete visibility across organization",
    icon: "👑",
  },
]

export function RoleSelector({ onSelect }: RoleSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>What's Your Role?</CardTitle>
        <CardDescription>
          Select your role to get a workspace tailored to your needs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLE_OPTIONS.map((option) => (
            <button
              key={option.role}
              onClick={() => onSelect(option.role)}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
            >
              <div className="text-3xl mb-2">{option.icon}</div>
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-700">{option.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{option.description}</p>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
