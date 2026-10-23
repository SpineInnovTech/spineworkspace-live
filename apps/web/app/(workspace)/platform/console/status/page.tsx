"use client";

import { useEffect, useState } from "react";
import { getEstateStatus } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { ServiceHealth } from "@/app/(workspace)/platform/console/_lib/types";

function HealthBadge({ status }: { status: ServiceHealth["status"] }) {
  const isHealthy = status === "healthy";
  const isCritical = status === "critical";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        isHealthy
          ? "bg-[var(--iw-success-soft)] text-[var(--iw-success)]"
          : isCritical
            ? "bg-[var(--iw-danger-soft)] text-[var(--iw-danger)]"
            : "bg-[var(--iw-warning-soft)] text-[var(--iw-warning)]"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isHealthy
            ? "bg-[var(--iw-success)]"
            : isCritical
              ? "bg-[var(--iw-danger)]"
              : "bg-[var(--iw-warning)]"
        }`}
      />
      {status}
    </span>
  );
}

export default function StatusPage() {
  const [services, setServices] = useState<ServiceHealth[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEstateStatus().then((s) => {
      setServices(s);
      setLoading(false);
    }).catch((cause: unknown) => { setError(cause instanceof Error ? cause.message : "Console service unavailable."); setLoading(false); });
  }, []);

  return (
    <div className="flex min-h-full bg-[var(--iw-bg-primary)]">
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {error && <p role="alert" className="m-6 rounded border p-4">{error}</p>}
          <div className="page-container max-w-7xl">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                  Infrastructure Health
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Estate Operational Status
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Readiness returned by the gateway and the platform control plane. A single sample is not a percentile.
                </p>
              </div>
            </div>

            {/* Services Matrix */}
            <div className="mt-8 border border-[var(--iw-border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Service Substrate</th>
                    <th className="table-cell text-left">Operational State</th>
                    <th className="table-cell text-right">Probe sample</th>
                    <th className="table-cell text-left">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-[var(--iw-text-muted)]">
                        Probing estate health...
                      </td>
                    </tr>
                  ) : services.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-[var(--iw-text-muted)]">
                        No readiness payload was returned. The gateway or the platform control plane did not respond.
                      </td>
                    </tr>
                  ) : (
                    services.map((svc) => (
                      <tr key={svc.service} className="table-row">
                        <td className="table-cell font-semibold text-[var(--iw-text-primary)]">
                          {svc.service}
                        </td>
                        <td className="table-cell">
                          <HealthBadge status={svc.status} />
                        </td>
                        <td className="table-cell text-right font-mono text-sm text-[var(--iw-text-muted)]">
                          {svc.sampleMs !== undefined ? `${svc.sampleMs}ms` : "—"}
                        </td>
                        <td className="table-cell text-left font-mono text-sm text-[var(--iw-text-primary)]">
                          {svc.detail || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
