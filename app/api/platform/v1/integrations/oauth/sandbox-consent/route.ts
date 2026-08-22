import { NextResponse } from 'next/server';
import { verifySignedOAuthState, OAUTH_PROVIDERS } from '@/lib/connectors';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const stateToken = searchParams.get('state');

  if (!stateToken) {
    return new NextResponse('Missing state parameter', { status: 400 });
  }

  const payload = verifySignedOAuthState(stateToken);
  if (!payload) {
    return new NextResponse('Invalid or expired state signature', { status: 400 });
  }

  const provider = OAUTH_PROVIDERS[payload.providerId];
  if (!provider) {
    return new NextResponse('Unknown provider', { status: 400 });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Authorize ${provider.name} | IntegrateWise Spine</title>
  <style>
    :root {
      --bg: #090a0f;
      --card: #12151f;
      --border: #232936;
      --text: #f0f3f8;
      --muted: #8e9bb0;
      --primary: #3b82f6;
      --primary-hover: #2563eb;
      --emerald: #10b981;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    body { background-color: var(--bg); color: var(--text); display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; width: 100%; max-width: 440px; padding: 28px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .header { text-align: center; margin-bottom: 24px; }
    .icons { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 16px; }
    .icon-box { width: 48px; height: 48px; border-radius: 12px; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.25); display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 20px; color: var(--primary); }
    .link-icon { color: var(--muted); font-size: 16px; }
    h2 { font-size: 18px; font-weight: 700; color: var(--text); margin-bottom: 6px; }
    p.desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
    .scope-box { background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin: 18px 0; }
    .scope-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); font-weight: 700; margin-bottom: 10px; }
    .scope-item { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 6px; color: var(--text); }
    .scope-item:last-child { margin-bottom: 0; }
    .check { color: var(--emerald); font-weight: bold; }
    .actions { display: flex; gap: 10px; margin-top: 24px; }
    button { flex: 1; padding: 11px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; transition: all 0.15s ease; }
    .btn-cancel { background: transparent; border: 1px solid var(--border); color: var(--muted); }
    .btn-cancel:hover { background: rgba(255,255,255,0.05); color: var(--text); }
    .btn-auth { background: var(--primary); color: #fff; }
    .btn-auth:hover { background: var(--primary-hover); }
    .disclaimer { text-align: center; font-size: 11px; color: var(--muted); margin-top: 16px; }
    .badge { display: inline-block; background: rgba(16, 185, 129, 0.1); color: var(--emerald); border: 1px solid rgba(16, 185, 129, 0.2); font-size: 10px; padding: 2px 8px; border-radius: 20px; font-weight: 600; margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="badge">Adaptive Spine OAuth Sandbox</span>
      <div class="icons">
        <div class="icon-box">IW</div>
        <div class="link-icon">⇄</div>
        <div class="icon-box">${provider.name.charAt(0)}</div>
      </div>
      <h2>Authorize ${provider.name}</h2>
      <p class="desc">IntegrateWise Spine is requesting permission to link your <strong>${provider.name}</strong> account to <code>${payload.tenantId}</code>.</p>
    </div>

    <div class="scope-box">
      <div class="scope-title">Granted Permissions</div>
      ${payload.scopes.map(s => `
        <div class="scope-item">
          <span class="check">✓</span>
          <span><code>${s}</code></span>
        </div>
      `).join('')}
    </div>

    <form method="GET" action="/api/platform/v1/integrations/oauth/callback">
      <input type="hidden" name="code" value="sandbox_auth_code_${Date.now()}" />
      <input type="hidden" name="state" value="${stateToken}" />
      <div class="actions">
        <button type="button" class="btn-cancel" onclick="window.close()">Decline</button>
        <button type="submit" class="btn-auth">Authorize Access</button>
      </div>
    </form>

    <div class="disclaimer">
      Tokens are vaulted securely in Descope connection ref store.
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
