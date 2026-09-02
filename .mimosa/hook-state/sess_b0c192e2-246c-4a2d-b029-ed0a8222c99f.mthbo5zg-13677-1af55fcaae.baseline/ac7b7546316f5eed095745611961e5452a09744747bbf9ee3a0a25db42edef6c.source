"use client";

import { useServices } from "@/lib/hooks/useServices";
import { useProfile } from "@/lib/contexts/profile-context";
import { useEffect, useState } from "react";

interface Tenant {
  id: string;
  name: string;
  profile: string;
  tier: string;
  status: string;
  createdAt: string;
}

export default function TenantsPage() {
  const services = useServices();
  const { activeProfile } = useProfile();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        const data = await services.tenants.list();
        setTenants(
          (data as any)?.tenants || (Array.isArray(data) ? (data as unknown as Tenant[]) : [])
        );
      } catch (error) {
        console.error("[v0] Failed to fetch tenants:", error);
      } finally {
        setLoading(false);
      }
    };

    if (services.meta.isReady) fetchTenants();
  }, [services.meta.isReady]);

  if (loading) return <div className="p-8">Loading tenants...</div>;

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-3xl font-bold">Tenants</h1>
        <p className="text-gray-600">Profile: {activeProfile}</p>
      </div>

      <div className="grid gap-4">
        {tenants.map((tenant) => (
          <div key={tenant.id} className="border rounded-lg p-4 space-y-2">
            <h3 className="font-semibold">{tenant.name}</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <div>ID: {tenant.id}</div>
              <div>Tier: {tenant.tier}</div>
              <div>Status: {tenant.status}</div>
              <div>Created: {new Date(tenant.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
