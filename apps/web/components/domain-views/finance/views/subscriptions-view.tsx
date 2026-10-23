"use client";

import { useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function FinanceSubscriptionsView() {
  const { data: proj, loading } = useHydrateProjection<any>("finance");
  const [search, setSearch] = useState("");

  const subscriptions = useMemo(() => {
    const raw =
      proj?.subscriptions ??
      proj?.subscriptionRecords ??
      proj?.recurringRevenue ??
      [];
    return Array.isArray(raw) ? raw : [];
  }, [proj]);

  const filtered = useMemo(() => {
    if (!search.trim()) return subscriptions;
    const q = search.toLowerCase();
    return subscriptions.filter(
      (row: any) =>
        row.customer_name?.toLowerCase().includes(q) ||
        row.plan?.toLowerCase().includes(q) ||
        row.id?.toString().includes(q)
    );
  }, [search, subscriptions]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading subscriptions…
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Subscriptions</h2>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search subscriptions…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No subscription records yet. Connect billing or ERP sources to track MRR, churn, and
          renewals here.
        </p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {filtered.map((row: any) => (
            <li key={row.id ?? row.subscription_id}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    {row.customer_name ?? row.account ?? "Subscription"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{row.plan ?? row.product ?? "Plan"}</span>
                  <Badge variant="outline">{row.status ?? "active"}</Badge>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
