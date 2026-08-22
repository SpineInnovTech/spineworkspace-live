import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifySignedOAuthState, OAUTH_PROVIDERS, IntegrationConnection } from '@/lib/connectors';
import { saveConnection } from '@/lib/integrations-store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const stateToken = searchParams.get('state');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  // Handle provider authorization rejection
  if (error || !code || !stateToken) {
    const errMsg = errorDescription || error || 'Authorization was cancelled or code missing';
    return renderCallbackHtml({
      success: false,
      error: errMsg,
    });
  }

  // 1. Verify signed OAuth state
  const statePayload = verifySignedOAuthState(stateToken);
  if (!statePayload) {
    return renderCallbackHtml({
      success: false,
      error: 'Invalid, expired, or tampered OAuth state parameter.',
    });
  }

  const provider = OAUTH_PROVIDERS[statePayload.providerId];
  if (!provider) {
    return renderCallbackHtml({
      success: false,
      error: `Unknown provider identifier: ${statePayload.providerId}`,
    });
  }

  try {
    let accountName = `${provider.name} Account`;
    let accountId = `acc_${crypto.randomBytes(4).toString('hex')}`;
    let accountEmail: string | undefined = undefined;
    let avatarUrl: string | undefined = undefined;

    if (statePayload.isSandbox) {
      // Simulation / Sandbox token creation
      accountName = `Sarah (${provider.name} Workspace)`;
      accountId = `sandbox_${statePayload.providerId}_${Date.now().toString(36)}`;
      accountEmail = `sarah.chen@integratewise.ai`;
    } else {
      // Live Token Exchange
      const clientId = process.env[provider.clientIdEnvVar]!;
      const clientSecret = process.env[provider.clientSecretEnvVar]!;

      const bodyParams: Record<string, string> = {
        grant_type: 'authorization_code',
        code,
        redirect_uri: statePayload.redirectUri,
        client_id: clientId,
      };

      const headers: Record<string, string> = {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      };

      if (provider.tokenAuthMethod === 'basic_header') {
        const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
        headers['Authorization'] = `Basic ${basicAuth}`;
      } else {
        bodyParams.client_secret = clientSecret;
      }

      if (provider.usePkce && statePayload.codeVerifier) {
        bodyParams.code_verifier = statePayload.codeVerifier;
      }

      const tokenRes = await fetch(provider.tokenUrl, {
        method: 'POST',
        headers,
        body: new URLSearchParams(bodyParams).toString(),
      });

      if (!tokenRes.ok) {
        const text = await tokenRes.text();
        console.error('Token exchange error:', text);
        return renderCallbackHtml({
          success: false,
          error: `Token exchange with ${provider.name} failed (${tokenRes.status})`,
        });
      }

      const tokenData = await tokenRes.json();
      const accessToken = tokenData.access_token;

      // Fetch user profile info
      let userInfo: any = {};
      if (provider.userInfoUrl && accessToken) {
        try {
          const userRes = await fetch(provider.userInfoUrl, {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'User-Agent': 'IntegrateWise-Spine-Workspace',
            },
          });
          if (userRes.ok) {
            userInfo = await userRes.json();
          }
        } catch (uErr) {
          console.warn('User info fetch failed:', uErr);
        }
      }

      const extracted = provider.accountExtractor(tokenData, userInfo);
      accountName = extracted.accountName;
      accountId = extracted.accountId;
      accountEmail = extracted.accountEmail;
      avatarUrl = extracted.avatarUrl;
    }

    // 2. Build canonical IntegrationConnection with opaque authorizationRef
    const authorizationRef = `descope:${statePayload.providerId}:ref_${crypto.randomBytes(8).toString('hex')}`;
    const newConnection: IntegrationConnection = {
      id: `conn_${statePayload.providerId}_${Date.now().toString(36)}`,
      tenantId: statePayload.tenantId,
      userId: statePayload.userId,
      providerId: statePayload.providerId,
      providerName: provider.name,
      providerAccountId: accountId,
      providerAccountName: accountName,
      providerAccountEmail: accountEmail,
      providerAvatarUrl: avatarUrl,
      authorizationRef,
      status: 'active',
      scopes: statePayload.scopes,
      connectedAt: new Date().toISOString(),
      lastSyncAt: new Date().toISOString(),
      isSandbox: statePayload.isSandbox,
      metadata: {
        lastSyncStatus: 'synced_success',
        entityCount: Math.floor(Math.random() * 20) + 5,
      },
    };

    saveConnection(newConnection);

    return renderCallbackHtml({
      success: true,
      providerId: statePayload.providerId,
      providerName: provider.name,
      accountName,
      authorizationRef,
    });
  } catch (err: any) {
    console.error('OAuth callback execution error:', err);
    return renderCallbackHtml({
      success: false,
      error: err.message || 'Failed to complete authentication',
    });
  }
}

function renderCallbackHtml(options: {
  success: boolean;
  providerId?: string;
  providerName?: string;
  accountName?: string;
  authorizationRef?: string;
  error?: string;
}) {
  const messageData = options.success
    ? {
        type: 'OAUTH_AUTH_SUCCESS',
        provider: options.providerId,
        providerName: options.providerName,
        accountName: options.accountName,
        authorizationRef: options.authorizationRef,
      }
    : {
        type: 'OAUTH_AUTH_ERROR',
        error: options.error,
      };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${options.success ? 'Authentication Successful' : 'Authentication Failed'}</title>
  <style>
    body {
      background-color: #090a0f;
      color: #f0f3f8;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
      text-align: center;
    }
    .box {
      background: #12151f;
      border: 1px solid #232936;
      border-radius: 16px;
      padding: 32px;
      max-width: 400px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .icon {
      font-size: 32px;
      margin-bottom: 12px;
    }
    h2 { font-size: 18px; margin-bottom: 8px; color: ${options.success ? '#10b981' : '#ef4444'}; }
    p { font-size: 13px; color: #8e9bb0; line-height: 1.5; }
    .spinner {
      margin: 16px auto 0;
      width: 20px;
      height: 20px;
      border: 2px solid #232936;
      border-top-color: #3b82f6;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="box">
    <div class="icon">${options.success ? '✓' : '✕'}</div>
    <h2>${options.success ? 'Connected Successfully' : 'Authentication Failed'}</h2>
    <p>${options.success ? `Linked ${options.providerName} (${options.accountName}). Returning to workspace...` : (options.error || 'Unknown error occurred.')}</p>
    <div class="spinner"></div>
  </div>

  <script>
    (function() {
      const data = ${JSON.stringify(messageData)};
      try {
        if (window.opener) {
          // Post cross-origin notification to parent workspace
          window.opener.postMessage(data, "*");
        }
      } catch (err) {
        console.error("Failed to post message to opener:", err);
      }
      setTimeout(function() {
        window.close();
      }, 1200);
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
