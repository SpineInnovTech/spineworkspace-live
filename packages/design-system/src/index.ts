// @integratewise/design-system — Spine Workspace Design Language v1
// One visual system. Multiple product surfaces. One interaction grammar.
// Layers: Foundation / Core / Spine / Twin / Platform
// Contract: apps/web/public/docs/designs/SPINE_DESIGN_LANGUAGE_V1.md

// ===== Foundation =====
export { iwTokens } from "./foundation/tokens";
export type { IwTokens } from "./foundation/tokens";

// ===== Core (primitives) =====
export * from "./components/ui/avatar";
export * from "./components/ui/button";
export * from "./components/ui/card";
export * from "./components/ui/checkbox";
export * from "./components/ui/dialog";
export * from "./components/ui/dropdown-menu";
export * from "./components/ui/input";
export * from "./components/ui/label";
export * from "./components/ui/progress";
export * from "./components/ui/scroll-area";
export * from "./components/ui/select";
export * from "./components/ui/separator";
export * from "./components/ui/sheet";
export * from "./components/ui/skeleton";
export * from "./components/ui/switch";
export * from "./components/ui/tabs";
export * from "./components/ui/textarea";
export * from "./components/ui/toast";
export { StatusDot, StatusPill } from "./core/status";
export type { StatusTone } from "./core/status";
export {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "./core/table";
export { CommandBar, CommandGroup } from "./core/command-bar";
export type { CommandItem } from "./core/command-bar";

// ===== Spine (Business Context primitives) =====
export {
  EntityCard,
  EntityHeader,
  ContextSection,
  WorkSection,
} from "./spine/entity";
export { Field, FieldGroup } from "./spine/field";
export { EvidenceRef, EvidenceList } from "./spine/evidence";
export { EventItem, EventTimeline } from "./spine/event";
export { WorkItem, WorkList } from "./spine/work";
export type { WorkAllocation, WorkState } from "./spine/work";
export { KPI, KPIGrid } from "./spine/kpi";

// ===== Twin (contextual cognitive grammar — never a panel, sidebar, or column) =====
export { TwinInvocation, TwinMark } from "./twin/invocation";
export { TwinContextAssembly } from "./twin/assembly";
export type { AssemblySource } from "./twin/assembly";
export { TwinProposalCard } from "./twin/proposal";
export type { ProposalState } from "./twin/proposal";
export { TwinApprovalCard } from "./twin/approval";
export type { ApprovalState, ApprovalConstraint } from "./twin/approval";
export { TwinVerificationReceipt } from "./twin/verification";
export type { ReceiptState } from "./twin/verification";

// ===== Platform (integration & governance surfaces) =====
// Tone-based Badge is the canonical badge for product surfaces (semantic
// states: success / warning / danger / info / neutral / primary). The shadcn
// badge remains importable via "@integratewise/design-system/components/ui/badge".
export {
  PlatformBadge,
  PlatformBadge as Badge,
  StatusBadge,
  HealthBadge,
  LifecycleBadge,
  GrantBadge,
  MatrixStateBadge,
} from "./platform/badges";
export type { PlatformBadgeTone as BadgeTone } from "./platform/badges";
export { Banner, Panel, EmptyState, IconButton } from "./platform/banner";
export { OneAccessHeader, OneAccessMark, PageHeader } from "./platform/shell";
export type {
  AccessContext,
  CrossAppUrls,
  Environment,
  GrantStatus,
  HealthStatus,
  HostClient,
  HostClientId,
  LifecycleStatus,
  MatrixCellState,
  Tenant,
  Workspace,
} from "./platform/context";
export { HOST_CLIENTS, HOST_CLIENT_LIST } from "./platform/hosts";

// ===== Shell components (legacy surface, retained) =====
export { AppShell } from "./components/app-shell";
export { Sidebar } from "./components/sidebar";
export { UserMenu } from "./components/user-menu";
export { CommandSearch } from "./components/command-search";
export { ThemeProvider } from "./components/theme-provider";
export { DemoBanner } from "./components/demo-banner";
export { IntegrateWiseLogo } from "./components/integratewise-logo";

// ===== Hooks =====
export { useToast, toast } from "./hooks/use-toast";

// ===== Utils =====
export { cn } from "./lib/utils";
