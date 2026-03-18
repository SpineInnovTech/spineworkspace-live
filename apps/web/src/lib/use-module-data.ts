/**
 * Real data flow: when API is configured, fetch from workspace.dashboard(domain)
 * and map to module shapes. Otherwise use mock from getModuleData.
 * Single source for ModuleRenderer and any component that needs Spine-backed module data.
 */

import { useState, useEffect, useCallback } from "react";
import { getApiBaseUrl, workspace } from "./api-client";
import { getModuleData } from "@/components/domains/dynamic/module-data";
import type {
  DealItem,
  TaskItem,
  AccountHealthItem,
  TicketItem,
} from "@/components/domains/dynamic/module-data";

export interface UseModuleDataResult<T = unknown> {
  data: T | null;
  loading: boolean;
  error: string | null;
  isReal: boolean;
  refetch: () => void;
}

function mapEntityToDeal(e: any): DealItem {
  const d = e?.data || e?.fields || e;
  return {
    id: e?.id ?? d?.id ?? "",
    name: e?.name ?? d?.name ?? d?.deal_name ?? "Unnamed",
    account: d?.account_name ?? d?.account ?? "",
    stage: d?.stage ?? d?.pipeline_stage ?? "",
    amount: Number(d?.amount ?? d?.value ?? 0),
    probability: Number(d?.probability ?? 0) || 50,
    closeDate: d?.close_date ?? d?.expected_close ?? "",
    owner: d?.owner ?? d?.owner_name ?? "",
    daysInStage: Number(d?.days_in_stage ?? 0) || 0,
  };
}

function mapEntityToTask(e: any): TaskItem {
  const d = e?.data || e?.fields || e;
  return {
    id: e?.id ?? d?.id ?? "",
    title: d?.title ?? d?.subject ?? "",
    status: (d?.status ?? "todo") as "todo" | "in-progress" | "done",
    priority: (d?.priority ?? "medium") as "high" | "medium" | "low",
    dueDate: d?.due_date ?? d?.due ?? "",
    assignee: d?.assignee ?? d?.owner ?? "",
  };
}

function mapEntityToAccountHealth(e: any): AccountHealthItem {
  const d = e?.data || e?.fields || e;
  const score = Number(d?.health_score ?? d?.health ?? 0) || 50;
  return {
    id: e?.id ?? d?.id ?? "",
    name: e?.name ?? d?.name ?? d?.account_name ?? "Unnamed",
    healthScore: score,
    trend: (d?.trend ?? "stable") as "up" | "down" | "stable",
    riskLevel: (d?.risk_level ?? (score < 40 ? "high" : score < 70 ? "medium" : "low")) as
      | "low"
      | "medium"
      | "high"
      | "critical",
    arr: Number(d?.arr ?? 0) || 0,
    renewalDate: d?.renewal_date ?? "",
    csm: d?.csm ?? d?.owner ?? "",
  };
}

function mapEntityToTicket(e: any): TicketItem {
  const d = e?.data || e?.fields || e;
  return {
    id: e?.id ?? d?.id ?? "",
    title: d?.title ?? d?.subject ?? "Untitled Ticket",
    status: (d?.status ?? "open") as any,
    priority: (d?.priority?.toString().startsWith("P") ? d.priority : "P3") as
      | "P1"
      | "P2"
      | "P3"
      | "P4",
    account: d?.account ?? d?.account_name ?? "",
    slaRemaining: d?.sla_remaining ?? "24h",
    assignee: d?.assignee ?? d?.owner ?? "Unassigned",
  };
}

const DASHBOARD_KEY_MAP: Record<string, (list: any[]) => any> = {
  deals: (list) => (list ?? []).map(mapEntityToDeal),
  tasks: (list) => (list ?? []).map(mapEntityToTask),
  accountHealth: (list) => (list ?? []).map(mapEntityToAccountHealth),
  tickets: (list) => (list ?? []).map(mapEntityToTicket),
};

/**
 * Fetches module data: real from workspace.dashboard(domain) when API is configured,
 * otherwise mock from getModuleData(dataKey). Maps dashboard slices to UI shapes where defined.
 */
export function useModuleData(dataKey: string, domain?: string): UseModuleDataResult {
  const apiConfigured = !!getApiBaseUrl();
  const [data, setData] = useState<unknown>(() => (apiConfigured ? null : getModuleData(dataKey)));
  const [loading, setLoading] = useState(apiConfigured);
  const [error, setError] = useState<string | null>(null);
  const [isReal, setIsReal] = useState(false);

  const fetchReal = useCallback(async () => {
    if (!getApiBaseUrl()) {
      setData(getModuleData(dataKey));
      setLoading(false);
      setIsReal(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await workspace.dashboard(domain ?? "");
      const dashboard = res as {
        deals?: any[];
        tasks?: any[];
        accounts?: any[];
        tickets?: any[];
        [k: string]: any;
      };
      const mapper = DASHBOARD_KEY_MAP[dataKey];
      if (mapper) {
        const list = dataKey === "accountHealth" ? dashboard.accounts : (dashboard as any)[dataKey];
        setData(mapper(list));
        setIsReal(true);
      } else {
        setData(getModuleData(dataKey));
        setIsReal(false);
      }
    } catch (err: any) {
      setError(err?.message ?? "Failed to load");
      setData(getModuleData(dataKey));
      setIsReal(false);
    } finally {
      setLoading(false);
    }
  }, [dataKey, domain]);

  useEffect(() => {
    fetchReal();
  }, [fetchReal]);

  return { data, loading, error, isReal, refetch: fetchReal };
}
