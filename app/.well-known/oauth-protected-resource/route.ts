import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost:3000';
  const proto = request.headers.get('x-forwarded-proto') || 'http';
  const resource = `${proto}://${host}`;

  return NextResponse.json({
    resource,
    authorization_servers: [
      resource,
      "https://auth.spineworkspace.com"
    ],
    bearer_methods_supported: ["header"],
    resource_signing_alg_values_supported: ["RS256", "ES256", "HS256"],
    scopes_supported: [
      "integrations:read",
      "integrations:write",
      "spine:reconcile",
      "twin:context"
    ],
    resource_documentation: "https://docs.integratewise.ai/api/resources"
  });
}
