import React, { useState, useEffect } from 'react';
import { X, Database, ShieldAlert, Award, FileText, CheckCircle, RefreshCw } from 'lucide-react';
import { mockMemoryRecords, mockPlaybookRules } from '@/lib/mock-data';
import { MemoryRecord, PlaybookRule } from '@/lib/types';

export function MemoryDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [drawerData, setDrawerData] = useState<{
    title: string;
    memoriesCount: number;
    rulesCount: number;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'memories' | 'rules'>('memories');
  const [selectedMemories, setSelectedMemories] = useState<MemoryRecord[]>([]);
  const [selectedRules, setSelectedRules] = useState<PlaybookRule[]>([]);
  const [isPromoting, setIsPromoting] = useState<string | null>(null);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent;
      setDrawerData(customEvent.detail);
      
      // Filter mock data for demonstration purposes based on title context
      const titleContext = customEvent.detail.title;
      let memories = mockMemoryRecords.slice(0, customEvent.detail.memoriesCount);
      let rules = mockPlaybookRules.slice(0, customEvent.detail.rulesCount);
      
      // Ensure we have at least some items if counts are set
      if (memories.length === 0 && customEvent.detail.memoriesCount > 0) {
        memories = [mockMemoryRecords[0]];
      }
      if (rules.length === 0 && customEvent.detail.rulesCount > 0) {
        rules = [mockPlaybookRules[0]];
      }

      setSelectedMemories(memories);
      setSelectedRules(rules);
      setActiveTab(customEvent.detail.memoriesCount > 0 ? 'memories' : 'rules');
      setIsOpen(true);
    };

    window.addEventListener('iw:memory-drawer:open', handleOpen);
    return () => window.removeEventListener('iw:memory-drawer:open', handleOpen);
  }, []);

  const handlePromote = (id: string) => {
    setIsPromoting(id);
    setTimeout(() => {
      setSelectedMemories(prev =>
        prev.map(m => m.id === id ? { ...m, governanceState: 'published', version: m.version + 1 } : m)
      );
      setIsPromoting(null);
      // Dispatch success notification
      window.dispatchEvent(
        new CustomEvent('iw:notification', {
          detail: {
            message: 'Memory successfully promoted to Org Memory Vault and written to filesystem.',
            type: 'success'
          }
        })
      );
    }, 1200);
  };

  if (!isOpen || !drawerData) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 transition-opacity duration-300"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 bottom-0 w-[420px] bg-[#0a0a0a] border-l border-blue-900/40 shadow-2xl z-50 flex flex-col transition-all duration-300 animate-slide-in">
        {/* Header */}
        <div className="p-4 border-b border-blue-900/30 flex justify-between items-center bg-[#111111]">
          <div className="flex items-center gap-2">
            <Database className="size-4.5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white truncate max-w-[280px]">
              {drawerData.title}
            </h3>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 rounded hover:bg-slate-900 text-slate-400 hover:text-white transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-blue-900/20 bg-[#0d0d0d] p-1 font-mono text-xs">
          <button
            onClick={() => setActiveTab('memories')}
            className={`flex-1 py-1.5 text-center rounded transition-colors ${
              activeTab === 'memories' 
                ? 'bg-indigo-600/20 text-indigo-400 font-semibold border border-indigo-500/20' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Memories ({selectedMemories.length})
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex-1 py-1.5 text-center rounded transition-colors ${
              activeTab === 'rules' 
                ? 'bg-amber-600/20 text-amber-400 font-semibold border border-amber-500/20' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Playbook Rules ({selectedRules.length})
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'memories' ? (
            selectedMemories.length === 0 ? (
              <div className="text-center py-12 text-slate-500 font-mono text-xs">
                No active memories loaded for this context.
              </div>
            ) : (
              selectedMemories.map((mem) => (
                <div 
                  key={mem.id}
                  className="p-3.5 border border-indigo-500/20 bg-indigo-500/5 rounded space-y-2.5 font-mono text-xs"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-indigo-400 uppercase font-bold">
                      [{mem.category}]
                    </span>
                    <span className={`text-[9px] px-1 rounded border ${
                      mem.governanceState === 'published' 
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' 
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                    }`}>
                      {mem.governanceState.toUpperCase()} · v{mem.version}
                    </span>
                  </div>
                  <p className="text-slate-200 font-sans leading-relaxed">
                    {mem.content}
                  </p>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-indigo-500/10">
                    <span>By: {mem.author}</span>
                    <span>{mem.timestamp}</span>
                  </div>

                  {mem.governanceState !== 'published' && (
                    <button
                      onClick={() => handlePromote(mem.id)}
                      disabled={isPromoting === mem.id}
                      className="w-full mt-2 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded flex items-center justify-center gap-1.5 transition-all text-[11px]"
                    >
                      {isPromoting === mem.id ? (
                        <>
                          <RefreshCw className="size-3 animate-spin" />
                          Curating Dual-Write...
                        </>
                      ) : (
                        <>
                          <Award className="size-3" />
                          Promote to Vault & Sync Outbound
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))
            )
          ) : (
            selectedRules.length === 0 ? (
              <div className="text-center py-12 text-slate-500 font-mono text-xs">
                No playbook rules active in this scope.
              </div>
            ) : (
              selectedRules.map((rule) => (
                <div 
                  key={rule.id}
                  className="p-3.5 border border-amber-500/20 bg-amber-500/5 rounded space-y-2 font-mono text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-amber-400">{rule.name}</span>
                    <span className="text-[9px] text-slate-500">{rule.scope}</span>
                  </div>
                  <p className="text-slate-300 font-sans text-xs bg-slate-950/40 p-2 rounded border border-blue-900/20">
                    {rule.ruleText}
                  </p>
                  <div className="text-[10px] text-slate-500 pt-1 flex items-start gap-1">
                    <FileText className="size-3 shrink-0 text-slate-600 mt-0.5" />
                    <span>{rule.governanceAudit}</span>
                  </div>
                </div>
              ))
            )
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-blue-900/30 bg-[#0d0d0d] font-mono text-[10px] text-slate-500 text-center">
          Spine Context Substrate · Locked May 2026
        </div>
      </div>
    </>
  );
}
