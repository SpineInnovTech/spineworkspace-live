/**
 * Release Control Dashboard — monitor releases, environments, and rollbacks.
 * Best practice: align with integratewise-live release_batches schema and admin UX.
 */
import React from "react";

const MOCK_RELEASES = [
  { service: "Gateway", status: "stable", env: "production", version: "2.4.1", updated: "1h ago" },
  { service: "Spine", status: "stable", env: "production", version: "1.0.0", updated: "3d ago" },
  {
    service: "Think",
    status: "stable",
    env: "staging",
    version: "11.11.2-beta",
    updated: "5m ago",
  },
];

export function ReleaseControlDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Release Control</h1>
        <p className="text-sm text-slate-600 mt-1">
          Monitor system releases, manage environment overrides, and trigger rollbacks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-green-50 border border-green-100 rounded-xl">
          <p className="text-xs font-bold text-green-700 uppercase mb-2">Production</p>
          <p className="text-2xl font-bold text-green-900">Healthy</p>
          <p className="text-sm text-green-700">Services up to date</p>
        </div>
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
          <p className="text-xs font-bold text-blue-700 uppercase mb-2">Staging</p>
          <p className="text-2xl font-bold text-blue-900">In sync</p>
          <p className="text-sm text-blue-700">Ready for promotion</p>
        </div>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center">
          <button
            type="button"
            className="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-700 text-sm font-medium"
          >
            Push to Production
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-semibold text-slate-900">
          Active Services
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left p-4 font-medium text-slate-500">Service</th>
              <th className="text-left p-4 font-medium text-slate-500">Environment</th>
              <th className="text-left p-4 font-medium text-slate-500">Version</th>
              <th className="text-left p-4 font-medium text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_RELEASES.map((r, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="p-4 font-medium text-slate-900">{r.service}</td>
                <td className="p-4 capitalize text-slate-600">{r.env}</td>
                <td className="p-4 font-mono text-xs text-slate-600">{r.version}</td>
                <td className="p-4">
                  <span
                    className={
                      r.status === "stable"
                        ? "px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700"
                        : "px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-700"
                    }
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
