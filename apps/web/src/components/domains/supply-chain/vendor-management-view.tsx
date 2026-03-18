/**
 * Supply Chain — Vendor Management View
 * Real module for CTX_SUPPLY_CHAIN. Vendor relationships, procurement, and supplier performance.
 */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Package,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Calendar,
  Search,
} from "lucide-react";

interface Vendor {
  id: string;
  name: string;
  category: "software" | "hardware" | "services" | "logistics" | "materials";
  status: "active" | "onboarding" | "suspended" | "terminated";
  tier: "strategic" | "preferred" | "approved" | "conditional";
  contactPerson: string;
  email: string;
  phone?: string;
  location: string;
  contractValue: number;
  contractStart: string;
  contractEnd: string;
  performanceScore: number;
  lastOrder?: string;
  riskLevel: "low" | "medium" | "high";
  tags: string[];
}

// Stub data — replace with Spine sc.vendor when connector wired
const STUB_VENDORS: Vendor[] = [
  {
    id: "VND-001",
    name: "TechServe Solutions",
    category: "software",
    status: "active",
    tier: "strategic",
    contactPerson: "Ravi Kumar",
    email: "ravi.kumar@techserve.in",
    phone: "+91 98765 43210",
    location: "Bengaluru, India",
    contractValue: 125000,
    contractStart: "2024-01-01",
    contractEnd: "2026-12-31",
    performanceScore: 94,
    lastOrder: "2026-03-10",
    riskLevel: "low",
    tags: ["Cloud Infrastructure", "Support", "24x7"],
  },
  {
    id: "VND-002",
    name: "GlobalLogistics Partners",
    category: "logistics",
    status: "active",
    tier: "preferred",
    contactPerson: "Sarah Wilson",
    email: "sarah.wilson@globallogistics.com",
    location: "Singapore",
    contractValue: 75000,
    contractStart: "2023-06-15",
    contractEnd: "2026-06-14",
    performanceScore: 87,
    lastOrder: "2026-03-12",
    riskLevel: "medium",
    tags: ["Shipping", "APAC", "Express Delivery"],
  },
  {
    id: "VND-003",
    name: "SecureData Systems",
    category: "services",
    status: "onboarding",
    tier: "approved",
    contactPerson: "James Lee",
    email: "james.lee@securedata.sg",
    location: "Singapore",
    contractValue: 45000,
    contractStart: "2026-03-01",
    contractEnd: "2027-02-28",
    performanceScore: 0,
    riskLevel: "medium",
    tags: ["Security", "Data Protection", "Compliance"],
  },
  {
    id: "VND-004",
    name: "Office Supplies Co",
    category: "materials",
    status: "active",
    tier: "approved",
    contactPerson: "Priya Mehta",
    email: "priya.mehta@officesupplies.in",
    location: "Mumbai, India",
    contractValue: 12000,
    contractStart: "2025-04-01",
    contractEnd: "2026-03-31",
    performanceScore: 76,
    lastOrder: "2026-02-28",
    riskLevel: "high",
    tags: ["Office Supplies", "Stationery", "Local"],
  },
];

const STATUS_CONFIG = {
  active: { color: "bg-green-500/10 text-green-600", label: "Active" },
  onboarding: { color: "bg-blue-500/10 text-blue-600", label: "Onboarding" },
  suspended: { color: "bg-yellow-500/10 text-yellow-600", label: "Suspended" },
  terminated: { color: "bg-red-500/10 text-red-600", label: "Terminated" },
};

const TIER_CONFIG = {
  strategic: { color: "bg-purple-500/10 text-purple-600", label: "Strategic" },
  preferred: { color: "bg-blue-500/10 text-blue-600", label: "Preferred" },
  approved: { color: "bg-green-500/10 text-green-600", label: "Approved" },
  conditional: { color: "bg-yellow-500/10 text-yellow-600", label: "Conditional" },
};

const RISK_CONFIG = {
  low: { color: "text-green-600", bg: "bg-green-500/10" },
  medium: { color: "text-yellow-600", bg: "bg-yellow-500/10" },
  high: { color: "text-red-600", bg: "bg-red-500/10" },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso: string): string {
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

export function VendorManagementView() {
  const [vendors] = useState(STUB_VENDORS);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const categories = ["all", ...Array.from(new Set(vendors.map((v) => v.category)))];

  const filtered = vendors.filter((vendor) => {
    if (categoryFilter !== "all" && vendor.category !== categoryFilter) return false;
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        vendor.name.toLowerCase().includes(searchLower) ||
        vendor.contactPerson.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const stats = {
    total: vendors.length,
    active: vendors.filter((v) => v.status === "active").length,
    totalValue: vendors.reduce((sum, v) => sum + v.contractValue, 0),
    avgPerformance: Math.round(
      vendors
        .filter((v) => v.performanceScore > 0)
        .reduce((sum, v) => sum + v.performanceScore, 0) /
        vendors.filter((v) => v.performanceScore > 0).length || 0
    ),
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            Vendor Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Supplier relationships, contract management, and performance tracking.
          </p>
        </div>
        <Button size="sm">Add Vendor</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">Total Vendors</span>
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Active</span>
            </div>
            <div className="text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Total Value</span>
            </div>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-muted-foreground">Avg Performance</span>
            </div>
            <div className="text-2xl font-bold">{stats.avgPerformance}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search vendors or contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
          aria-label="Filter by category"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category === "all"
                ? "All Categories"
                : category.charAt(0).toUpperCase() + category.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Vendor List */}
      <div className="space-y-3">
        {filtered.map((vendor) => {
          const statusConfig = STATUS_CONFIG[vendor.status];
          const tierConfig = TIER_CONFIG[vendor.tier];
          const riskConfig = RISK_CONFIG[vendor.riskLevel];

          return (
            <Card key={vendor.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold">{vendor.id}</span>
                      <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                      <Badge className={tierConfig.color}>{tierConfig.label}</Badge>
                      <Badge className={riskConfig.color + " " + riskConfig.bg}>
                        {vendor.riskLevel.toUpperCase()}
                      </Badge>
                    </div>
                    <h3 className="font-medium text-sm mb-1">{vendor.name}</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-muted-foreground">
                      <div>
                        <span className="font-medium">Contact:</span> {vendor.contactPerson}
                      </div>
                      <div>
                        <span className="font-medium">Value:</span>{" "}
                        {formatCurrency(vendor.contractValue)}
                      </div>
                      <div>
                        <span className="font-medium">Performance:</span> {vendor.performanceScore}%
                      </div>
                      <div>
                        <span className="font-medium">Contract:</span>{" "}
                        {formatDate(vendor.contractEnd)}
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    Manage
                  </Button>
                </div>

                {vendor.tags.length > 0 && (
                  <div className="flex gap-1 mt-3 flex-wrap">
                    {vendor.tags.map((tag) => (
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
    </div>
  );
}
