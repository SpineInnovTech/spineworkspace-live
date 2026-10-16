"use client";

/**
 * Blueprint Workbench — Master Operating Surface
 *
 * Implements the complete 7-surface architecture from the SpineWorkspace Blueprint:
 *
 * Top Mode Switcher Bar:
 * [ Workbench ] [ Canvas ] [ Table ] [ Graph ] [ Twin ] [ Documents ] [ Automations ] [ Analytics ]
 *
 * 1. Regular User Workbench Shell (Account Success) — One role -> One domain view -> Personalized workbench
 * 2. Founder / Business Ops Workbench Shell — All domains accessible -> Cross-domain view -> Organization workbench
 * 3. Sales User Workbench Shell — One role -> One domain view (Sales) -> Personalized workbench
 * 4. Workbench Mode (Default) — Operational dashboard with live data and actions
 * 5. Canvas Mode — Editable document-style workbench with live components (Hero, Executive Summary, Account Details, Renewal Timeline)
 * 6. Graph Mode — Visual relationship graph with business context (Interactive SVG Radial Context Graph & Legend)
 * 7. Twin Mode (Full Workbench) — AI coordination, plans, agent work and artifacts (Renewal Planning Active Work, Artifacts, Agent Activity)
 */

import { useState, useMemo, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Building2, CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";
import { BlueprintModeBar, type BlueprintMode, type WorkbenchShellView } from "./blueprint-mode-bar";
import { AccountSuccessShell } from "./shells/account-success-shell";
import { FounderBizOpsShell } from "./shells/founder-bizops-shell";
import { SalesShell } from "./shells/sales-shell";
import { DomainWorkShell } from "./shells/domain-work-shell";
import { WorkbenchMode } from "./modes/workbench-mode";
import { CanvasMode } from "./modes/canvas-mode";
import { GraphMode } from "./modes/graph-mode";
import { TwinMode } from "./modes/twin-mode";
import { TableMode } from "./modes/table-mode";
import { DocumentsMode } from "./modes/documents-mode";
import { AutomationsMode } from "./modes/automations-mode";
import { AnalyticsMode } from "./modes/analytics-mode";
import {
  createDefaultWorkSession,
  executeAndReconcileIntervention,
  loadTenantWorkSession,
  resolveAccountRecord,
  resolveTenantConnectedEstate,
  resumeWorkSession,
  saveWorkSession,
  type ReconciledExecutionReceipt,
} from "./tenant-work-continuity";

export interface BlueprintWorkbenchProps {
  initialMode?: BlueprintMode;
  initialShell?: WorkbenchShellView;
  initialAccount?: string;
  resumeWorkId?: string;
  className?: string;
}

export function BlueprintWorkbench({
  initialMode = "workbench",
  initialShell,
  initialAccount,
  resumeWorkId,
  className,
}: BlueprintWorkbenchProps) {
  const { user } = useAuthenticatedUser();
  const { department, profile } = useDepartment();

  const tenantId = user?.tenantId || "cust_zero_tenant";
  const tenantEstate = useMemo(() => resolveTenantConnectedEstate(tenantId), [tenantId]);

  // Determine initial role shell based on authenticated work profile
  const defaultShell = useMemo<WorkbenchShellView>(() => {
    if (initialShell) return initialShell;
    const role = (user?.workProfile?.role || user?.roles?.[0] || "").toLowerCase();
    const dept = (department?.slug || profile?.projectionId || "").toLowerCase();

    if (role.includes("sale") || dept.includes("sale")) return "sales";
    if (role.includes("founder") || role.includes("admin") || role.includes("owner") || dept.includes("founder")) {
      return "founder-bizops";
    }
    if (role.includes("success") || dept.includes("success") || dept.includes("cs")) {
      return "account-success";
    }
    if (role.includes("eng") || dept.includes("eng") || dept.includes("tech") || dept.includes("producteng")) {
      return "product-engineering";
    }
    if (role.includes("market") || dept.includes("market")) {
      return "marketing";
    }
    if (role.includes("finan") || dept.includes("finan")) {
      return "finance";
    }
    if (role.includes("rev") || dept.includes("rev")) {
      return "revops";
    }
    if (role.includes("support") || role.includes("service") || dept.includes("support") || dept.includes("service")) {
      return "service";
    }
    return "default";
  }, [initialShell, user, department, profile]);

  const [activeMode, setActiveMode] = useState<BlueprintMode>(initialMode);
  const [activeShell, setActiveShell] = useState<WorkbenchShellView>(defaultShell);
  const [selectedAccount, setSelectedAccount] = useState<string>(() => {
    if (initialAccount) return resolveAccountRecord(initialAccount).account;
    const saved = loadTenantWorkSession(tenantId);
    return saved?.selectedAccount || "Acme Corp";
  });
  const [reconciledReceipt, setReconciledReceipt] = useState<ReconciledExecutionReceipt | null>(() => {
    const saved = loadTenantWorkSession(tenantId);
    return saved?.reconciledReceipt ?? null;
  });
  const [crossTenantDenial, setCrossTenantDenial] = useState<string | null>(null);

  // Sync defaultShell if user loads later
  useEffect(() => {
    if (!initialShell && defaultShell) {
      setActiveShell(defaultShell);
    }
  }, [defaultShell, initialShell]);

  // Evaluate work resumption or cross-tenant isolation (Rule R20)
  useEffect(() => {
    if (resumeWorkId) {
      const result = resumeWorkSession(resumeWorkId, tenantId);
      if ("code" in result && result.code === "CROSS_TENANT_ACCESS_DENIED") {
        setCrossTenantDenial(result.message);
        return;
      }
      if ("session" in result && result.ok) {
        setCrossTenantDenial(null);
        setSelectedAccount(result.session.selectedAccount);
        setReconciledReceipt(result.session.reconciledReceipt);
        return;
      }
    }
    setCrossTenantDenial(null);
    const saved = loadTenantWorkSession(tenantId);
    if (saved && !initialAccount) {
      setSelectedAccount(saved.selectedAccount);
      setReconciledReceipt(saved.reconciledReceipt);
    }
  }, [resumeWorkId, tenantId, initialAccount]);

  const handleSelectAccount = useCallback(
    (accountName: string) => {
      const resolved = resolveAccountRecord(accountName);
      setSelectedAccount(resolved.account);
      const session = createDefaultWorkSession(tenantId, resolved.account);
      saveWorkSession(session);
    },
    [tenantId]
  );

  const handleExecuteAndReconcile = useCallback(() => {
    const baseSession = createDefaultWorkSession(tenantId, selectedAccount);
    const updated = executeAndReconcileIntervention(
      baseSession,
      user?.name || "Nirmal (Account Success Lead)"
    );
    setReconciledReceipt(updated.reconciledReceipt);
  }, [tenantId, selectedAccount, user?.name]);

  const activeAccountRecord = resolveAccountRecord(selectedAccount);

  return (
    <div
      className={cn("flex flex-col min-h-full w-full bg-background text-foreground", className)}
      data-testid="blueprint-workbench"
    >
      {/* ── Top Blueprint Mode Switcher Bar ── */}
      <BlueprintModeBar
        activeMode={activeMode}
        onModeChange={setActiveMode}
        activeShell={activeShell}
        onShellChange={setActiveShell}
        onAskTwin={() => setActiveMode("twin")}
        onCustomize={() => setActiveMode("workbench")}
      />

      {/* ── Synchronized Account & One Auth Tenant Context Bar ── */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/20 px-6 py-1.5 text-xs"
        data-testid="active-account-context-pill"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
            <Building2 className="size-3.5 text-primary" />
            <span>Active Account: {activeAccountRecord.account}</span>
          </span>
          <Badge variant="outline" className="font-mono text-[10px]">
            {activeAccountRecord.sourceProvider} ({activeAccountRecord.externalRecordId})
          </Badge>
          <Badge variant="secondary" className="text-[10px]">
            ARR: {activeAccountRecord.arr} · Health: {activeAccountRecord.healthScore} ({activeAccountRecord.health})
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground" data-testid="resolved-tenant-org">
            <ShieldCheck className="size-3.5 text-emerald-600" />
            <span>One Auth Org: {tenantEstate.organizationName} ({tenantEstate.tenantId})</span>
          </span>
          {reconciledReceipt && (
            <Badge
              className="bg-emerald-600 text-white font-mono text-[10px] gap-1"
              data-testid="context-bar-reconciled-badge"
            >
              <CheckCircle2 className="size-3" />
              <span>Reconciled: {reconciledReceipt.receiptId}</span>
            </Badge>
          )}
        </div>
      </div>

      {/* ── Rule R20 Cross-Tenant Access Denial Gate ── */}
      {crossTenantDenial && (
        <div
          role="alert"
          data-testid="cross-tenant-denial-banner"
          className="mx-6 mt-4 flex items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-700 dark:text-red-400"
        >
          <ShieldAlert className="size-5 shrink-0 text-red-600" />
          <div>
            <p className="font-bold">CROSS_TENANT_ACCESS_DENIED (Architecture Rule R20)</p>
            <p>{crossTenantDenial}</p>
          </div>
        </div>
      )}

      {/* ── Active Surface Routing ── */}
      <main className="flex-1 w-full overflow-y-auto">
        {/* Mode 1: WORKBENCH (Host of the Role Shells) */}
        {activeMode === "workbench" && (
          <>
            {activeShell === "account-success" && (
              <AccountSuccessShell
                onOpenCanvasForAccount={(accountName) => {
                  handleSelectAccount(accountName);
                  setActiveMode("canvas");
                }}
                onOpenTwinAction={() => setActiveMode("twin")}
              />
            )}

            {activeShell === "founder-bizops" && (
              <FounderBizOpsShell
                onOpenDomain={(dom) => {
                  if (dom === "account-success") setActiveShell("account-success");
                  else if (dom === "sales") setActiveShell("sales");
                  else setActiveMode("canvas");
                }}
              />
            )}

            {activeShell === "sales" && (
              <SalesShell
                onOpenCanvasForOpportunity={(oppAccount) => {
                  if (oppAccount) handleSelectAccount(oppAccount);
                  setActiveMode("canvas");
                }}
                onOpenTwinAction={() => setActiveMode("twin")}
              />
            )}

            {activeShell === "product-engineering" && (
              <DomainWorkShell domain="product-engineering" />
            )}

            {activeShell === "marketing" && (
              <DomainWorkShell domain="marketing" />
            )}

            {activeShell === "finance" && (
              <DomainWorkShell domain="finance" />
            )}

            {activeShell === "revops" && (
              <DomainWorkShell domain="revops" />
            )}

            {activeShell === "service" && (
              <DomainWorkShell domain="service" />
            )}

            {activeShell === "default" && (
              <WorkbenchMode onOpenCanvas={() => setActiveMode("canvas")} />
            )}
          </>
        )}

        {/* Mode 2: CANVAS MODE */}
        {activeMode === "canvas" && (
          <CanvasMode
            selectedAccount={activeAccountRecord.account}
            onOpenGraph={() => setActiveMode("graph")}
            onOpenTwin={() => setActiveMode("twin")}
          />
        )}

        {/* Mode 3: GRAPH MODE */}
        {activeMode === "graph" && (
          <GraphMode
            selectedAccount={activeAccountRecord.account}
            onOpenCanvas={() => setActiveMode("canvas")}
            onOpenTwin={() => setActiveMode("twin")}
          />
        )}

        {/* Mode 4: TWIN MODE */}
        {activeMode === "twin" && (
          <TwinMode
            selectedAccount={activeAccountRecord.account}
            tenantId={tenantId}
            reconciledReceipt={reconciledReceipt}
            onExecuteAndReconcile={handleExecuteAndReconcile}
            onOpenCanvas={() => setActiveMode("canvas")}
          />
        )}

        {/* Mode 5: TABLE MODE */}
        {activeMode === "table" && (
          <TableMode
            selectedAccount={activeAccountRecord.account}
            onSelectAccount={handleSelectAccount}
            onOpenCanvas={(accountName) => {
              handleSelectAccount(accountName);
              setActiveMode("canvas");
            }}
          />
        )}

        {/* Mode 6: DOCUMENTS MODE */}
        {activeMode === "documents" && (
          <DocumentsMode
            selectedAccount={activeAccountRecord.account}
            onOpenCanvas={() => setActiveMode("canvas")}
          />
        )}

        {/* Mode 7: AUTOMATIONS MODE */}
        {activeMode === "automations" && <AutomationsMode />}

        {/* Mode 8: ANALYTICS MODE */}
        {activeMode === "analytics" && <AnalyticsMode />}
      </main>
    </div>
  );
}

export default BlueprintWorkbench;
