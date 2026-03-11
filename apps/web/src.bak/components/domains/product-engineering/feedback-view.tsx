/**
 * Product & Engineering Feedback View
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ThumbsUp, AlertCircle, Star } from "lucide-react";

export default function FeedbackView() {
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">User Feedback</h1>
        <p className="text-slate-400">Collect and analyze user feedback</p>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              "Amazing dashboard!"
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-slate-400">The new dashboard design is intuitive and powerful.</p>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">- Product Manager</span>
                <Badge className="text-yellow-400">5 Stars</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              "Need more export options"
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-slate-400">Would love to see CSV export for reports.</p>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">- Data Analyst</span>
                <Badge className="text-orange-400">Feature Request</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
