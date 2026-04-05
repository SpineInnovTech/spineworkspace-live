/**
 * Product & Engineering Bugs View
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bug, AlertTriangle, CheckCircle, Clock } from "lucide-react";

export default function BugsView() {
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Bug Tracking</h1>
        <p className="text-slate-400">Monitor and resolve software issues</p>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Critical Bug - Login Timeout
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Users experiencing login failures</span>
              <Badge variant="destructive">Critical</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="w-5 h-5 text-orange-400" />
              UI Glitch - Dashboard Layout
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Minor visual issues on mobile</span>
              <Badge className="text-orange-400">High</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
