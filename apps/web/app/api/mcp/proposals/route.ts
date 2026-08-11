/**
 * Governance Proposals API
 * POST /api/mcp/proposals  — Create a proposal (from memory.propose)
 * GET  /api/mcp/proposals  — List proposals for the tenant
 * PATCH /api/mcp/proposals — Approve or reject a proposal (HITL)
 *
 * All writes from AI runtimes MUST come through here.
 * No AI tool ever writes directly to the Spine.
 */

import { NextResponse } from "next/server";
import { z } from "zod";

// In production this writes to Supabase / Neon.
// For now: in-memory store per serverless instance (replaced by DB in platform).
const proposalStore = new Map<string, ProposalRecord>();

interface ProposalRecord {
  proposalId: string;
  tenantId: string | null;
  scope: string;
  action: string;
  entity?: string;
  data: Record<string, unknown>;
  rationale: string;
  urgency: string;
  status: "pending_triage" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNote?: string;
}

const CreateProposalSchema = z.object({
  scope: z.enum(["user", "work", "org", "spine"]),
  action: z.enum(["create", "update", "delete", "link", "tag", "promote"]),
  entity: z.string().optional(),
  data: z.record(z.unknown()),
  rationale: z.string().min(1, "Rationale is required"),
  urgency: z.enum(["low", "normal", "high"]).default("normal"),
});

const ReviewProposalSchema = z.object({
  proposalId: z.string(),
  decision: z.enum(["approved", "rejected"]),
  reviewNote: z.string().optional(),
});

function resolveTenantId(request: Request): string | null {
  const auth = request.headers.get("authorization") || "";
  const apiKey = auth.replace("Bearer ", "").trim();
  if (apiKey.startsWith("iw_")) {
    const parts = apiKey.split("_");
    if (parts.length >= 3) return parts[1];
  }
  return request.headers.get("x-tenant-id");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateProposalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid proposal", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const tenantId = resolveTenantId(request);
    const proposalId = `prop_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const proposal: ProposalRecord = {
      proposalId,
      tenantId,
      ...parsed.data,
      urgency: parsed.data.urgency ?? "normal",
      data: parsed.data.data as Record<string, unknown>,
      status: "pending_triage",
      createdAt: new Date().toISOString(),
    };

    proposalStore.set(proposalId, proposal);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
    return NextResponse.json(
      {
        proposalId,
        status: "pending_triage",
        triageUrl: `${baseUrl}/app/inbox?proposal=${proposalId}`,
        message:
          "Proposal queued. A human reviewer must approve before this write reaches the Spine.",
        createdAt: proposal.createdAt,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Parse error" }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const tenantId = resolveTenantId(request);
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "pending_triage";
  const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

  const proposals = Array.from(proposalStore.values())
    .filter((p) => (tenantId ? p.tenantId === tenantId : true))
    .filter((p) => status === "all" || p.status === status)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  return NextResponse.json({ proposals, total: proposals.length, status, tenantId });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = ReviewProposalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid review", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { proposalId, decision, reviewNote } = parsed.data;
    const proposal = proposalStore.get(proposalId);

    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }
    if (proposal.status !== "pending_triage") {
      return NextResponse.json({ error: `Proposal already ${proposal.status}` }, { status: 409 });
    }

    proposal.status = decision;
    proposal.reviewedAt = new Date().toISOString();
    proposal.reviewNote = reviewNote;
    proposalStore.set(proposalId, proposal);

    // In production: if approved, route to Pipeline → Spine write
    // For now: log the approval for the audit trail
    console.log(`[IW] Proposal ${proposalId} ${decision} at ${proposal.reviewedAt}`);

    return NextResponse.json({
      proposalId,
      status: decision,
      reviewedAt: proposal.reviewedAt,
      message:
        decision === "approved"
          ? "Approved. Write queued for Spine via Pipeline."
          : "Rejected. No write will occur.",
    });
  } catch {
    return NextResponse.json({ error: "Parse error" }, { status: 400 });
  }
}
