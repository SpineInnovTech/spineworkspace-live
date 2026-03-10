import { useState } from "react";
import { Search, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";

const keywords = [
  { keyword: "integration management platform", position: 4, change: 2, volume: 1200 },
  { keyword: "APAC RevOps tools", position: 2, change: 1, volume: 890 },
  { keyword: "customer health scoring", position: 6, change: -1, volume: 720 },
];

export function SeoView() {
  const [tab, setTab] = useState<"overview" | "keywords">("overview");

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h2>SEO Center</h2>
        <p className="text-sm text-muted-foreground mt-1">Site-wide health scoring and keyword tracking</p>
      </div>

      <div className="flex gap-1 border-b border-border">
        <button onClick={() => setTab("overview")} className={`px-4 py-2 text-sm border-b-2 ${tab === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>Overview</button>
        <button onClick={() => setTab("keywords")} className={`px-4 py-2 text-sm border-b-2 ${tab === "keywords" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>Keywords</button>
      </div>

      {tab === "overview" && (
        <div className="space-y-3">
          <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Site SEO Score</div>
              <div className="text-2xl font-semibold">88/100</div>
            </div>
            <CheckCircle className="w-6 h-6 text-emerald-500" />
          </div>
          <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Technical Issues</div>
              <div className="text-2xl font-semibold">6</div>
            </div>
            <AlertTriangle className="w-6 h-6 text-amber-500" />
          </div>
        </div>
      )}

      {tab === "keywords" && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left py-2.5 px-4 text-xs text-muted-foreground">Keyword</th>
                <th className="text-center py-2.5 px-4 text-xs text-muted-foreground">Position</th>
                <th className="text-center py-2.5 px-4 text-xs text-muted-foreground">Change</th>
                <th className="text-right py-2.5 px-4 text-xs text-muted-foreground">Volume</th>
              </tr>
            </thead>
            <tbody>
              {keywords.map((kw) => (
                <tr key={kw.keyword} className="border-b border-border/50">
                  <td className="py-3 px-4">{kw.keyword}</td>
                  <td className="py-3 px-4 text-center">#{kw.position}</td>
                  <td className="py-3 px-4 text-center">
                    {kw.change > 0 ? <span className="text-emerald-500 inline-flex items-center gap-1"><TrendingUp className="w-3 h-3" />+{kw.change}</span> : <span className="text-red-500 inline-flex items-center gap-1"><TrendingDown className="w-3 h-3" />{kw.change}</span>}
                  </td>
                  <td className="py-3 px-4 text-right text-muted-foreground">{kw.volume.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
