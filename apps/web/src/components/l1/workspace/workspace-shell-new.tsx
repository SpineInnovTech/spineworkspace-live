/**
 * Workspace Shell (NEW ARCHITECTURE)
 *
 * 2 Views: Personal | Work
 * - Personal: Same for everyone (tasks, calendar, notes)
 * - Work: Domain-specific content (role-based)
 * - Team: IGNORED FOR NOW (appears only when org adopts)
 *
 * Navigation: Header tabs (not sidebar context switcher)
 * AI Layer: Hidden by default (Cmd+K only)
 *
 * Content: Rendered via ContentRouter (lazy-loaded, density-gated)
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { FadeIn, StaggerChildren, StaggerItem, SlideUp, ScaleIn } from "@/components/common/motion";
import { apiFetch } from "@/lib/api-client";
import {
  LayoutDashboard,
  Search,
  Bell,
  User as UserIcon,
  Command,
  CheckSquare,
  CheckCircle,
  Calendar,
  CalendarDays,
  StickyNote,
  FileText,
  Briefcase,
  Bookmark,
  Home,
  Building2,
  Users,
  Target,
  TrendingUp,
  DollarSign,
  Code,
  Mail,
  ShoppingCart,
  Wrench,
  GraduationCap,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  Activity,
  MessageSquare,
  Phone,
  RefreshCw,
  AlertTriangle,
  Map as MapIcon,
  Shield,
  Plug,
  BookOpen,
  Heart,
  Zap,
  Repeat,
  Package,
  GitBranch,
  CreditCard,
  PieChart,
  Share2,
  Globe,
  Award,
  ShieldCheck,
  Ticket,
  TrendingDown,
  FormInput,
  FilePen,
  HeartPulse,
  ChevronDown,
  Brain,
  Menu,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/common/brand/logo";
import { CommandPalette } from "../navigation/command-palette";
import { NotificationCenter } from "../notifications/notification-center";
import type { Domain } from "./workspace-config";
import { PLATFORM_MODULES_REGISTRY } from "./platform-registry";
import {
  getDomainConfig,
  getWorkNavigation,
  getPersonalNavigation,
  withConnectedEcosystemNavigation,
} from "./workspace-config";
import { getAvailableWorkspaceModuleIds } from "./content-router";
import { MODULE_ROUTES } from "@/lib/router-config";
import { AnimatedContentRouter, FadeInSection } from "./animated-content-router";
import { useModuleDataContext } from "@/hooks/use-module-data-context";
import { L2DrawerProvider } from "@/components/l2/cognitive/l2-drawer-animated";
import { ActiveContextProvider } from "@/components/l1/workbench/active-context-provider";
import { WorkbenchContextObserver } from "@/components/l1/workbench/workbench-context-observer";
import { useFabricStatus, useScopedSlots } from "@/components/core/hydration";
import { useTenantProducts, useProductNav } from "@/hooks/use-tenant-products";
import { useDemoData } from "@/hooks/use-demo-data";
import { useProjection, buildNavFromProjection } from "@/lib/projection";
import { useSpineSchema } from "@/contexts/spine-schema-context";
import { isEntityTypeAvailable, getConnectorPriority } from "@/lib/schema-client";
import {
  compileWorkspaceComposition,
  materializeWorkspaceComposition,
  selectActivatedWorkspaceRoute,
} from "@/lib/projection/workspace-composition-manifest";
import { DemoDataBanner } from "./demo-data-banner";

// ─── Stream C: Surface Shells ───────────────────────────────────────────────
import { PersonalShell } from "@/components/shells/PersonalShell";
import { WorkShell } from "@/components/shells/WorkShell";
import { GovernanceOverlay } from "@/components/shells/shared/GovernanceOverlay";
import type { DepartmentWorkbenchMetric } from "@/components/workbench/department-workbench";

export type WorkspaceView = "PERSONAL" | "WORK" | Domain;

interface WorkspaceShellNewProps {
  domain: Domain;
  userName: string;
  department?: string;
  userRole?: string;
  initialView?: WorkspaceView;
  initialPath?: string;
  /** Router mount point. Production uses `/app`; local previews can stay isolated. */
  routeBase?: string;
  useCase?: "personal" | "work" | "business";
  onLogout?: () => void;
}

// ─── ICON MAP ───────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, any> = {
  LayoutDashboard,
  CheckSquare,
  CheckCircle,
  Calendar,
  CalendarDays,
  StickyNote,
  FileText,
  Briefcase,
  Bookmark,
  Building2,
  Users,
  Target,
  TrendingUp,
  DollarSign,
  Code,
  Mail,
  ShoppingCart,
  Wrench,
  GraduationCap,
  BarChart3,
  Home,
  Activity,
  MessageSquare,
  Phone,
  RefreshCw,
  AlertTriangle,
  Map: MapIcon,
  Shield,
  Plug,
  BookOpen,
  Heart,
  Zap,
  Repeat,
  Package,
  GitBranch,
  CreditCard,
  PieChart,
  Share2,
  Globe,
  Award,
  ShieldCheck,
  Ticket,
  TrendingDown,
  FormInput,
  FileEdit: FilePen,
  HeartPulse,
  // L4–L7 layer workbench icons
  Brain,
};

