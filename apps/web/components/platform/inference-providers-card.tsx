"use client";

import { useState, useEffect } from "react";
import {
  Cpu,
  Key,
  CheckCircle,
  AlertCircle,
  Loader2,
  ChevronRight,
  Shield,
  Plus,
  ExternalLink,
} from "lucide-react";

interface ProviderOption {
  id: string;
  name: string;
  badge?: string;
  description: string;
  docsUrl: string;
  driverType: string;
  placeholder: string;
  defaultBaseUrl?: string;
}

const PROVIDER_OPTIONS: ProviderOption[] = [
  {
    id: "openai",
    name: "OpenAI",
    badge: "@ai-sdk/openai",
    description: "Connect GPT-4o, o1, o3-mini via your direct OpenAI API Key.",
    docsUrl: "https://platform.openai.com/api-keys",
    driverType: "openai",
    placeholder: "sk-proj-...",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    badge: "@ai-sdk/anthropic",
    description: "Connect Claude 3.5 Sonnet, Haiku, Opus via Anthropic Console.",
    docsUrl: "https://console.anthropic.com/settings/keys",
    driverType: "anthropic",
    placeholder: "sk-ant-api03-...",
  },
  {
    id: "google",
    name: "Google Gemini",
    badge: "@ai-sdk/google",
    description: "Connect Gemini 1.5 Pro, Flash, and 2.0 with up to 2M context.",
    docsUrl: "https://aistudio.google.com/app/apikey",
    driverType: "google",
    placeholder: "AIzaSy...",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    badge: "@openrouter/ai-sdk-provider",
    description: "Access 300+ frontier and open models over a unified router.",
    docsUrl: "https://openrouter.ai/keys",
    driverType: "openai-compatible",
    placeholder: "sk-or-v1-...",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    badge: "@ai-sdk/openai-compatible",
    description: "High-reasoning V3 and R1 models via DeepSeek API.",
    docsUrl: "https://platform.deepseek.com/api_keys",
    driverType: "openai-compatible",
    placeholder: "sk-...",
    defaultBaseUrl: "https://api.deepseek.com/v1",
  },
  {
    id: "groq",
    name: "Groq LPU",
    badge: "@ai-sdk/groq",
    description: "Ultra-low latency inference for Llama 3.3 and Mixtral.",
    docsUrl: "https://console.groq.com/keys",
    driverType: "openai-compatible",
    placeholder: "gsk_...",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
  },
  {
    id: "xai",
    name: "xAI (Grok)",
    badge: "@ai-sdk/xai",
    description: "Direct access to Grok 2 frontier models and vision.",
    docsUrl: "https://console.x.ai/",
    driverType: "openai-compatible",
    placeholder: "xai-...",
    defaultBaseUrl: "https://api.x.ai/v1",
  },
  {
    id: "litellm",
    name: "LiteLLM / Custom Gateway",
    badge: "openai-compatible",
    description: "Connect your enterprise private gateway or self-hosted proxy.",
    docsUrl: "https://docs.litellm.ai/",
    driverType: "openai-compatible",
    placeholder: "sk-litellm-...",
  },
];

interface ConnectedProviderState {
  providerId: string;
  credentialRef: string;
  keyHint: string;
  modelCount: number;
  connectedAt: string;
}

