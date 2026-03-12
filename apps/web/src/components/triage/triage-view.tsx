/**
 * Triage View — Cloudflare AI triage results and consolidation.
 * Replaces the original Slack-bot-based message triage; classification runs on Workers AI.
 * See docs/TRIAGE_SERVICE.md.
 */

import { useState, useEffect } from "react";
import { knowledge } from "../../lib/api-client";
import type { TriageResult } from "../../lib/api-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Loader2, RefreshCw, ListFilter, AlertCircle } from "lucide-react";

export function TriageView() {
  const [status, setStatus] = useState<{
    total_sessions: number;
    total_consolidated_memories: number;
    recent_promotions_24h: number;
    triage_pipeline: string[];
  } | null>(null);
  const [results, setResults] = useState<TriageResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [runLoading, setRunLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusRes, resultsRes] = await Promise.all([
        knowledge.triage.status(),
        knowledge.triage.results({ limit: 30 }),
      ]);
      if (statusRes?.data) setStatus(statusRes.data as any);
      if (resultsRes?.data?.results) setResults(resultsRes.data.results);
    } catch (e: any) {
      setError(e?.message || "Failed to load triage data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRun = async (type: "hourly" | "daily" | "weekly") => {
    setRunLoading(true);
    setError(null);
    try {
      await knowledge.triage.run(type);
      await load();
    } catch (e: any) {
      setError(e?.message || "Failed to trigger triage run");
    } finally {
      setRunLoading(false);
    }
  };

  if (loading && !status) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[320px] gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">Loading triage…</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <ListFilter className="w-6 h-6" aria-hidden />
          Triage
        </h1>
        <p className="text-muted-foreground text-sm">
          AI-powered triage (Cloudflare Workers AI). Session and message classification for consolidation and HITL.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Pipeline status</CardTitle>
          <CardDescription>Session and memory counts; triage runs classify and feed consolidation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Sessions</p>
                <p className="font-medium">{status.total_sessions}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Consolidated memories</p>
                <p className="font-medium">{status.total_consolidated_memories}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Promoted (24h)</p>
                <p className="font-medium">{status.recent_promotions_24h}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pipeline</p>
                <p className="font-medium truncate" title={status.triage_pipeline?.join(" → ")}>
                  {status.triage_pipeline?.slice(0, 2).join(" → ")}…
                </p>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleRun("hourly")}
              disabled={runLoading}
              aria-label="Run hourly consolidation"
            >
              {runLoading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : <RefreshCw className="w-4 h-4" aria-hidden />}
              Run hourly
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleRun("daily")}
              disabled={runLoading}
              aria-label="Run daily consolidation"
            >
              Run daily
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleRun("weekly")}
              disabled={runLoading}
              aria-label="Run weekly consolidation"
            >
              Run weekly
            </Button>
            <Button size="sm" variant="ghost" onClick={load} disabled={loading} aria-label="Refresh triage data">
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recent triage results</CardTitle>
          <CardDescription>Classified by Cloudflare AI (session and message triage).</CardDescription>
        </CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No triage results yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table" aria-label="Triage results">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium">Platform</th>
                    <th className="text-left py-2 font-medium">Priority</th>
                    <th className="text-left py-2 font-medium">Category</th>
                    <th className="text-left py-2 font-medium">Sentiment</th>
                    <th className="text-left py-2 font-medium max-w-[200px] truncate">Content</th>
                    <th className="text-left py-2 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="py-2">{r.platform}</td>
                      <td className="py-2">
                        <Badge variant={r.priority === "urgent" || r.priority === "high" ? "destructive" : "secondary"}>
                          {r.priority}
                        </Badge>
                      </td>
                      <td className="py-2">{r.category}</td>
                      <td className="py-2">{r.sentiment ?? "—"}</td>
                      <td className="py-2 max-w-[200px] truncate" title={r.content}>
                        {r.content || "—"}
                      </td>
                      <td className="py-2 text-muted-foreground">{r.created_at ? new Date(r.created_at).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
