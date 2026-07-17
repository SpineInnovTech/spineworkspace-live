"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plug,
  Check,
  AlertCircle,
  RefreshCw,
  Search,
  Settings,
  Clock,
  X,
  ChevronRight,
  Database,
  Layers,
  Activity,
  Shield,
  Loader2,
  Plus,
  AlertTriangle,
  Users,
  Briefcase,
  ArrowRight,
  Brain,
  Zap,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface IntegrationConnection {
  id: string;
  name: string;
  platform: string;
  category:
    | "AI"
    | "Development"
    | "CRM"
    | "Communication"
    | "Productivity"
    | "Operations"
    | "Finance"
    | "Marketing"
    | "Support";
  status: "connected" | "needs_auth" | "unavailable";
  health: number;
  lastSync?: string;
  capabilities: string[];
  requiredAction?: string;
}

export interface Capability {
  id: string;
  name: string;
  description: string;
  category:
    | "AI"
    | "Development"
    | "CRM"
    | "Communication"
    | "Productivity"
    | "Operations"
    | "Finance"
    | "Marketing"
    | "Support";
  status: "available" | "beta" | "planning" | "deprecated";
  capabilities: string[];
  requiredConnections: string[];
  requiresSetup?: boolean;
  setupInstructions?: string;
}

const INTEGRATION_STATUS_CONFIG = {
  connected: {
    label: "Connected",
    color: "bg-iw-forest-bright",
    textColor: "text-iw-forest",
    bgColor: "bg-iw-forest/10",
  },
  needs_auth: {
    label: "Needs Auth",
    color: "bg-iw-gold",
    textColor: "text-iw-gold",
    bgColor: "bg-iw-gold/10",
  },
  unavailable: {
    label: "Unavailable",
    color: "bg-red-500",
    textColor: "text-red-700",
    bgColor: "bg-red-50",
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  AI: "bg-purple-500/10 text-purple-600",
  Development: "bg-blue-500/10 text-blue-600",
  CRM: "bg-green-500/10 text-green-600",
  Communication: "bg-pink-500/10 text-pink-600",
  Productivity: "bg-orange-500/10 text-orange-600",
  Operations: "bg-red-500/10 text-red-600",
  Finance: "bg-emerald-500/10 text-emerald-600",
  Marketing: "bg-yellow-500/10 text-yellow-600",
  Support: "bg-cyan-500/10 text-cyan-600",
};

function getIntegrationColor(category: string): string {
  const colorClass =
    CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || "bg-slate-500/10 text-slate-600";
  return colorClass;
}

export function IntegrationsHub() {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"connections" | "capabilities">("connections");
  const [filter, setFilter] = useState<"all" | "connected" | "needs_auth" | "unavailable">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [connections, setConnections] = useState<IntegrationConnection[]>([]);
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      if (view === "connections") {
        const response = await fetch("/api/integrations/connections");
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setConnections(data.connections || []);
      } else {
        const response = await fetch("/api/integrations/capabilities");
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCapabilities(data.capabilities || []);
      }
    } catch (err: any) {
      console.error("[IntegrationsHub] Failed to fetch data:", err);
      setError(err.message || "Failed to load integrations");
    } finally {
      setLoading(false);
    }
  }, [view]);

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [view, fetchData]);

  const handleTabChange = (newView: "connections" | "capabilities") => {
    setView(newView);
  };

  const filteredConnections = connections.filter((i: IntegrationConnection) => {
    const matchSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase()) ||
      (i.platform || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || i.status === filter;
    const matchCategory = categoryFilter === "all" || i.category === categoryFilter;
    return matchSearch && matchFilter && matchCategory;
  });

  const filteredCapabilities = capabilities.filter((i: Capability) => {
    const matchSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase()) ||
      i.capabilities.some((cap: string) => cap.toLowerCase().includes(search.toLowerCase()));
    const matchCategory = categoryFilter === "all" || i.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const categories = useMemo(() => {
    return Array.from(
      new Set([...connections, ...capabilities].map((i) => i.category || "other").filter(Boolean))
    ).sort();
  }, [connections, capabilities]);

  const connectedConnections = useMemo(() => {
    return connections.filter((c: IntegrationConnection) => c.status === "connected");
  }, [connections]);

  const needsAuthConnections = useMemo(() => {
    return connections.filter((c: IntegrationConnection) => c.status === "needs_auth");
  }, [connections]);

  const unavailableConnections = useMemo(() => {
    return connections.filter((c: IntegrationConnection) => c.status === "unavailable");
  }, [connections]);

  const totalHealthScore = useMemo(() => {
    if (connections.length === 0) return 0;
    return Math.round(connections.reduce((sum, conn) => sum + conn.health, 0) / connections.length);
  }, [connections]);

  const totalAvailableCapabilities = useMemo(() => {
    return capabilities.filter((cap) => cap.status === "available").length;
  }, [capabilities]);

  const categorizedConnections = useMemo(() => {
    return connections.reduce(
      (acc, conn) => {
        if (!acc[conn.status]) {
          acc[conn.status] = [];
        }
        if (!acc[conn.category]) {
          acc[conn.category] = [];
        }
        acc[conn.status].push(conn);
        acc[conn.category].push(conn);
        return acc;
      },
      {} as Record<string, IntegrationConnection[]>
    );
  }, [connections]);

  const handleConnect = async (entry: any) => {
    setConnectingId(entry.id);
    try {
      if (entry.status === "unavailable") {
        setError(`${entry.name} requires setup on a local system.`);
      } else {
        setError(`${entry.name} requires ${entry.requiredAction || "authorization"}.`);
      }
    } catch (err: any) {
      console.error("[IntegrationsHub] Action failed:", err);
      setError(`Failed to process ${entry.name}: ${err.message || "Unknown error"}`);
    } finally {
      setConnectingId(null);
    }
  };

  const formatLastSync = (lastSync: string | null): string => {
    if (!lastSync) return "Never";
    const diff = Date.now() - new Date(lastSync).getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(lastSync).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading integrations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3 max-w-sm text-center">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-sm font-medium">Failed to load integrations</p>
          <p className="text-xs text-muted-foreground">{error}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              fetchData();
            }}
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  const connectedCount = connectedConnections.length;
  const needsAuthCount = needsAuthConnections.length;
  const unavailableCount = unavailableConnections.length;

  return (
    <ScrollArea className="h-full">
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations & Capabilities</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your integrated ecosystem of tools and capabilities. See what's connected, what's
            available, and what you can do.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card
            className={`border-none shadow-sm cursor-pointer hover:shadow-md transition-all ${view === "connections" ? "ring-2 ring-green-500" : ""}`}
            onClick={() => handleTabChange("connections")}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Plug className="w-5 h-5 text-[#2d5a3d]" />
                  <h3 className="text-base font-semibold">Connected Tools</h3>
                </div>
                <Badge variant="outline" className="text-xs">
                  {connectedCount} active
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Tools and services that are currently connected and syncing data.
              </p>
              <div className="space-y-2">
                {needsAuthConnections.slice(0, 2).map((conn) => (
                  <div key={conn.id} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-iw-gold" />
                    <span className="text-[11px] truncate">{conn.name}</span>
                    <AlertTriangle className="w-3 h-3 text-iw-gold ml-auto" />
                  </div>
                ))}
                {needsAuthConnections.length > 2 && (
                  <div className="text-[11px] text-muted-foreground">
                    +{needsAuthConnections.length - 2} more need authorization
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabChange("connections");
                }}
              >
                View Connections <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </CardContent>
          </Card>

          <Card
            className={`border-none shadow-sm cursor-pointer hover:shadow-md transition-all ${view === "capabilities" ? "ring-2 ring-green-500" : ""}`}
            onClick={() => handleTabChange("capabilities")}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#c79f4a]" />
                  <h3 className="text-base font-semibold">Available Capabilities</h3>
                </div>
                <Badge variant="outline" className="text-xs">
                  {totalAvailableCapabilities} total
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                What you can do with your integrated ecosystem. Actions and automations you can
                execute.
              </p>
              <div className="space-y-2">
                {capabilities
                  .filter((c) => c.status === "available")
                  .slice(0, 2)
                  .map((cap) => (
                    <div key={cap.id} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-iw-forest-bright mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium truncate">{cap.name}</div>
                        <div className="text-[10px] text-muted-foreground truncate">
                          {cap.description}
                        </div>
                      </div>
                    </div>
                  ))}
                {totalAvailableCapabilities > 2 && (
                  <div className="text-[11px] text-muted-foreground">
                    +{totalAvailableCapabilities - 2} more capabilities available
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabChange("capabilities");
                }}
              >
                Browse Capabilities <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2d5a3d]/10 flex items-center justify-center">
                <Plug className="w-5 h-5 text-[#2d5a3d]" />
              </div>
              <div>
                <div className="text-2xl font-bold">{connectedCount}</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Connected
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-iw-gold/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-iw-gold" />
              </div>
              <div>
                <div className="text-2xl font-bold">{needsAuthCount}</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Needs Auth
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{unavailableCount}</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Unavailable
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#c79f4a]/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-[#c79f4a]" />
              </div>
              <div>
                <div className="text-2xl font-bold">96%</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Health Score
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search connections or capabilities..."
              className="pl-8 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setView("connections")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${view === "connections" ? "bg-[#2d5a3d] text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
            >
              Connections
            </button>
            <button
              onClick={() => setView("capabilities")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${view === "capabilities" ? "bg-[#2d5a3d] text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
            >
              Capabilities
            </button>
          </div>
          {categories.length > 1 && (
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setCategoryFilter("all")}
                className={`px-2.5 py-1 text-xs rounded-lg transition-all ${categoryFilter === "all" ? "bg-[#2d5a3d] text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
              >
                All categories
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategoryFilter(c)}
                  className={`px-2.5 py-1 text-xs rounded-lg capitalize transition-all ${categoryFilter === c ? "bg-[#2d5a3d] text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-3">
          <Briefcase className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Integration Health by Category</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((category) => {
            const connected = connectedConnections.filter((c) => c.category === category).length;
            const total = connections.filter((c) => c.category === category).length;
            return (
              <Card key={category} className="border shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium capitalize">{category}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {connected}/{total}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-[#2d5a3d] transition-all"
                        style={{ width: `${total > 0 ? (connected / total) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold">
                      {total > 0 ? Math.round((connected / total) * 100) : 0}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {view === "connections" ? (
          filteredConnections.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No connections match your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredConnections.map((conn: IntegrationConnection) => {
                const statusCfg =
                  INTEGRATION_STATUS_CONFIG[
                    conn.status as keyof typeof INTEGRATION_STATUS_CONFIG
                  ] || INTEGRATION_STATUS_CONFIG.unavailable;
                const colorClass = getIntegrationColor(conn.category);
                return (
                  <motion.div
                    key={conn.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card
                      className={`border shadow-sm hover:shadow-md transition-all cursor-pointer group ${conn.status === "needs_auth" ? "border-iw-gold/30" : ""}`}
                      onClick={() => setSelectedIntegration(conn)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center text-white text-lg`}
                            >
                              {conn.name.charAt(0)}
                            </div>
                            <div>
                              <h3 className="font-semibold text-sm">{conn.name}</h3>
                              <span className="text-[10px] text-muted-foreground uppercase font-bold">
                                {conn.category}
                              </span>
                            </div>
                          </div>
                          <div
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusCfg.bgColor} ${statusCfg.textColor}`}
                          >
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${statusCfg.color} ${conn.status === "needs_auth" ? "animate-pulse" : ""}`}
                            />
                            {statusCfg.label}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                          {conn.name} • {conn.platform} • Health: {conn.health}%
                        </p>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-muted-foreground">Health</span>
                          <span className="font-bold text-foreground flex items-center gap-1">
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${conn.health >= 90 ? "bg-[#2d5a3d]" : conn.health >= 70 ? "bg-iw-gold" : "bg-iw-red"}`}
                            />
                            {conn.health}%
                          </span>
                        </div>
                        {conn.lastSync && (
                          <div className="flex items-center justify-between text-[10px] mt-1">
                            <span className="text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatLastSync(conn.lastSync)}
                            </span>
                          </div>
                        )}
                        {conn.requiredAction && (
                          <div className="mt-2 p-2 bg-iw-gold/10 rounded-lg border border-iw-gold/20">
                            <div className="text-[9px] text-iw-gold font-medium">
                              ⚠️ {conn.requiredAction}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : filteredCapabilities.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No capabilities match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCapabilities.map((cap: Capability) => {
              return (
                <motion.div
                  key={cap.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card
                    className={`border shadow-sm hover:shadow-md transition-all cursor-pointer group ${cap.requiresSetup ? "border-dashed border-[#c79f4a]" : ""}`}
                    onClick={() => setSelectedIntegration(cap)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl ${getIntegrationColor(cap.category)} flex items-center justify-center text-white text-lg`}
                          >
                            {cap.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm">{cap.name}</h3>
                            <span className="text-[10px] text-muted-foreground uppercase font-bold">
                              {cap.category}
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[9px] ${cap.status === "available" ? "bg-[#2d5a3d]/10 text-[#2d5a3d]" : cap.status === "beta" ? "bg-iw-gold/10 text-iw-gold" : "bg-gray-100 text-gray-600"}`}
                        >
                          {cap.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                        {cap.description}
                      </p>
                      <div className="space-y-1 mb-2">
                        {cap.capabilities.map((capability: string, index: number) => (
                          <div key={index} className="flex items-center gap-1 text-[10px]">
                            <Check className="w-3.5 h-3.5 text-iw-forest-bright" />
                            <span className="text-muted-foreground">{capability}</span>
                          </div>
                        ))}
                      </div>
                      {cap.requiresSetup && (
                        <div className="mt-2 p-1.5 bg-iw-gold/10 rounded-lg border border-iw-gold/20">
                          <div className="text-[9px] text-iw-gold font-medium">
                            ⚠️ Requires setup
                          </div>
                          <div className="text-[9px] text-muted-foreground">
                            {cap.setupInstructions || "Additional configuration required"}
                          </div>
                        </div>
                      )}
                      {cap.requiredConnections.length > 0 && !cap.requiresSetup && (
                        <div className="mt-2">
                          <div className="text-[9px] text-muted-foreground mb-1">
                            Requires connections:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {cap.requiredConnections.map((req: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-[9px]">
                                {req}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        <AnimatePresence>
          {selectedIntegration && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
              onClick={() => setSelectedIntegration(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-card rounded-2xl shadow-2xl border w-full max-w-lg mx-4 p-6 max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl ${getIntegrationColor(selectedIntegration.category || selectedIntegration.platform)} flex items-center justify-center text-white text-xl`}
                    >
                      {selectedIntegration.name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold">{selectedIntegration.name}</h2>
                      <span className="text-xs text-muted-foreground">
                        {selectedIntegration.category || selectedIntegration.platform}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedIntegration(null)}
                    className="p-1 rounded-md hover:bg-secondary"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {view === "connections" && selectedIntegration.platform && (
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        Health Score
                      </div>
                      <div className="text-lg font-bold flex items-center gap-2">
                        {selectedIntegration.health}%
                        <div
                          className={`w-2 h-2 rounded-full ${selectedIntegration.health >= 90 ? "bg-[#2d5a3d]" : selectedIntegration.health >= 70 ? "bg-iw-gold" : "bg-iw-red"}`}
                        />
                      </div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        Last Sync
                      </div>
                      <div className="text-lg font-bold">
                        {formatLastSync(selectedIntegration.lastSync)}
                      </div>
                    </div>
                  </div>
                )}

                {view === "capabilities" && selectedIntegration.capabilities && (
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        Category
                      </div>
                      <div className="text-lg font-bold capitalize">
                        {selectedIntegration.category}
                      </div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        Status
                      </div>
                      <div className="text-lg font-bold capitalize">
                        {selectedIntegration.status}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3 mb-4">
                  {view === "connections" && (
                    <>
                      {selectedIntegration.capabilities && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">
                            Connected Capabilities
                          </h4>
                          {selectedIntegration.capabilities.map((capability: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-sm py-0.5">
                              <Check className="w-3.5 h-3.5 text-iw-forest-bright" />
                              <span className="text-[11px]">{capability}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {selectedIntegration.requiredAction && (
                        <div className="p-3 bg-iw-gold/10 rounded-lg border border-iw-gold/20">
                          <h4 className="text-xs font-bold uppercase text-muted-foreground mb-1">
                            Required Action
                          </h4>
                          <p className="text-sm">{selectedIntegration.requiredAction}</p>
                        </div>
                      )}
                    </>
                  )}
                  {view === "capabilities" && (
                    <>
                      {selectedIntegration.capabilities && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">
                            Available Actions
                          </h4>
                          {selectedIntegration.capabilities.map((cap: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-sm py-0.5">
                              <Check className="w-3.5 h-3.5 text-iw-forest-bright" />
                              <span className="text-[11px]">{cap}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {selectedIntegration.requiredConnections && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">
                            Required Connections
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedIntegration.requiredConnections.map(
                              (req: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-[9px]">
                                  {req}
                                </Badge>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => fetchData()}>
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Refresh
                  </Button>
                  <Button
                    className="flex-1 bg-[#2d5a3d] hover:bg-[#2d5a3d]"
                    onClick={() => handleConnect(selectedIntegration)}
                  >
                    {connectingId === selectedIntegration.id ||
                    connectingId === selectedIntegration.name ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-1" />
                    )}
                    {connectingId === selectedIntegration.id ||
                    connectingId === selectedIntegration.name
                      ? "Processing..."
                      : `Connect ${selectedIntegration.name}`}
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ScrollArea>
  );
}
