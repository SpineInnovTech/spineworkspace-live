/**
 * Deployment Marker Component
 * 
 * Displays deployment information for debugging and observability.
 * Shows in development mode and can be toggled in production.
 * 
 * Best Practices:
 * - Deployment tracing for debugging
 * - Environment identification
 * - Quick rollback reference
 */

import { useState, useEffect } from "react";
import { GitBranch, GitCommit, Clock, Server, User, Tag } from "lucide-react";

interface DeploymentInfo {
  deployment_id: string;
  commit: string;
  timestamp: string;
  environment: string;
  actor?: string;
}

export function DeploymentMarker() {
  const [deployment, setDeployment] = useState<DeploymentInfo | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Fetch deployment info
    fetch("/deployment.json")
      .then((res) => res.json())
      .then((data) => setDeployment(data))
      .catch(() => {
        // Fallback: create local deployment info
        setDeployment({
          deployment_id: "local-dev",
          commit: "development",
          timestamp: new Date().toISOString(),
          environment: "development",
        });
      });

    // Show marker in development or when ?debug is in URL
    const isDev = import.meta.env.DEV;
    const hasDebugFlag = window.location.search.includes("debug");
    setIsVisible(isDev || hasDebugFlag);
  }, []);

  if (!isVisible || !deployment) return null;

  const formattedTime = new Date(deployment.timestamp).toLocaleString();

  return (
    <div
      className="fixed bottom-4 right-4 z-50 font-mono text-xs"
      style={{ fontFamily: "monospace" }}
    >
      {/* Collapsed View */}
      {!isExpanded && (
        <button
          onClick={() => setIsExpanded(true)}
          className="bg-slate-900/90 text-slate-300 px-3 py-2 rounded-lg shadow-lg border border-slate-700 hover:bg-slate-800 transition-colors flex items-center gap-2"
          title="Click to view deployment details"
        >
          <Server className="w-3 h-3 text-emerald-500" />
          <span className="text-emerald-500">{deployment.environment}</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">{deployment.commit.slice(0, 7)}</span>
        </button>
      )}

      {/* Expanded View */}
      {isExpanded && (
        <div className="bg-slate-900/95 text-slate-300 p-4 rounded-lg shadow-xl border border-slate-700 min-w-[280px]">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-emerald-400 flex items-center gap-2">
              <Server className="w-4 h-4" />
              Deployment Info
            </span>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-slate-500 hover:text-slate-300"
            >
              ×
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-400">
              <Tag className="w-3 h-3" />
              <span className="text-slate-500">ID:</span>
              <span className="text-slate-300">{deployment.deployment_id}</span>
            </div>

            <div className="flex items-center gap-2 text-slate-400">
              <GitCommit className="w-3 h-3" />
              <span className="text-slate-500">Commit:</span>
              <a
                href={`https://github.com/integratewise/integratewise-live/commit/${deployment.commit}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300"
              >
                {deployment.commit.slice(0, 7)}
              </a>
            </div>

            <div className="flex items-center gap-2 text-slate-400">
              <GitBranch className="w-3 h-3" />
              <span className="text-slate-500">Env:</span>
              <span
                className={`${
                  deployment.environment === "production"
                    ? "text-red-400"
                    : deployment.environment === "staging"
                    ? "text-yellow-400"
                    : "text-emerald-400"
                }`}
              >
                {deployment.environment}
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-3 h-3" />
              <span className="text-slate-500">Deployed:</span>
              <span className="text-slate-300">{formattedTime}</span>
            </div>

            {deployment.actor && (
              <div className="flex items-center gap-2 text-slate-400">
                <User className="w-3 h-3" />
                <span className="texts-slate-500">By:</span>
                <span className="text-slate-300">{deployment.actor}</span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-700 text-[10px] text-slate-500">
            Add <code className="bg-slate-800 px-1 rounded">?debug</code> to URL to show in production
          </div>
        </div>
      )}
    </div>
  );
}

// Usage in App.tsx or Layout:
// <DeploymentMarker />
