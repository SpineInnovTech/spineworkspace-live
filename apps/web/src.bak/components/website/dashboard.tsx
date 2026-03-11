import { FileText, Eye, Search, Zap, Loader2, Database } from "lucide-react";
import { useSpineProjection } from "../spine/spine-client";
import { ReadinessBar } from "../spine/readiness-bar";

interface WebsiteProjection {
  summary?: {
    totalPages: number;
    monthlyVisitors: number;
    seoHealth: number;
    uptime: number;
  };
}

export function WebsiteDashboard() {
  const { data: projection, loading, error } = useSpineProjection<WebsiteProjection>("website");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Loading website projection...</span>
        </div>
      </div>
    );
  }

  if (error || !projection) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-2">
          <Database className="w-8 h-8 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Spine not ready for website data.</p>
        </div>
      </div>
    );
  }

  const summary = projection.summary || { totalPages: 0, monthlyVisitors: 0, seoHealth: 0, uptime: 0 };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <ReadinessBar department="website" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI title="Total Pages" value={`${summary.totalPages}`} icon={<FileText className="w-4 h-4" />} />
        <KPI title="Monthly Visitors" value={`${summary.monthlyVisitors}`} icon={<Eye className="w-4 h-4" />} />
        <KPI title="SEO Health" value={`${summary.seoHealth}/100`} icon={<Search className="w-4 h-4" />} />
        <KPI title="Uptime" value={`${summary.uptime}%`} icon={<Zap className="w-4 h-4" />} />
      </div>
    </div>
  );
}

function KPI({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">{title}</span>
        <div className="w-7 h-7 rounded-md flex items-center justify-center bg-primary/10 text-primary">{icon}</div>
      </div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}
