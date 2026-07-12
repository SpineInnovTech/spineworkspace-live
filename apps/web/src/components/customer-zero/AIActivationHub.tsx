"use client";

import React, { useState } from "react";
import { MessageSquare, Zap, ChevronRight } from "lucide-react";

export interface AIActivationState {
  connectedSurfaces: string[];
  discovering: boolean;
  discoveredCount: number;
}

interface AIActivationHubProps {
  onSurfaceConnect?: (surface: string) => void;
  onDiscoveryComplete?: (surfaces: string[]) => void;
  onNext?: () => void;
}

const AI_SURFACES_FEATURED = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    icon: "🤖",
    tagline: "Conversations · Projects · Decisions · Research",
    description: "Recover conversations, projects, and thinking from your ChatGPT account",
    color: "from-emerald-500 to-green-600",
  },
  {
    id: "claude",
    name: "Claude",
    icon: "✨",
    tagline: "Projects · Artifacts · Technical reasoning",
    description: "Connect your Claude conversations and projects for technical continuity",
    color: "from-orange-500 to-red-600",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    icon: "🔍",
    tagline: "Research · Threads · Sources · Discoveries",
    description: "Import research threads and discovery context from Perplexity",
    color: "from-purple-500 to-pink-600",
  },
];

const AI_SURFACES_ADDITIONAL = [
  { id: "gemini", name: "Google Gemini", tagline: "Conversations · Analysis · Code" },
  { id: "copilot", name: "Microsoft Copilot", tagline: "Work integration · Code context" },
];

const CONTINUITY_RAIL = [
  { stage: "CONNECT", label: "Connect your AI", icon: "📡", status: "active" },
  { stage: "DISCOVER", label: "Discover context", icon: "🔎", status: "pending" },
  { stage: "UNDERSTAND", label: "Understand work", icon: "💭", status: "pending" },
  { stage: "MEMORY", label: "Build memory", icon: "💾", status: "pending" },
  { stage: "TWIN", label: "Train your Twin", icon: "🤖", status: "pending" },
];

export function AIActivationHub({ onSurfaceConnect, onDiscoveryComplete, onNext }: AIActivationHubProps) {
  const [state, setState] = useState<AIActivationState>({
    connectedSurfaces: [],
    discovering: false,
    discoveredCount: 0,
  });

  const handleConnect = (surfaceId: string) => {
    setState((prev) => ({
      ...prev,
      connectedSurfaces: prev.connectedSurfaces.includes(surfaceId)
        ? prev.connectedSurfaces
        : [...prev.connectedSurfaces, surfaceId],
    }));
    onSurfaceConnect?.(surfaceId);
  };

  const handleStartDiscovery = () => {
    setState((prev) => ({ ...prev, discovering: true }));
    // Simulate discovery
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        discovering: false,
        discoveredCount: prev.connectedSurfaces.length * 15, // Mock: ~15 items per surface
      }));
      onDiscoveryComplete?.(state.connectedSurfaces);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-forest mb-4">
            Connect where your thinking happens
          </h1>
          <p className="text-lg text-muted-foreground">
            Your work context is currently spread across multiple AI systems.
            <br />
            Bring it into one continuous memory.
          </p>
        </div>

        {/* Featured AI Surfaces */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-forest mb-6">Popular AI Systems</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {AI_SURFACES_FEATURED.map((surface) => (
              <div
                key={surface.id}
                className="bg-paper border-2 border-border rounded-lg p-6 hover:border-accent/50 transition-all"
              >
                <div className="text-4xl mb-4">{surface.icon}</div>
                <h3 className="text-lg font-bold text-forest mb-2">{surface.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{surface.tagline}</p>
                <p className="text-xs text-muted-foreground mb-6">{surface.description}</p>
                <button
                  onClick={() => handleConnect(surface.id)}
                  className={`w-full py-2 rounded-lg font-medium transition-all ${
                    state.connectedSurfaces.includes(surface.id)
                      ? "bg-accent/10 text-accent border border-accent"
                      : "bg-accent text-white hover:bg-accent/90"
                  }`}
                >
                  {state.connectedSurfaces.includes(surface.id) ? "✓ Connected" : "Connect"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Surfaces */}
        {state.connectedSurfaces.length > 0 && (
          <div className="mb-12">
            <h3 className="text-sm font-bold text-muted-foreground mb-4">OTHER AI SYSTEMS</h3>
            <div className="flex flex-wrap gap-3">
              {AI_SURFACES_ADDITIONAL.map((surface) => (
                <button
                  key={surface.id}
                  onClick={() => handleConnect(surface.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                    state.connectedSurfaces.includes(surface.id)
                      ? "border-accent bg-accent/5 text-accent"
                      : "border-border hover:border-accent/50 text-muted-foreground"
                  }`}
                >
                  {surface.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Connected Status */}
        {state.connectedSurfaces.length > 0 && (
          <div className="mb-12 p-6 bg-accent/5 border border-accent/20 rounded-lg">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-5 h-5 text-accent" />
              <h3 className="font-bold text-forest">Your AI Continuity</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Surfaces Connected: </span>
                <span className="font-bold text-accent">{state.connectedSurfaces.length}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Discovered Context: </span>
                <span className="font-bold text-accent">{state.discoveredCount} items</span>
              </div>
            </div>
          </div>
        )}

        {/* Continuity Rail */}
        <div className="mb-12 p-6 bg-paper border border-border rounded-lg">
          <h3 className="font-bold text-forest mb-4 text-sm">YOUR CONTINUITY PIPELINE</h3>
          <div className="flex items-center justify-between">
            {CONTINUITY_RAIL.map((item, idx) => (
              <div key={item.stage} className="flex items-center flex-1">
                <div className="text-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2 ${
                      item.status === "active"
                        ? "bg-accent text-white"
                        : item.status === "pending"
                        ? "bg-border text-muted-foreground"
                        : "bg-background border border-border text-muted-foreground"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div className="text-xs font-medium text-forest">{item.label}</div>
                </div>
                {idx < CONTINUITY_RAIL.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 ${item.status === "active" ? "bg-accent" : "bg-border"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end">
          {state.connectedSurfaces.length === 0 ? (
            <div className="text-center w-full py-8 text-muted-foreground">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Select at least one AI system to continue</p>
            </div>
          ) : state.discovering ? (
            <div className="text-center w-full py-8">
              <div className="inline-block">
                <div className="w-8 h-8 border-3 border-accent border-t-transparent rounded-full animate-spin mb-2" />
              </div>
              <p className="text-forest font-medium">Discovering your context...</p>
            </div>
          ) : (
            <>
              <button
                onClick={handleStartDiscovery}
                className="px-6 py-3 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 flex items-center gap-2"
              >
                Discover My Context
                <ChevronRight className="w-4 h-4" />
              </button>
              {state.discoveredCount > 0 && (
                <button
                  onClick={onNext}
                  className="px-6 py-3 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 flex items-center gap-2"
                >
                  Continue
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
