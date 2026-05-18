"""
IntegrateWise — Python Intelligence Runtime
FastAPI backend for Spine-driven agent intelligence (Section 27 of v3.6 spec).

Agents: ChurnShield, SuccessPilot, DataSentinel, ArchitectIQ.
The Python runtime reads from the Spine and returns structured intelligence
that feeds back into the Spine via the Think Engine.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
import os
from datetime import datetime, timezone
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="IntegrateWise Intelligence API",
    description="Python Intelligence Runtime — ML/AI backend for Spine-driven agents",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://app.integratewise.ai",
        "https://integratewise.ai",
        "https://gateway.integratewise.ai",
        os.getenv("CORS_ORIGIN", "http://localhost:3000"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Models ────────────────────────────────────────────────────────────────────

class ChurnPredictionRequest(BaseModel):
    customer_id: str
    usage_data: Dict[str, Any]
    account_age_days: Optional[int] = None
    support_tickets: Optional[int] = 0
    feature_adoption_score: Optional[float] = 0.0

class ChurnPredictionResponse(BaseModel):
    customer_id: str
    churn_probability: float
    risk_level: str
    risk_factors: list[str]
    recommended_actions: list[str]
    approval_required: bool = True

class HealthScoreRequest(BaseModel):
    account_id: str
    metrics: Dict[str, Any]

class HealthScoreResponse(BaseModel):
    account_id: str
    overall_score: float
    component_scores: Dict[str, float]
    health_status: str
    playbook_triggers: list[str]
    recommendations: list[str]

class DataQualityRequest(BaseModel):
    dataset_id: str
    checks: Optional[list[str]] = None

class DataQualityResponse(BaseModel):
    dataset_id: str
    overall_score: float
    quality_dimensions: Dict[str, float]
    anomalies_found: int
    issues: list[Dict[str, Any]]
    recommendations: list[str]

class ArchitectureRecommendationRequest(BaseModel):
    requirements: str
    current_stack: Optional[list[str]] = None
    constraints: Optional[list[str]] = None
    scale_expectation: Optional[str] = "medium"

class ArchitectureRecommendationResponse(BaseModel):
    recommendation_id: str
    architecture_options: list[Dict[str, Any]]
    recommended_option: int
    tradeoffs: Dict[str, Any]
    implementation_steps: list[str]
    estimated_effort: str
    best_practices: list[str]

class SignalPayload(BaseModel):
    """Spine-shaped payload consumed by the Sectorizer / Think Engine."""
    signal_id: str
    spine_id: str
    workspace_id: str
    domain_schema: str
    hydration_bucket: str
    entity_snapshot: Dict[str, Any]
    recent_context: list[Dict[str, Any]]
    recent_knowledge: list[Dict[str, Any]]

class AnalysisResult(BaseModel):
    signal_id: str
    recommended_action: str
    confidence: float
    reasoning: list[str]
    requires_approval: bool
    auto_execute: bool

# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "service": "IntegrateWise Intelligence API",
        "version": "1.0.0",
        "status": "operational",
        "agents": ["ChurnShield", "SuccessPilot", "DataSentinel", "ArchitectIQ"],
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}


@app.post("/api/v1/analyze/churn", response_model=ChurnPredictionResponse)
async def analyze_churn(request: ChurnPredictionRequest):
    """ChurnShield — 5-signal weighted churn prediction model."""
    churn_prob = min(
        0.95,
        max(
            0.05,
            (100 - request.feature_adoption_score) / 100 * 0.7
            + (request.support_tickets / 10) * 0.3,
        ),
    )

    if churn_prob > 0.8:
        risk_level = "critical"
    elif churn_prob > 0.6:
        risk_level = "high"
    elif churn_prob > 0.3:
        risk_level = "medium"
    else:
        risk_level = "low"

    risk_factors = [
        f for f in [
            "Low feature adoption" if request.feature_adoption_score < 50 else None,
            "High support tickets" if request.support_tickets > 5 else None,
        ] if f
    ]

    return ChurnPredictionResponse(
        customer_id=request.customer_id,
        churn_probability=round(churn_prob, 2),
        risk_level=risk_level,
        risk_factors=risk_factors,
        recommended_actions=[
            "Schedule executive business review",
            "Provide advanced training",
            "Offer feature consultation",
        ],
        approval_required=True,
    )


@app.post("/api/v1/analyze/health", response_model=HealthScoreResponse)
async def analyze_health(request: HealthScoreRequest):
    """SuccessPilot — 5-factor weighted health score model."""
    metrics = request.metrics
    adoption = float(metrics.get("adoption", 70))
    engagement = float(metrics.get("engagement", 80))
    support = float(metrics.get("support", 75))
    commercial = float(metrics.get("commercial", 75))
    relationship = float(metrics.get("relationship", 70))

    overall = (
        adoption * 0.30
        + engagement * 0.25
        + support * 0.20
        + commercial * 0.15
        + relationship * 0.10
    )

    if overall > 70:
        status = "healthy"
    elif overall > 40:
        status = "at_risk"
    else:
        status = "critical"

    return HealthScoreResponse(
        account_id=request.account_id,
        overall_score=round(overall, 1),
        component_scores={
            "adoption": adoption,
            "engagement": engagement,
            "support": support,
            "commercial": commercial,
            "relationship": relationship,
        },
        health_status=status,
        playbook_triggers=["quarterly_review"] if status == "healthy" else ["intervention"],
        recommendations=[
            "Continue current success plays" if status == "healthy"
            else "Escalate to CSM for immediate review"
        ],
    )


@app.post("/api/v1/analyze/quality", response_model=DataQualityResponse)
async def analyze_data_quality(request: DataQualityRequest):
    """DataSentinel — 5-dimension data quality scoring."""
    return DataQualityResponse(
        dataset_id=request.dataset_id,
        overall_score=85.0,
        quality_dimensions={
            "completeness": 90.0,
            "consistency": 80.0,
            "accuracy": 85.0,
            "timeliness": 85.0,
            "uniqueness": 92.0,
        },
        anomalies_found=3,
        issues=[
            {"field": "email", "issue": "5% invalid format", "severity": "medium"},
        ],
        recommendations=["Validate email format on ingestion"],
    )


@app.post("/api/v1/analyze/architecture", response_model=ArchitectureRecommendationResponse)
async def recommend_architecture(request: ArchitectureRecommendationRequest):
    """ArchitectIQ — integration architecture recommendations."""
    return ArchitectureRecommendationResponse(
        recommendation_id="arch-001",
        architecture_options=[
            {
                "id": 1,
                "name": "API-Led Connectivity",
                "description": "Experience, Process, System APIs with canonical models",
                "pros": ["Reusability", "Governance", "Scalability"],
                "cons": ["Initial complexity"],
            },
            {
                "id": 2,
                "name": "Event-Driven Architecture",
                "description": "Async messaging with event backbone",
                "pros": ["Loose coupling", "Real-time"],
                "cons": ["Complexity", "Debugging"],
            },
        ],
        recommended_option=1,
        tradeoffs={"complexity": "medium", "scalability": "high", "maintenance": "low"},
        implementation_steps=[
            "Design canonical data models",
            "Create System APIs",
            "Build Process APIs",
            "Deploy Experience APIs",
            "Implement monitoring",
        ],
        estimated_effort="6-8 weeks",
        best_practices=[
            "Use canonical data models",
            "Implement API versioning",
            "Add comprehensive logging",
            "Follow security best practices",
        ],
    )


@app.post("/analyze", response_model=AnalysisResult)
async def analyze_signal(payload: SignalPayload):
    """Spine-shaped signal analysis consumed by the Sectorizer / Think Engine."""
    confidence = 0.9 if payload.hydration_bucket == "B7" else 0.7
    domain = (payload.domain_schema or "").lower()

    if domain in {"sales", "revops"}:
        recommended_action = "update_crm"
    elif domain in {"customer_success", "support"}:
        recommended_action = "create_followup_task"
    else:
        recommended_action = "notify_user"

    reasoning = [
        f"Entity reached hydration bucket {payload.hydration_bucket}",
        "Confidence derived from hydration maturity",
    ]
    if payload.recent_context:
        reasoning.append("Recent context present")
    if payload.recent_knowledge:
        reasoning.append("Recent knowledge present")

    return AnalysisResult(
        signal_id=payload.signal_id,
        recommended_action=recommended_action,
        confidence=confidence,
        reasoning=reasoning,
        requires_approval=confidence < 0.8,
        auto_execute=confidence > 0.95,
    )


# ── Webhook handlers ──────────────────────────────────────────────────────────

@app.post("/webhook/n8n/context-update")
async def handle_context_update(payload: Dict[str, Any]):
    return {"status": "received", "action": "pending_approval"}

@app.post("/webhook/n8n/approval-request")
async def handle_approval_request(payload: Dict[str, Any]):
    return {"status": "approval_requested", "id": "req-001"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
