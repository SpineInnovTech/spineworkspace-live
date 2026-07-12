/**
 * Twin Ambient Panel — Displays Twin 2.0 Pro briefings & suggestions
 * Positioned bottom-right on dashboard
 * Connects to the intelligence service Twin 2.0 Pro orchestrator
 */
import { useState, useEffect } from "react";
import { Sparkles, ChevronDown, Zap, Brain, AlertCircle, Loader2 } from "lucide-react";
import { getTwinBriefing } from "../../api/twin-briefing";

interface BriefingSection {
  title: string;
  content: string;
  icon?: React.ReactNode;
  type?: "info" | "warning" | "success";
}

interface TwinBriefing {
  id: string;
  briefing: string;
  playbook?: any;
  sections: BriefingSection[];
  confidence: number;
  timestamp: number;
  status: "ready" | "processing" | "idle";
}

export function TwinAmbientPanel() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [briefing, setBriefing] = useState<TwinBriefing | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch Twin briefing on mount or on demand
  useEffect(() => {
    const fetchBriefing = async () => {
      setLoading(true);
      try {
        const data = await getTwinBriefing();

        if (data) {
          setBriefing({
            id: data.id || `briefing-${Date.now()}`,
            briefing: data.briefing || "No briefing available.",
            playbook: data.playbook,
            sections: data.sections || parseBriefingToSections(data.briefing),
            confidence: data.confidence || 0.8,
            timestamp: data.timestamp || Date.now(),
            status: data.status || "ready",
          });
        } else {
          setBriefing(null);
        }
      } catch (err) {
        console.error("[Twin Panel] Failed to fetch briefing:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBriefing();
    // Refresh briefing every 5 minutes
    const interval = setInterval(fetchBriefing, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const parseBriefingToSections = (briefingText: string): BriefingSection[] => {
    const sections: BriefingSection[] = [];
    const lines = briefingText.split("\n");
    let currentSection: BriefingSection | null = null;

    for (const line of lines) {
      if (line.startsWith("## ") || line.startsWith("### ")) {
        if (currentSection) sections.push(currentSection);
        const title = line.replace(/^#+\s/, "");
        currentSection = {
          title,
          content: "",
          icon: <Brain className="w-4 h-4" />,
          type: "info",
        };
      } else if (line.startsWith("**") && line.includes(":")) {
        // Subsection
        if (currentSection) {
          currentSection.content += line + "\n";
        }
      } else if (currentSection) {
        currentSection.content += line + "\n";
      }
    }

    if (currentSection) sections.push(currentSection);
    return sections;
  };

  if (loading) {
    return (
      <div className="fixed bottom-6 right-6 w-80 bg-card border border-border rounded-lg shadow-lg p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Twin is thinking...
        </div>
      </div>
    );
  }

  if (!briefing) {
    return null;
  }

  // Collapsed view
  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
        title="Open Twin briefing"
      >
        <Sparkles className="w-6 h-6" />
      </button>
    );
  }

  // Expanded view
  return (
    <div className="fixed bottom-6 right-6 w-96 max-h-[600px] bg-card border border-border rounded-lg shadow-lg overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <div>
            <div className="font-semibold text-sm">Twin 2.0 Pro</div>
            <div className="text-xs opacity-80">Your AI Mind</div>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(false)}
          className="hover:bg-white/20 rounded p-1 transition-colors"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="overflow-y-auto flex-1 p-4 space-y-4">
        {/* Confidence badge */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Zap className="w-3 h-3" />
          {Math.round(briefing.confidence * 100)}% confidence
        </div>

        {/* Briefing sections */}
        {briefing.sections.map((section, idx) => (
          <div key={idx} className="space-y-2">
            <div className="flex items-center gap-2">
              {section.icon || <Brain className="w-4 h-4" />}
              <h4 className="font-semibold text-sm">{section.title}</h4>
              {section.type === "warning" && (
                <AlertCircle className="w-4 h-4 text-yellow-600" />
              )}
            </div>
            <div className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {section.content.trim().slice(0, 300)}
              {section.content.length > 300 && "..."}
            </div>
          </div>
        ))}

        {/* Playbook if present */}
        {briefing.playbook && briefing.playbook.steps && (
          <div className="bg-secondary/30 rounded p-3 space-y-2">
            <div className="font-semibold text-xs flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Suggested Actions
            </div>
            {briefing.playbook.steps.slice(0, 3).map((step: any, idx: number) => (
              <div key={idx} className="text-xs bg-card p-2 rounded border border-border/50">
                <div className="font-mono text-primary">{step.tool}</div>
                <div className="text-muted-foreground">{step.description}</div>
              </div>
            ))}
            {briefing.playbook.steps.length > 3 && (
              <div className="text-xs text-muted-foreground">
                +{briefing.playbook.steps.length - 3} more actions
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border px-4 py-3 bg-secondary/30 flex items-center justify-between text-xs text-muted-foreground">
        <div>Updated just now</div>
        <button className="text-primary hover:underline">View full briefing →</button>
      </div>
    </div>
  );
}
