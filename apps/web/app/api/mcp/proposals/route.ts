import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      error: "governed_proposal_runtime_unavailable",
      state: "unavailable",
      owner: "mcp.spineworkspace.com",
    },
    { status: 503 }
  );
}

export async function POST() {
  return NextResponse.json(
    {
      error: "governed_proposal_runtime_unavailable",
      state: "unavailable",
      owner: "mcp.spineworkspace.com",
    },
    { status: 503 }
  );
}

export async function PATCH() {
  return NextResponse.json(
    {
      error: "governed_proposal_runtime_unavailable",
      state: "unavailable",
      owner: "mcp.spineworkspace.com",
    },
    { status: 503 }
  );
}
