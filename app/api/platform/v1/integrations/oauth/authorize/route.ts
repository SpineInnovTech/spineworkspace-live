import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { 
  OAUTH_PROVIDERS, 
  createSignedOAuthState, 
  generatePkcePair, 
  buildProviderAuthorizeUrl 
} from '@/lib/connectors';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get('providerId');
    const tenantId = searchParams.get('tenantId') || 'tenant_customer_zero';
    const userId = searchParams.get('userId') || 'usr_sarah_chen';
    const rawScopes = searchParams.get('scopes');
    const forceSandbox = searchParams.get('sandbox') === 'true';

    if (!providerId || !OAUTH_PROVIDERS[providerId]) {
      return NextResponse.json({ error: `Unsupported provider: ${providerId}` }, { status: 400 });
    }

    const provider = OAUTH_PROVIDERS[providerId];
    const scopes = rawScopes ? rawScopes.split(',') : provider.defaultScopes;

    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || 'localhost:3000';
    const proto = request.headers.get('x-forwarded-proto') || 'http';
    const redirectUri = `${proto}://${host}/api/platform/v1/integrations/oauth/callback`;

    // PKCE generation
    let codeVerifier: string | undefined;
    let codeChallenge: string | undefined;
    if (provider.usePkce) {
      const pkce = generatePkcePair();
      codeVerifier = pkce.codeVerifier;
      codeChallenge = pkce.codeChallenge;
    }

    const clientId = process.env[provider.clientIdEnvVar];
    const clientSecret = process.env[provider.clientSecretEnvVar];
    const isSandbox = forceSandbox || !clientId || !clientSecret;

    // Create HMAC signed state
    const stateToken = createSignedOAuthState({
      tenantId,
      userId,
      providerId,
      redirectUri,
      codeVerifier,
      timestamp: Date.now(),
      nonce: crypto.randomBytes(16).toString('hex'),
      scopes,
      isSandbox,
    });

    // If sandbox / demo mode (no live OAuth client credentials configured in .env), route to built-in simulation consent UI
    if (isSandbox) {
      const sandboxConsentUrl = `${proto}://${host}/api/platform/v1/integrations/oauth/sandbox-consent?state=${encodeURIComponent(stateToken)}`;
      return NextResponse.json({
        url: sandboxConsentUrl,
        mode: 'sandbox_simulation',
        provider: provider.name,
      });
    }

    // Build live OAuth authorize URL
    const authorizeUrl = buildProviderAuthorizeUrl({
      provider,
      clientId: clientId!,
      redirectUri,
      state: stateToken,
      scopes,
      codeChallenge,
    });

    return NextResponse.json({
      url: authorizeUrl,
      mode: 'live_oauth',
      provider: provider.name,
    });
  } catch (err: any) {
    console.error('Authorize error:', err);
    return NextResponse.json({ error: err.message || 'Failed to generate authorize URL' }, { status: 500 });
  }
}
