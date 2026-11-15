"use client";

import React, { createContext, useContext, ReactNode, useState, useCallback } from "react";

export type DeploymentProfile = "dev" | "customer-zero" | "external-users";

export interface ProfileConfig {
  profile: DeploymentProfile;
  region: string;
  tlsVersion: string;
  mTLSEnabled: boolean;
  tenantIsolation: boolean;
  dataCenter: string;
  backupDataCenter?: string;
}

export interface ProfileContextType {
  activeProfile: DeploymentProfile;
  profileConfig: ProfileConfig | null;
  setProfile: (profile: DeploymentProfile) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({
  children,
  initialProfile = "dev",
}: {
  children: ReactNode;
  initialProfile?: DeploymentProfile;
}) {
  const [activeProfile, setActiveProfile] = useState<DeploymentProfile>(initialProfile);
  const [profileConfig, setProfileConfig] = useState<ProfileConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const setProfile = useCallback(async (profile: DeploymentProfile) => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch profile configuration from backend
      const response = await fetch(`/api/v1/profiles/${profile}`, {
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error(`Failed to load profile: ${response.statusText}`);

      const config = await response.json();
      setProfileConfig(config);
      setActiveProfile(profile);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Unknown error");
      setError(error);
      console.error("[v0] Profile switch error:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <ProfileContext.Provider value={{ activeProfile, profileConfig, setProfile, isLoading, error }}>
      {children}
    </ProfileContext.Provider>
  );
}

const UNPROVIDED: ProfileContextType = {
  activeProfile: "dev",
  profileConfig: null,
  setProfile: async () => {},
  isLoading: false,
  error: null,
};

/**
 * Deployment-profile context is a dev-only affordance. It is no longer mounted
 * by the shell layout (authorization is server-resolved in
 * `lib/server/viewer.ts`), so consumers receive an inert default when no
 * provider is present instead of crashing.
 */
export function useProfile() {
  return useContext(ProfileContext) ?? UNPROVIDED;
}
