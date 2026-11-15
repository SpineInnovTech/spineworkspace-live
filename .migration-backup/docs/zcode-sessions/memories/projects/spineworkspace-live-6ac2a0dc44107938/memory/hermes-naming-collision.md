---
name: hermes-naming-collision
description: Four distinct "Hermes" entities identified — canonical runtime, CLI
  tool, HF model, and accidental subagent
metadata:
  node_type: memory
  type: reference
  originSessionId: sess_9e25de8d-3eb6-4d0e-96c0-6429f0989869
---

## Four "Hermes" Entities — Naming Collision Resolved

| Entity                        | Nature                                                                                                                                              | Location                                                                                                  |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **HERMES (canonical)**        | SpineWorkspace governed execution worker; executes pre-authorized commands only; never writes Spine truth; reconciled outcomes promoted via Pipeline | `services/hermes/`                                                                                        |
| **Hermes Agent CLI**          | Nous Research third-party AI assistant tool                                                                                                         | `~/.hermes` → Dropbox `Tool-Memories/hermes/` (SOUL.md: "You are Hermes Agent… created by Nous Research") |
| **Hermes-3-Llama-3.1-70B**    | LLM powering the CLI tool; also exposed via HF Router in ZCode config                                                                               | HuggingFace                                                                                               |
| **`hermes.md` (my subagent)** | Accidental collision — OpenCode subagent built around HF model                                                                                      | `.opencode/agents/hermes.md`                                                                              |

**Resolution:** Rename `.opencode/agents/hermes.md` → `reasoning-agent.md` to avoid collision with canonical HERMES and Nous Research tool. The canonical HERMES in `services/hermes/` is the Execution Fabric orchestrator with its own law: _"Hermes executes already-authorized execution commands… never writes canonical Spine truth — reconciled outcomes are promoted through the Pipeline."_