export function InferenceProvidersCard() {
  const [selectedProvider, setSelectedProvider] = useState<ProviderOption>(PROVIDER_OPTIONS[0]);
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );
  const [connectedList, setConnectedList] = useState<ConnectedProviderState[]>([]);

  useEffect(() => {
    let mounted = true;
    async function loadConnections() {
      try {
        const res = await fetch("/api/connections/provider-connect");
        if (!res.ok) return;
        const data = (await res.json()) as any;
        if (data.connections && Array.isArray(data.connections) && mounted) {
          const list: ConnectedProviderState[] = data.connections.map((c: any) => ({
            providerId: c.providerId || c.metadata?.providerId || c.provider?.replace(/^inference-/, "") || "unknown",
            credentialRef: c.credentialRef || c.metadata?.credentialRef || "",
            keyHint: c.keyHint || c.metadata?.keyHint || "***",
            modelCount: Number(c.modelCount ?? c.metadata?.modelCount) || 1,
            connectedAt: c.connectedAt ? new Date(c.connectedAt).toLocaleTimeString() : "active",
          }));
          setConnectedList(list);
        }
      } catch {
        // Hydration fallback
      }
    }
    loadConnections();
    return () => {
      mounted = false;
    };
  }, []);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/connections/provider-connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider_id: selectedProvider.id,
          api_key: apiKey.trim(),
          base_url: baseUrl.trim() || selectedProvider.defaultBaseUrl || undefined,
        }),
      });

      const data = (await res.json()) as any;
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to register inference provider");
      }

      setConnectedList((prev) => [
        ...prev.filter((p) => p.providerId !== selectedProvider.id),
        {
          providerId: selectedProvider.id,
          credentialRef: data.credentialRef,
          keyHint: data.keyHint,
          modelCount: data.modelCount || (data.routes ? data.routes.length : 1),
          connectedAt: new Date().toLocaleTimeString(),
        },
      ]);

      setFeedback({
        type: "success",
        message: `Successfully connected ${selectedProvider.name}! Discovered ${data.modelCount} authorized models.`,
      });
      setApiKey("");
      setBaseUrl("");
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "Connection failed. Please check the API key.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border-[var(--iw-border)] border rounded-xl p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-gray-900">
              Direct Inference Providers & Model Fabric
            </h3>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Connect your own LLM API keys. Models dynamically resolve through the governed
            Model Gateway. Credentials remain sovereign in the tenant credential store and are
            never logged.
          </p>
        </div>
        <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          <Shield className="w-3 h-3 text-emerald-600" />
          Sovereign Keys
        </span>
      </div>

      {/* Connected Providers List */}
      {connectedList.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Connected Tenant Providers ({connectedList.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {connectedList.map((cp) => (
              <div
                key={cp.providerId}
                className="flex items-center justify-between p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/40 text-xs"
              >
                <div>
                  <div className="font-semibold text-gray-900 capitalize flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    {cp.providerId}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {cp.modelCount} models • {cp.keyHint}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-white px-1.5 py-0.5 rounded border border-emerald-100">
                  Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Provider Selector & Form */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
        {/* Provider List */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-700 block mb-1">
            Select Provider
          </label>
          <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
            {PROVIDER_OPTIONS.map((provider) => (
              <button
                key={provider.id}
                type="button"
                onClick={() => {
                  setSelectedProvider(provider);
                  setBaseUrl(provider.defaultBaseUrl || "");
                  setFeedback(null);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                  selectedProvider.id === provider.id
                    ? "bg-indigo-50 border border-indigo-200 text-indigo-900 font-medium"
                    : "hover:bg-gray-50 border border-transparent text-gray-700"
                }`}
              >
                <div className="flex flex-col">
                  <span>{provider.name}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{provider.badge}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleConnect} className="md:col-span-2 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-800">
              Configure {selectedProvider.name}
            </span>
            <a
              href={selectedProvider.docsUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium"
            >
              Get API Key <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <p className="text-xs text-gray-500">{selectedProvider.description}</p>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-gray-400" />
              API Key (Secret)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={selectedProvider.placeholder}
              required
              className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono bg-white"
            />
          </div>

          {(selectedProvider.defaultBaseUrl || selectedProvider.driverType === "openai-compatible") && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700">
                Custom Endpoint / Base URL (Optional)
              </label>
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder={selectedProvider.defaultBaseUrl || "https://api.your-gateway.com/v1"}
                className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono bg-white"
              />
            </div>
          )}

          {feedback && (
            <div
              className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isSubmitting || !apiKey.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Verifying Route...
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Save & Authorize Provider
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
