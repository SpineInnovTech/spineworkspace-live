import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MODEL_GATEWAY_URL = process.env.NEXT_PUBLIC_MODEL_GATEWAY_URL || "https://gateway.integratewise.ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { model, messages, temperature, max_tokens, stream, ...rest } = body;
    
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Missing required field: messages (array)" },
        { status: 400 }
      );
    }

    // Forward auth headers from the request
    const authHeader = request.headers.get("authorization");
    const tenantHeader = request.headers.get("x-tenant-id");
    
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    
    if (authHeader) {
      headers["Authorization"] = authHeader;
    }
    if (tenantHeader) {
      headers["x-tenant-id"] = tenantHeader;
    }

    // Forward to Model Gateway
    const response = await fetch(`${MODEL_GATEWAY_URL}/v1/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages,
        temperature: temperature ?? 0.7,
        max_tokens: max_tokens ?? 4096,
        stream: stream ?? false,
        ...rest,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `Model Gateway error ${response.status}: ${text}` },
        { status: response.status }
      );
    }

    // Handle streaming response
    if (stream) {
      return new NextResponse(response.body, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Model Gateway API] Error:", error);
    return NextResponse.json(
      { 
        error: "Model Gateway request failed", 
        details: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    );
  }
}