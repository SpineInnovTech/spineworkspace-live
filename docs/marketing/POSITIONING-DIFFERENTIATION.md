# Positioning & Differentiation — Spine Workspace

**Status:** Canon-aligned positioning statement (source for marketing + narrative)
**Authority:** Subordinate to `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` and the claim rules in `MARKETING-CLAIM-VALIDATION-GATE.md`. Positioning, not a product-behavior claim.
**Posture:** Customer Zero / Controlled Beta. Cross-host continuity and "connected" states are **design intent** until runtime-proven.

---

## The thing that is NOT the difference

> People have data. Tools have data. AI builds its context from them.

This is true of every assistant, copilot, and agent platform in the market. It is table stakes. We do not lead with it and we do not claim it as a differentiator.

---

## Primary public message

**One workbench for people and AI.**

**AI builds the context. Humans keep the authority.**

The homepage introduces one shared human–AI Workbench first, followed by the approval,
context and memory boundaries, and then the customer's ecosystem. "Keep your tools.
Keep your AI. Connect your ecosystem." is the connectivity section, not the hero.
Supported integrations bring permitted business context into shared work; this does not
claim universal host support, automatic inheritance of private host connectors,
or unrestricted memory sharing.

## The primary difference

**The human and the AI work on the same business context, in one workspace, where the human keeps control.**

- **Same business context, not a side channel.** The AI does not reason in a separate chat with its own private scratchpad. The same governed Spine context feeds both the user's projection and the AI's projection. Separate continuity, shared reality.
- **Agents do the hard work.** Agents collect context from diversified, scattered tools, organize it into the Spine, project it by relevance, and surface **proposals together with the context behind them**.
- **The user decides.** The AI proposes; the user approves or declines. Governance enforces that a human decides on any consequential effect. The user retains control of their work in one workspace.
- **Useful from day one.** One workspace, ready to work in, with no reengineering. Not a blank canvas the user has to assemble, and not a setup wizard that blocks work.

> Humans govern. AI helps. Spine preserves continuity.

---

## Why it is defensible

**We do not reinvent connections — we establish continuity across the ones already there.**

- The user keeps working in their **host environment** (ChatGPT, Claude, and similar) and through their **existing connectors, apps, and MCP servers**.
- Connection ownership stays with the environment that created it: **host-controlled → managed provider → IW-native** (AGENTS.md Capability-First Connectivity Canon). We federate; we do not rebuild.
- **Spine Network MCP is the continuity layer** (`iw-spine-network`): the single authenticated entry that threads already-connected hosts and tools into one governed Business Context Spine and one continuous work loop. It is designed to preserve permitted continuity across supported connections — not a second data plane, not a new memory authority, and not a replacement for a host's native capabilities.

The moat is the **continuity + shared-context + governed-control layer on top of an ecosystem the user already owns** — not another AI assistant, integration marketplace, or agent platform.

---

## Common positioning mistakes to avoid

| Mistake | Correction |
|---|---|
| Leading with "AI builds context from your data" | That is everyone's story; lead with shared context + user control + continuity. |
| Presenting **Account 360** (or any rich domain view) as a day-one entry feature | Account 360 is an *output the Spine assembles over time*. Day one is one ready-to-work workspace. |
| Implying we connect/integrate the tools for the user | We **reuse** the user's existing hosts, connectors, and apps; Spine Network MCP adds continuity across them. |
| "Continues across hosts" / "fully connected" as present fact | Design intent until runtime-proven (Claim Validation Gate). Qualify or omit. |
| Framing the AI as autonomous | The AI proposes; the human decides; Governance gates consequential action. |

---

## One-paragraph version

Spine Workspace is one workspace where a person and their AI work on the **same** governed business context. Agents do the heavy lifting — pulling context from the scattered tools and hosts the user already uses, organizing it into the Spine, and surfacing proposals with the evidence behind them — while the user stays in control and decides what actually happens. We do not reinvent the user's connections: compatible hosts, connectors, apps, and MCP servers can be reused where their capabilities are exposed and authorized. **Spine Network MCP gives compatible hosts access to governed Spine context; host-owned connection reuse requires a supported route and its own permissions**. The result is useful from day one, without reengineering, and defensible because it is a continuity and governed-control layer on top of the ecosystem the user already owns — not another assistant, marketplace, or agent platform.
