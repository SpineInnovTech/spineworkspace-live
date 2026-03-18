/**
 * Product & Engineering Sprints View
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Users, Calendar, CheckCircle } from "lucide-react";

export default function SprintsView() {
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Sprint Management</h1>
        <p className="text-slate-400">Agile development sprint tracking</p>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-green-400" />
              Sprint 24 - Q1 Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Progress</span>
                <span className="text-white">67%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="h-full bg-green-400 rounded-full" style={{ width: "67%" }}></div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400">Due in 3 days</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              Sprint 25 - Infrastructure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Starting next week</span>
              <Badge variant="secondary">Planned</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
