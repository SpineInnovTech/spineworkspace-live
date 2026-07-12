/**
 * Approval Dashboard
 * Shows pending approvals, history, and metrics
 */
'use client';

import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, Bell } from 'lucide-react';

interface PendingApproval {
  id: string;
  capabilityName: string;
  requesterName: string;
  requesterRole: string;
  createdAt: number;
  expiresAt: number;
  riskScore: number;
  requiresApproval: boolean;
}

interface ApprovalStats {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  avgApprovalTimeMs: number;
  overdueCount: number;
}

export function ApprovalDashboard() {
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [stats, setStats] = useState<ApprovalStats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchApprovalsAndStats = async () => {
      setLoading(true);
      try {
        // In production, fetch from API
        // const res = await fetch('/api/governance/approvals/pending');
        // const data = await res.json();
        
        // Mock data for demo
        setPendingApprovals([
          {
            id: '1',
            capabilityName: 'Update Deal Stage',
            requesterName: 'Sarah Chen',
            requesterRole: 'Sales Rep',
            createdAt: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
            expiresAt: Date.now() + 6 * 60 * 60 * 1000, // 6 hours from now
            riskScore: 25,
            requiresApproval: true,
          },
          {
            id: '2',
            capabilityName: 'Mark Account At Risk',
            requesterName: 'Marcus Johnson',
            requesterRole: 'CSM',
            createdAt: Date.now() - 30 * 60 * 1000, // 30 min ago
            expiresAt: Date.now() + 7.5 * 60 * 60 * 1000,
            riskScore: 45,
            requiresApproval: true,
          },
        ]);

        setStats({
          totalPending: 8,
          totalApproved: 142,
          totalRejected: 3,
          avgApprovalTimeMs: 45 * 60 * 1000, // 45 minutes
          overdueCount: 1,
        });
      } catch (err) {
        console.error('[Approval Dashboard] Error fetching:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchApprovalsAndStats();
    // Refresh every 5 minutes
    const interval = setInterval(fetchApprovalsAndStats, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimeRemaining = (expiresAt: number): string => {
    const remaining = expiresAt - Date.now();
    if (remaining < 0) return 'Expired';
    const hours = Math.floor(remaining / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
    return `${hours}h ${minutes}m`;
  };

  const getRiskColor = (score: number): string => {
    if (score < 25) return 'bg-green-50 text-green-700';
    if (score < 50) return 'bg-yellow-50 text-yellow-700';
    if (score < 75) return 'bg-orange-50 text-orange-700';
    return 'bg-red-50 text-red-700';
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Loading approvals...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Approval Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage capability execution approvals
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
          <Bell className="w-4 h-4" />
          {stats?.totalPending || 0} Pending
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-2xl font-bold">{stats.totalPending}</div>
            <div className="text-xs text-muted-foreground mt-1">Pending</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">{stats.totalApproved}</div>
            <div className="text-xs text-muted-foreground mt-1">Approved</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-2xl font-bold text-red-600">{stats.totalRejected}</div>
            <div className="text-xs text-muted-foreground mt-1">Rejected</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-2xl font-bold">{Math.round(stats.avgApprovalTimeMs / 60 / 1000)}m</div>
            <div className="text-xs text-muted-foreground mt-1">Avg Time</div>
          </div>
          {stats.overdueCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-600">{stats.overdueCount}</div>
              <div className="text-xs text-red-700 mt-1">Overdue</div>
            </div>
          )}
        </div>
      )}

      {/* Pending Approvals List */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border bg-secondary/30">
          <h3 className="font-semibold">Pending Approvals</h3>
        </div>

        <div className="divide-y divide-border">
          {pendingApprovals.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              No pending approvals
            </div>
          ) : (
            pendingApprovals.map((approval) => (
              <div
                key={approval.id}
                className="p-6 hover:bg-secondary/30 transition-colors flex items-start justify-between"
              >
                <div className="flex-1">
                  <div className="font-semibold">{approval.capabilityName}</div>
                  <div className="text-sm text-muted-foreground mt-2">
                    Requested by <span className="font-medium">{approval.requesterName}</span> ({approval.requesterRole})
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Created {new Date(approval.createdAt).toLocaleTimeString()}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Risk Score */}
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(approval.riskScore)}`}>
                    Risk: {approval.riskScore}%
                  </div>

                  {/* Time Remaining */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {formatTimeRemaining(approval.expiresAt)}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button className="px-3 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded text-sm font-medium flex items-center gap-1 transition-colors">
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button className="px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded text-sm font-medium flex items-center gap-1 transition-colors">
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Approval Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-blue-900">Governance Guidelines</div>
          <ul className="text-sm text-blue-800 mt-2 space-y-1">
            <li>• Review risk score and requester details before approving</li>
            <li>• Mark rejections with clear reasoning for audit trail</li>
            <li>• Overdue approvals auto-escalate after timeout</li>
            <li>• All decisions are logged for compliance</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
