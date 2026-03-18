/**
 * Legal — Contract Management View
 * Real module for CTX_LEGAL. Contract lifecycle, approval workflows, and compliance tracking.
 */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { FileText, Calendar, AlertTriangle, CheckCircle, Clock, Search, User } from "lucide-react";

interface Contract {
  id: string;
  title: string;
  type: "nda" | "service_agreement" | "employment" | "vendor" | "partnership";
  status: "draft" | "review" | "approval_pending" | "signed" | "expired" | "terminated";
  counterparty: string;
  value?: number;
  startDate?: string;
  endDate?: string;
  renewalDate?: string;
  owner: { name: string; initials: string };
  priority: "low" | "medium" | "high";
  tags: string[];
}

// Stub data — replace with Spine legal.contract when connector wired
const STUB_CONTRACTS: Contract[] = [
  {
    id: "CTR-001",
    title: "Master Service Agreement — TechServe India",
    type: "service_agreement",
    status: "approval_pending",
    counterparty: "TechServe India Pvt Ltd",
    value: 250000,
    startDate: "2026-04-01",
    endDate: "2027-03-31",
    renewalDate: "2027-01-31",
    owner: { name: "Legal Team", initials: "LT" },
    priority: "high",
    tags: ["MSA", "Enterprise", "India"],
  },
  {
    id: "CTR-002",
    title: "Employee Confidentiality Agreement — V. Rajan",
    type: "employment",
    status: "signed",
    counterparty: "Vikram Rajan",
    startDate: "2024-09-01",
    owner: { name: "HR Legal", initials: "HR" },
    priority: "medium",
    tags: ["NDA", "Employee", "Onboarding"],
  },
  {
    id: "CTR-003",
    title: "SaaS Partnership — CloudBridge APAC",
    type: "partnership",
    status: "review",
    counterparty: "CloudBridge APAC Pte Ltd",
    value: 180000,
    startDate: "2026-03-20",
    endDate: "2026-12-31",
    owner: { name: "Business Dev", initials: "BD" },
    priority: "high",
    tags: ["Partnership", "Revenue Share", "APAC"],
  },
  {
    id: "CTR-004",
    title: "Vendor Agreement — Legal Process Outsourcing",
    type: "vendor",
    status: "signed",
    counterparty: "Legal Support Services Ltd",
    value: 45000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    renewalDate: "2026-10-01",
    owner: { name: "Procurement", initials: "PR" },
    priority: "medium",
    tags: ["Vendor", "Legal Services", "Annual"],
  },
  {
    id: "CTR-005",
    title: "Mutual NDA — FinanceFlow Solutions",
    type: "nda",
    status: "expired",
    counterparty: "FinanceFlow Solutions Pvt Ltd",
    startDate: "2025-03-01",
    endDate: "2026-03-01",
    owner: { name: "Legal Team", initials: "LT" },
    priority: "low",
    tags: ["NDA", "Expired", "Renewal Needed"],
  },
];

const TYPE_CONFIG = {
  nda: { color: "bg-purple-500/10 text-purple-600", label: "NDA" },
  service_agreement: { color: "bg-blue-500/10 text-blue-600", label: "Service Agreement" },
  employment: { color: "bg-green-500/10 text-green-600", label: "Employment" },
  vendor: { color: "bg-orange-500/10 text-orange-600", label: "Vendor" },
  partnership: { color: "bg-pink-500/10 text-pink-600", label: "Partnership" },
};

const STATUS_CONFIG = {
  draft: { color: "bg-muted text-muted-foreground", icon: FileText },
  review: { color: "bg-blue-500/10 text-blue-600", icon: Clock },
  approval_pending: { color: "bg-yellow-500/10 text-yellow-600", icon: AlertTriangle },
  signed: { color: "bg-green-500/10 text-green-600", icon: CheckCircle },
  expired: { color: "bg-red-500/10 text-red-600", icon: AlertTriangle },
  terminated: { color: "bg-muted text-muted-foreground", icon: AlertTriangle },
};

function formatCurrency(amount?: number): string {
  if (!amount) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

export function ContractManagementView() {
  const [contracts] = useState(STUB_CONTRACTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = contracts.filter((contract) => {
    if (statusFilter !== "all" && contract.status !== statusFilter) return false;
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        contract.title.toLowerCase().includes(searchLower) ||
        contract.counterparty.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const stats = {
    total: contracts.length,
    pending: contracts.filter((c) => c.status === "approval_pending").length,
    expiringSoon: contracts.filter(
      (c) =>
        c.renewalDate && new Date(c.renewalDate) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    ).length,
    totalValue: contracts.filter((c) => c.value).reduce((sum, c) => sum + (c.value || 0), 0),
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Contract Management
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track contract lifecycle, approvals, renewals, and compliance requirements.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-muted-foreground">Pending</span>
            </div>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4 text-red-600" />
              <span className="text-sm text-muted-foreground">Expiring Soon</span>
            </div>
            <div className="text-2xl font-bold">{stats.expiringSoon}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-muted-foreground">Total Value</span>
            </div>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search contracts or counterparties..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex gap-1 p-0.5 bg-secondary rounded-md">
          {["all", "approval_pending", "review", "signed", "expired"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded text-xs capitalize transition-all ${
                statusFilter === status
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {status === "all" ? "All" : status.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Contract List */}
      <div className="space-y-3">
        {filtered.map((contract) => {
          const typeConfig = TYPE_CONFIG[contract.type];
          const statusConfig = STATUS_CONFIG[contract.status];
          const StatusIcon = statusConfig.icon;

          return (
            <Card key={contract.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold">{contract.id}</span>
                      <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
                      <Badge className={statusConfig.color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {contract.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-medium mb-1">{contract.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      Counterparty: {contract.counterparty}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {contract.value && (
                      <div className="text-sm font-semibold">{formatCurrency(contract.value)}</div>
                    )}
                    <Button size="sm" variant="outline" className="mt-2">
                      View
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {contract.owner.name}
                  </span>
                  {contract.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(contract.startDate)} - {formatDate(contract.endDate)}
                    </span>
                  )}
                  {contract.renewalDate && (
                    <span className="flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Renewal: {formatDate(contract.renewalDate)}
                    </span>
                  )}
                </div>

                {contract.tags.length > 0 && (
                  <div className="flex gap-1 mt-3 flex-wrap">
                    {contract.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0.5">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm font-medium">No contracts found</p>
          <p className="text-xs mt-1">Try adjusting your search or filter settings</p>
        </div>
      )}
    </div>
  );
}
