'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart3,
  Users,
  Briefcase,
  Settings,
  TrendingUp,
  Calendar,
  MessageSquare,
  Zap,
  CheckCircle2,
  AlertCircle,
  Database,
} from 'lucide-react';

interface WorkspaceShellProps {
  role: string;
  department: string;
  organization: string;
}

type Department = 'sales' | 'customer-success' | 'finance' | 'operations' | 'support' | 'executive' | 'hr';

const DEPARTMENT_VIEWS: Record<Department, { name: string; icon: any; sections: string[] }> = {
  sales: {
    name: 'Sales Operations',
    icon: TrendingUp,
    sections: ['Pipeline', 'Accounts', 'Opportunities', 'Team Performance', 'Forecasts'],
  },
  'customer-success': {
    name: 'Customer Success',
    icon: Users,
    sections: ['Customer Health', 'Renewals', 'Accounts', 'Tasks', 'Timeline'],
  },
  finance: {
    name: 'Finance',
    icon: BarChart3,
    sections: ['Revenue', 'Expenses', 'Budgets', 'Forecasts', 'Reports'],
  },
  operations: {
    name: 'Operations',
    icon: Settings,
    sections: ['Projects', 'Resources', 'Processes', 'Metrics', 'Integrations'],
  },
  support: {
    name: 'Support',
    icon: MessageSquare,
    sections: ['Tickets', 'Customers', 'Knowledge Base', 'Performance', 'Escalations'],
  },
  executive: {
    name: 'Executive Dashboard',
    icon: Briefcase,
    sections: ['KPIs', 'Strategic Goals', 'Risks', 'Opportunities', 'Board'],
  },
  hr: {
    name: 'Human Resources',
    icon: Users,
    sections: ['Headcount', 'Hiring', 'Performance', 'Compensation', 'Culture'],
  },
};

const MOCK_METRICS = [
  { label: 'Active Tasks', value: '12', change: '+2' },
  { label: 'Pending Approvals', value: '3', change: '+1' },
  { label: 'System Health', value: '99.9%', change: '↑' },
  { label: 'AI Suggestions', value: '18', change: '+5' },
];

export function WorkspaceShell({ role, department, organization }: WorkspaceShellProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const deptConfig = useMemo(() => {
    const dept = department.toLowerCase() as Department;
    return DEPARTMENT_VIEWS[dept] || DEPARTMENT_VIEWS['operations'];
  }, [department]);

  const DeptIcon = deptConfig.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <DeptIcon className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">{deptConfig.name}</h1>
            </div>
            <p className="text-muted-foreground">
              {organization} • {role}
            </p>
          </div>
          <Button variant="outline">View Profile</Button>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOCK_METRICS.map((metric, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{metric.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {metric.label} <span className="text-primary ml-1">{metric.change}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
          <TabsTrigger value="ai">AI Twin</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6">
            {/* Department Sections */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Department Sections</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                {deptConfig.sections.map((section) => (
                  <Card key={section} className="cursor-pointer hover:border-primary transition-colors">
                    <CardContent className="pt-6 pb-4">
                      <p className="font-medium text-sm text-center">{section}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Last 24 hours</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex items-start gap-3 pb-3 border-b last:border-0">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Task completed</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Connected Data Sources
              </CardTitle>
              <CardDescription>Real-time synchronization status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {['Salesforce CRM', 'HubSpot', 'Google Analytics', 'Slack'].map((source) => (
                <div key={source} className="flex items-center justify-between pb-3 border-b last:border-0">
                  <span className="text-sm font-medium">{source}</span>
                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                    Connected
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Your AI Twin
              </CardTitle>
              <CardDescription>AI-powered workspace assistant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-primary/5 rounded-lg">
                <p className="text-sm">
                  <span className="font-semibold">Twin Status:</span> Active and learning from your operations
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Available Skills</p>
                <div className="grid grid-cols-2 gap-2">
                  {['Automation', 'Forecasting', 'Anomaly Detection', 'Recommendations'].map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Settings</CardTitle>
              <CardDescription>Customize your workspace experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="flex items-center justify-between pb-3 border-b">
                  <span className="text-sm font-medium">Theme</span>
                  <Badge variant="outline">Light</Badge>
                </div>
                <div className="flex items-center justify-between pb-3 border-b">
                  <span className="text-sm font-medium">Notifications</span>
                  <Badge variant="default">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between pb-3 border-b">
                  <span className="text-sm font-medium">AI Twin Autonomy</span>
                  <Badge variant="outline">Level 3</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
