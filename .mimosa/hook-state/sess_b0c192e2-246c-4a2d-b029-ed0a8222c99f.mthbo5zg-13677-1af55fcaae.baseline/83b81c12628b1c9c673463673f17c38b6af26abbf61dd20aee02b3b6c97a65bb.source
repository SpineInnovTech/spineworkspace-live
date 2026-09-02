"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Search,
  Mail,
  Send,
  Eye,
  MousePointer,
  AlertCircle,
  ArrowUpRight,
  TrendingUp,
  BarChart3,
  Clock,
  Users,
  Target,
} from "lucide-react";

const emailMetrics = [
  { label: "Total Sent", value: "1.2M", trend: "+12%", trendUp: true },
  { label: "Avg Open Rate", value: "28.4%", trend: "+2.1%", trendUp: true },
  { label: "Avg Click Rate", value: "3.2%", trend: "-0.4%", trendUp: false },
  { label: "Bounce Rate", value: "0.8%", trend: "-0.1%", trendUp: true },
];

const recentBroadcasts = [
  {
    id: "EM-1",
    name: "Q3 Product Update",
    type: "Newsletter",
    sent: 45000,
    opens: 14200,
    clicks: 3100,
    bounces: 120,
    status: "completed",
    date: "Oct 12",
  },
  {
    id: "EM-2",
    name: "Black Friday Promo - Early Access",
    type: "Promotional",
    sent: 120000,
    opens: 32000,
    clicks: 8400,
    bounces: 450,
    status: "completed",
    date: "Oct 10",
  },
  {
    id: "EM-3",
    name: "Welcome Sequence - Step 1",
    type: "Automated",
    sent: 8400,
    opens: 4100,
    clicks: 1200,
    bounces: 20,
    status: "active",
    date: "Ongoing",
  },
  {
    id: "EM-4",
    name: "Webinar Invitation: AI in 2026",
    type: "Event",
    sent: 32000,
    opens: 11000,
    clicks: 1800,
    bounces: 95,
    status: "completed",
    date: "Oct 08",
  },
  {
    id: "EM-5",
    name: "Nurture: Lead Reactivation",
    type: "Automated",
    sent: 15000,
    opens: 2800,
    clicks: 450,
    bounces: 310,
    status: "active",
    date: "Ongoing",
  },
];

export function MarketingEmailView() {
  const { data: proj } = useHydrateProjection("marketing");
  const [search, setSearch] = useState("");

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Email Studio</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage broadcasts, sequences, and email deliverability.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <BarChart3 className="mr-2 h-4 w-4" /> Reports
          </Button>
          <Button>
            <Mail className="mr-2 h-4 w-4" /> New Broadcast
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {emailMetrics.map((m, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground">{m.label}</div>
                <div className="mt-2 flex items-baseline gap-2">
                  <div className="text-3xl font-bold tracking-tight">{m.value}</div>
                  <span
                    className={`text-sm font-medium ${m.trendUp ? "text-emerald-500" : "text-red-500"}`}
                  >
                    {m.trend}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle>Recent Campaigns & Sequences</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search emails..." className="pl-8" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentBroadcasts.map((email) => {
                    const openRate = ((email.opens / email.sent) * 100).toFixed(1);
                    const clickRate = ((email.clicks / email.opens) * 100).toFixed(1);

                    return (
                      <div
                        key={email.id}
                        className="p-4 border rounded-xl hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <div className="font-semibold text-base">{email.name}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="font-normal">
                                {email.type}
                              </Badge>
                              <span>•</span>
                              <Clock className="h-3 w-3" /> {email.date}
                            </div>
                          </div>
                          <Badge variant={email.status === "active" ? "default" : "secondary"}>
                            {email.status.toUpperCase()}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-4 gap-4 mt-4 text-sm">
                          <div>
                            <div className="text-muted-foreground mb-1 flex items-center gap-1">
                              <Send className="h-3 w-3" /> Sent
                            </div>
                            <div className="font-semibold">{email.sent.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground mb-1 flex items-center gap-1">
                              <Eye className="h-3 w-3" /> Opens
                            </div>
                            <div className="font-semibold">
                              {email.opens.toLocaleString()}{" "}
                              <span className="text-xs text-muted-foreground font-normal">
                                ({openRate}%)
                              </span>
                            </div>
                            <Progress value={Number(openRate)} className="h-1.5 mt-1" />
                          </div>
                          <div>
                            <div className="text-muted-foreground mb-1 flex items-center gap-1">
                              <MousePointer className="h-3 w-3" /> Clicks
                            </div>
                            <div className="font-semibold">
                              {email.clicks.toLocaleString()}{" "}
                              <span className="text-xs text-muted-foreground font-normal">
                                ({clickRate}%)
                              </span>
                            </div>
                            <Progress value={Number(clickRate)} className="h-1.5 mt-1" />
                          </div>
                          <div>
                            <div className="text-muted-foreground mb-1 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3 text-red-500" /> Bounces
                            </div>
                            <div className="font-semibold text-red-600">
                              {email.bounces.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Deliverability Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Domain Reputation</span>
                    <span className="font-medium text-emerald-500">Excellent (98/100)</span>
                  </div>
                  <Progress value={98} className="h-2 [&>div]:bg-emerald-500" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Spam Complaint Rate</span>
                    <span className="font-medium text-emerald-500">0.02%</span>
                  </div>
                  <Progress value={2} className="h-2 [&>div]:bg-emerald-500" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Authentication (DMARC)</span>
                    <span className="font-medium">Pass</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Sequences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">New User Onboarding</div>
                        <div className="text-xs text-muted-foreground">5 emails • 14 days</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">42%</div>
                      <div className="text-xs text-muted-foreground">Conv. Rate</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <Target className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">Trial Expiration</div>
                        <div className="text-xs text-muted-foreground">3 emails • 3 days</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">18%</div>
                      <div className="text-xs text-muted-foreground">Conv. Rate</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
