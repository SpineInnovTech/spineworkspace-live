/**
 * Auth Provider — Cloudflare Access + Gateway JWT
 *
 * NO SUPABASE. Auth is handled entirely by:
 * 1. Cloudflare Access (Google/GitHub OAuth at the edge)
 * 2. Gateway /api/v1/auth/* endpoints (D1 user management, JWT issuance)
 *
 * Flow:
 *   User visits app → CF Access intercepts if not authenticated
 *   → User picks Google or GitHub → CF Access handles OAuth
 *   → Sets Cf-Access-Jwt-Assertion cookie
 *   → Frontend calls /api/v1/auth/me → Gateway reads Access JWT
 *   → Gateway finds/creates user in D1 → returns app JWT
 *   → Frontend stores JWT, uses for all API calls
 */
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface OnboardingMetadata {
  onboarding_complete: boolean;
  domain?: string;
  userName?: string;
  userRole?: string;
  workspacePreference?: "WORK" | "PERSONAL" | "BOTH";
  department?: string;
  connectors?: { crm?: string; task?: string; workspace?: string };
  useCase?: "personal" | "work" | "business";
}

interface User {
  id: string;
  email: string;
  name?: string;
  role?: string;
  tenant_id?: string;
  app_metadata?: Record<string, any>;
  user_metadata?: OnboardingMetadata;
}

interface Session {
  access_token: string;
  user: User;
  expires_at?: number;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: string;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  signInWithGitHub: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (data: Partial<OnboardingMetadata>) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  refreshSession: () => Promise<Session | null>;
  clearError: () => void;
  accessToken: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const TOKEN_KEY = "iw_token";
const USER_KEY = "iw_user";

// ─── API Helpers ────────────────────────────────────────────────────────────

async function apiCall(path: string, options: RequestInit = {}): Promise<any> {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

// ─── Provider ───────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Restore session from localStorage or CF Access cookie
  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        // Check localStorage for existing token
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);

        if (storedToken && storedUser) {
          // Validate token is still good
          try {
            const user = await apiCall("/api/v1/auth/me");
            if (mounted) {
              const sess: Session = { access_token: storedToken, user };
              setSession(sess);
              localStorage.setItem(USER_KEY, JSON.stringify(user));
            }
          } catch {
            // Token expired — clear and try CF Access
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
          }
        }

        // If no stored session, try CF Access (cookie-based)
        if (!localStorage.getItem(TOKEN_KEY) && API_BASE) {
          try {
            const data = await apiCall("/api/v1/auth/me");
            if (data.token) {
              localStorage.setItem(TOKEN_KEY, data.token);
              localStorage.setItem(USER_KEY, JSON.stringify(data));
              if (mounted) {
                setSession({ access_token: data.token, user: data });
              }
            }
          } catch {
            // Not authenticated via CF Access either — that's fine, show login
          }
        }
      } catch (err) {
        console.error("[AuthProvider] Init error:", err);
      }
      if (mounted) setLoading(false);
    };

    initSession();
    return () => {
      mounted = false;
    };
  }, []);

  // ── Email/Password Sign In ────────────────────────────────────────────
  const signIn = useCallback(async (email: string, password: string): Promise<boolean> => {
    setError("");
    try {
      const data = await apiCall("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data));
      setSession({ access_token: data.token, user: data });
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  }, []);

  // ── Email/Password Sign Up ────────────────────────────────────────────
  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      setError("");
      try {
        const data = await apiCall("/api/v1/auth/signup", {
          method: "POST",
          body: JSON.stringify({ email, password, name }),
        });

        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data));
        setSession({ access_token: data.token, user: data });
        return true;
      } catch (err: any) {
        setError(err.message);
        return false;
      }
    },
    []
  );

  // ── Google OAuth (via CF Access) ──────────────────────────────────────
  const signInWithGoogle = useCallback(async () => {
    // CF Access handles this. Redirect to the Access login page.
    // When the user completes Google auth, they come back authenticated.
    const accessLoginUrl = `${API_BASE}/cdn-cgi/access/login`;
    window.location.href = accessLoginUrl;
  }, []);

  // ── GitHub OAuth (via CF Access) ──────────────────────────────────────
  const signInWithGitHub = useCallback(async () => {
    // Same as Google — CF Access handles the OAuth
    const accessLoginUrl = `${API_BASE}/cdn-cgi/access/login`;
    window.location.href = accessLoginUrl;
  }, []);

  // ── Sign Out ──────────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSession(null);
    // Also clear CF Access session
    const logoutUrl = `${API_BASE}/cdn-cgi/access/logout`;
    window.location.href = logoutUrl;
  }, []);

  // ── Refresh Session ───────────────────────────────────────────────────
  const refreshSession = useCallback(async (): Promise<Session | null> => {
    try {
      const data = await apiCall("/api/v1/auth/me");
      if (data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
      }
      localStorage.setItem(USER_KEY, JSON.stringify(data));
      const sess: Session = {
        access_token: data.token || localStorage.getItem(TOKEN_KEY) || "",
        user: data,
      };
      setSession(sess);
      return sess;
    } catch {
      return null;
    }
  }, []);

  // ── Update User ───────────────────────────────────────────────────────
  const updateUser = useCallback(
    async (data: Partial<OnboardingMetadata>): Promise<boolean> => {
      try {
        await apiCall("/api/v1/auth/update", {
          method: "PATCH",
          body: JSON.stringify(data),
        });
        await refreshSession();
        return true;
      } catch {
        return false;
      }
    },
    [refreshSession]
  );

  // ── Reset Password ────────────────────────────────────────────────────
  const resetPassword = useCallback(async (email: string): Promise<boolean> => {
    try {
      await apiCall("/api/v1/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  }, []);

  const clearError = useCallback(() => setError(""), []);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    loading,
    error,
    signIn,
    signUp,
    signInWithGoogle,
    signInWithGitHub,
    signOut,
    resetPassword,
    updateUser,
    refreshSession,
    clearError,
    accessToken: session?.access_token ?? null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ───────────────────────────────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

// ─── Re-exports for compatibility ───────────────────────────────────────────
export type { Session as SpineSession, User as SpineUser };
