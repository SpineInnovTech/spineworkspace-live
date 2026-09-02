"use client";

import { useServices } from "@/lib/hooks/useServices";
import { useProfile } from "@/lib/contexts/profile-context";
import { useEffect, useState } from "react";

interface EnvironmentStatus {
  service: string;
  status: "running" | "stopped" | "error";
  uptime: number;
  latency: number;
  workers: number;
  durable_objects: number;
}

export default function EnvironmentPage() {
  const services = useServices();
  const { activeProfile, profileConfig } = useProfile();
  const [status, setStatus] = useState<EnvironmentStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const health = await services.observability.health();
        const serviceList: EnvironmentStatus[] = Array.isArray(health.services)
          ? health.services
          : Object.entries(health.services || {}).map(([service, s]: [string, any]) => ({
              service,
              status: s.status || "running",
              uptime: typeof s.uptime === "number" ? s.uptime : 0.999,
              latency: typeof s.latency === "number" ? s.latency : 15,
              workers: typeof s.workers === "number" ? s.workers : 1,
              durable_objects: typeof s.durable_objects === "number" ? s.durable_objects : 0,
            }));
        setStatus(serviceList);
      } catch (error) {
        console.error("[v0] Failed to fetch environment status:", error);
      } finally {
        setLoading(false);
      }
    };

    if (services.meta.isReady) fetch();
  }, [services.meta.isReady]);

  if (loading) return <div className="p-8">Loading environment...</div>;

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-3xl font-bold">Cloudflare Environment</h1>
        <p className="text-gray-600">
          Profile: <span className="font-semibold">{activeProfile}</span> | Region:{" "}
          <span className="font-semibold">{profileConfig?.region}</span>
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">TLS Configuration</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Version: {profileConfig?.tlsVersion}</div>
              <div>mTLS: {profileConfig?.mTLSEnabled ? "Enabled" : "Disabled"}</div>
              <div>Tenant Isolation: {profileConfig?.tenantIsolation ? "Enabled" : "Disabled"}</div>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Infrastructure</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Data Center: {profileConfig?.dataCenter}</div>
              <div>Backup DC: {profileConfig?.backupDataCenter || "None"}</div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-3">Worker Services Status</h3>
          <div className="space-y-2">
            {status.map((service) => (
              <div
                key={service.service}
                className="border rounded-lg p-4 grid grid-cols-5 gap-4 items-center"
              >
                <div>
                  <div className="font-semibold">{service.service}</div>
                  <div
                    className={`text-sm ${service.status === "running" ? "text-green-600" : "text-red-600"}`}
                  >
                    {service.status}
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="text-xs text-gray-500">Uptime</div>
                  <div>{(service.uptime * 100).toFixed(2)}%</div>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="text-xs text-gray-500">Latency</div>
                  <div>{service.latency}ms</div>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="text-xs text-gray-500">Workers</div>
                  <div>{service.workers}</div>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="text-xs text-gray-500">DO Instances</div>
                  <div>{service.durable_objects}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
