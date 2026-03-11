/**
 * AppShell — The Authenticated Workspace
 *
 * ┌─────────────────────────────────────────────────────────────────┐
 * │ L0→L1→L2→L3 WIRING                                            │
 * ├─────────────┬───────────────────────────────────────────────────┤
 * │ L0 Onboard  │ OnboardingFlowStreamlined (2-step)                 │
 * │ L1 Workspace│ WorkspaceShellNew → ContentRouter (lazy modules) │
 * │ L2 Cognitive│ Bottom Cognitive Drawer (event-driven, ⌘J)        │
 * │ L3 Backend  │ API client → Gateway → Workers (6 services)      │
 * ├─────────────┴───────────────────────────────────────────────────┤
 * │ Provider Stack (outermost → innermost):                        │
 * │   ErrorBoundary → AuthProvider → SpineProvider →               │
 * │   GoalProvider → HydrationFabric → WorkspaceShellNew           │
 * ├─────────────────────────────────────────────────────────────────┤
 * │ Stage Flow:                                                    │
 * │   login → signup → onboarding (L0) → loading → workspace (L1) │
 * ├─────────────────────────────────────────────────────────────────┤
 * │ L2 Events (dispatched → CognitiveLayer listener):              │
 * │   iw:evidence:open  — open evidence panel                      │
 * │   iw:cognitive:open — open specific cognitive surface           │
 * │   open-cognitive-layer — generic open (defaults to signals)     │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * Auth: Supabase PKCE (Google SSO, GitHub SSO, email/password)
 * Data: Spine SSOT via BFF Worker → Cloudflare → Supabase PostgreSQL
 * State: Hydration Fabric with 5 providers (Spine, REST, Doppler, KV, Static)
 */

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// ─── Query Client ──────────────────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
});

// ─── Mock Workspace App (for local development testing) ──────

// Auth
import { AuthProvider, useAuth, type OnboardingMetadata } from "@/components/auth/auth-provider";

// API Client (v3.5 wiring)
import { initApiClient, apiFetch } from "@/lib/api-client";

// Spine + Goal Framework
import { SpineProvider, useSpine } from "@/components/spine/spine-client";
import { GoalProvider } from "@/components/goal-framework/goal-context";

// Core App Components
import { LoginPage } from "@/components/auth/login-page";
import { SignUpPage } from "@/components/auth/signup-page";
import { OnboardingFlowStreamlined } from "@/components/onboarding/onboarding-flow-streamlined";
import { LoaderPhase1 } from "@/components/workspace/loader-phase1";
import { WorkspaceShell } from "@/components/workspace-shell";
import { HydrationFabric } from "@/components/hydration";
import { ThemeProvider } from "@/components/theme-provider";

// Types
import type { Domain } from "@/components/workspace/workspace-config";
import { getWorkNavigation } from "@/components/workspace/workspace-config";
import type { L1Module } from "@/components/spine/types";
import type { DeepDiveDomain } from "@/components/workspace-shell";

// ─── Domain → Context Map (shared constant) ──────────────────
const DOMAIN_CTX_MAP: Record<string, string> = {
  CUSTOMER_SUCCESS: "CTX_CS", SALES: "CTX_SALES", REVOPS: "CTX_REVOPS",
  MARKETING: "CTX_MARKETING", PRODUCT_ENGINEERING: "CTX_PRODUCT",
  FINANCE: "CTX_FINANCE", SERVICE: "CTX_SERVICE", PROCUREMENT: "CTX_PROCUREMENT",
  IT_ADMIN: "CTX_IT", STUDENT_TEACHER: "CTX_EDUCATION",
  PERSONAL: "CTX_PERSONAL", BIZOPS: "CTX_BIZOPS",
};

