"use client";

import useSWR from "swr";

const emptyFetcher = () => Promise.resolve([] as any[]);

export function useTasks() {
  return useSWR("tasks", emptyFetcher, { fallbackData: [] });
}

export function useCalendarEvents() {
  return useSWR("calendar-events", emptyFetcher, { fallbackData: [] });
}

export function useEmails(folder: string = "inbox") {
  return useSWR(["emails", folder], emptyFetcher, { fallbackData: [] });
}

export function useDriveFiles() {
  return useSWR("drive-files", emptyFetcher, { fallbackData: [] });
}

export function useActivities(limit: number = 5) {
  return useSWR(["activities", limit], emptyFetcher, { fallbackData: [] });
}

export function useMetrics() {
  return useSWR("metrics", emptyFetcher, { fallbackData: [] as any[] });
}

export function useDeals() {
  return useSWR("deals", emptyFetcher, { fallbackData: [] });
}

export function useClients() {
  return useSWR("clients", emptyFetcher, { fallbackData: [] });
}

export function useLeads() {
  return useSWR("leads", emptyFetcher, { fallbackData: [] });
}

export function useProducts() {
  return useSWR("products", emptyFetcher, { fallbackData: [] });
}

export function useProjects() {
  return useSWR("projects", emptyFetcher, { fallbackData: [] });
}

export function useSessions() {
  return useSWR("sessions", emptyFetcher, { fallbackData: [] });
}

export function useCampaigns() {
  return useSWR("campaigns", emptyFetcher, { fallbackData: [] });
}

export function useDocuments() {
  return useSWR("documents", emptyFetcher, { fallbackData: [] });
}

export function useKnowledgeDocs() {
  return useSWR("knowledge-docs", emptyFetcher, { fallbackData: [] });
}

export function useSearch(query: string = "") {
  return useSWR(
    ["search", query],
    () =>
      Promise.resolve({
        documents: [] as any[],
        tasks: [] as any[],
        metrics: [] as any[],
        deals: [] as any[],
        clients: [] as any[],
        messages: [] as any[],
        settings: [] as any[],
      }),
    { fallbackData: { documents: [], tasks: [], metrics: [], deals: [], clients: [], messages: [], settings: [] } }
  );
}

export function useIntegrations() {
  return useSWR("integrations", emptyFetcher, { fallbackData: [] });
}

export function useSettings() {
  return useSWR("settings", () => Promise.resolve({} as any), { fallbackData: {} });
}
