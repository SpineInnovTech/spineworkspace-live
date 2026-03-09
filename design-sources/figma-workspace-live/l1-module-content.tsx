/**
 * Figma Workspace-Live: L1 module → view routing — REFERENCE
 * Source: get_design_context pnwJsfafZHLDCzcCT6OGeY
 *
 * In Figma Make this file imports and renders:
 * - DashboardView, DocumentStorage
 * - Sales: SalesPipeline, DealsView, ForecastingView, ActivitiesView, QuotesView, SalesDashboard
 * - Marketing: CampaignsView, EmailStudioView, SocialView, AttributionView, FormsView, MarketingDashboard
 * - Website: WebsiteDashboard, BlogView, SeoView, MediaView, PagesView, ThemeView
 * - Admin: RBACManager, ApprovalWorkflows, TenantManager, UserManagement
 * - Account Success: ProjectsView, MeetingsView, AccountSuccessDashboard
 * - System: IntegrationsHub, AIChat, SettingsPage, SubscriptionsPage, ProfilePage
 * - Fallback: CardGridView with useDomainTable / useSpineProjection / useSpineReadiness
 *
 * Live implementation: apps/web ContentRouter + role-domain modules.
 */

import type { L1Module, CTXEnum } from "./spine-types";

interface L1ModuleContentProps {
  module: L1Module;
  activeCtx: CTXEnum;
}

export function L1ModuleContent({ module, activeCtx }: L1ModuleContentProps) {
  return (
    <div className="p-6 text-muted-foreground">
      L1 content: <strong className="text-foreground">{module}</strong> · {activeCtx}
    </div>
  );
}
