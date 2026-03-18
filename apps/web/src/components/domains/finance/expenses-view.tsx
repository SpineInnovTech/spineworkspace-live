/**
 * Finance Expenses View
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, DollarSign, AlertTriangle, CheckCircle } from "lucide-react";

export default function ExpensesView() {
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Expense Management</h1>
        <p className="text-slate-400">Monitor and control organizational expenses</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-red-400" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">$1.2M</div>
            <p className="text-slate-400 text-sm">This quarter</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Salaries & Benefits</span>
              <Badge className="text-blue-400">$800K</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Operations</span>
              <Badge className="text-orange-400">$250K</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Marketing</span>
              <Badge className="text-purple-400">$150K</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
