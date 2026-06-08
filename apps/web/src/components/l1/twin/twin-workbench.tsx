/**
 * Twin Workbench — L3 Surface
 *
 * Embeds Open WebUI (Agent Zero + Grok-4.3) inside the L1 workspace.
 * The Twin reads from Spine via MCP. No separate login needed.
 *
 * Mode A: Embedded iframe (default, stays in the app)
 * Mode B: Full page (opens in new tab via handoff)
 *
 * Context is passed via:
 * 1. URL params (iw_context, iw_domain, iw_prompt)
 * 2. sessionStorage handoff envelope
 * 3. MCP tools scope to tenant automatically
 */
"use client";

import { useState } from "react";
import { useAuth } from "@/components/core/auth/auth-provider";
import {
  TWIN_OWUI_BASE_URL,
  buildTwinOwuiUrl,
  openTwinWorkbench,
  type TwinHandoffContext,
} from "@/lib/twin-owui-handoff";

interface TwinWorkbenchProps {
  /** Pre-fill context (from entity360, signal, or L2 insight) */
  context?: TwinHandoffContext;
  /** Force full-page mode (new tab) */
  fullPage?: boolean;
}

export function TwinWorkbench({ context, fullPage }: TwinWorkbenchProps) {
  const { user } = useAuth();
  const [mode, setMode] = useState<"embedded" | "popout">("embedded");

  const handoffCtx: TwinHandoffContext = {
    domain: user?.role === "owner" ? "bizops" : (user as any)?.department || "general",
    source: "l1",
    ...context,
  };

  const owuiUrl = buildTwinOwuiUrl(handoffCtx);

  if (fullPage) {
    openTwinWorkbench(handoffCtx);
    return null;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header bar */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b"
        style={{
          background: "var(--iw-forest-deep, #0F2218)",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold" style={{ color: "var(--iw-paper)" }}>
            🧠 Twin Workbench
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: "var(--iw-gold, #B8943F)", color: "var(--iw-forest-deep)" }}
          >
            Grok-4.3
          </span>
          <span className="text-xs" style={{ color: "var(--iw-paper-dark, #E8E2D4)" }}>
            Agent Zero • Voice Ready
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode(mode === "embedded" ? "popout" : "embedded")}
            className="text-xs px-2 py-1 rounded"
            style={{ color: "var(--iw-paper-dark)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            {mode === "embedded" ? "↗ Pop Out" : "↙ Embed"}
          </button>
          <button
            onClick={() => openTwinWorkbench(handoffCtx)}
            className="text-xs px-2 py-1 rounded"
            style={{ background: "var(--iw-gold)", color: "var(--iw-forest-deep)" }}
          >
            Full Mode
          </button>
        </div>
      </div>

      {/* OWUI Embedded */}
      {mode === "embedded" ? (
        <iframe
          src={owuiUrl}
          className="flex-1 w-full border-0"
          allow="microphone; clipboard-write"
          title="IW Twin (Agent Zero)"
          style={{ minHeight: "600px" }}
        />
      ) : (
        <div
          className="flex-1 flex items-center justify-center"
          style={{ background: "var(--iw-paper)" }}
        >
          <div className="text-center">
            <p className="text-lg font-semibold" style={{ color: "var(--iw-forest)" }}>
              Twin is open in a separate window
            </p>
            <p className="text-sm mt-2" style={{ color: "var(--iw-ink-muted)" }}>
              Context has been synced. Switch to that tab to continue.
            </p>
            <button
              onClick={() => setMode("embedded")}
              className="mt-4 px-4 py-2 rounded text-sm"
              style={{ background: "var(--iw-forest)", color: "var(--iw-paper)" }}
            >
              Return to Embedded View
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TwinWorkbench;
