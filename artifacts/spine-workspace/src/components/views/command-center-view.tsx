"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomerZeroBanner } from "@/components/customer-zero-banner";
import { AlertCircle, Briefcase, CheckCircle2, Clock, Database, Users, Zap } from "lucide-react";

function EmptyModule({ message }: { message: string }) {
  return (
    <p className="text-sm text-slate-400 py-2">{message}</p>
  );
}

export function CommandCenterView() {
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const handleAction = async (actionType: "store" | "ask" | "assign" | "approve") => {
    setActiveAction(actionType);
    try {
      await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionType }),
      });
    } catch (e) {
      console.error(`[CommandCenter] Action ${actionType} error:`, e);
    } finally {
      setTimeout(() => setActiveAction(null), 1200);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="sticky top-0 z-20 bg-slate-950 border-b border-slate-700 p-4">
        <CustomerZeroBanner />
      </div>

      <div className="sticky top-[100px] z-10 bg-slate-950 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <Card className="bg-slate-900 border-slate-700 p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <h3 className="font-semibold text-white">Heads Up</h3>
              </div>
              <EmptyModule message="Signals and alerts load from authorized Spine projections when bound." />
            </Card>

            <Card className="bg-slate-900 border-slate-700 p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <h3 className="font-semibold text-white">Decide Queue</h3>
              </div>
              <EmptyModule message="Governed proposals appear here after Twin or Work surfaces create them." />
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-slate-900 border-slate-700 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-white">Knowledge Hub</h3>
              </div>
              <EmptyModule message="Organizational knowledge reads through the governed knowledge plane." />
            </Card>

            <Card className="bg-slate-900 border-slate-700 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-5 h-5 text-amber-500" />
                <h3 className="font-semibold text-white">Daily Priorities</h3>
              </div>
              <EmptyModule message="Personal and team priorities render from My Work when authorized." />
            </Card>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-background">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h2 className="text-lg font-semibold text-white mb-4">CSM Accounts Hub</h2>
          <Card className="bg-slate-900 border-slate-700 p-8 text-center text-slate-400">
            No account rows loaded. Open an account projection or connect CRM capabilities to populate
            this hub.
          </Card>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 bg-slate-950 border-t border-slate-700 p-4">
        <div className="max-w-7xl mx-auto flex justify-center gap-4">
          <Button
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 flex items-center gap-2"
            onClick={() => handleAction("store")}
          >
            <Database className="w-5 h-5" />
            {activeAction === "store" ? "Stored!" : "Store in Spine"}
          </Button>
          <Button
            size="lg"
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-8 flex items-center gap-2"
            onClick={() => handleAction("ask")}
          >
            <Zap className="w-5 h-5" />
            {activeAction === "ask" ? "Asking..." : "Ask Your Twin"}
          </Button>
          <Button
            size="lg"
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 flex items-center gap-2"
            onClick={() => handleAction("assign")}
          >
            <Users className="w-5 h-5" />
            {activeAction === "assign" ? "Assigned!" : "Assign Your Twin"}
          </Button>
          <Button
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 flex items-center gap-2"
            onClick={() => handleAction("approve")}
          >
            <CheckCircle2 className="w-5 h-5" />
            {activeAction === "approve" ? "Approved!" : "Approve Twin's Action"}
          </Button>
        </div>
      </div>
    </div>
  );
}
