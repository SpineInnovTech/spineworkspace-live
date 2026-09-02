"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, AlertCircle } from "lucide-react";

export interface ExecutionStatusCardProps {
  executions?: Array<{
    id: string;
    title: string;
    status: "running" | "completed" | "failed";
    timestamp?: string;
  }>;
  className?: string;
}

export function ExecutionStatusCard({ executions = [], className }: ExecutionStatusCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Execution Status</CardTitle>
          <Badge variant="outline">{executions.length}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {executions.length === 0 ? (
          <p className="text-xs text-muted-foreground">No recent executions.</p>
        ) : (
          <div className="space-y-2">
            {executions.map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between text-xs py-1 border-b last:border-0"
              >
                <span>{ex.title}</span>
                <Badge variant={ex.status === "completed" ? "default" : "secondary"}>
                  {ex.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
