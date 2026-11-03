import { NextResponse } from "next/server";
import { readAuthorizedNavigation } from "@/lib/server/authorized-navigation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { status, navigation } = await readAuthorizedNavigation(request.headers);
  return NextResponse.json(
    { navigation },
    { status: navigation ? 200 : status, headers: { "cache-control": "no-store", vary: "cookie, authorization" } },
  );
}
