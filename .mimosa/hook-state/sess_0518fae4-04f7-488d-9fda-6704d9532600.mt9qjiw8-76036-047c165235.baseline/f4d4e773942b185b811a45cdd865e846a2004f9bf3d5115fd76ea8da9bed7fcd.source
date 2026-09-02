"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  MoreHorizontal,
  Download,
  UserPlus,
  Mail,
  Phone,
  Calendar,
} from "lucide-react";

const leadsData = [
  {
    id: "LD-9021",
    name: "Sarah Jenkins",
    company: "Acme Corp",
    title: "VP of Engineering",
    email: "sarah.j@acmecorp.com",
    score: 94,
    status: "MQL",
    source: "Webinar - Q3 Cloud",
    lastTouch: "2h ago",
    owner: "Alex K.",
  },
  {
    id: "LD-9022",
    name: "Michael Chang",
    company: "TechFlow",
    title: "Director of IT",
    email: "mchang@techflow.io",
    score: 88,
    status: "SQL",
    source: "Organic Search",
    lastTouch: "1d ago",
    owner: "Jessica R.",
  },
  {
    id: "LD-9023",
    name: "Priya Patel",
    company: "GlobalRetail",
    title: "CMO",
    email: "priya@globalretail.com",
    score: 45,
    status: "Lead",
    source: "LinkedIn Ads",
    lastTouch: "3d ago",
    owner: "Unassigned",
  },
  {
    id: "LD-9024",
    name: "David Wilson",
    company: "FinServe",
    title: "Head of Operations",
    email: "dwilson@finserve.net",
    score: 98,
    status: "SAL",
    source: "Referral",
    lastTouch: "1h ago",
    owner: "Marcus T.",
  },
  {
    id: "LD-9025",
    name: "Elena Rodriguez",
    company: "HealthPlus",
    title: "CISO",
    email: "elena.r@healthplus.org",
    score: 72,
    status: "MQL",
    source: "Ebook Download",
    lastTouch: "5h ago",
    owner: "Alex K.",
  },
];

export function LeadsView() {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Lead Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Qualify, route, and analyze incoming leads.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
          <Button>
            <UserPlus className="mr-2 h-4 w-4" /> Add Lead
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground">Total Leads</div>
              <div className="text-3xl font-bold mt-2">14,230</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground">New This Week</div>
              <div className="text-3xl font-bold mt-2 text-emerald-600">+842</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground">MQLs</div>
              <div className="text-3xl font-bold mt-2 text-blue-600">3,105</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground">SQLs</div>
              <div className="text-3xl font-bold mt-2 text-purple-600">890</div>
            </CardContent>
          </Card>
        </div>

        <Card className="flex-1">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search leads by name, company..." className="pl-8" />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Lead</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Source</th>
                  <th className="px-6 py-3 font-medium">Last Touch</th>
                  <th className="px-6 py-3 font-medium">Owner</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="[&_tr]:border-b [&_tr:last-child]:border-0">
                {leadsData.map((lead) => (
                  <tr key={lead.id} className="hover:bg-muted/50 transition-colors group">
                    <td className="px-6 py-3">
                      <div className="font-medium text-foreground">{lead.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {lead.title} at {lead.company}
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div
                        className={`font-bold ${lead.score >= 90 ? "text-emerald-600" : lead.score >= 70 ? "text-blue-600" : "text-amber-600"}`}
                      >
                        {lead.score}
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <Badge
                        variant="outline"
                        className={
                          lead.status === "SAL"
                            ? "bg-purple-100 text-purple-700 border-purple-200"
                            : lead.status === "SQL"
                              ? "bg-blue-100 text-blue-700 border-blue-200"
                              : lead.status === "MQL"
                                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                : "bg-gray-100 text-gray-700 border-gray-200"
                        }
                      >
                        {lead.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{lead.source}</td>
                    <td className="px-6 py-3 text-muted-foreground">{lead.lastTouch}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {lead.owner !== "Unassigned" ? (
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                            {lead.owner.charAt(0)}
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-dashed border flex items-center justify-center text-[10px] text-muted-foreground">
                            ?
                          </div>
                        )}
                        <span className="text-xs">{lead.owner}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Calendar className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
