import { generateText } from "ai";
import { NextResponse } from "next/server";
import { fetchAiBoundedContext } from "@/lib/ai-bounded-context";

const UNTRUSTED_IDENTITY_KEYS = new Set([
  "tenantId",
  "tenant_id",
  "workspaceId",
  "workspace_id",
  "role",
  "roles",
  "department",
  "admin",
  "permissions",
]);

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    for (const key of UNTRUSTED_IDENTITY_KEYS) {
      if (key in body) {
        return NextResponse.json(
          { error: "UNTRUSTED_IDENTITY_REJECTED", field: key },
          { status: 403 }
        );
      }
    }

    const bounded = await fetchAiBoundedContext(request.headers, message);
    if (bounded.status === "unauthenticated") {
      return NextResponse.json(
        {
          error: "AUTHENTICATION_REQUIRED",
          response:
            "Sign in to use AI chat. Business context is only available through authorized server-side context assembly.",
        },
        { status: 401 }
      );
    }
    if (bounded.status === "unavailable") {
      return NextResponse.json(
        {
          error: bounded.code,
          response:
            "Authorized business context is unavailable right now. I cannot answer from broad legacy data sources.",
          context_state: "degraded",
        },
        { status: 503 }
      );
    }

    const contextString = `
You are an AI assistant for SpineWorkspace.

You may reason only over the following authorized bounded context assembled by the server:
${bounded.summary}

Bundle snapshot (authorized projection only):
${JSON.stringify(
  {
    selection: bounded.bundle.selection,
    evidence: bounded.bundle.evidence?.items?.slice(0, 5),
    knowledge: bounded.bundle.knowledge?.items?.slice(0, 5),
    capabilities: bounded.bundle.capabilities?.slice(0, 10),
  },
  null,
  2
)}

User Question: ${message}

Provide a helpful, concise response grounded in the authorized context above.
If the context does not contain enough information, say so explicitly and do not invent business facts.
`;

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: contextString,
    });

    return NextResponse.json({
      response: text,
      context_state: "authorized_bounded",
      authority: "trusted_server_context",
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      {
        error: "AI_CHAT_FAILED",
        response: "Authorized AI chat is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
