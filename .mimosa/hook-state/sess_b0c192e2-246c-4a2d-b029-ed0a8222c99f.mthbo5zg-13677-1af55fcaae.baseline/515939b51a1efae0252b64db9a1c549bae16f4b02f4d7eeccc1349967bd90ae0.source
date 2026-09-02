/**
 * Product Engineering — Incident Queue View
 *
 * Auto-generated rich view.
 * Replaces generic placeholders to provide role-specific operational surface.
 */
import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
} from "recharts";
import {
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";

export function ProductEngineeringIncidentQueueView() {
  const { data: proj, loading } = useHydrateProjection<any>("product-engineering");
  const [search, setSearch] = useState("");

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p>Loading Incident Queue...</p>
        </div>
      </div>
    );
  }

  // Mock data for rich UI
  const stats = [
    { label: "Total Active", value: "1,248", change: "+12%", trend: "up" },
    { label: "Needs Attention", value: "24", change: "-5%", trend: "down" },
    { label: "Completion Rate", value: "94%", change: "+2%", trend: "up" },
    { label: "Avg Cycle Time", value: "3.2d", change: "-1.1d", trend: "up" },
  ];

  const chartData = [
    { name: "Jan", a: 400, b: 240 },
    { name: "Feb", a: 300, b: 139 },
    { name: "Mar", a: 200, b: 980 },
    { name: "Apr", a: 278, b: 390 },
    { name: "May", a: 189, b: 480 },
    { name: "Jun", a: 239, b: 380 },
  ];

  const tableData = [
    { id: "1", name: "Alpha Project X", status: "Active", owner: "Sarah J.", date: "Oct 24, 2023" },
    { id: "2", name: "Beta Migration", status: "Pending", owner: "Mike T.", date: "Oct 25, 2023" },
    { id: "3", name: "Gamma Rollout", status: "Blocked", owner: "Alex K.", date: "Oct 28, 2023" },
    { id: "4", name: "Delta Campaign", status: "Active", owner: "Sarah J.", date: "Nov 02, 2023" },
    {
      id: "5",
      name: "Epsilon Review",
      status: "Completed",
      owner: "John D.",
      date: "Nov 05, 2023",
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Incident Queue</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage and monitor incident queue for the Product Engineering organization.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center justify-center rounded-md text-sm font-medium border bg-background hover:bg-muted h-9 px-4">
            <FileText className="mr-2 h-4 w-4" />
            Export
          </button>
          <button className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Incident
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {/* KPI Stats */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          {stats.map((stat, i) => (
            <div key={i} className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
              <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 className="tracking-tight text-sm font-medium">{stat.label}</h3>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-bold">{stat.value}</div>
                <span
                  className={`text-xs font-medium ${stat.trend === "up" ? "text-emerald-500" : "text-red-500"}`}
                >
                  {stat.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Content Area */}
          <div className="md:col-span-2 space-y-6">
            <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col h-full">
              <div className="flex flex-col space-y-1.5 p-6 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold leading-none tracking-tight">
                    Incident Queue Directory
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <input
                        type="search"
                        placeholder="Search..."
                        className="flex h-9 w-[250px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pl-8"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <button className="inline-flex items-center justify-center rounded-md text-sm font-medium border bg-background hover:bg-muted h-9 w-9">
                      <Filter className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-0">
                <div className="relative w-full overflow-auto">
                  <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b">
                      <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground w-[100px]">
                          ID
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                          Name
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                          Status
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                          Owner
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                          Date
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground w-[50px]"></th>
                      </tr>
                    </thead>
                    <tbody className="[&_tr:last-child]:border-0">
                      {tableData.map((row) => (
                        <tr
                          key={row.id}
                          className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                        >
                          <td className="p-4 align-middle font-medium">{row.id}</td>
                          <td className="p-4 align-middle">{row.name}</td>
                          <td className="p-4 align-middle">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                                row.status === "Active" || row.status === "Completed"
                                  ? "bg-emerald-500/15 text-emerald-700"
                                  : row.status === "Pending"
                                    ? "bg-amber-500/15 text-amber-700"
                                    : "bg-red-500/15 text-red-700"
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="p-4 align-middle text-muted-foreground">{row.owner}</td>
                          <td className="p-4 align-middle text-muted-foreground">{row.date}</td>
                          <td className="p-4 align-middle">
                            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium hover:bg-muted h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
              <div className="flex flex-col space-y-1.5 p-6 border-b">
                <h3 className="font-semibold leading-none tracking-tight">Recent Activity</h3>
              </div>
              <div className="p-6">
                <div className="space-y-8">
                  <div className="flex gap-4">
                    <div className="mt-1 bg-primary/10 p-2 rounded-full h-8 w-8 flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">Record Approved</p>
                      <p className="text-sm text-muted-foreground">
                        Sarah J. approved the latest submission.
                      </p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="mt-1 bg-amber-500/10 p-2 rounded-full h-8 w-8 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-amber-500" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">Review Requested</p>
                      <p className="text-sm text-muted-foreground">
                        New items pending your review.
                      </p>
                      <p className="text-xs text-muted-foreground">5 hours ago</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="mt-1 bg-red-500/10 p-2 rounded-full h-8 w-8 flex items-center justify-center">
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">Alert Triggered</p>
                      <p className="text-sm text-muted-foreground">
                        Threshold exceeded for metric alpha.
                      </p>
                      <p className="text-xs text-muted-foreground">1 day ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
