import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost:3000';
  const proto = request.headers.get('x-forwarded-proto') || 'http';
  const issuer = `${proto}://${host}`;

  return NextResponse.json({
    issuer,
    authorization_endpoint: `${issuer}/api/platform/v1/integrations/oauth/authorize`,
    token_endpoint: `${issuer}/api/platform/v1/integrations/oauth/token`,
    userinfo_endpoint: `${issuer}/api/platform/v1/integrations/userinfo`,
    jwks_uri: `${issuer}/api/platform/v1/auth/jwks.json`,
    response_types_supported: ["code"],
    response_modes_supported: ["query", "fragment"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    scopes_supported: [
      "openid",
      "profile",
      "email",
      "integrations:read",
      "integrations:write",
      "spine:reconcile",
      "twin:context"
    ],
    service_documentation: "https://docs.integratewise.ai/oauth",
    ui_locales_supported: ["en-US"]
  });
}
