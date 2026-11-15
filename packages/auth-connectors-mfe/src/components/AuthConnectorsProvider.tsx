/**
 * Auth + Connectors Provider
 * Main context provider for the microfrontend
 */

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import type {
  AuthConnectorsProviderInterface,
  User,
  Session,
  OnboardingData,
  HostEnvironment,
  ConnectorUI,
  ConnectorInstallation,
} from "../types";
import { HOST_ENVIRONMENTS } from "../types";

interface AuthConnectorsContextValue extends AuthConnectorsProviderInterface {
  // Internal setters
  _setUser: (user: User | null) => void;
  _setSession: (session: Session | null) => void;
  _setLoading: (loading: boolean) => void;
  _setError: (error: string | null) => void;
  _setConnectors: (connectors: ConnectorUI[]) => void;
  _setInstalledConnectors: (connectors: ConnectorUI[]) => void;
  _setInstallations: (installations: Record<string, ConnectorInstallation>) => void;
  _setHostEnvironment: (host: HostEnvironment | null) => void;
}

const AuthConnectorsContext = createContext<AuthConnectorsContextValue | null>(null);

export function AuthConnectorsProvider({
  children,
  initialHost = "spineworkspace-web",
}: {
  children: ReactNode;
  initialHost?: string;
}) {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Connectors state
  const [availableConnectors, setAvailableConnectors] = useState<ConnectorUI[]>([]);
  const [installedConnectors, setInstalledConnectors] = useState<ConnectorUI[]>([]);
  const [installations, setInstallations] = useState<Record<string, ConnectorInstallation>>({});

  // Host environment
  const [hostEnvironment, setHostEnvironment] = useState<HostEnvironment | null>(null);

  // Initialize
  useEffect(() => {
    const host = HOST_ENVIRONMENTS.find((h) => h.id === initialHost) || HOST_ENVIRONMENTS[0];
    setHostEnvironment(host);
    // Simulate loading session
    setTimeout(() => setLoading(false), 500);
  }, [initialHost]);

  // Auth methods
  const signIn = useCallback(async (email: string, _password: string) => {
    setLoading(true);
    setError(null);
    try {
      // Mock implementation - replace with real auth
      const mockUser: User = {
        id: "usr_123",
        email,
        name: "Test User",
        tenantId: "tenant_456",
        role: "Operator",
        permissions: ["work.read", "work.operate", "governance.decide"],
        metadata: {
          onboardingComplete: true,
          useCase: "work",
        },
      };
      const mockSession: Session = {
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        expiresAt: Date.now() + 3600000,
        user: mockUser,
      };
      setUser(mockUser);
      setSession(mockSession);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (name: string, email: string, _password: string) => {
    setLoading(true);
    setError(null);
    try {
      // Mock implementation
      const mockUser: User = {
        id: "usr_new",
        email,
        name,
        tenantId: "tenant_new",
        role: "Operator",
        permissions: ["work.read"],
        metadata: {
          onboardingComplete: false,
        },
      };
      const mockSession: Session = {
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        expiresAt: Date.now() + 3600000,
        user: mockUser,
      };
      setUser(mockUser);
      setSession(mockSession);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    setUser(null);
    setSession(null);
    setLoading(false);
  }, []);

  const signInWithOAuth = useCallback(async (provider: "google" | "github") => {
    setLoading(true);
    setError(null);
    try {
      // Mock OAuth flow
      console.log(`OAuth sign in with ${provider}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "OAuth sign in failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      console.log(`Password reset for ${email}`);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Password reset failed");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    return session;
  }, [session]);

  const completeOnboarding = useCallback(
    async (data: OnboardingData) => {
      if (user) {
        setUser({
          ...user,
          metadata: {
            ...user.metadata,
            ...data,
            onboardingComplete: true,
          },
        });
      }
    },
    [user]
  );

  const getOnboardingStatus = useCallback(async () => {
    return {
      complete: user?.metadata.onboardingComplete ?? false,
      data: user?.metadata as OnboardingData | undefined,
    };
  }, [user]);

  const clearError = useCallback(() => setError(null), []);

  // Connector methods
  const fetchAvailableConnectors = useCallback(async () => {
    // Mock data - replace with real API call
    const mockConnectors: ConnectorUI[] = [
      {
        id: "salesforce",
        name: "Salesforce",
        domain: "CRM",
        category: "CRM",
        authType: "oauth",
        class: class {},
        description: "Customer relationship management platform",
        logoUrl: "https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons/salesforce.svg",
        availability: "healthy",
        installationStatus: "not_installed",
        syncStatus: "idle",
        mcpTools: ["salesforce.query", "salesforce.create"],
      },
      {
        id: "slack",
        name: "Slack",
        domain: "Communication",
        category: "Communication",
        authType: "oauth",
        class: class {},
        description: "Team messaging and collaboration",
        logoUrl: "https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons/slack.svg",
        availability: "healthy",
        installationStatus: "installed",
        syncStatus: "success",
        mcpTools: ["slack.post_message", "slack.search"],
      },
      {
        id: "github",
        name: "GitHub",
        domain: "Dev Tools",
        category: "Dev Tools",
        authType: "oauth",
        class: class {},
        description: "Code hosting and collaboration",
        logoUrl: "https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons/github.svg",
        availability: "healthy",
        installationStatus: "not_installed",
        syncStatus: "idle",
        mcpTools: ["github.create_issue", "github.search"],
      },
    ];
    setAvailableConnectors(mockConnectors);
    return mockConnectors;
  }, []);

  const fetchInstalledConnectors = useCallback(async () => {
    const installed = availableConnectors.filter((c) => c.installationStatus === "installed");
    setInstalledConnectors(installed);
    return installed;
  }, [availableConnectors]);

  const searchConnectors = useCallback(
    async (query: string, category?: string) => {
      let results = availableConnectors;
      if (query) {
        results = results.filter(
          (c) =>
            c.name.toLowerCase().includes(query.toLowerCase()) ||
            c.description?.toLowerCase().includes(query.toLowerCase())
        );
      }
      if (category && category !== "all") {
        results = results.filter((c) => c.category === category);
      }
      return results;
    },
    [availableConnectors]
  );

  const installConnector = useCallback(
    async (connectorId: string, config: Record<string, unknown>) => {
      const installation: ConnectorInstallation = {
        connectorId,
        status: "authorizing",
        config,
        startedAt: new Date().toISOString(),
      };
      setInstallations((prev) => ({ ...prev, [connectorId]: installation }));

      // Simulate installation
      setTimeout(() => {
        setInstallations((prev) => ({
          ...prev,
          [connectorId]: {
            ...prev[connectorId],
            status: "complete",
            completedAt: new Date().toISOString(),
          },
        }));
        setAvailableConnectors((prev) =>
          prev.map((c) => (c.id === connectorId ? { ...c, installationStatus: "installed" } : c))
        );
      }, 2000);

      return installation;
    },
    []
  );

  const uninstallConnector = useCallback(async (connectorId: string) => {
    setInstallations((prev) => {
      const next = { ...prev };
      delete next[connectorId];
      return next;
    });
    setAvailableConnectors((prev) =>
      prev.map((c) => (c.id === connectorId ? { ...c, installationStatus: "not_installed" } : c))
    );
  }, []);

  const reconfigureConnector = useCallback(
    async (connectorId: string, config: Record<string, unknown>) => {
      setInstallations((prev) => ({
        ...prev,
        [connectorId]: {
          ...prev[connectorId],
          config,
          status: "complete",
          completedAt: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const value: AuthConnectorsContextValue = {
    // Auth state
    user,
    session,
    loading,
    error,
    // Connector state
    availableConnectors,
    installedConnectors,
    installations,
    // Host environment
    hostEnvironment,
    availableHosts: HOST_ENVIRONMENTS,
    // Methods
    signIn,
    signUp,
    signOut,
    signInWithOAuth,
    resetPassword,
    refreshSession,
    completeOnboarding,
    getOnboardingStatus,
    clearError,
    fetchAvailableConnectors,
    fetchInstalledConnectors,
    searchConnectors,
    installConnector,
    uninstallConnector,
    reconfigureConnector,
    setHostEnvironment,
    selectedCategory: "all" as const,
    searchQuery: "",
    // Internal setters
    _setUser: setUser,
    _setSession: setSession,
    _setLoading: setLoading,
    _setError: setError,
    _setConnectors: setAvailableConnectors,
    _setInstalledConnectors: setInstalledConnectors,
    _setInstallations: setInstallations,
    _setHostEnvironment: setHostEnvironment,
  };

  return <AuthConnectorsContext.Provider value={value}>{children}</AuthConnectorsContext.Provider>;
}

export function useAuthConnectors() {
  const context = useContext(AuthConnectorsContext);
  if (!context) {
    throw new Error("useAuthConnectors must be used within AuthConnectorsProvider");
  }
  return context;
}
