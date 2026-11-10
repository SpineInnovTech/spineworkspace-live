import { apiKeyManagementResponse } from "@/lib/server/api-key-management";

export const dynamic = "force-dynamic";
export async function DELETE(request: Request, _context: { params: Promise<{ keyId: string }> }) {
  return apiKeyManagementResponse(request);
}
