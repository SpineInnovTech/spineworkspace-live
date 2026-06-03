"use client";

import { useState } from "react";
import AccountList from "./account-list";
import AccountDetail from "./account-detail";

export type Account = {
  id: string;
  name: string;
  industry: string;
  arr: number;
  healthScore: number;
  healthLabel: "Healthy" | "At Risk" | "Critical";
  csm: string;
  renewalDays: number;
  stage: string;
  npsScore: number;
  lastEngagement: string;
  openRisks: number;
  openTasks: number;
  apiHealth: number;
  expansion: number;
};

const ACCOUNTS: Account[] = [
  {
    id: "1",
    name: "Axiom Financial",
    industry: "Financial Services",
    arr: 420000,
    healthScore: 87,
    healthLabel: "Healthy",
    csm: "Sarah Chen",
    renewalDays: 94,
    stage: "Expansion",
    npsScore: 72,
    lastEngagement: "2 days ago",
    openRisks: 1,
    openTasks: 4,
    apiHealth: 99.2,
    expansion: 180000,
  },
  {
    id: "2",
    name: "MedCore Health Systems",
    industry: "Healthcare",
    arr: 310000,
    healthScore: 54,
    healthLabel: "At Risk",
    csm: "Marcus Webb",
    renewalDays: 28,
    stage: "Renewal Risk",
    npsScore: 38,
    lastEngagement: "12 days ago",
    openRisks: 5,
    openTasks: 9,
    apiHealth: 94.1,
    expansion: 0,
  },
  {
    id: "3",
    name: "Stellarworks SaaS",
    industry: "Technology",
    arr: 195000,
    healthScore: 91,
    healthLabel: "Healthy",
    csm: "Priya Nair",
    renewalDays: 187,
    stage: "Expansion",
    npsScore: 81,
    lastEngagement: "1 day ago",
    openRisks: 0,
    openTasks: 2,
    apiHealth: 99.9,
    expansion: 95000,
  },
  {
    id: "4",
    name: "Vantage Telecom",
    industry: "Telecommunications",
    arr: 540000,
    healthScore: 31,
    healthLabel: "Critical",
    csm: "Sarah Chen",
    renewalDays: 11,
    stage: "Churn Risk",
    npsScore: 14,
    lastEngagement: "21 days ago",
    openRisks: 9,
    openTasks: 14,
    apiHealth: 88.7,
    expansion: 0,
  },
  {
    id: "5",
    name: "Crestline Manufacturing",
    industry: "Manufacturing",
    arr: 260000,
    healthScore: 73,
    healthLabel: "Healthy",
    csm: "Marcus Webb",
    renewalDays: 142,
    stage: "Stable",
    npsScore: 62,
    lastEngagement: "5 days ago",
    openRisks: 2,
    openTasks: 5,
    apiHealth: 97.6,
    expansion: 40000,
  },
  {
    id: "6",
    name: "Luminos Retail Group",
    industry: "Retail & Commerce",
    arr: 88000,
    healthScore: 68,
    healthLabel: "Healthy",
    csm: "Priya Nair",
    renewalDays: 63,
    stage: "Stable",
    npsScore: 55,
    lastEngagement: "4 days ago",
    openRisks: 2,
    openTasks: 3,
    apiHealth: 98.4,
    expansion: 22000,
  },
];

export default function AccountSuccessDashboard() {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);

  const totalArr = ACCOUNTS.reduce((s, a) => s + a.arr, 0);
  const atRisk = ACCOUNTS.filter((a) => a.healthLabel !== "Healthy").length;
  const renewingSoon = ACCOUNTS.filter((a) => a.renewalDays <= 30).length;
  const totalExpansion = ACCOUNTS.reduce((s, a) => s + a.expansion, 0);

  return (
    <div className="flex h-full">
      {/* Left panel — account list + stats */}
      <div
        className="flex flex-col w-80 shrink-0 border-r overflow-y-auto h-full"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        {/* Header */}
        <div className="px-5 py-5 border-b" style={{ borderColor: "var(--border)" }}>
          <h1
            className="text-base font-semibold"
            style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
          >
            Account Success
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
            Portfolio Intelligence — {ACCOUNTS.length} accounts
          </p>
        </div>

        {/* Portfolio KPIs */}
        <div
          className="grid grid-cols-2 gap-px border-b"
          style={{ borderColor: "var(--border)", background: "var(--border)" }}
        >
          {[
            { label: "Total ARR", value: `$${(totalArr / 1000).toFixed(0)}K` },
            { label: "Expansion Pipeline", value: `$${(totalExpansion / 1000).toFixed(0)}K` },
            { label: "At Risk / Critical", value: `${atRisk} accts`, alert: atRisk > 0 },
            { label: "Renewing ≤ 30d", value: `${renewingSoon} accts`, alert: renewingSoon > 0 },
          ].map((kpi) => (
            <div key={kpi.label} className="px-4 py-3" style={{ background: "var(--card)" }}>
              <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {kpi.label}
              </p>
              <p
                className="text-lg font-semibold mt-0.5"
                style={{ color: kpi.alert ? "var(--health-red)" : "var(--forest)" }}
              >
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Account List */}
        <AccountList
          accounts={ACCOUNTS}
          selectedId={selectedAccount?.id}
          onSelect={setSelectedAccount}
        />
      </div>

      {/* Right panel — account detail */}
      <div className="flex-1 overflow-y-auto h-full" style={{ background: "var(--paper)" }}>
        {selectedAccount ? <AccountDetail account={selectedAccount} /> : <EmptyState />}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-12">
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
        style={{ background: "var(--paper-dark)", color: "var(--forest-muted)" }}
      >
        ◎
      </div>
      <h2 className="text-sm font-semibold" style={{ color: "var(--forest)" }}>
        Select an account
      </h2>
      <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
        Choose an account from the list to view its 15-layer intelligence graph — from contract
        metadata to AI-generated strategic insights.
      </p>
    </div>
  );
}
