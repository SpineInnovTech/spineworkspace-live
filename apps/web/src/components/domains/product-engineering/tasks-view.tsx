/**
 * Product & Engineering Tasks View
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckSquare, Clock, User, AlertCircle } from "lucide-react";

export default function TasksView() {
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Development Tasks</h1>
        <p className="text-slate-400">Track development work items</p>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-blue-400" />
              Implement API Rate Limiting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Backend development</span>
              <Badge className="text-blue-400">In Progress</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              Fix Memory Leak in Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Performance optimization</span>
              <Badge className="text-orange-400">High Priority</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
