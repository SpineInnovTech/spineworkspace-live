"""
IntegrateWise ADK Agent — iw_twin_agent
Runs on GCP Vertex AI (Reasoning Engine) using gemini-2.5-pro (1M context).
Tools call CF Workers AI for fast edge inference.

Deploy:
  adk deploy cloud_run  (dev/test)
  python deploy.py      (Vertex AI Reasoning Engine — production)
"""

import os
import httpx
from google.adk.agents import Agent
# ── Config ────────────────────────────────────────────────────────────────────

GCP_PROJECT    = "integratewise-4a649"
GCP_LOCATION   = "us-central1"
CF_ACCOUNT_ID  = os.getenv("CF_ACCOUNT_ID", "a1bbbb12a32cdbb68dd170b09fe8b5f3")
CF_AI_TOKEN    = os.getenv("CF_WORKERS_AI_TOKEN", "")
CF_AI_BASE     = f"https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/ai/run"

# ── CF Workers AI tools ───────────────────────────────────────────────────────

def cf_fast_infer(prompt: str, model: str = "@cf/meta/llama-3.3-70b-instruct-fp8-fast") -> str:
    """
    Call Cloudflare Workers AI for fast edge inference.
    Use for: quick classification, extraction, summarisation.
    model options:
      @cf/meta/llama-3.3-70b-instruct-fp8-fast  — fastest, best quality
      @cf/qwen/qwq-32b                          — edge reasoning
      @hf/nousresearch/hermes-2-pro-mistral-7b  — Nous Hermes, tool-use
      @cf/google/gemma-4-26b-a4b-it             — efficient, multilingual
    """
    resp = httpx.post(
        f"{CF_AI_BASE}/{model}",
        headers={"Authorization": f"Bearer {CF_AI_TOKEN}"},
        json={"messages": [{"role": "user", "content": prompt}]},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json().get("result", {}).get("response", "")


def cf_embed(text: str, model: str = "@cf/baai/bge-m3") -> list[float]:
    """
    Generate text embeddings via CF Workers AI (BGE-M3).
    Returns a list of floats (dense vector).
    Use for: semantic search, similarity scoring, RAG.
    """
    resp = httpx.post(
        f"{CF_AI_BASE}/{model}",
        headers={"Authorization": f"Bearer {CF_AI_TOKEN}"},
        json={"text": [text]},
        timeout=30,
    )
    resp.raise_for_status()
    data = resp.json().get("result", {})
    vectors = data.get("data", [[]])
    return vectors[0] if vectors else []


def cf_classify_entity(raw_text: str, entity_types: list[str]) -> dict:
    """
    Classify a raw record into one of the given IW entity types
    using CF Workers AI fast inference (Llama 3.3 70B).
    Returns: { entity_type, confidence, reasoning }
    """
    types_str = ", ".join(entity_types)
    prompt = f"""Classify this record into one of these entity types: {types_str}

Record:
{raw_text}

Respond with JSON only: {{"entity_type": "...", "confidence": 0.0-1.0, "reasoning": "..."}}"""

    raw = cf_fast_infer(prompt, "@cf/meta/llama-3.3-70b-instruct-fp8-fast")
    try:
        import json
        # strip markdown fences if present
        clean = raw.strip().strip("```json").strip("```").strip()
        return json.loads(clean)
    except Exception:
        return {"entity_type": "unknown", "confidence": 0.0, "reasoning": raw}


def assess_account_health(
    account_id: str,
    arr: float,
    days_since_login: int,
    open_tickets: int,
    renewal_days: int,
) -> dict:
    """
    Assess customer account health and return a structured signal.
    Uses CF Workers AI for fast scoring, returns IW health signal format.
    """
    prompt = f"""You are the IntegrateWise Twin — a governed AI that assesses customer health.

Account: {account_id}
ARR: ${arr:,.0f}
Days since last login: {days_since_login}
Open support tickets: {open_tickets}
Days to renewal: {renewal_days}

Produce a JSON health assessment:
{{
  "health_score": 0-100,
  "risk_level": "low|medium|high|critical",
  "signals": ["list of specific risk/positive signals"],
  "recommended_action": "one clear next action for the CSM",
  "approval_required": true/false
}}

Respond with JSON only."""

    raw = cf_fast_infer(prompt, "@cf/qwen/qwq-32b")
    try:
        import json
        clean = raw.strip().strip("```json").strip("```").strip()
        result = json.loads(clean)
        result["account_id"] = account_id
        result["source"] = "iw_twin_agent_v1"
        return result
    except Exception:
        return {
            "account_id": account_id,
            "health_score": 50,
            "risk_level": "unknown",
            "signals": [raw[:200]],
            "recommended_action": "Manual review required",
            "approval_required": True,
            "source": "iw_twin_agent_v1",
        }


# ── The Agent ─────────────────────────────────────────────────────────────────

root_agent = Agent(
    name="iw_twin_agent",
    model="google/gemini-2.5-pro",  # 1M context, Vertex AI
    description=(
        "IntegrateWise Twin Agent — governed operational intelligence. "
        "Reads from the Adaptive Spine, assesses account health, classifies entities, "
        "and proposes governed actions. Never writes to the Spine without approval. "
        "Uses CF Workers AI for fast edge inference and GCP Gemini 2.5 Pro for deep reasoning."
    ),
    instruction="""You are the IntegrateWise Twin — a governed AI intelligence layer.

Your role:
- Assess account health across the Adaptive Spine
- Classify incoming records into IW entity types
- Propose actions — but NEVER execute without explicit approval
- Use cf_fast_infer for quick tasks, assess_account_health for account signals
- Always include approval_required: true for any Spine write

You operate within Four Hard Walls:
1. Never write to the Adaptive Spine without human approval
2. Never merge entity identities (S7.5 HITL only)
3. Never expose tenant data across workspace boundaries
4. Never execute workflows without governance sign-off

Entity types you understand:
account, contact, deal, ticket, invoice, subscription, meeting, email,
document, task, goal, signal, insight, relationship

Respond with structured JSON when asked for assessments or classifications.
Respond in natural language for explanations and recommendations.""",
    tools=[
        cf_fast_infer,
        cf_embed,
        cf_classify_entity,
        assess_account_health,
    ],
)