const MODULE_ID_TO_L1: Partial<Record<string, L1Module>> = {
  dashboard: "Home",
  projects: "Projects",
  accounts: "Accounts",
  contacts: "Contacts",
  meetings: "Meetings",
  docs: "Docs",
  tasks: "Tasks",
  calendar: "Calendar",
  notes: "Notes",
  "knowledge-space": "Knowledge Space",
  team: "Team",
  pipeline: "Pipeline",
  risks: "Risks",
  expansion: "Expansion",
  analytics: "Analytics",
  integrations: "Integrations",
  settings: "Settings",
  campaigns: "Campaigns",
  workflows: "Workflows",
  deals: "Deals",
  forecasting: "Forecasting",
  activities: "Activities",
  quotes: "Quotes",
  attribution: "Attribution",
  forms: "Forms",
  social: "Social",
  email: "Email Studio",
  blog: "Blog",
  seo: "SEO",
  media: "Media Library",
  pages: "Pages",
  theme: "Theme",
  website: "Website",
  approvals: "Approvals",
  admin: "Admin",
};

function resolveInitialL1Module(domain: Domain, path: string): L1Module {
  const workMatch = path.match(/^\/app\/work\/([^/?#]+)/);
  if (workMatch) {
    return MODULE_ID_TO_L1[workMatch[1]] || "Home";
  }
  const personalMatch = path.match(/^\/app\/personal\/([^/?#]+)/);
  if (personalMatch) {
    return MODULE_ID_TO_L1[personalMatch[1]] || "Home";
  }
  const defaultWorkItem = getWorkNavigation(domain).flatMap((s) => s.items)[0];
  if (defaultWorkItem?.id) {
    return MODULE_ID_TO_L1[defaultWorkItem.id] || "Home";
  }
  return "Home";
}

// ─── Error Boundary ──────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] Caught error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      const isSupabaseError = this.state.error?.message?.includes('supabaseKey is required');
      
      if (isSupabaseError) {
        return (
          <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center p-6">
            <div className="max-w-lg text-center space-y-6">
              <div className="text-6xl">🔧</div>
              <div className="space-y-3">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
                  Configuration Required
                </h1>
                <p className="text-slate-300">
                  The workspace is missing Supabase configuration. This happens when deploying without environment variables.
                </p>
              </div>
              
              <div className="bg-gradient-to-r from-slate-800/50 to-slate-700/50 backdrop-blur-sm border border-white/[0.08] rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">For Development:</h2>
                <div className="text-left space-y-2">
                  <p className="text-sm text-slate-300">Create <code className="bg-black/30 px-2 py-1 rounded text-emerald-400">apps/web/.env.local</code>:</p>
                  <pre className="text-xs bg-black/50 p-3 rounded text-slate-300 overflow-x-auto">
{`VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key`}
                  </pre>
                </div>
                
                <div className="text-left space-y-2">
                  <h3 className="text-sm font-semibold text-white">For Production:</h3>
                  <p className="text-sm text-slate-300">
                    GitHub Actions automatically configure these variables during deployment.
                    The latest deployment should resolve this issue.
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-blue-500 text-white rounded-xl hover:opacity-90 font-medium shadow-lg"
                >
                  Check Again
                </button>
                <button
                  onClick={() => { window.location.href = "/"; }}
                  className="px-6 py-3 bg-white/10 text-white rounded-xl hover:bg-white/15 font-medium border border-white/20"
                >
                  Back to Home
                </button>
              </div>
              
              <div className="text-xs text-slate-500">
                <p>Deployed with ❤️ using GitHub Actions</p>
              </div>
            </div>
          </div>
        );
      }
      
      return (
        <div className="min-h-screen bg-[#0C1222] text-white flex items-center justify-center p-6">
          <div className="max-w-md text-center space-y-5">
            <div className="text-6xl">⚠️</div>
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-gray-400">
              An unexpected error occurred. You can try again or return to the dashboard.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <details className="text-left">
                <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-400">
                  Show error details
                </summary>
                <pre className="mt-2 text-xs bg-black/30 p-3 rounded overflow-auto max-h-32 text-slate-300">
                  {this.state.error.message}
                </pre>
              </details>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 bg-[#059669] text-white rounded-lg hover:opacity-90 min-h-[44px] font-medium"
              >
                Try Again
              </button>
              <button
                onClick={() => { window.location.href = "/app/work/dashboard"; }}
                className="px-4 py-2.5 bg-white/10 text-white rounded-lg hover:bg-white/15 min-h-[44px] font-medium border border-white/20"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Workspace App (Core authenticated experience) ───────────
type WorkspaceStage = "login" | "signup" | "onboarding" | "loading" | "workspace";

function WorkspaceApp() {
  const spine = useSpine();
  const auth = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialStage: WorkspaceStage = searchParams.get("signup") === "1" ? "signup" : "login";
  const domainFromUrl = searchParams.get("domain");
  const [stage, setStage] = useState<WorkspaceStage>(initialStage);
  const [loginLoading, setLoginLoading] = useState(false);
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  const [userName, setUserName] = useState("User");
  const [domain, setDomain] = useState<Domain>("CUSTOMER_SUCCESS");
  const [userRole, setUserRole] = useState<string>("CUSTOMER_SUCCESS");
  const [workspacePreference, setWorkspacePreference] = useState<"WORK" | "PERSONAL" | "BOTH">("BOTH");
  const [department, setDepartment] = useState<string | undefined>();
  const [connectors, setConnectors] = useState<{
    crm?: string;
    task?: string;
    workspace?: string;
  }>({});

  // ── Wire API client with auth accessors (v3.5) ─────────────────────
  const domainRef = useRef(domain);
  domainRef.current = domain;

  const authRef = useRef(auth);
  authRef.current = auth;

  useEffect(() => {
    initApiClient({
      getAccessToken: () => authRef.current.accessToken,
      getTenantId: () => {
        const user = authRef.current.user;
        return user?.user_metadata?.tenant_id
          || user?.app_metadata?.tenant_id
          || "default";
      },
      getViewContext: () => {
        return DOMAIN_CTX_MAP[domainRef.current] || "CTX_BIZOPS";
      },
    });
  }, []);

  // Auto-detect authenticated session — skip onboarding for returning users
  useEffect(() => {
    if (auth.loading) return;
    if (!auth.user || (stage !== "login" && stage !== "signup")) return;

    const meta = auth.user.user_metadata as Partial<OnboardingMetadata> | undefined;
    const storageKey = `iw_onboarding_${auth.user.id}`;
    let stored: Partial<OnboardingMetadata> | null = null;
    try {
      const raw = localStorage.getItem(storageKey);
      stored = raw ? JSON.parse(raw) : null;
    } catch {
      /* ignore */
    }

    const isReturningUser = meta?.onboarding_complete === true || stored?.onboarding_complete === true;

    if (isReturningUser) {
      const source = meta?.onboarding_complete ? meta : stored;
      const validDomains = ["CUSTOMER_SUCCESS", "SALES", "REVOPS", "MARKETING", "PRODUCT_ENGINEERING", "FINANCE", "SERVICE", "PROCUREMENT", "IT_ADMIN", "STUDENT_TEACHER", "PERSONAL", "BIZOPS"] as const;
      const restoredDomain = (validDomains.includes(source?.domain as any) ? source?.domain : "CUSTOMER_SUCCESS") as Domain;
      setUserName(source?.userName || auth.user.user_metadata?.name || auth.user.email?.split("@")[0] || "User");
      setDomain(restoredDomain);
      setUserRole(source?.userRole || source?.domain || "CUSTOMER_SUCCESS");
      setWorkspacePreference(source?.workspacePreference || "BOTH");
      setDepartment(source?.department);
      setConnectors(source?.connectors || {});
      const connectedApps = Object.values(source?.connectors || {}).filter(Boolean) as string[];
      spine.initialize({
        connectedApps,
        userName: source?.userName || "User",
        role: source?.userRole || source?.domain || "CUSTOMER_SUCCESS",
        orgType: "PRODUCT",
          activeCtx: (DOMAIN_CTX_MAP[restoredDomain] || "CTX_BIZOPS") as any,
      }).catch((err) => console.error("[AppShell] Spine init for returning user:", err));
      setStage("workspace");
    } else {
      setUserName(
        auth.user.user_metadata?.name ||
        auth.user.user_metadata?.full_name ||
        auth.user.email?.split("@")[0] ||
        "User"
      );
      setStage("onboarding");
    }
  }, [auth.loading, auth.user, stage]);

  // Email/Password Login — session-restore effect handles stage (onboarding vs workspace)
  const handleLogin = useCallback(
    async (email: string, password: string) => {
      setLoginLoading(true);
      auth.clearError();
      await auth.signIn(email, password);
      setLoginLoading(false);
    },
    [auth],
  );

  // Email/Password Sign Up — session-restore effect handles stage
  const handleSignUp = useCallback(
    async (name: string, email: string, password: string) => {
      setSignUpLoading(true);
      auth.clearError();
      await auth.signUp(name, email, password);
      setSignUpLoading(false);
    },
    [auth],
  );

  // Google OAuth
  const handleGoogleAuth = useCallback(async () => {
    setGoogleLoading(true);
    auth.clearError();
    await auth.signInWithGoogle();
  }, [auth]);

  // GitHub OAuth
  const handleGitHubAuth = useCallback(async () => {
    setGithubLoading(true);
    auth.clearError();
    await auth.signInWithGitHub();
  }, [auth]);

  // Onboarding complete → Loader Phase 1
  const handleOnboardingComplete = useCallback(
    async (data: {
      userName: string;
      domain: Domain;
      connectors: { crm?: string; task?: string; workspace?: string };
      uploadedFiles?: File[];
      accelerator?: string;
      organizationName?: string;
      workspaceName?: string;
      role?: string;
      teamSize?: string;
      department?: string;
      workspacePreference?: "WORK" | "PERSONAL" | "BOTH";
    }) => {
      setUserName(data.userName || "User");
      setDomain(data.domain);
      setUserRole(data.role || data.domain);
      setWorkspacePreference(data.workspacePreference || "BOTH");
      setDepartment(data.department);
      setConnectors(data.connectors);

      // Initialize Spine with selected domain + connectors
      try {
        const connectedApps = Object.values(data.connectors).filter(Boolean) as string[];
        await spine.initialize({
          connectedApps,
          userName: data.userName,
          role: data.role || data.domain,
          orgType: "PRODUCT",
          activeCtx: (DOMAIN_CTX_MAP[data.domain] || "CTX_BIZOPS") as any,
        });

        // Initialize Adaptive Spine with domain-specific schema
        apiFetch('/api/v1/workspace/initialize-spine', {
          method: 'POST',
          body: { domain: data.domain, connectors: data.connectors },
        }, 'SpineInit').catch((err: any) => {
          console.warn("[AppShell] Adaptive Spine init (non-blocking):", err?.message);
        });
      } catch (err) {
        console.error("[AppShell] Spine initialization error:", err);
      }

      // Persist for returning users (Supabase metadata + localStorage fallback)
      const payload: OnboardingMetadata = {
        onboarding_complete: true,
        domain: data.domain,
        userName: data.userName || "User",
        userRole: data.role || data.domain,
        workspacePreference: data.workspacePreference || "BOTH",
        department: data.department,
        connectors: data.connectors,
      };
      await auth.updateUser(payload);
      if (auth.user?.id) {
        try {
          localStorage.setItem(`iw_onboarding_${auth.user.id}`, JSON.stringify(payload));
        } catch {
          /* ignore */
        }
      }

      setStage("loading");
    },
    [spine, auth],
  );

  // Loader complete → Workspace
  const handleLoaderComplete = useCallback(() => {
    setStage("workspace");
  }, []);

  // Logout → back to login
  const handleLogout = useCallback(async () => {
    await auth.signOut();
    setStage("login");
    setUserName("User");
    setDomain("CUSTOMER_SUCCESS");
    setUserRole("CUSTOMER_SUCCESS");
    setWorkspacePreference("BOTH");
    setConnectors({});
  }, [auth]);

  // Auth loading screen
  if (auth.loading) {
    return (
      <div className="min-h-screen bg-[#0C1222] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white/60 text-sm">Restoring session...</p>
        </div>
      </div>
    );
  }

  // Render by stage
  switch (stage) {
    case "login":
      return (
        <LoginPage
          onLogin={handleLogin}
          onSignUp={() => { auth.clearError(); setStage("signup"); }}
          onForgotPassword={async (email: string) => {
            const ok = await auth.resetPassword(email);
            if (ok) {
              alert('Password reset email sent. Check your inbox.');
            }
          }}
          onGoogleLogin={handleGoogleAuth}
          onGitHubLogin={handleGitHubAuth}
          error={auth.error}
          loading={loginLoading}
          googleLoading={googleLoading}
          githubLoading={githubLoading}
        />
      );
    case "signup":
      return (
        <SignUpPage
          onSignUp={handleSignUp}
          onGoToLogin={() => { auth.clearError(); setStage("login"); }}
          onGoogleSignUp={handleGoogleAuth}
          onGitHubSignUp={handleGitHubAuth}
          error={auth.error}
          loading={signUpLoading}
          googleLoading={googleLoading}
          githubLoading={githubLoading}
        />
      );
    case "onboarding":
      return (
        <OnboardingFlowStreamlined
          onComplete={handleOnboardingComplete}
          initialUserName={userName !== "User" ? userName : undefined}
          initialEmail={auth.user?.email}
          initialDomain={domainFromUrl as Domain | undefined}
        />
      );
    case "loading":
      return (
        <LoaderPhase1
          domain={domain}
          connectors={connectors}
          onComplete={handleLoaderComplete}
        />
      );
    case "workspace": {
      const initialModule = resolveInitialL1Module(domain, location.pathname);
      const initialDeepDive: DeepDiveDomain =
        location.pathname.startsWith("/app/personal/")
          ? "personal"
          : workspacePreference === "PERSONAL"
            ? "personal"
            : null;
      return (
        <GoalProvider initialOrgType="PRODUCT">
          <HydrationFabric
            initialContext={{
              domain,
              role: userRole,
              department,
              userName,
              connectedApps: Object.values(connectors).filter(Boolean) as string[],
              tenantId: auth.user?.user_metadata?.tenant_id || auth.user?.app_metadata?.tenant_id || "default",
            }}
          >
            <WorkspaceShell
              initialCtx={(DOMAIN_CTX_MAP[domain] || "CTX_BIZOPS") as any}
              initialModule={initialModule}
              initialDeepDive={initialDeepDive}
            />
          </HydrationFabric>
        </GoalProvider>
      );
    }
  }
}

// ─── Mock Workspace App (for local development testing) ──────
function MockWorkspaceApp() {
  const [stage, setStage] = useState<'workspace'>('workspace');
  const [userName] = useState('Test User');
  const [domain] = useState<Domain>('CUSTOMER_SUCCESS');
  const [userRole] = useState('CUSTOMER_SUCCESS');
  const [workspacePreference] = useState<'WORK' | 'PERSONAL' | 'BOTH'>('BOTH');
  const [department] = useState<string | undefined>(undefined);
  const [connectors] = useState<{ crm?: string; task?: string; workspace?: string }>({});

  // Mock logout for testing
  const handleLogout = useCallback(() => {
    console.log('[MockWorkspaceApp] Logout clicked - staying in mock mode');
  }, []);

  if (stage === 'workspace') {
    return (
      <GoalProvider initialOrgType="PRODUCT">
        <HydrationFabric
          initialContext={{
            domain,
            role: userRole,
            department,
            userName,
            connectedApps: Object.values(connectors).filter(Boolean) as string[],
            tenantId: "mock-tenant",
          }}
        >
          <WorkspaceShell
            initialCtx={(DOMAIN_CTX_MAP[domain] || "CTX_BIZOPS") as any}
          />
        </HydrationFabric>
      </GoalProvider>
    );
  }

  return null;
}

// ─── AppShell (exported as default for lazy loading) ─────────
// Export ErrorBoundary for use in routes
export { ErrorBoundary };

export default function AppShell() {
  return (
    <div className="workspace-live-theme">
      <ThemeProvider>
        <ErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <SpineProvider>
                <WorkspaceApp />
              </SpineProvider>
            </AuthProvider>
          </QueryClientProvider>
        </ErrorBoundary>
      </ThemeProvider>
    </div>
  );
}
