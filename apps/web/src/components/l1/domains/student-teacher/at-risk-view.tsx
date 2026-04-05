/**
 * Student / Teacher — At-risk students
 * First domain-specific Work module for STUDENT_TEACHER. L2-wired: insights + recommendations.
 */
import { useMemo } from "react";
import { useAuth } from "@/components/core/auth/auth-provider";
import { useL2Insights, useL2Recommendations } from "@/hooks/use-l2";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

const STUB_AT_RISK = [
  { name: "Jordan Lee", course: "Math 101", risk: "Attendance", lastActive: "3 days ago" },
  { name: "Sam Rivera", course: "English 201", risk: "Grades", lastActive: "1 day ago" },
  { name: "Alex Chen", course: "Science 102", risk: "Engagement", lastActive: "5 days ago" },
];

export function StudentTeacherAtRiskView() {
  const auth = useAuth();
  const userId = auth?.user?.id ?? "";
  const ctx = useMemo(
    () => (userId ? { userId, domain: "STUDENT_TEACHER" as const, viewId: "at-risk" } : null),
    [userId]
  );
  useL2Insights(ctx);
  useL2Recommendations(ctx);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold">At-risk students</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Students flagged for attendance, grades, or engagement. AI-suggested interventions can be
          reviewed and approved here.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Flagged this week
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {STUB_AT_RISK.map((row) => (
            <div key={row.name} className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="text-sm font-medium">{row.name}</p>
                <p className="text-xs text-muted-foreground">
                  {row.course} · {row.risk} · Last active {row.lastActive}
                </p>
              </div>
              <Badge variant="secondary">{row.risk}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
