/**
 * Enhanced Intelligence Overlay — Wired to Gateway Signals
 * 
 * L2 Cognitive Layer: Never inline with L1, accessed via deliberate triggers.
 * Shows real signals, risks, and opportunities from Platform Spine.
 */

import { useState, useEffect } from "react";
import {
  X, Maximize2, Minimize2, Network, Activity,
  AlertCircle, TrendingUp, Eye, Brain, Sparkles,
  Search, RefreshCw
} from "lucide-react";
import { useGateway } from "@integratewise/gateway-sdk";

type IntelTab = "signals" | "risks" | "opportunities" | "spine";

interface IntelligenceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  orgId?: string;
  userId?: string;
}

const tabs: { id: IntelTab; label: string; icon: React.ReactNode }[] = [
  { id: "signals", label: "Signals", icon: <Activity className="w-4 h-4" /> },
  { id: "risks", label: "Risks", icon: <AlertCircle className="w-4 h-4" /> },
  { id: "opportunities", label: "Opportunities", icon: <TrendingUp className="w-4 h-4" /> },
  { id: "spine", label: "Spine", icon: <Network className="w-4 h-4" /> },
];

export function EnhancedIntelligenceOverlay({
  isOpen,
  onClose,
  orgId,
  userId,
}: IntelligenceOverlayProps) {
  const [activeTab, setActiveTab] = useState<IntelTab>("signals");
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { getSignals } = useGateway();
  const [signals, setSignals] = useState<any[]>([]);

  // Load signals from Gateway
  useEffect(() => {
    if (!isOpen || !orgId) return;
    
    setLoading(true);
    getSignals(orgId, userId)
      .then(data => {
        setSignals(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("[v0] Failed to load signals:", err);
        setLoading(false);
      });
  }, [isOpen, orgId, userId, getSignals]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Panel */}
      <div
        className="relative h-full flex flex-col overflow-hidden animate-in slide-in-from-right"
        style={{
          width: expanded ? "100%" : "440px",
          backgroundColor: "#111111",
          borderLeft: "1px solid rgba(255,255,255,0.08)",
          transition: "width 0.3s ease",
        }}
      >
        {/* Header */}
        <div
          className="flex-shrink-0 px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #00BCD4, #9C27B0)" }}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm text-white font-semibold">Intelligence</h3>
              <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                Powered by Spine
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              {expanded ? (
                <Minimize2 className="w-4 h-4 text-white/60" />
              ) : (
                <Maximize2 className="w-4 h-4 text-white/60" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4 text-white/60" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          className="flex-shrink-0 px-3 py-2 flex gap-1 overflow-x-auto"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors"
              style={{
                backgroundColor:
                  activeTab === tab.id ? "rgba(0,188,212,0.15)" : "transparent",
                color: activeTab === tab.id ? "#00BCD4" : "rgba(255,255,255,0.5)",
                fontWeight: activeTab === tab.id ? 600 : 400,
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-2">
                <RefreshCw className="w-4 h-4 text-white/40 animate-spin mx-auto" />
                <p className="text-xs text-white/40">Loading signals...</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "signals" && <SignalsTab signals={signals} />}
              {activeTab === "risks" && <RisksTab signals={signals} />}
              {activeTab === "opportunities" && (
                <OpportunitiesTab signals={signals} />
              )}
              {activeTab === "spine" && <SpineTab />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Signals Tab: Real-time platform signals
function SignalsTab({ signals }: { signals: any[] }) {
  const recentSignals = signals.slice(0, 10);

  return (
    <div className="space-y-3">
      <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
        Real-time signals from your Spine SSOT
      </p>
      {recentSignals.length > 0 ? (
        recentSignals.map((signal, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-sm text-white font-medium">
                {signal.title || `Signal ${i + 1}`}
              </h4>
              <span
                className="text-[10px] font-mono"
                style={{ color: "#00BCD4" }}
              >
                {signal.confidence || 85}%
              </span>
            </div>
            <p
              className="text-[11px] leading-relaxed"
              style={{ color: "rgba(255,255,255,0.6)" }}
            >
              {signal.description || "No description available"}
            </p>
            {signal.source && (
              <p
                className="text-[10px] mt-2"
                style={{ color: "rgba(255,255,255,0.3)" }}
              >
                From: {signal.source}
              </p>
            )}
          </div>
        ))
      ) : (
        <div
          className="rounded-xl p-6 text-center"
          style={{
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.4)" }}>
            No signals available yet
          </p>
        </div>
      )}
    </div>
  );
}

// Risks Tab: Risk signals
function RisksTab({ signals }: { signals: any[] }) {
  const riskSignals = signals.filter(s => s.type === "risk").slice(0, 10);

  return (
    <div className="space-y-3">
      <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
        Active risks detected in your portfolio
      </p>
      {riskSignals.length > 0 ? (
        riskSignals.map((risk, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{
              backgroundColor: "rgba(244,67,54,0.08)",
              border: "1px solid rgba(244,67,54,0.15)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-[10px] px-2 py-0.5 rounded uppercase font-bold"
                style={{
                  backgroundColor: "rgba(244,67,54,0.2)",
                  color: "#F44336",
                }}
              >
                {risk.severity || "HIGH"}
              </span>
              <span className="text-xs text-white font-medium">
                {risk.title}
              </span>
            </div>
            <p
              className="text-[11px] leading-relaxed"
              style={{ color: "rgba(255,255,255,0.6)" }}
            >
              {risk.description}
            </p>
            <button
              className="mt-2 text-[10px] px-2 py-0.5 rounded-full font-semibold"
              style={{
                backgroundColor: "rgba(244,67,54,0.2)",
                color: "#F44336",
              }}
            >
              View Details
            </button>
          </div>
        ))
      ) : (
        <div
          className="rounded-xl p-6 text-center"
          style={{
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.4)" }}>
            No active risks detected
          </p>
        </div>
      )}
    </div>
  );
}

// Opportunities Tab: Growth signals
function OpportunitiesTab({ signals }: { signals: any[] }) {
  const opportunitySignals = signals
    .filter(s => s.type === "opportunity")
    .slice(0, 10);

  return (
    <div className="space-y-3">
      <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
        Growth and expansion opportunities
      </p>
      {opportunitySignals.length > 0 ? (
        opportunitySignals.map((opp, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{
              backgroundColor: "rgba(0,200,83,0.06)",
              border: "1px solid rgba(0,200,83,0.12)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4" style={{ color: "#00C853" }} />
              <span className="text-xs text-white font-medium">{opp.title}</span>
            </div>
            <p
              className="text-[11px] leading-relaxed"
              style={{ color: "rgba(255,255,255,0.6)" }}
            >
              {opp.description}
            </p>
            <button
              className="mt-2 text-[10px] px-2 py-0.5 rounded-full font-semibold"
              style={{
                backgroundColor: "rgba(0,200,83,0.15)",
                color: "#00C853",
              }}
            >
              Explore
            </button>
          </div>
        ))
      ) : (
        <div
          className="rounded-xl p-6 text-center"
          style={{
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.4)" }}>
            No opportunities identified yet
          </p>
        </div>
      )}
    </div>
  );
}

// Spine Tab: Entity graph visualization
function SpineTab() {
  return (
    <div className="space-y-3">
      <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
        Entity relationship graph from your Spine SSOT
      </p>
      <div
        className="rounded-xl p-6 flex items-center justify-center"
        style={{
          backgroundColor: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
          height: "300px",
        }}
      >
        <div className="text-center">
          <Network
            className="w-8 h-8 mx-auto mb-2"
            style={{ color: "rgba(255,255,255,0.2)" }}
          />
          <p style={{ color: "rgba(255,255,255,0.4)" }}>
            Entity graph visualization coming soon
          </p>
        </div>
      </div>
    </div>
  );
}

export default EnhancedIntelligenceOverlay;
