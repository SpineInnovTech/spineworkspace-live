"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { DollarSign, TrendingDown, Receipt, Shield, BarChart3, Zap } from "lucide-react";

export default function FinancePage() {
  return (
    <SubdomainLanding
      subdomain="finance"
      headline="Financial clarity without the spreadsheet chaos."
      subheadline="See revenue, expenses, and cash flow in real-time."
      description="The Finance Workbench gives you financial visibility, expense management, and AI-powered forecasting."
      features={[
        {
          icon: <DollarSign className="w-6 h-6" />,
          title: "Revenue Tracking",
          description: "Real-time revenue visibility across all streams with trend analysis.",
        },
        {
          icon: <Receipt className="w-6 h-6" />,
          title: "Expense Management",
          description: "Track, categorize, and approve expenses with policy enforcement.",
        },
        {
          icon: <TrendingDown className="w-6 h-6" />,
          title: "Cash Flow Forecasting",
          description:
            "AI-powered cash flow projections based on historical patterns and pipeline.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Compliance",
          description:
            "Automated compliance checks and audit trail for every financial transaction.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Budget vs Actual",
          description: "Real-time budget tracking with variance analysis and alerts.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect accounting, banking, and billing tools once. Everything discovers automatically.",
        },
      ]}
      color="#8b5cf6"
    />
  );
}
