import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized", code: "PRINCIPAL_REQUIRED" }, { status: 401 });
  }
  return NextResponse.json(
    { error: "No tenant context", code: "TENANT_REQUIRED" },
    { status: 403 }
  );
}
