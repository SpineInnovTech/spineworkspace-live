"use client";

import { useProfile, DeploymentProfile } from "@/lib/contexts/profile-context";
import { useState } from "react";

const PROFILES: { id: DeploymentProfile; name: string; description: string }[] = [
  {
    id: "dev",
    name: "Development",
    description: "Internal development (95% SLA, TLS 1.2)",
  },
  {
    id: "customer-zero",
    name: "Customer Zero",
    description: "First customer pilot (99.5% SLA, TLS 1.3 + mTLS)",
  },
  {
    id: "external-users",
    name: "External Users",
    description: "Multi-region production (99.9% SLA, TLS 1.3 + mTLS + pinning)",
  },
];

export function ProfileSwitcher() {
  const { activeProfile, setProfile, isLoading, profileConfig } = useProfile();
  const [open, setOpen] = useState(false);

  const handleSwitch = async (profile: DeploymentProfile) => {
    await setProfile(profile);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center gap-2"
        disabled={isLoading}
      >
        <span className="w-2 h-2 rounded-full bg-green-500" />
        {PROFILES.find((p) => p.id === activeProfile)?.name}
      </button>

      {open && (
        <div className="absolute top-full mt-2 w-64 bg-white border rounded-lg shadow-lg z-50">
          {PROFILES.map((profile) => (
            <button
              key={profile.id}
              onClick={() => handleSwitch(profile.id)}
              className={`w-full px-4 py-3 text-left border-b last:border-b-0 hover:bg-gray-50 ${
                activeProfile === profile.id ? "bg-blue-50" : ""
              }`}
            >
              <div className="font-semibold">{profile.name}</div>
              <div className="text-sm text-gray-600">{profile.description}</div>
              {profileConfig && activeProfile === profile.id && (
                <div className="text-xs text-gray-500 mt-1">Region: {profileConfig.region}</div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
