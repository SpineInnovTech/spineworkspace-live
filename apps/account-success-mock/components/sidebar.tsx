"use client";

import type { ActiveProduct } from "@/app/page";

export type Workbench = "user" | "twin" | "cognitive" | "governance";

const NAV_ITEMS_AS = [
  { id: "overview", label: "Portfolio Overview" },
  { id: "accounts", label: "Accounts" },
  { id: "risks", label: "Risk Register" },
  { id: "tasks", label: "Task Manager" },
  { id: "insights", label: "AI Insights" },
  { id: "engagement", label: "Engagement Log" },
];

const NAV_ITEMS_BIZOPS = [
  { id: "overview", label: "Company Overview" },
  { id: "marketing", label: "Marketing" },
  { id: "sales", label: "Sales" },
  { id: "cs", label: "Customer Success" },
  { id: "product", label: "Product" },
  { id: "engineering", label: "Engineering" },
  { id: "finance", label: "Finance" },
  { id: "hr", label: "HR" },
  { id: "bi", label: "BI & Analytics" },
];

interface SidebarProps {
  activeProduct: ActiveProduct;
  activeWorkbench: Workbench;
  onProductChange: (p: ActiveProduct) => void;
  onWorkbenchChange: (w: Workbench) => void;
}

export default function Sidebar({
  activeProduct,
  activeWorkbench,
  onProductChange,
  onWorkbenchChange,
}: SidebarProps) {
  const navItems = activeProduct === "account-success" ? NAV_ITEMS_AS : NAV_ITEMS_BIZOPS;

  return (
    <aside
      className="flex flex-col h-full w-56 shrink-0 border-r"
      style={{ background: "var(--forest)", borderColor: "var(--forest-light)" }}
    >
      {/* Wordmark */}
      <div className="px-5 py-5 border-b" style={{ borderColor: "var(--forest-light)" }}>
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: "var(--gold)", color: "var(--forest)" }}
          >
            IW
          </div>
          <span className="text-sm font-semibold tracking-wide" style={{ color: "var(--paper)" }}>
            IntegrateWise
          </span>
        </div>
        <p className="text-xs mt-1 pl-8" style={{ color: "var(--forest-muted)" }}>
          operations.integratewise.ai
        </p>
      </div>

      {/* Product Switcher */}
      <div className="px-3 py-3 border-b" style={{ borderColor: "var(--forest-light)" }}>
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2 px-2"
          style={{ color: "var(--forest-muted)" }}
        >
          Product
        </p>
        <button
          onClick={() => onProductChange("account-success")}
          className="w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors mb-1"
          style={{
            background: activeProduct === "account-success" ? "var(--gold)" : "transparent",
            color: activeProduct === "account-success" ? "var(--forest)" : "var(--paper-dark)",
          }}
        >
          Account Success
        </button>
        <button
          onClick={() => onProductChange("bizops")}
          className="w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors"
          style={{
            background: activeProduct === "bizops" ? "var(--gold)" : "transparent",
            color: activeProduct === "bizops" ? "var(--forest)" : "var(--paper-dark)",
          }}
        >
          Business Ops
        </button>
      </div>

      {/* Workbenches */}
      <div className="px-3 py-3 border-b" style={{ borderColor: "var(--forest-light)" }}>
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2 px-2"
          style={{ color: "var(--forest-muted)" }}
        >
          Workbenches
        </p>
        {(
          [
            { id: "user", label: "User Workbench", icon: "👤" },
            { id: "twin", label: "Twin Workbench", icon: "✦" },
            { id: "cognitive", label: "Cognitive Workbench", icon: "🧠" },
            { id: "governance", label: "Governance Workbench", icon: "🛡️" },
          ] as const
        ).map((wb) => (
          <button
            key={wb.id}
            onClick={() => onWorkbenchChange(wb.id)}
            className="w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors mb-0.5 flex items-center gap-2"
            style={{
              background: activeWorkbench === wb.id ? "rgba(184,148,63,0.2)" : "transparent",
              color: activeWorkbench === wb.id ? "var(--gold)" : "var(--paper-dark)",
            }}
          >
            <span>{wb.icon}</span>
            {wb.label}
          </button>
        ))}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2 px-2"
          style={{ color: "var(--forest-muted)" }}
        >
          Navigate
        </p>
        {navItems.map((item) => (
          <button
            key={item.id}
            className="w-full text-left px-3 py-2 rounded text-xs transition-colors mb-0.5 hover:bg-[#2D5A3D]"
            style={{ color: "var(--paper-dark)" }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Bottom — System Status */}
      <div className="px-4 py-4 border-t" style={{ borderColor: "var(--forest-light)" }}>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
          <span className="text-xs" style={{ color: "var(--forest-muted)" }}>
            Hermes v0.14.0 — 116 skills
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" />
          <span className="text-xs" style={{ color: "var(--forest-muted)" }}>
            32 skill gap pending
          </span>
        </div>
      </div>
    </aside>
  );
}
