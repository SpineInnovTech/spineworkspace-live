import { forwardMarketingContact } from "@/lib/marketing-contact-proxy";

export const runtime = "nodejs";

export function POST(request: Request): Promise<Response> {
  return forwardMarketingContact(request);
}
