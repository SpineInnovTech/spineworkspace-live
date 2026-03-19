import { useMemo, useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { useSuccessCSPage } from "../../../../hooks/use-cs-data";
import {
  coverageLabel,
  formatCurrency,
  formatDateLabel,
  getSection,
  getSectionArray,
  getSectionObject,
  type ProjectionAccount,
  type SuccessSummaryData,
} from "../success-projection-utils";

type SortKey = "name" | "arr" | "healthScore";

export function AccountMasterView() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("healthScore");

  const query = useSuccessCSPage("accounts_overview");
  const summary = getSectionObject<SuccessSummaryData>(query.data, "summary");
  const accounts = getSectionArray<ProjectionAccount>(query.data, "accounts_table");
  const accountsSection = getSection<ProjectionAccount[]>(query.data, "accounts_table");

  const filteredAccounts = useMemo(() => {
    return [...accounts]
      .filter((account) => {
        const term = search.trim().toLowerCase();
        if (
          term &&
          !account.name.toLowerCase().includes(term) &&
          !String(account.industry || "")
            .toLowerCase()
            .includes(term)
        ) {
          return false;
        }
        if (statusFilter !== "all" && account.status !== statusFilter) {
          return false;
        }
        return true;
      })
      .sort((left, right) => {
        if (sortKey === "name") return left.name.localeCompare(right.name);
        if (sortKey === "arr") return Number(right.arr || 0) - Number(left.arr || 0);
        return Number(right.healthScore || 0) - Number(left.healthScore || 0);
      });
  }, [accounts, search, sortKey, statusFilter]);

  if (query.error) {
    return (
      <div className="h-full overflow-auto p-4 flex items-center justify-center">
        <div className="text-center space-y-2">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
          <h3 className="font-semibold">Failed to load account master</h3>
          <p className="text-sm text-muted-foreground">
            {query.error instanceof Error ? query.error.message : "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg text-foreground" style={{ fontWeight: 600 }}>
            Account Master
          </h2>
          <p className="text-xs text-muted-foreground">{coverageLabel(accountsSection)}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search accounts..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-card focus:outline-none focus:ring-1 focus:ring-primary/30 w-48"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="text-xs rounded-lg border border-border bg-card px-2.5 py-1.5 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="atRisk">At Risk</option>
            <option value="churned">Churned</option>
          </select>
          <select
            value={sortKey}
            onChange={(event) => setSortKey(event.target.value as SortKey)}
            className="text-xs rounded-lg border border-border bg-card px-2.5 py-1.5 focus:outline-none"
          >
            <option value="healthScore">Sort by Health</option>
            <option value="arr">Sort by ARR</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Accounts", value: summary?.totalAccounts ?? accounts.length },
          { label: "Total ARR", value: formatCurrency(summary?.totalARR ?? 0) },
          { label: "Avg Health", value: `${Math.round(summary?.avgHealth ?? 0)}` },
          { label: "At Risk", value: summary?.atRiskAccounts ?? 0 },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{card.label}</p>
            <p className="text-xl mt-1 text-foreground" style={{ fontWeight: 700 }}>
              {query.isLoading && !query.data ? "…" : card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                {["Account", "Industry", "ARR", "Health", "Renewal", "Owner", "Status"].map(
                  (header) => (
                    <th
                      key={header}
                      className="text-left px-3 py-2.5 text-[10px] uppercase tracking-wider text-muted-foreground"
                      style={{ fontWeight: 600 }}
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {query.isLoading && !query.data ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <tr key={index} className="border-b border-border/50">
                    <td colSpan={7} className="px-3 py-3 text-muted-foreground">
                      Loading account projection…
                    </td>
                  </tr>
                ))
              ) : filteredAccounts.length > 0 ? (
                filteredAccounts.map((account) => (
                  <tr key={account.id} className="border-b border-border/50 hover:bg-secondary/20">
                    <td className="px-3 py-3">
                      <div>
                        <p className="text-sm text-foreground" style={{ fontWeight: 600 }}>
                          {account.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Last touch {account.lastInteraction ? formatDateLabel(account.lastInteraction) : "—"}
                        </p>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{account.industry || "—"}</td>
                    <td className="px-3 py-3 text-foreground" style={{ fontWeight: 600 }}>
                      {formatCurrency(account.arr)}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          Number(account.healthScore || 0) >= 8
                            ? "bg-green-500/10 text-green-600"
                            : Number(account.healthScore || 0) >= 5
                              ? "bg-amber-500/10 text-amber-700"
                              : "bg-red-500/10 text-red-600"
                        }`}
                      >
                        {Number(account.healthScore || 0).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {formatDateLabel(account.renewalDate)}
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {account.assignedCSM || "Unassigned"}
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold bg-secondary text-foreground">
                        {account.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-sm text-muted-foreground">
                    No account data is available yet. Connect CRM or billing systems to hydrate the
                    workspace.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
