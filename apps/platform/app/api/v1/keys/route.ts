import { apiKeyManagementResponse } from "@/lib/server/api-key-management";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  return apiKeyManagementResponse(request);
}
export async function POST(request: Request) {
  return apiKeyManagementResponse(request);
}
