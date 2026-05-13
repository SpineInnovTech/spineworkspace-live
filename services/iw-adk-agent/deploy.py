"""
Deploy IW Twin Agent to Vertex AI as a Reasoning Engine (Agent Garden).
Run: python deploy.py
"""

import os
import vertexai
from vertexai.preview import reasoning_engines

GCP_PROJECT  = "integratewise-4a649"
GCP_LOCATION = "us-central1"
GCP_BUCKET   = f"gs://{GCP_PROJECT}-agent-staging"

vertexai.init(project=GCP_PROJECT, location=GCP_LOCATION)

def deploy():
    from agent import root_agent

    print("Deploying IW Twin Agent to Vertex AI Reasoning Engine...")
    print(f"Project: {GCP_PROJECT} | Location: {GCP_LOCATION}")

    app = reasoning_engines.AdkApp(
        agent=root_agent,
        enable_tracing=True,
    )

    remote_app = reasoning_engines.ReasoningEngine.create(
        app,
        requirements=[
            "google-adk>=1.18.0",
            "google-cloud-aiplatform>=1.125.0",
            "httpx>=0.26.0",
        ],
        display_name="IW Twin Agent",
        description=(
            "IntegrateWise Twin — governed intelligence over the Adaptive Spine. "
            "Account health, entity classification, signal detection. "
            "gemini-2.5-pro (1M context) + CF Workers AI edge inference."
        ),
        extra_packages=[],
        env_vars={
            "CF_ACCOUNT_ID": os.getenv("CF_ACCOUNT_ID", "a1bbbb12a32cdbb68dd170b09fe8b5f3"),
            "CF_WORKERS_AI_TOKEN": os.getenv("CF_WORKERS_AI_TOKEN", ""),
        },
    )

    print(f"\nDEPLOYED: {remote_app.resource_name}")
    print(f"Query with:")
    print(f'  remote_app.query(input="Assess account health for acct_123 ...")')
    return remote_app


if __name__ == "__main__":
    deploy()
