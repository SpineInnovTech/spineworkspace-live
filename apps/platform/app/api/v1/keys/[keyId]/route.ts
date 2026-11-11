import { apiKeyManagementResponse } from "@/lib/server/api-key-management";

export const dynamic = "force-dynamic";
export async function DELETE(request: Request, context: { params: Promise<{ keyId: string }> }) {
  return apiKeyManagementResponse(request, (await context.params).keyId);
}
export const GET = DELETE;
