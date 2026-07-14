"use client";

import React, { useState } from "react";
import { ExternalLink, ChevronRight, AlertCircle, CheckCircle } from "lucide-react";
import {
  OrganizationalContextEngine,
  DomainContext,
  DOMAIN_NEEDS,
} from "../foundation/org-context";

interface CrossDomainContextProps {
  /**
   * The primary domain this context is displayed in
   * E.g., Sales viewing a deal, CSM viewing an account
   */
  current_domain: DomainContext;

  /**
   * Available context from other domains
   * Shape: { csm: [...], finance: [...], support: [...] }
   */
  secondary_context: Record<string, any[]>;

  /**
   * Available cross-domain actions
   * E.g., ['csm:view_account_health', 'finance:view_contract_details']
   */
  cross_domain_actions: string[];

  /**
   * Callback when user clicks a cross-domain link
   */
  onCrossDomainNavigate?: (action: string) => void;
}

/**
 * CROSS-DOMAIN CONTEXT WIDGET
 *
 * Shows relevant context from other domains WITHOUT overwhelming the primary view.
 * Respects the organizational workflows - only shows data teams actually need.
 *
 * Example in Sales deal view:
 * - CSM health score (is account healthy? churn risk?)
 * - Finance contract terms (payment status, mrr)
 * - Support ticket count (any critical issues?)
 * - Marketing source (which campaign generated lead?)
 *
 * Each section is minimal but actionable - one click to dive deeper in that domain.
 */
export function CrossDomainContext({
  current_domain,
  secondary_context,
  cross_domain_actions,
  onCrossDomainNavigate,
}: CrossDomainContextProps) {
  const [expanded_domain, setExpandedDomain] = useState<string | null>(null);

  const domain_needs = DOMAIN_NEEDS[current_domain];
  if (!domain_needs) return null;

  const domains_with_context = Object.keys(secondary_context).filter(
    (d) => secondary_context[d]?.length > 0
  );

  if (domains_with_context.length === 0) {
    return null;
  }

  const domain_labels: Record<string, { label: string; icon: string; color: string }> = {
    csm: { label: "Customer Success", icon: "💚", color: "bg-green-50 border-green-200" },
    sales: { label: "Sales", icon: "🎯", color: "bg-blue-50 border-blue-200" },
    finance: { label: "Finance", icon: "💰", color: "bg-purple-50 border-purple-200" },
    support: { label: "Support", icon: "🎧", color: "bg-orange-50 border-orange-200" },
    marketing: { label: "Marketing", icon: "📊", color: "bg-pink-50 border-pink-200" },
    engineering: { label: "Engineering", icon: "⚙️", color: "bg-slate-50 border-slate-200" },
    hr: { label: "HR", icon: "👥", color: "bg-red-50 border-red-200" },
    legal: { label: "Legal", icon: "⚖️", color: "bg-indigo-50 border-indigo-200" },
    ops: { label: "Operations", icon: "📈", color: "bg-cyan-50 border-cyan-200" },
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
        Cross-Domain Context
      </div>

      <div className="grid gap-2">
        {domains_with_context.map((domain) => {
          const meta = domain_labels[domain] || { label: domain, icon: "•", color: "bg-slate-50" };
          const is_expanded = expanded_domain === domain;
          const context_rows = secondary_context[domain] || [];

          return (
            <div
              key={domain}
              className={`border rounded-lg p-3 cursor-pointer transition-all ${
                is_expanded ? meta.color : "bg-white border-slate-200 hover:border-slate-300"
              }`}
              onClick={() => setExpandedDomain(is_expanded ? null : domain)}
            >
              {/* Header - always visible */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{meta.icon}</span>
                  <div>
                    <div className="font-medium text-sm text-slate-900">{meta.label}</div>
                    <div className="text-xs text-slate-500">
                      {context_rows.length} {context_rows.length === 1 ? "item" : "items"}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    is_expanded ? "rotate-90" : ""
                  }`}
                />
              </div>

              {/* Expanded content */}
              {is_expanded && (
                <div className="mt-3 space-y-2 pt-3 border-t border-slate-200">
                  {context_rows.slice(0, 3).map((row, idx) => (
                    <div key={idx} className="text-xs">
                      {/* Render key metrics from this domain */}
                      {row._visible_fields && row._visible_fields.length > 0 ? (
                        <div className="space-y-1">
                          {row._visible_fields.map((field: string) => (
                            <div
                              key={field}
                              className="flex justify-between items-center text-slate-700"
                            >
                              <span className="text-slate-600 font-medium">{field}:</span>
                              <span className="font-semibold text-slate-900">{row[field]}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-slate-500 italic">
                          {JSON.stringify(row).substring(0, 60)}...
                        </div>
                      )}
                    </div>
                  ))}

                  {context_rows.length > 3 && (
                    <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                      +{context_rows.length - 3} more
                    </div>
                  )}

                  {/* Action button */}
                  <button
                    onClick={() => onCrossDomainNavigate?.(`${domain}:view_details`)}
                    className="mt-3 w-full text-xs font-medium px-3 py-2 rounded border border-slate-300 hover:bg-slate-50 flex items-center justify-center gap-1 text-slate-700"
                  >
                    View in {meta.label}
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info about available context */}
      <div className="text-xs text-slate-500 bg-slate-50 rounded p-2 flex items-start gap-2">
        <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <span>
          Showing relevant context from {domains_with_context.length}{" "}
          {domains_with_context.length === 1 ? "domain" : "domains"}. Only data your team needs to
          make decisions.
        </span>
      </div>
    </div>
  );
}

export default CrossDomainContext;
