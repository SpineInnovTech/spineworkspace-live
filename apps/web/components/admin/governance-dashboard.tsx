/**
 * Governance & Continuity Dashboard
 * 
 * Admin interface for:
 * - Audit logs and compliance
 * - Change requests and approvals
 * - Data lineage and quality
 * - System health and backups
 * - Disaster recovery readiness
 */

'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, CheckCircle, Clock, Database, Shield, Activity } from 'lucide-react'

export function GovernanceDashboard() {
  const [activeTab, setActiveTab] = useState<'audit' | 'compliance' | 'backups' | 'recovery' | 'lineage'>('audit')
  const [systemHealth, setSystemHealth] = useState('healthy')
  const [lastBackup, setLastBackup] = useState<Date | null>(null)
  const [complianceScore, setComplianceScore] = useState(92)

  useEffect(() => {
    // TODO: Fetch from /api/v1/governance and /api/v1/continuity
  }, [])

  const tabs = [
    { id: 'audit' as const, label: 'Audit Logs', icon: Activity },
    { id: 'compliance' as const, label: 'Compliance', icon: Shield },
    { id: 'backups' as const, label: 'Backups', icon: Database },
    { id: 'recovery' as const, label: 'Recovery', icon: Clock },
    { id: 'lineage' as const, label: 'Data Lineage', icon: CheckCircle },
  ]

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Governance & Continuity</h1>
        <p className="text-muted-foreground mt-2">Monitor compliance, audits, backups, and disaster recovery</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold capitalize">{systemHealth}</p>
              {systemHealth === 'healthy' ? (
                <CheckCircle className="h-8 w-8 text-green-600" />
              ) : (
                <AlertTriangle className="h-8 w-8 text-yellow-600" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Compliance Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold">{complianceScore}%</p>
              <Badge variant="outline" className="bg-green-50">SOC2</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Last Backup</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {lastBackup ? new Date(lastBackup).toLocaleDateString() : 'Never'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Status: Verified</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">RTO / RPO</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm"><span className="font-medium">RTO:</span> 4 hours</p>
              <p className="text-sm"><span className="font-medium">RPO:</span> 15 min</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <div className="flex gap-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium border-b-2 flex items-center gap-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'audit' && (
        <Card>
          <CardHeader>
            <CardTitle>Audit Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: 'User Login', user: 'user@example.com', time: '2 hours ago', result: 'success' },
                { action: 'Data Access', user: 'admin@example.com', time: '4 hours ago', result: 'success' },
                { action: 'Role Changed', user: 'manager@example.com', time: '1 day ago', result: 'success' },
                { action: 'Connector Enabled', user: 'admin@example.com', time: '2 days ago', result: 'success' },
              ].map((log, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                  <div>
                    <p className="font-medium">{log.action}</p>
                    <p className="text-sm text-muted-foreground">{log.user}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{log.time}</p>
                    <Badge variant="outline" className="mt-1">{log.result}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'compliance' && (
        <Card>
          <CardHeader>
            <CardTitle>Compliance Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { framework: 'SOC2', status: 'Compliant', lastAudit: '30 days ago' },
                { framework: 'GDPR', status: 'Compliant', lastAudit: '60 days ago' },
                { framework: 'HIPAA', status: 'Pending Review', lastAudit: 'Never' },
              ].map((comp, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                  <div>
                    <p className="font-medium">{comp.framework}</p>
                    <p className="text-sm text-muted-foreground">{comp.lastAudit}</p>
                  </div>
                  <Badge variant={comp.status === 'Compliant' ? 'default' : 'secondary'}>
                    {comp.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'backups' && (
        <Card>
          <CardHeader className="flex items-center justify-between flex-row">
            <CardTitle>Backup Management</CardTitle>
            <Button size="sm">Create Backup</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Daily Backup', type: 'Full', size: '2.3 GB', status: 'Verified', date: 'Today' },
                { name: 'Incremental', type: 'Incremental', size: '156 MB', status: 'Verified', date: 'Today' },
                { name: 'Weekly Backup', type: 'Full', size: '2.1 GB', status: 'Verified', date: '7 days ago' },
              ].map((backup, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                  <div>
                    <p className="font-medium">{backup.name}</p>
                    <p className="text-sm text-muted-foreground">{backup.type} • {backup.size}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{backup.status}</Badge>
                    <p className="text-sm text-muted-foreground mt-1">{backup.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'recovery' && (
        <Card>
          <CardHeader className="flex items-center justify-between flex-row">
            <CardTitle>Disaster Recovery Plans</CardTitle>
            <Button size="sm">New Plan</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { scenario: 'Data Corruption', rto: '4 hours', rpo: '15 min', tested: '30 days ago' },
                { scenario: 'Region Outage', rto: '2 hours', rpo: '5 min', tested: '60 days ago' },
                { scenario: 'Ransomware', rto: '8 hours', rpo: '1 hour', tested: 'Never' },
              ].map((plan, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                  <div>
                    <p className="font-medium">{plan.scenario}</p>
                    <p className="text-sm text-muted-foreground">RTO: {plan.rto} • RPO: {plan.rpo}</p>
                  </div>
                  <Button variant="outline" size="sm">Test Plan</Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'lineage' && (
        <Card>
          <CardHeader>
            <CardTitle>Data Lineage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { source: 'Freshsales', dest: 'Spine Persons', quality: '98%', syncs: '1,234' },
                { source: 'Razorpay', dest: 'Spine Transactions', quality: '99%', syncs: '567' },
                { source: 'Zoom', dest: 'Spine Events', quality: '95%', syncs: '234' },
              ].map((lineage, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                  <div>
                    <p className="font-medium">{lineage.source} → {lineage.dest}</p>
                    <p className="text-sm text-muted-foreground">{lineage.syncs} records synced</p>
                  </div>
                  <Badge variant="outline">{lineage.quality}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
