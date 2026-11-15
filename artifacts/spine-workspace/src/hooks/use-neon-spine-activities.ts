"use client";

import { useState, useCallback } from "react";

export type SpineActivityStatus = "todo" | "inProgress" | "review" | "done" | string;

export interface SpineActivity {
  id: string;
  title: string;
  description?: string;
  priority?: string;
  status?: SpineActivityStatus;
  assignedTo?: string;
  dueDate?: string;
  dueAt?: string;
  category?: string;
  linkedEntity?: string;
  relatedCanonicalId?: string;
  effort?: string;
  impact?: string;
  syncState?: string;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export function useNeonSpineActivities() {
  const [activities, setActivities] = useState<SpineActivity[]>([]);
  const [loading, _setLoading] = useState(false);
  const [error, _setError] = useState<string | null>(null);

  const createActivity = useCallback(async (activity: Partial<SpineActivity>) => {
    const newAct: SpineActivity = {
      id: `act_${Date.now()}`,
      title: activity.title || "Untitled",
      status: activity.status || "todo",
      priority: activity.priority || "medium",
      ...activity,
    };
    setActivities((prev) => [newAct, ...prev]);
    return newAct;
  }, []);

  const updateActivity = useCallback(async (id: string, patch: Partial<SpineActivity>) => {
    setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  return {
    activities,
    loading,
    error,
    createActivity,
    updateActivity,
  };
}
