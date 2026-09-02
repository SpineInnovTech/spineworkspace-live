"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Server,
  Monitor,
  Laptop,
  Smartphone,
  Search,
  Filter,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  HardDrive,
  Wifi,
  Activity,
} from "lucide-react";

export function SystemsView() {
  const [search, setSearch] = useState("");

  const fleets = [
    { type: "macOS Devices", count: 842, compliant: 810, vulnerable: 32 },
    { type: "Windows Devices", count: 315, compliant: 290, vulnerable: 25 },
    { type: "iOS/iPadOS", count: 450, compliant: 445, vulnerable: 5 },
    { type: "Linux Servers", count: 124, compliant: 124, vulnerable: 0 },
  ];

  const alerts = [
    {
      id: "SEC-902",
      severity: "critical",
      msg: "32 macOS devices missing urgent Safari patch (CVE-2024-XXXX)",
      affected: 32,
    },
    {
      id: "SEC-905",
      severity: "high",
      msg: "Windows Defender definition updates failing on subnets 10.0.4.x",
      affected: 15,
    },
    {
      id: "OPS-102",
      severity: "medium",
      msg: "MDM Sync latency degraded in AP-South region",
      affected: "Region",
    },
  ];

  const devices = [
    {
      id: "MAC-JDOE-01",
      user: "John Doe",
      model: 'MacBook Pro 16" M3 Max',
      os: "macOS 14.3.1",
      ip: "10.0.2.45",
      lastSeen: "2m ago",
      status: "compliant",
    },
    {
      id: "MAC-SJAN-02",
      user: "Sarah Jenkins",
      model: 'MacBook Air 15" M2',
      os: "macOS 13.6.4",
      ip: "192.168.1.102",
      lastSeen: "5h ago",
      status: "vulnerable",
    },
    {
      id: "WIN-MTA-01",
      user: "Mike Taylor",
      model: "ThinkPad X1 Carbon Gen 11",
      os: "Windows 11 23H2",
      ip: "10.0.4.12",
      lastSeen: "1m ago",
      status: "compliant",
    },
    {
      id: "SRV-DB-PROD",
      user: "System",
      model: "AWS r6g.4xlarge",
      os: "Ubuntu 22.04 LTS",
      ip: "10.100.1.5",
      lastSeen: "10s ago",
      status: "compliant",
    },
    {
      id: "MAC-AKUM-01",
      user: "Alex Kumar",
      model: 'MacBook Pro 14" M3 Pro',
      os: "macOS 14.2",
      ip: "10.0.2.88",
      lastSeen: "1d ago",
      status: "vulnerable",
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex-shrink-0 border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Enterprise Asset Fleet</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time MDM telemtry, compliance enforcement, and patch management.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" /> Force Sync Fleet
          </Button>
          <Button>
            <Server className="mr-2 h-4 w-4" /> Provision Asset
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {fleets.map((fleet, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="font-semibold text-sm mb-2">{fleet.type}</div>
                <div className="text-2xl font-bold">{fleet.count}</div>
                <div className="mt-2 flex items-center gap-4 text-xs">
                  <div className="flex items-center text-emerald-600">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> {fleet.compliant}
                  </div>
                  {fleet.vulnerable > 0 && (
                    <div className="flex items-center text-red-600">
                      <ShieldAlert className="h-3 w-3 mr-1" /> {fleet.vulnerable}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6 flex flex-col">
            <Card className="flex-1">
              <CardHeader className="border-b pb-4 flex flex-row items-center justify-between">
                <CardTitle className="text-base">Asset Telemetry Table</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search hostname, IP, user..."
                      className="w-[250px] pl-8 h-9"
                    />
                  </div>
                </div>
              </CardHeader>
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                      <th className="font-medium px-6 py-3">Hostname</th>
                      <th className="font-medium px-6 py-3">Hardware & OS</th>
                      <th className="font-medium px-6 py-3">Network</th>
                      <th className="font-medium px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr]:border-b [&_tr:last-child]:border-0">
                    {devices.map((dev) => (
                      <tr key={dev.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-mono font-semibold text-foreground">{dev.id}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{dev.user}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium">{dev.model}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{dev.os}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-mono text-xs">{dev.ip}</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                            <Activity className="h-3 w-3" /> {dev.lastSeen}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {dev.status === "compliant" ? (
                            <Badge
                              variant="outline"
                              className="bg-emerald-50 text-emerald-700 border-emerald-200"
                            >
                              Compliant
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-red-50 text-red-700 border-red-200"
                            >
                              Vulnerable
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-red-200 bg-red-50/30">
              <CardHeader className="pb-3 border-b border-red-100">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-red-800">
                  <ShieldAlert className="h-4 w-4" />
                  Active Security Advisories
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 p-0">
                <div className="divide-y divide-red-100">
                  {alerts.map((a) => (
                    <div key={a.id} className="p-4 text-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-bold text-red-800">{a.id}</span>
                        <Badge variant="destructive" className="h-5 text-[10px] uppercase">
                          {a.severity}
                        </Badge>
                      </div>
                      <p className="text-red-900 leading-snug">{a.msg}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3 h-8 text-xs border-red-200 hover:bg-red-100 text-red-800"
                      >
                        Push Remediation
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
