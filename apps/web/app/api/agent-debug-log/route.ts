import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { NextResponse } from "next/server";

const LOG = "/opt/cursor/logs/debug.log";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    mkdirSync(dirname(LOG), { recursive: true });
    appendFileSync(
      LOG,
      JSON.stringify({
        ...body,
        timestamp: typeof body.timestamp === "number" ? body.timestamp : Date.now(),
      }) + "\n"
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
