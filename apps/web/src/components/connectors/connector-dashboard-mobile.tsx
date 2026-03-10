/**
 * Mobile-Optimized Connector Dashboard (P1 Real Data Flows)
 * 
 * Shows real-time connector health, sync status, and data flow metrics
 * Optimized for mobile with 44px touch targets and responsive design
 * 
 * Data Flow: HubSpot Sync Service → Spine → This Dashboard
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Plug, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  RefreshCw,
  Clock,
  Database,
  Users,
  Building2,
  DollarSign,
  Activity,
  BarChart3,
  Settings,
  Play,
  Pause,
  Info,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  MobileGrid, 
  MobileCard, 
  MobileButton, 
  MobileListItem,
  MobileTabs 
} from "../ui/mobile-optimized";
import { 
  AccessibleHeading,
  StatusAnnouncer,
  AccessibleLoading 
} from "../ui/accessibility-utils";

interface ConnectorStatus {
  connectorId: string;
  status: 'healthy' | 'syncing' | 'error' | 'not_configured';
  lastSyncCompleted?: string;
  lastSyncStarted?: string;
  entitiesSynced?: number;
  syncedEntities?: string[];
  error?: string;
  nextSyncDue?: string;
}

interface EntityMetrics {
  contacts: number;
  companies: number;
  deals: number;
  lastUpdated: string;
}

// Mock data for development - replace with real API calls
const mockConnectorStatus: ConnectorStatus = {
  connectorId: 'hubspot',
  status: 'healthy',
  lastSyncCompleted: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
  entitiesSynced: 2847,
  syncedEntities: ['contacts', 'companies', 'deals'],
  nextSyncDue: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min from now
};

const mockEntityMetrics: EntityMetrics = {
  contacts: 1245,
  companies: 892,
  deals: 710,
  lastUpdated: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 min ago
};

export function ConnectorDashboardMobile() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [connectorStatus, setConnectorStatus] = useState<ConnectorStatus | null>(null);
  const [entityMetrics, setEntityMetrics] = useState<EntityMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Simulate API loading
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In production, fetch from:
      // GET /api/v1/connector/status/hubspot
      // GET /api/v1/spine/entities/metrics
      setConnectorStatus(mockConnectorStatus);
      setEntityMetrics(mockEntityMetrics);
      setLoading(false);
    };

    loadData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-emerald-400';
      case 'syncing': return 'text-blue-400';
      case 'error': return 'text-red-400';
      case 'not_configured': return 'text-slate-400';
      default: return 'text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-5 h-5" />;
      case 'syncing': return <RefreshCw className="w-5 h-5 animate-spin" />;
      case 'error': return <XCircle className="w-5 h-5" />;
      case 'not_configured': return <AlertTriangle className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  const formatRelativeTime = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    setStatusMessage('Starting sync...');
    
    try {
      // In production: POST /api/v1/connector/sync/hubspot
      await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate sync
      
      setStatusMessage('Sync completed successfully');
      setConnectorStatus(prev => prev ? {
        ...prev,
        status: 'healthy',
        lastSyncCompleted: new Date().toISOString(),
        entitiesSynced: (prev.entitiesSynced || 0) + Math.floor(Math.random() * 50),
      } : null);
      
    } catch (error) {
      setStatusMessage('Sync failed - please try again');
    } finally {
      setSyncing(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'entities', label: 'Data', icon: <Database className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  if (loading) {
    return (
      <div className={`${isMobile ? 'p-4' : 'p-6'} h-full flex items-center justify-center`}>
        <AccessibleLoading label="Loading connector dashboard" size="lg" />
      </div>
    );
  }

  return (
    <div className={`${isMobile ? 'p-4 space-y-4' : 'p-6 space-y-6'} h-full overflow-y-auto`}>
      {/* Status Announcer for screen readers */}
      {statusMessage && <StatusAnnouncer message={statusMessage} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <AccessibleHeading level={1} className="text-2xl font-bold text-white">
            Data Connections
          </AccessibleHeading>
          <p className="text-slate-400 text-sm mt-1">
            Real-time sync status and metrics
          </p>
        </div>

        <MobileButton
          onClick={handleSyncNow}
          disabled={syncing}
          loading={syncing}
          variant="primary"
          size="md"
          icon={<RefreshCw className="w-4 h-4" />}
          aria-label="Sync data now"
        >
          {syncing ? 'Syncing...' : 'Sync Now'}
        </MobileButton>
      </div>

      {/* Connection Status Card */}
      <MobileCard padding="md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl flex items-center justify-center">
              <Plug className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white">HubSpot CRM</h3>
              <p className="text-xs text-slate-400">Customer data sync</p>
            </div>
          </div>
          
          <div className={`flex items-center gap-2 ${getStatusColor(connectorStatus?.status || '')}`}>
            {getStatusIcon(connectorStatus?.status || '')}
            <span className="text-sm font-medium capitalize">
              {connectorStatus?.status || 'Unknown'}
            </span>
          </div>
        </div>

        <MobileGrid cols={{ mobile: 2, tablet: 4 }} gap={3}>
          <div className="text-center">
            <div className="text-lg font-bold text-white">{connectorStatus?.entitiesSynced?.toLocaleString()}</div>
            <div className="text-xs text-slate-400">Records Synced</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-emerald-400">
              {connectorStatus?.lastSyncCompleted ? formatRelativeTime(connectorStatus.lastSyncCompleted) : '--'}
            </div>
            <div className="text-xs text-slate-400">Last Sync</div>
          </div>
          {!isMobile && (
            <>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-400">
                  {connectorStatus?.nextSyncDue ? formatRelativeTime(connectorStatus.nextSyncDue) : '--'}
                </div>
                <div className="text-xs text-slate-400">Next Sync</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-400">
                  {connectorStatus?.syncedEntities?.length || 0}
                </div>
                <div className="text-xs text-slate-400">Entity Types</div>
              </div>
            </>
          )}
        </MobileGrid>

        {connectorStatus?.error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">Sync Error:</span>
            </div>
            <p className="text-red-300 text-sm mt-1">{connectorStatus.error}</p>
          </div>
        )}
      </MobileCard>

      {/* Tabs */}
      <MobileTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        variant="pills"
      />

      {/* Tab Content */}
      <div role="tabpanel" id={`tabpanel-${activeTab}`}>
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Entity Metrics */}
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Data Overview
              </AccessibleHeading>
              
              <div className="space-y-3">
                <MobileListItem
                  leftIcon={<Users className="w-5 h-5 text-emerald-400" />}
                  rightIcon={<span className="text-sm text-slate-400">#{entityMetrics?.contacts.toLocaleString()}</span>}
                >
                  Contacts
                  <span className="text-xs text-slate-500 block">Customer contacts and leads</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<Building2 className="w-5 h-5 text-blue-400" />}
                  rightIcon={<span className="text-sm text-slate-400">#{entityMetrics?.companies.toLocaleString()}</span>}
                >
                  Companies
                  <span className="text-xs text-slate-500 block">Account organizations</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<DollarSign className="w-5 h-5 text-purple-400" />}
                  rightIcon={<span className="text-sm text-slate-400">#{entityMetrics?.deals.toLocaleString()}</span>}
                >
                  Deals
                  <span className="text-xs text-slate-500 block">Sales opportunities</span>
                </MobileListItem>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Last updated:</span>
                  <span className="text-slate-300">
                    {entityMetrics ? formatRelativeTime(entityMetrics.lastUpdated) : '--'}
                  </span>
                </div>
              </div>
            </MobileCard>

            {/* Sync Activity */}
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Sync Activity
              </AccessibleHeading>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white">Full sync completed</div>
                    <div className="text-xs text-slate-400">2,847 records synced • 30m ago</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                    <Activity className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white">Incremental sync</div>
                    <div className="text-xs text-slate-400">127 new records • 2h ago</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center">
                    <Database className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white">Schema update</div>
                    <div className="text-xs text-slate-400">Added health_score field • 1d ago</div>
                  </div>
                </div>
              </div>
            </MobileCard>
          </div>
        )}

        {activeTab === 'entities' && (
          <div className="space-y-4">
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Entity Details
              </AccessibleHeading>
              
              <div className="text-sm text-slate-400 mb-4">
                Detailed breakdown of synced data entities and their current status.
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* Contacts Detail */}
                <div className="bg-slate-800/30 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span className="font-medium text-white">Contacts</span>
                    </div>
                    <span className="text-emerald-400 font-mono">{entityMetrics?.contacts.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Includes: Email, Phone, Company, Lifecycle Stage, Health Score
                  </div>
                </div>

                {/* Companies Detail */}
                <div className="bg-slate-800/30 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-400" />
                      <span className="font-medium text-white">Companies</span>
                    </div>
                    <span className="text-blue-400 font-mono">{entityMetrics?.companies.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Includes: Domain, Industry, Revenue, Employee Count, ARR
                  </div>
                </div>

                {/* Deals Detail */}
                <div className="bg-slate-800/30 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-purple-400" />
                      <span className="font-medium text-white">Deals</span>
                    </div>
                    <span className="text-purple-400 font-mono">{entityMetrics?.deals.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Includes: Amount, Stage, Pipeline, Probability, Close Date
                  </div>
                </div>
              </div>
            </MobileCard>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Sync Settings
              </AccessibleHeading>

              <div className="space-y-4">
                <MobileListItem
                  leftIcon={<Clock className="w-5 h-5 text-blue-400" />}
                  rightIcon={<span className="text-sm text-slate-400">Every 6 hours</span>}
                >
                  Sync Frequency
                  <span className="text-xs text-slate-500 block">Automatic sync schedule</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<Database className="w-5 h-5 text-emerald-400" />}
                  rightIcon={<span className="text-sm text-slate-400">All entities</span>}
                >
                  Data Scope
                  <span className="text-xs text-slate-500 block">Contacts, Companies, Deals</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<Activity className="w-5 h-5 text-purple-400" />}
                  rightIcon={<span className="text-sm text-slate-400">Enabled</span>}
                >
                  Real-time Webhooks
                  <span className="text-xs text-slate-500 block">Instant updates from HubSpot</span>
                </MobileListItem>

                <div className="pt-4 border-t border-slate-700">
                  <MobileButton
                    variant="ghost"
                    size="md"
                    icon={<Info className="w-4 h-4" />}
                    fullWidth
                  >
                    View Connection Details
                  </MobileButton>
                </div>
              </div>
            </MobileCard>
          </div>
        )}
      </div>
    </div>
  );
}