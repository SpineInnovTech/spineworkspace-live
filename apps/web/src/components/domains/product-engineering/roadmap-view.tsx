/**
 * Product & Engineering Roadmap View
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Target, Users, Clock } from "lucide-react";

export default function RoadmapView() {
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Product Roadmap</h1>
        <p className="text-slate-400">Strategic product planning and feature timeline</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Q1 2024 - Foundation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-green-400" />
                <span className="text-white">Core Infrastructure</span>
                <Badge>Completed</Badge>
              </div>
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-blue-400" />
                <span className="text-white">User Authentication</span>
                <Badge>In Progress</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Q2 2024 - Enhancement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-purple-400" />
                <span className="text-white">Advanced Analytics</span>
                <Badge variant="secondary">Planned</Badge>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-orange-400" />
                <span className="text-white">Team Collaboration</span>
                <Badge variant="secondary">Planned</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
