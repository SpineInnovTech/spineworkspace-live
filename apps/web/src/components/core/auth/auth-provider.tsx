/**
 * Auth Provider — Manages Supabase session state
 *
 * Handles:
 * - Session persistence (auto-restore on page load)
 * - OAuth callback detection (PKCE code exchange)
 * - Auth state change listener
 * - Login / Signup / Logout / Google OAuth methods
 */
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { spineClient } from "@/utils/spine/client";
import { projectId, publicAnonKey } from "@/utils/spine/info";
import type { SpineSession as Session, SpineUser as User } from "@/utils/spine/client";

// ─── Types ──────────────────────────────────────────────────────────────────

/** Onboarding metadata stored in user_metadata for returning users */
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

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: string;
  /** Email/password sign in */
  signIn: (email: string, password: string) => Promise<boolean>;
  /** Email/password sign up (calls server endpoint) */
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  /** Google OAuth sign in */
  signInWithGoogle: () => Promise<void>;
  /** GitHub OAuth sign in */
  signInWithGitHub: () => Promise<void>;
  /** Sign out */
  signOut: () => Promise<void>;
  /** Update user metadata (e.g. onboarding_complete) */
  updateUser: (data: Partial<OnboardingMetadata>) => Promise<boolean>;
  /** Reset password - send reset link to email */
  resetPassword: (email: string) => Promise<boolean>;
  /** Force session refresh — picks up server-side metadata written by DB triggers (e.g. tenant_id) */
  refreshSession: () => Promise<Session | null>;
  /** Clear any auth error */
  clearError: () => void;
  /** Access token for authorized server requests */
  accessToken: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ───────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ── Initialize: restore session + listen for changes ──────────────────
  useEffect(() => {
    let mounted = true;

    // 1. Check for existing session
    const initSession = async () => {
      try {
        const {
          data: { session: existingSession },
          error: sessionError,
        } = await spineClient.auth.getSession();
        if (sessionError) {
          console.error("[AuthProvider] Session restore error:", sessionError.message);
        }
        if (mounted) {
          setSession(existingSession);
          setLoading(false);
        }
      } catch (err) {
        console.error("[AuthProvider] Unexpected error restoring session:", err);
        if (mounted) setLoading(false);
      }
    };

    initSession();

    // 2. Listen for auth state changes (handles OAuth callback automatically)
    const {
      data: { subscription },
    } = spineClient.auth.onAuthStateChange((event, newSession) => {
      console.log("[AuthProvider] Auth state change:", event);
      if (mounted) {
        setSession(newSession);
        setLoading(false);

        // Clean up URL after OAuth callback (remove ?code= query params)
        if (event === "SIGNED_IN" && window.location.search.includes("code=")) {
          const cleanUrl = window.location.origin + "/app";
          window.history.replaceState({}, "", cleanUrl);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ── Email/Password Sign In ────────────────────────────────────────────
  const signIn = useCallback(async (email: string, password: string): Promise<boolean> => {
    setError("");
    try {
      const { data, error: signInError } = await spineClient.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        console.error("[AuthProvider] Sign in error:", signInError.message);
        setError(signInError.message);
        return false;
      }

      setSession(data.session);
      return true;
    } catch (err: any) {
      const msg = err?.message || "Unexpected error during sign in";
      console.error("[AuthProvider] Sign in exception:", msg);
      setError(msg);
      return false;
    }
  }, []);

  // ── Force Session Refresh ───────────────────────────────────────────
  // Re-fetches the JWT from Supabase to pick up server-side metadata changes
  // (e.g. tenant_id written by the handle_new_user DB trigger).
  const refreshSession = useCallback(async (): Promise<Session | null> => {
    try {
      const { data, error: refreshError } = await spineClient.auth.refreshSession();
      if (refreshError) {
        console.error("[AuthProvider] Session refresh error:", refreshError.message);
        return null;
      }
      if (data?.session) {
        setSession(data.session);
      }
      return data?.session ?? null;
    } catch (err: any) {
      console.error("[AuthProvider] Session refresh exception:", err?.message);
      return null;
    }
  }, []);

  // ── Email/Password Sign Up (via server) ───────────────────────────────
  // Signup: by default we use Supabase Auth directly.
  // If you need tenant provisioning or custom metadata wiring, set
  // `VITE_SUPABASE_SIGNUP_FUNCTION` to a Supabase Edge Function path (e.g. "signup")
  // and we'll call that first, then sign the user in.
  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      setError("");
      try {
        const signupFunction = (import.meta.env.VITE_SUPABASE_SIGNUP_FUNCTION || "").trim();
        if (signupFunction) {
          const serverUrl = `https://${projectId}.spineClient.co/functions/v1/${signupFunction}`;
          const res = await fetch(serverUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({ name, email, password }),
          });

          const result = await res.json().catch(() => ({}));

          if (!res.ok) {
            const errMsg = (result as any)?.error || `Sign up failed (${res.status})`;
            console.error("[AuthProvider] Sign up server error:", errMsg);
            setError(errMsg);
            return false;
          }
        } else {
          const { error: signUpError } = await spineClient.auth.signUp({
            email,
            password,
            options: {
              data: {
                name,
              },
            },
          });

          if (signUpError) {
            console.error("[AuthProvider] Sign up error:", signUpError.message);
            setError(signUpError.message);
            return false;
          }
        }

        // After signup, auto sign in
        const signedIn = await signIn(email, password);

        if (signedIn) {
          // RACE CONDITION FIX: The DB trigger (handle_new_user) writes tenant_id
          // to auth.users.raw_app_meta_data AFTER the user row is created. The JWT
          // from signIn() was minted before that write landed, so app_metadata in
          // the session is stale. Refresh until tenant_id appears (max 3s).
          for (let attempt = 0; attempt < 6; attempt++) {
            const refreshed = await refreshSession();
            if (refreshed?.user?.app_metadata?.tenant_id) {
              console.log("[AuthProvider] tenant_id resolved after", attempt + 1, "refresh(es)");
              break;
            }
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
        }

        return signedIn;
      } catch (err: any) {
        const msg = err?.message || "Network error during sign up";
        console.error("[AuthProvider] Sign up exception:", msg);
        setError(msg);
        return false;
      }
    },
    [signIn, refreshSession]
  );

  // ── Google OAuth Sign In ──────────────────────────────────────────────
  const signInWithGoogle = useCallback(async () => {
    setError("");
    try {
      // Redirect back to /app after Google auth (unified routing)
      const redirectTo = window.location.origin + "/app";

      const { error: oauthError } = await spineClient.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (oauthError) {
        console.error("[AuthProvider] Google OAuth error:", oauthError.message);
        setError(oauthError.message);
      }
      // Browser will redirect — no need to handle response here
    } catch (err: any) {
      const msg = err?.message || "Unexpected error starting Google login";
      console.error("[AuthProvider] Google OAuth exception:", msg);
      setError(msg);
    }
  }, []);

  // ── GitHub OAuth Sign In ──────────────────────────────────────────────
  const signInWithGitHub = useCallback(async () => {
    setError("");
    try {
      // Redirect back to /app after GitHub auth (unified routing)
      const redirectTo = window.location.origin + "/app";

      const { error: oauthError } = await spineClient.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo,
          scopes: "read:user user:email",
        },
      });

      if (oauthError) {
        console.error("[AuthProvider] GitHub OAuth error:", oauthError.message);
        setError(oauthError.message);
      }
      // Browser will redirect — no need to handle response here
    } catch (err: any) {
      const msg = err?.message || "Unexpected error starting GitHub login";
      console.error("[AuthProvider] GitHub OAuth exception:", msg);
      setError(msg);
    }
  }, []);

  // ── Sign Out ──────────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    try {
      const { error: signOutError } = await spineClient.auth.signOut();
      if (signOutError) {
        console.error("[AuthProvider] Sign out error:", signOutError.message);
      }
      setSession(null);
    } catch (err: any) {
      console.error("[AuthProvider] Sign out exception:", err?.message);
      setSession(null);
    }
  }, []);

  // ── Reset Password ────────────────────────────────────────────────────
  const resetPassword = useCallback(async (email: string): Promise<boolean> => {
    setError("");
    try {
      const { error: resetError } = await spineClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/app?reset=1",
      });

      if (resetError) {
        console.error("[AuthProvider] Reset password error:", resetError.message);
        setError(resetError.message);
        return false;
      }

      return true;
    } catch (err: any) {
      const msg = err?.message || "Unexpected error sending reset link";
      console.error("[AuthProvider] Reset password exception:", msg);
      setError(msg);
      return false;
    }
  }, []);

  // ── Clear Error ───────────────────────────────────────────────────────
  const clearError = useCallback(() => setError(""), []);

  // ── Update User Metadata ──────────────────────────────────────────────
  const updateUser = useCallback(async (data: Partial<OnboardingMetadata>): Promise<boolean> => {
    try {
      const { error: updateError } = await spineClient.auth.updateUser({
        data: data as Record<string, unknown>,
      });
      if (updateError) {
        console.error("[AuthProvider] Update user error:", updateError.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.error("[AuthProvider] Update user exception:", err?.message);
      return false;
    }
  }, []);

  // ── Value ─────────────────────────────────────────────────────────────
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