const BASE_MODULE_PATH_MAP: Record<string, string> = {
  Home: "/work/dashboard",
  Projects: "/work/projects",
  Accounts: "/work/accounts",
  Account: "/work/accounts",
  Contacts: "/work/contacts",
  Contact: "/work/contacts",
  Meetings: "/work/meetings",
  Docs: "/work/docs",
  Tasks: "/work/tasks",
  Calendar: "/personal/calendar",
  Notes: "/personal/notes",
  "Knowledge Space": "/work/docs",
  Team: "/work/team",
  Pipeline: "/work/pipeline",
  Risks: "/work/risks",
  Expansion: "/work/expansion",
  Analytics: "/work/analytics",
  "Business Intelligence": "/work/bi",
  "Connected Ecosystem": "/work/ecosystem",
  Ecosystem: "/work/ecosystem",
  "Personal Ecosystem": "/personal/ecosystem",
  Settings: "/work/settings",
  Subscriptions: "/work/subscriptions",
  Profile: "/personal/dashboard",
  Campaigns: "/work/campaigns",
  Workflows: "/work/workflows",
  Deals: "/work/deals",
  Forecasting: "/work/forecasting",
  Activities: "/work/activities",
  Quotes: "/work/quotes",
  Attribution: "/work/attribution",
  Forms: "/work/forms",
  Social: "/work/social",
  "Email Studio": "/work/email",
  Blog: "/work/blog",
  SEO: "/work/seo",
  "Media Library": "/work/media",
  Pages: "/work/pages",
  Theme: "/work/theme",
  Website: "/work/website",
  RBAC: "/work/permissions",
  Approvals: "/work/compliance",
  Admin: "/work/users",
  "Account Health": "/work/account-health",
  "Account Team": "/work/account-team",
  "Tasks & Actions": "/work/tasks-cards",
  "Hub Home": "/personal/hub-home",
  Today: "/personal/hub-today",
  "Knowledge Hub": "/personal/knowledge-hub",
  "Pending review": "/work/pending-review",
  "Decision log": "/work/decision-log",
  "Revenue Command Center": "/work/revenue-command",
  "Pipeline Forecasting": "/work/pipeline-forecasting",
  Collections: "/work/collections",
  "Payment Portal": "/work/payment-portal",
  Compliance: "/work/compliance",
  "Data Governance": "/work/data-governance",
  "Invoice Approvals": "/work/invoice-approvals",
  Integrations: "/work/integrations",
  Knowledge: "/work/knowledge",
  "Entity 360": "/work/entity-360",
  "Duplicate Resolution": "/work/duplicate-resolution",
  "CEO View": "/work/ceo-view",
  "COO View": "/work/coo-view",
  "CIO / CTO View": "/work/cio-cto-view",
  Billing: "/work/billing",
  Accounting: "/work/accounting",
  "Tax Compliance": "/work/tax",
  Payroll: "/work/payroll",
  "Pipeline View": "/work/pipeline-view",
  Inventory: "/work/inventory",
  "Incident Queue": "/work/incident-queue",
  "Ops Command Center": "/work/ops-command-center",
  "SLA Dashboard": "/work/sla-dashboard",
  Renewals: "/work/renewals",
  "At-risk students": "/work/at-risk",
};

const MODULE_PATH_MAP: Record<string, string> = {
  ...BASE_MODULE_PATH_MAP,
  // Legacy aliases
  "Network Graphs": "/work/network-graphs",
  "Personal Network Graphs": "/personal/network-graphs",
  // Registry-driven mapping
  ...PLATFORM_MODULES_REGISTRY.reduce((acc, pm) => {
    acc[pm.title] = pm.workRoute;
    acc[`Personal ${pm.title}`] = pm.personalRoute;
    acc[pm.id] = pm.workRoute;
    return acc;
  }, {} as Record<string, string>),
};

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

const DEFAULT_WORK_PATH = "/work/dashboard";
const DEFAULT_PERSONAL_PATH = "/personal/dashboard";

function normalizeNavigationToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^\/app\//, "")
    .replace(/^\//, "")
    .replace(/\?.*$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function WorkspaceShellNew({
  domain,
  userName,
  department,
  userRole,
  initialView = "WORK",
  initialPath,
  routeBase = "/app",
  useCase = "work",
  onLogout,
}: WorkspaceShellNewProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const normalizedRouteBase = routeBase.replace(/\/$/, "") || "/app";
  
  // Adaptive Workbench: Get schema for this user's role/department/industry
  const { schema: spineSchema } = useSpineSchema();

  const pathFromUrl = (() => {
    const p = location.pathname;
    const fullPath = `${location.pathname}${location.search}`;

    const moduleSlug = p.split("/").pop();
    const moduleEntry = moduleSlug ? MODULE_ROUTES[moduleSlug as keyof typeof MODULE_ROUTES] : undefined;
    if (moduleEntry) {
      if (moduleEntry.workspace === "personal") {
        return `/personal/${moduleEntry.moduleId}`;
      }
      return `/work/${moduleEntry.moduleId}`;
    }

    if (p.startsWith(`${normalizedRouteBase}/work/`) || p.startsWith(`${normalizedRouteBase}/personal/`)) {
      return fullPath.slice(normalizedRouteBase.length);
    }
    return null;
  })();

  const defaultPath = initialView === "PERSONAL" ? DEFAULT_PERSONAL_PATH : DEFAULT_WORK_PATH;
  // A deep-linked personal route must initialize the view as PERSONAL on the
  // first render. Waiting for the URL-sync effect leaves the path personal but
  // materializes the WORK manifest, which correctly rejects the route as an
  // exact-binding mismatch.
  const initialActivePath = pathFromUrl || initialPath || defaultPath;
  const [activeView, setActiveView] = useState<WorkspaceView>(() =>
    initialActivePath.startsWith("/personal") ? "PERSONAL" : initialView
  );
  const [activePath, setActivePath] = useState(initialActivePath);

  // Domain is IMMUTABLE — always the user's role domain from onboarding.
  // Users do not switch between domains. They switch between Work and Personal views only.
  // activeDomain is only kept as a ref to domain prop for contentDomain derivation.
  const activeDomain = domain;
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Normalize only a route-less workspace mount. All in-workspace navigation
  // calls `handleNavigate` directly; a passive activePath→URL effect races a
  // browser/React Router location update and can immediately undo a sidebar
  // selection with the stale previous path.
  useEffect(() => {
    if (pathFromUrl) return;
    const targetPath = `${normalizedRouteBase}${activePath}`;
    const currentPath = `${location.pathname}${location.search}`;
    if (currentPath !== targetPath) {
      navigate(targetPath, { replace: true });
    }
  }, [activePath, navigate, location.pathname, location.search, normalizedRouteBase, pathFromUrl]);

  // Sync activePath when URL changes externally (e.g. browser back, deep link)
  useEffect(() => {
    if (pathFromUrl && pathFromUrl !== activePath) {
      setActivePath(pathFromUrl);
      if (pathFromUrl.startsWith("/personal")) {
        setActiveView("PERSONAL");
      } else if (pathFromUrl.startsWith("/work")) {
        setActiveView("WORK");
      } else {
        const moduleSlug = pathFromUrl.split("/").pop();
        const moduleEntry = moduleSlug ? MODULE_ROUTES[moduleSlug as keyof typeof MODULE_ROUTES] : undefined;
        if (moduleEntry?.workspace === "personal") {
          setActiveView("PERSONAL");
        } else if (moduleEntry?.workspace === "work") {
          setActiveView("WORK");
        }
      }
    }
  }, [pathFromUrl, activePath]);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [governanceOverlayOpen, setGovernanceOverlayOpen] = useState(false);
  const [governanceScope, setGovernanceScope] = useState<"all" | "personal" | "org">("all");
  const [signalCount, setSignalCount] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Fetch signal count for notification badge
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await apiFetch<{ signal_count?: number; unread_count?: number; data?: any[] }>(
          `/api/v1/intelligence/signals?limit=1&domain=${activeDomain}`,
          {},
          "SignalCount"
        );
        setSignalCount(res.unread_count ?? res.signal_count ?? res.data?.length ?? 0);
      } catch {
        /* silent */
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, []);

  // Hydration Fabric status — live indicator in header
  const fabricStatus = useFabricStatus();

  // Demo data banner — shown when tenant has seed data
  const { hasDemoData, isCleaning, cleanup: cleanupDemoData } = useDemoData();

  // Scoped slots for view-based data routing
  // Each view loads only its relevant slots (personal, work, or team)
  const personalSlots = useScopedSlots("personal");
  const workSlots = useScopedSlots("work");
  const teamSlots = useScopedSlots("team");

  // ─── Projection-based navigation ───────────────────────────────────────
  // Doctrine: Sidebar must consume projected modules, not raw product nav.
  // Single authority: seed projection with the gateway-resolved domain/department
  // (passed from AppShell) so the nav cannot diverge from the workbench/content.
  const projection = useProjection({ department, domain: activeDomain });

  // Configuration Manager input: the gateway-resolved projection is the
  // effective work configuration. Product and bootstrap profiles are explicit
  // lower-precedence configuration sources, never router fallbacks.
  const projectedWorkNavigation = buildNavFromProjection(projection, "WORK");
  const projectedPersonalNavigation = buildNavFromProjection(projection, "PERSONAL");

  // ─── Product-based navigation (legacy fallback) ──────────────────────────
  // Load the tenant's assigned products and their nav items from DB.
  const { workProduct, personalProduct } = useTenantProducts();
  const { navSections: workProductNav } = useProductNav(workProduct?.product_id ?? null);
  const { navSections: personalProductNav } = useProductNav(personalProduct?.product_id ?? null);

  // For display logic
  const domainConfig = getDomainConfig(activeDomain);

  // Compile configuration → materialize browser component bindings. This is a
  // frontend composition manifest only; provider/runtime activation stays in
  // the backend Configuration and Capability Fabric layers.
  const domainWorkNav = getWorkNavigation(activeDomain, false); // customer default: no ops/execution
  const domainPersonalNav = getPersonalNavigation();
  // The ecosystem policy augments a configured navigation source; it must not
  // turn an otherwise empty projection into a one-item projection and thereby
  // suppress the tenant product/bootstrap workspace. An empty projection means
  // "no projected configuration available yet", not "hide every module except
  // the ecosystem".
  const withEcosystemWhenConfigured = useCallback(
    (navigation: ReturnType<typeof getWorkNavigation>, view: "WORK" | "PERSONAL" = "WORK") =>
      navigation.length > 0 ? withConnectedEcosystemNavigation(navigation, view) : navigation,
    []
  );
  const workCompositionConfig = useMemo(
    () =>
      compileWorkspaceComposition({
        view: "WORK",
        projectedNavigation: withEcosystemWhenConfigured(projectedWorkNavigation),
        tenantProductNavigation: withEcosystemWhenConfigured(workProductNav),
        bootstrapNavigation: domainWorkNav,
      }),
    [projectedWorkNavigation, workProductNav, domainWorkNav, withEcosystemWhenConfigured]
  );
  const personalCompositionConfig = useMemo(
    () =>
      compileWorkspaceComposition({
        view: "PERSONAL",
        projectedNavigation: withEcosystemWhenConfigured(projectedPersonalNavigation, "PERSONAL"),
        tenantProductNavigation: withEcosystemWhenConfigured(personalProductNav, "PERSONAL"),
        bootstrapNavigation: domainPersonalNav,
      }),
    [
      projectedPersonalNavigation,
      personalProductNav,
      domainPersonalNav,
      withEcosystemWhenConfigured,
    ]
  );
  const workCompositionManifest = useMemo(
    () =>
      materializeWorkspaceComposition(
        workCompositionConfig,
        getAvailableWorkspaceModuleIds(activeDomain, false)
      ),
    [activeDomain, workCompositionConfig]
  );
  const personalCompositionManifest = useMemo(
    () =>
      materializeWorkspaceComposition(
        personalCompositionConfig,
        getAvailableWorkspaceModuleIds("PERSONAL", false)
      ),
    [personalCompositionConfig]
  );
  const activeCompositionManifest =
    activeView === "PERSONAL" ? personalCompositionManifest : workCompositionManifest;
  
  // Adaptive Workbench: Filter navigation based on schema entity types
  const currentNav = useMemo(() => {
    const baseNav = activeCompositionManifest.navigation;
    if (!spineSchema) return baseNav;
    
    // Filter items based on schema.entityTypes
    // Entity type availability is inferred from nav item metadata;
    // if schema doesn't contain the entity type, hide the nav item.
    return baseNav.map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        // If item has an entity type mapping, check schema; otherwise keep it
        const entityTypeHint = (item as any).entity_type || (item as any).entityType;
        if (!entityTypeHint) return true; // No entity type specified → always show
        return isEntityTypeAvailable(spineSchema, entityTypeHint);
      }),
    })).filter((section) => section.items.length > 0); // Remove empty sections
  }, [activeCompositionManifest.navigation, spineSchema]);
  const navigationPathIndex = useMemo(() => {
    const index = new Map<string, string>();
    const add = (key: string | undefined, path: string) => {
      if (!key) return;
      const normalized = normalizeNavigationToken(key);
      if (!normalized || index.has(normalized)) return;
      index.set(normalized, path);
    };

    Object.entries(MODULE_PATH_MAP).forEach(([key, path]) => add(key, path));
    currentNav.forEach((section) => {
      section.items.forEach((item) => {
        add(item.id, item.path);
        add(item.label, item.path);
        add(item.path, item.path);
      });
    });

    return index;
  }, [currentNav]);

  // Extract moduleId from activePath: "/work/dashboard?foo=bar" → "dashboard"
  const modulePath = activePath.split("?")[0];
  const moduleId = modulePath.split("/").pop() || "dashboard";
  // For content routing, personal view uses PERSONAL domain
  const contentDomain = activeView === "PERSONAL" ? ("PERSONAL" as Domain) : activeDomain;

  // Density-gated rendering: compute data context for the active module
  const moduleDataContext = useModuleDataContext(contentDomain, moduleId);

  // Routing Manager boundary: a deep link may select only a materialized
  // component binding. It falls back inside the current composition manifest;
  // it never reaches into the static loader registry to invent a route.
  useEffect(() => {
    const targetManifest = modulePath.startsWith("/personal")
      ? personalCompositionManifest
      : workCompositionManifest;
    const preferredFallback =
      targetManifest.view === "PERSONAL" ? DEFAULT_PERSONAL_PATH : DEFAULT_WORK_PATH;
    const resolvedPath = selectActivatedWorkspaceRoute(
      targetManifest,
      activePath,
      preferredFallback
    );

    if (resolvedPath && resolvedPath !== activePath) {
      setActivePath(resolvedPath);
      setActiveView(resolvedPath.startsWith("/personal") ? "PERSONAL" : "WORK");
      const targetPath = `${normalizedRouteBase}${resolvedPath}`;
      if (`${location.pathname}${location.search}` !== targetPath) {
        navigate(targetPath, { replace: true });
      }
    }
  }, [
    activePath,
    location.pathname,
    location.search,
    modulePath,
    navigate,
    normalizedRouteBase,
    personalCompositionManifest,
    workCompositionManifest,
  ]);

  // ─── View Scope Documentation ──────────────────────────────────────────────
  // The workspace uses view-scoped slot loading for data optimization:
  //
  // PERSONAL view: Loads only personal slots (tasks, calendar, notes)
  //   - Same for all users regardless of domain
  //   - Typical slots: {tasks, calendar, notes, dashboard}
  //
  // WORK view: Loads domain-specific work slots
  //   - Content varies by domain (SALES, CS, REVOPS, etc.)
  //   - Typical slots: {signals, entities, knowledge, goals, connectors}
  //
  // TEAM view: Loads organization-level collaboration data
  //   - Presence and activity feeds shared across org
  //   - Typical slots: {team.presence, team.activity}
  // ─────────────────────────────────────────────────────────────────────────

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close user menu on outside click
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClick = () => setUserMenuOpen(false);
    const timer = setTimeout(() => document.addEventListener("click", handleClick), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClick);
    };
  }, [userMenuOpen]);

  const resolveNavigationTarget = useCallback(
    (value: string) => {
      const selectFromActivatedComposition = (candidate: string) => {
        const targetManifest = candidate.split("?")[0].startsWith("/personal")
          ? personalCompositionManifest
          : workCompositionManifest;
        const fallback =
          targetManifest.view === "PERSONAL" ? DEFAULT_PERSONAL_PATH : DEFAULT_WORK_PATH;
        return selectActivatedWorkspaceRoute(targetManifest, candidate, fallback) || fallback;
      };

      if (value.startsWith("/")) return selectFromActivatedComposition(value);

      const normalized = normalizeNavigationToken(value);
      if (!normalized) return selectFromActivatedComposition(DEFAULT_WORK_PATH);

      const exact = navigationPathIndex.get(normalized);
      if (exact) return selectFromActivatedComposition(exact);

      const singularOrPlural = normalized.endsWith("s")
        ? normalized.slice(0, -1)
        : `${normalized}s`;
      const fallback = navigationPathIndex.get(singularOrPlural);
      if (fallback) return selectFromActivatedComposition(fallback);

      return selectFromActivatedComposition(DEFAULT_WORK_PATH);
    },
    [navigationPathIndex, personalCompositionManifest, workCompositionManifest]
  );

  const resolveInternalModulePath = useCallback((path: string) => {
    const moduleSlug = path.split("/").pop();
    const entry = moduleSlug ? MODULE_ROUTES[moduleSlug as keyof typeof MODULE_ROUTES] : undefined;
    if (!entry) return path;
    return entry.workspace === "personal" ? `/personal/${entry.moduleId}` : `/work/${entry.moduleId}`;
  }, []);

  const resolveCanonicalPath = useCallback((path: string) => {
    const moduleSlug = path.split("/").pop();
    const entry = moduleSlug ? MODULE_ROUTES[moduleSlug as keyof typeof MODULE_ROUTES] : undefined;
    if (!entry) return path;
    return `/app/${entry.path.startsWith("/app/work/") || entry.path.startsWith("/app/personal/") ? entry.path.slice(5) : entry.moduleId}`;
  }, []);

  const handleNavigate = useCallback(
    (pathOrModule: string) => {
      setIsMobileNavOpen(false);
      setIsDropdownOpen(false);
      const resolved = resolveNavigationTarget(pathOrModule);
      const activeInternal = resolved;
      const active = resolveCanonicalPath(resolved);
      setActivePath(active);

      const pathRoot = active.split("?")[0];
      const moduleSlug = pathRoot.split("/").pop();
      const moduleEntry = moduleSlug ? MODULE_ROUTES[moduleSlug as keyof typeof MODULE_ROUTES] : undefined;
      if (moduleEntry?.workspace === "personal") {
        setActiveView("PERSONAL");
      } else if (moduleEntry?.workspace === "work") {
        setActiveView("WORK");
      } else if (pathRoot.startsWith("/personal")) {
        setActiveView("PERSONAL");
      } else if (pathRoot.startsWith("/work")) {
        setActiveView("WORK");
      }

      const targetPath = `${normalizedRouteBase}${active}`;
      if (`${location.pathname}${location.search}` !== targetPath) {
        navigate(targetPath, { replace: true });
      }
    },
    [location.pathname, location.search, navigate, normalizedRouteBase, resolveNavigationTarget, resolveCanonicalPath]
  );

  const handleDeepDive = useCallback(
    (target: string) => {
      // Maps landing use cases + command palette deep dives to workspace paths
      const deepDivePathMap: Record<string, string> = {
        "account-success": "/work/accounts",
        "customer-success": "/work/accounts",
        personal: "/personal/dashboard",
        revops: "/work/revenue",
        salesops: "/work/pipeline",
        sales: "/work/pipeline",
        marketing: "/work/campaigns",
        product: "/work/roadmap",
        bizops: "/work/projects",
        finance: "/work/revenue",
      };
      handleNavigate(deepDivePathMap[target] || "/work/dashboard");
    },
    [handleNavigate]
  );

  // ─── Workbench config mapping (domain → DepartmentWorkbench props) ─────────
  const workbenchConfig = useMemo(() => {
    const defaults: Record<
      string,
      {
        department: string;
        title: string;
        entityTypes: string[];
        metrics: DepartmentWorkbenchMetric[];
      }
    > = {
      CUSTOMER_SUCCESS: {
        department: "CUSTOMER_SUCCESS",
        title: "Account Success",
        entityTypes: [
          "account",
          "contact",
          "success_plan",
          "risk",
          "generated_insight",
          "task",
          "engagement",
        ],
        metrics: [
          {
            id: "total-arr",
            label: "Total ARR",
            entityType: "account",
            field: "arr",
            type: "currency",
            icon: <TrendingUp className="w-4 h-4" />,
          },
          {
            id: "active-accounts",
            label: "Active Accounts",
            entityType: "account",
            field: "id",
            type: "number",
            icon: <Users className="w-4 h-4" />,
          },
          {
            id: "at-risk",
            label: "At Risk",
            entityType: "risk",
            field: "id",
            type: "number",
            icon: <AlertTriangle className="w-4 h-4" />,
          },
          {
            id: "avg-health",
            label: "Avg Health",
            entityType: "account",
            field: "health_score",
            type: "percentage",
            icon: <HeartPulse className="w-4 h-4" />,
          },
        ],
      },
      BIZOPS: {
        department: "BIZOPS",
        title: "Business Operations",
        entityTypes: ["account", "contact", "project", "task", "opportunity"],
        metrics: [
          {
            id: "accounts",
            label: "Accounts",
            entityType: "account",
            field: "id",
            type: "number",
            icon: <Building2 className="w-4 h-4" />,
          },
          {
            id: "contacts",
            label: "Contacts",
            entityType: "contact",
            field: "id",
            type: "number",
            icon: <Users className="w-4 h-4" />,
          },
          {
            id: "projects",
            label: "Projects",
            entityType: "project",
            field: "id",
            type: "number",
            icon: <Target className="w-4 h-4" />,
          },
          {
            id: "tasks",
            label: "Tasks",
            entityType: "task",
            field: "id",
            type: "number",
            icon: <CheckSquare className="w-4 h-4" />,
          },
        ],
      },
      SALES: {
        department: "SALES",
        title: "Sales",
        entityTypes: ["account", "contact", "opportunity", "task"],
        metrics: [
          {
            id: "pipeline",
            label: "Pipeline",
            entityType: "opportunity",
            field: "amount",
            type: "currency",
            icon: <TrendingUp className="w-4 h-4" />,
          },
          {
            id: "deals",
            label: "Deals",
            entityType: "opportunity",
            field: "id",
            type: "number",
            icon: <DollarSign className="w-4 h-4" />,
          },
          {
            id: "accounts",
            label: "Accounts",
            entityType: "account",
            field: "id",
            type: "number",
            icon: <Building2 className="w-4 h-4" />,
          },
          {
            id: "activities",
            label: "Activities",
            entityType: "task",
            field: "id",
            type: "number",
            icon: <Activity className="w-4 h-4" />,
          },
        ],
      },
      MARKETING: {
        department: "MARKETING",
        title: "Marketing",
        entityTypes: ["campaign", "lead", "contact", "task"],
        metrics: [
          {
            id: "campaigns",
            label: "Campaigns",
            entityType: "campaign",
            field: "id",
            type: "number",
            icon: <Target className="w-4 h-4" />,
          },
          {
            id: "leads",
            label: "Leads",
            entityType: "lead",
            field: "id",
            type: "number",
            icon: <Users className="w-4 h-4" />,
          },
          {
            id: "mqls",
            label: "MQLs",
            entityType: "lead",
            field: "mql_count",
            type: "number",
            icon: <TrendingUp className="w-4 h-4" />,
          },
          {
            id: "spend",
            label: "Spend",
            entityType: "campaign",
            field: "budget",
            type: "currency",
            icon: <DollarSign className="w-4 h-4" />,
          },
        ],
      },
      REVOPS: {
        department: "REVOPS",
        title: "Revenue Operations",
        entityTypes: ["account", "opportunity", "forecast", "task"],
        metrics: [
          {
            id: "arr",
            label: "ARR",
            entityType: "account",
            field: "arr",
            type: "currency",
            icon: <DollarSign className="w-4 h-4" />,
          },
          {
            id: "pipeline",
            label: "Pipeline",
            entityType: "opportunity",
            field: "amount",
            type: "currency",
            icon: <TrendingUp className="w-4 h-4" />,
          },
          {
            id: "forecast",
            label: "Forecast",
            entityType: "forecast",
            field: "value",
            type: "currency",
            icon: <BarChart3 className="w-4 h-4" />,
          },
          {
            id: "quota",
            label: "Quota Attainment",
            entityType: "opportunity",
            field: "quota",
            type: "percentage",
            icon: <Target className="w-4 h-4" />,
          },
        ],
      },
      FINANCE: {
        department: "FINANCE",
        title: "Finance",
        entityTypes: ["account", "invoice", "payment", "task"],
        metrics: [
          {
            id: "revenue",
            label: "Revenue",
            entityType: "account",
            field: "arr",
            type: "currency",
            icon: <DollarSign className="w-4 h-4" />,
          },
          {
            id: "invoices",
            label: "Invoices",
            entityType: "invoice",
            field: "id",
            type: "number",
            icon: <FileText className="w-4 h-4" />,
          },
          {
            id: "collections",
            label: "Collections",
            entityType: "payment",
            field: "amount",
            type: "currency",
            icon: <CreditCard className="w-4 h-4" />,
          },
          {
            id: "renewals",
            label: "Renewals",
            entityType: "account",
            field: "renewal_date",
            type: "number",
            icon: <RefreshCw className="w-4 h-4" />,
          },
        ],
      },
      PRODUCT_ENGINEERING: {
        department: "PRODUCT_ENGINEERING",
        title: "Product & Engineering",
        entityTypes: ["project", "task", "bug", "feature"],
        metrics: [
          {
            id: "sprints",
            label: "Sprints",
            entityType: "project",
            field: "id",
            type: "number",
            icon: <GitBranch className="w-4 h-4" />,
          },
          {
            id: "bugs",
            label: "Bugs",
            entityType: "bug",
            field: "id",
            type: "number",
            icon: <AlertTriangle className="w-4 h-4" />,
          },
          {
            id: "features",
            label: "Features",
            entityType: "feature",
            field: "id",
            type: "number",
            icon: <Zap className="w-4 h-4" />,
          },
          {
            id: "velocity",
            label: "Velocity",
            entityType: "project",
            field: "velocity",
            type: "number",
            icon: <TrendingUp className="w-4 h-4" />,
          },
        ],
      },
      SERVICE: {
        department: "SERVICE",
        title: "Service & Support",
        entityTypes: ["ticket", "contact", "account", "task"],
        metrics: [
          {
            id: "tickets",
            label: "Tickets",
            entityType: "ticket",
            field: "id",
            type: "number",
            icon: <Ticket className="w-4 h-4" />,
          },
          {
            id: "csat",
            label: "CSAT",
            entityType: "ticket",
            field: "csat",
            type: "percentage",
            icon: <Heart className="w-4 h-4" />,
          },
          {
            id: "response",
            label: "Response Time",
            entityType: "ticket",
            field: "response_time",
            type: "number",
            icon: <Activity className="w-4 h-4" />,
          },
          {
            id: "accounts",
            label: "Accounts",
            entityType: "account",
            field: "id",
            type: "number",
            icon: <Building2 className="w-4 h-4" />,
          },
        ],
      },
    };

    return (
      defaults[activeDomain] || {
        department: activeDomain,
        title: activeDomain.replace(/_/g, " "),
        entityTypes: ["account", "contact", "task", "opportunity"],
        metrics: [
          {
            id: "accounts",
            label: "Accounts",
            entityType: "account",
            field: "id",
            type: "number",
            icon: <Building2 className="w-4 h-4" />,
          },
          {
            id: "contacts",
            label: "Contacts",
            entityType: "contact",
            field: "id",
            type: "number",
            icon: <Users className="w-4 h-4" />,
          },
          {
            id: "tasks",
            label: "Tasks",
            entityType: "task",
            field: "id",
            type: "number",
            icon: <CheckSquare className="w-4 h-4" />,
          },
          {
            id: "opportunities",
            label: "Opportunities",
            entityType: "opportunity",
            field: "id",
            type: "number",
            icon: <TrendingUp className="w-4 h-4" />,
          },
        ],
      }
    );
  }, [activeDomain]);

  return (
    <ActiveContextProvider department={department} domain={activeDomain}>
      <WorkbenchContextObserver
        route={activePath}
        viewId={moduleId}
        domain={contentDomain}
        view={activeView}
        category={activeView === "PERSONAL" ? "personal" : "work"}
      />
      <L2DrawerProvider presentation="contextual">
        <div
          className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground font-iw-sans"
          style={{ fontFamily: "var(--font-iw-sans)" }}
          /* Single-authority observability: the one projection context every surface reads. */
          data-iw-projection-department={projection.user.department}
          data-iw-active-domain={activeDomain}
          data-iw-composition-source={activeCompositionManifest.source}
          data-iw-composition-version={activeCompositionManifest.configVersion}
        >
          {/* ─── ENHANCED LEFT SIDEBAR ─────────────────────────────────────────────── */}
          <aside
            className={`fixed inset-y-0 left-0 z-50 flex w-[calc(100vw-3.5rem)] max-w-[18rem] flex-col border-r border-border bg-card shadow-2xl transition-transform duration-200 ease-out md:static md:z-20 md:w-[260px] md:max-w-none md:translate-x-0 md:shrink-0 md:shadow-none ${
              isMobileNavOpen ? "translate-x-0" : "-translate-x-full"
            }`}
            aria-label="Workspace navigation"
          >
            {/* Logo Area */}
            <div className="h-16 flex items-center justify-between px-5 border-b border-border shrink-0 md:px-6">
              <div className="flex items-center">
                <LogoMark size={24} />
                <span className="ml-2 font-bold text-foreground tracking-tight text-lg">
                  IntegrateWise
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
                aria-label="Close workspace navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Workspace / View Selector — 2 options only: Work (role domain) + Personal */}
            {/* Domain is LOCKED to the user's role. No domain switching. */}
            <div className="p-4 border-b border-border shrink-0 relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between group hover:bg-muted p-1.5 -m-1.5 rounded-lg transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0 border border-white/20 shadow-md"
                    style={{
                      background:
                        activeView === "PERSONAL"
                          ? "linear-gradient(135deg, #b8943f, #c79f4a)"
                          : domainConfig.theme.accentGradient,
                    }}
                  >
                    <span className="text-white text-base">
                      {activeView === "PERSONAL" ? "🧑‍💻" : domainConfig.icon}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-[13px] font-bold text-foreground">
                      {activeView === "PERSONAL" ? "Personal" : domainConfig.label}
                    </div>
                    <div className="truncate text-[9px] text-muted-foreground uppercase tracking-wider font-bold mt-0.5">
                      {activeView === "PERSONAL" ? "PRIVATE SPACE" : "WORKSPACE"}
                    </div>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>

              {/* Dropdown — exactly 2 options: Personal Space + Work (role domain) */}
              {isDropdownOpen && (
                <div className="absolute top-[calc(100%+4px)] left-4 right-4 bg-card border border-border shadow-lg rounded-xl overflow-hidden z-50 py-1">
                  {/* Work view — always the user's role domain, never switchable */}
                  <button
                    onClick={() => {
                      handleNavigate(DEFAULT_WORK_PATH);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-muted min-h-[44px] ${activeView === "WORK" ? "bg-muted" : ""}`}
                  >
                    <div
                      className="w-6 h-6 rounded flex items-center justify-center text-xs shadow-sm"
                      style={{ background: domainConfig.theme.accentGradient }}
                    >
                      {domainConfig.icon}
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-foreground">
                        {workProduct?.display_name ?? domainConfig.label}
                      </div>
                      <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">
                        Work
                      </div>
                    </div>
                  </button>

                  {/* Personal view — private space, same for every user */}
                  <button
                    onClick={() => {
                      handleNavigate(DEFAULT_PERSONAL_PATH);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-muted min-h-[44px] ${activeView === "PERSONAL" ? "bg-muted" : ""}`}
                  >
                    <div className="w-6 h-6 rounded bg-linear-to-br from-iw-forest to-iw-gold flex items-center justify-center text-xs shadow-sm">
                      🧑‍💻
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-foreground">
                        {personalProduct?.display_name ?? "Personal"}
                      </div>
                      <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">
                        Personal Space
                      </div>
                    </div>
                  </button>
                </div>
              )}
              {/* Overlay to close dropdown */}
              {isDropdownOpen && (
                <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
              )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-4 flex flex-col">
              {currentNav.map((section, idx) => (
                <div key={section.label || idx} className="mb-6 last:mb-0">
                  <div className="px-6 mb-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    {section.label}
                  </div>
                  <div className="space-y-0.5 px-3">
                    {section.items.map((item) => {
                      const Icon = ICON_MAP[item.icon] || Home;
                      const isActive = activePath === item.path;

                      return (
                        <button
                          key={item.id}
                          onClick={() => handleNavigate(item.path)}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition-all duration-200 group ${
                            isActive
                              ? "font-bold text-primary-foreground bg-primary shadow-sm"
                              : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${isActive ? "opacity-100" : "opacity-70"}`}
                          />
                          <span className="flex-1 text-left truncate">{item.label}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-destructive text-destructive-foreground shadow-sm">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Profile Block */}
            <div className="p-4 border-t border-border shrink-0 bg-muted/40">
              <div className="flex items-center gap-3 mb-4 cursor-pointer hover:opacity-80 transition-opacity">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[13px] font-bold shadow-inner">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="text-[13px] font-bold text-foreground truncate">{userName}</div>
                  <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider truncate mt-0.5">
                    {department || "OPERATIONS LEAD"}
                  </div>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors pl-1 uppercase tracking-wider"
              >
                <LogOut className="w-3.5 h-3.5" />
                Back to Site
              </button>
            </div>
          </aside>

          {isMobileNavOpen && (
            <button
              type="button"
              aria-label="Close workspace navigation"
              onClick={() => setIsMobileNavOpen(false)}
              className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-[1px] md:hidden"
            />
          )}

          {/* ─── RIGHT MAIN AREA ────────────────────────────────────────────────── */}
          <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
            {/* Header */}
            <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-3 transition-all sm:px-4 md:px-8">
              {/* Left: Breadcrumbs */}
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(true)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
                  aria-label="Open workspace navigation"
                  aria-expanded={isMobileNavOpen}
                >
                  <Menu className="h-4 w-4" />
                </button>
                <span className="whitespace-nowrap text-[13px] font-semibold text-muted-foreground">
                  Workspace
                </span>
                <ChevronRight className="hidden h-3.5 w-3.5 text-border sm:block" />
                <span className="hidden truncate text-[13px] font-bold text-foreground sm:block">
                  {moduleId === "dashboard"
                    ? "Home"
                    : moduleId.charAt(0).toUpperCase() + moduleId.slice(1).replace("-", " ")}
                </span>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-1 sm:gap-3 md:gap-5">
                {/* Search */}
                <button
                  onClick={() => setCommandPaletteOpen(true)}
                  className="group flex items-center gap-2.5 rounded-full border border-border bg-muted/40 px-2.5 py-2 text-muted-foreground transition-colors hover:border-border/80 lg:py-1.5 lg:pl-3 lg:pr-1.5"
                >
                  <Search className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
                  <span className="mr-16 hidden text-[12.5px] font-medium lg:inline">
                    Search everything...
                  </span>
                  <span className="hidden rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground shadow-sm lg:inline">
                    ⌘K
                  </span>
                </button>

                {/* Governance */}
                <button
                  onClick={() => setGovernanceOverlayOpen(true)}
                  className="relative hidden p-1.5 text-muted-foreground transition-colors hover:text-foreground lg:block"
                  title="Governance"
                >
                  <Shield className="w-4 h-4" />
                </button>

                {/* Notifications */}
                <button
                  onClick={() => setNotificationOpen(true)}
                  className="relative p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {signalCount > 0 && (
                    <div className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-destructive border border-card flex items-center justify-center">
                      <span className="text-[9px] font-bold text-white">
                        {signalCount > 99 ? "99+" : signalCount}
                      </span>
                    </div>
                  )}
                </button>

                {/* Pill Profile */}
                <div className="group hidden items-center gap-2.5 border-l border-border pl-5 cursor-pointer lg:flex">
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors">
                      {department || "OPERATIONS LEAD"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2.5 border border-transparent group-hover:border-border transition-colors bg-muted/40">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-[10px] font-bold shadow-sm">
                      {userName.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[12.5px] font-bold text-foreground">{userName}</span>
                  </div>
                </div>
              </div>
            </header>

            {/* Demo Data Banner — shown when tenant has sample data */}
            {hasDemoData && <DemoDataBanner onCleanup={cleanupDemoData} isCleaning={isCleaning} />}

            {/* Main Content Area */}
            <div className="flex flex-1 min-w-0 overflow-hidden">
              <main className="min-w-0 flex-1 overflow-hidden bg-background">
                {activeView === "PERSONAL" ? (
                  <PersonalShell
                    moduleId={moduleId}
                    modulePath={activePath}
                    domain={contentDomain}
                    dataContext={moduleDataContext}
                    userRole={userRole}
                    activatedModules={personalCompositionManifest.bindings}
                    fullLayers={false}
                  />
                ) : (
                  <WorkShell
                    {...workbenchConfig}
                    moduleId={moduleId}
                    modulePath={activePath}
                    domain={contentDomain}
                    dataContext={moduleDataContext}
                    userRole={userRole}
                    activatedModules={workCompositionManifest.bindings}
                    fullLayers={false}
                  />
                )}
              </main>
            </div>
          </div>

          {/* Command Palette */}
          <CommandPalette
            isOpen={commandPaletteOpen}
            onClose={() => setCommandPaletteOpen(false)}
            onNavigate={handleNavigate}
            onDeepDive={handleDeepDive}
          />

          {/* Notifications */}
          <NotificationCenter
            isOpen={notificationOpen}
            onClose={() => setNotificationOpen(false)}
            onNavigate={(module) => handleNavigate(module)}
          />

          {/* Governance Overlay — unified approvals & execution stream */}
          <GovernanceOverlay
            isOpen={governanceOverlayOpen}
            onClose={() => setGovernanceOverlayOpen(false)}
            scope={governanceScope}
            onScopeChange={setGovernanceScope}
          />
        </div>
      </L2DrawerProvider>
    </ActiveContextProvider>
  );
}
