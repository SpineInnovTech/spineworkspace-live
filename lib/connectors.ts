import crypto from 'crypto';

export type ProviderCategory = 'development' | 'crm' | 'communication' | 'productivity' | 'devops' | 'custom';

export type ConnectionStatus = 'active' | 'expired' | 'revoked' | 'error' | 'syncing';

export interface OAuthScopeDefinition {
  id: string;
  label: string;
  description: string;
  recommended?: boolean;
}

export interface OAuthProviderConfig {
  id: string;
  name: string;
  category: ProviderCategory;
  description: string;
  icon: string;
  authUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  defaultScopes: string[];
  availableScopes: OAuthScopeDefinition[];
  usePkce: boolean;
  clientIdEnvVar: string;
  clientSecretEnvVar: string;
  additionalAuthParams?: Record<string, string>;
  tokenAuthMethod?: 'body' | 'basic_header';
  accountExtractor: (tokenData: any, userInfo: any) => {
    accountId: string;
    accountName: string;
    accountEmail?: string;
    avatarUrl?: string;
    rawProfile?: Record<string, any>;
  };
}

export interface IntegrationConnection {
  id: string;
  tenantId: string;
  userId: string;
  providerId: string;
  providerName: string;
  providerAccountId: string;
  providerAccountName: string;
  providerAccountEmail?: string;
  providerAvatarUrl?: string;
  authorizationRef: string;
  status: ConnectionStatus;
  scopes: string[];
  connectedAt: string;
  lastSyncAt: string;
  expiresAt?: string;
  isSandbox?: boolean;
  metadata?: Record<string, any>;
}

export interface OAuthStatePayload {
  tenantId: string;
  userId: string;
  providerId: string;
  redirectUri: string;
  codeVerifier?: string;
  timestamp: number;
  nonce: string;
  scopes: string[];
  isSandbox?: boolean;
}

const OAUTH_STATE_SECRET = process.env.OAUTH_STATE_SECRET || 'integratewise-oauth-state-secret-signing-key-2026';

/**
 * Creates an HMAC signed state token containing user & tenant context
 */
export function createSignedOAuthState(payload: Omit<OAuthStatePayload, 'signature'>): string {
  const json = JSON.stringify(payload);
  const base64Data = Buffer.from(json).toString('base64url');
  const hmac = crypto.createHmac('sha256', OAUTH_STATE_SECRET);
  hmac.update(base64Data);
  const signature = hmac.digest('base64url');
  return `${base64Data}.${signature}`;
}

/**
 * Verifies and parses an HMAC signed OAuth state token
 */
export function verifySignedOAuthState(stateToken: string): OAuthStatePayload | null {
  try {
    const parts = stateToken.split('.');
    if (parts.length !== 2) return null;
    const [base64Data, signature] = parts;

    const hmac = crypto.createHmac('sha256', OAUTH_STATE_SECRET);
    hmac.update(base64Data);
    const expectedSignature = hmac.digest('base64url');

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }

    const json = Buffer.from(base64Data, 'base64url').toString('utf8');
    const payload = JSON.parse(json) as OAuthStatePayload;

    // Check expiration (valid for 15 minutes)
    const MAX_AGE_MS = 15 * 60 * 1000;
    if (Date.now() - payload.timestamp > MAX_AGE_MS) {
      return null;
    }

    return payload;
  } catch (err) {
    console.error('Failed to verify signed OAuth state:', err);
    return null;
  }
}

/**
 * Generates PKCE Code Verifier and SHA-256 Code Challenge
 */
export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const hash = crypto.createHash('sha256').update(codeVerifier).digest();
  const codeChallenge = hash.toString('base64url');
  return { codeVerifier, codeChallenge };
}

/**
 * Canonical Registry of Supported OAuth Providers
 */
export const OAUTH_PROVIDERS: Record<string, OAuthProviderConfig> = {
  github: {
    id: 'github',
    name: 'GitHub',
    category: 'development',
    description: 'Sync repositories, issues, pull requests, and commit metadata into Adaptive Spine.',
    icon: 'github',
    authUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    defaultScopes: ['read:user', 'user:email', 'repo'],
    availableScopes: [
      { id: 'read:user', label: 'Read User Profile', description: 'Read public and private profile data', recommended: true },
      { id: 'user:email', label: 'Read Email', description: 'Access primary email address', recommended: true },
      { id: 'repo', label: 'Full Repository Access', description: 'Read and sync repositories, issues, and PRs', recommended: true },
      { id: 'read:org', label: 'Organization Access', description: 'Read organization memberships and teams' },
    ],
    usePkce: false,
    clientIdEnvVar: 'GITHUB_CLIENT_ID',
    clientSecretEnvVar: 'GITHUB_CLIENT_SECRET',
    accountExtractor: (tokenData, userInfo) => ({
      accountId: String(userInfo?.id || 'github_user'),
      accountName: userInfo?.login || userInfo?.name || 'GitHub User',
      accountEmail: userInfo?.email || `${userInfo?.login || 'user'}@users.noreply.github.com`,
      avatarUrl: userInfo?.avatar_url,
      rawProfile: userInfo,
    }),
  },
  google: {
    id: 'google',
    name: 'Google Workspace',
    category: 'productivity',
    description: 'Sync Google Calendar, Gmail threads, Google Drive documents, and Sheets into Active Context.',
    icon: 'google',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
    defaultScopes: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/drive.readonly',
    ],
    availableScopes: [
      { id: 'https://www.googleapis.com/auth/userinfo.profile', label: 'Profile', description: 'Basic profile information', recommended: true },
      { id: 'https://www.googleapis.com/auth/userinfo.email', label: 'Email', description: 'Primary Google account email', recommended: true },
      { id: 'https://www.googleapis.com/auth/drive.readonly', label: 'Drive (Read-only)', description: 'Search and read Google Docs and Sheets', recommended: true },
      { id: 'https://www.googleapis.com/auth/calendar.readonly', label: 'Calendar (Read-only)', description: 'View meetings and scheduled appointments' },
      { id: 'https://www.googleapis.com/auth/gmail.readonly', label: 'Gmail (Read-only)', description: 'Extract meeting summaries and action items' },
    ],
    usePkce: true,
    clientIdEnvVar: 'GOOGLE_CLIENT_ID',
    clientSecretEnvVar: 'GOOGLE_CLIENT_SECRET',
    additionalAuthParams: {
      access_type: 'offline',
      prompt: 'consent',
    },
    accountExtractor: (tokenData, userInfo) => ({
      accountId: String(userInfo?.id || 'google_user'),
      accountName: userInfo?.name || userInfo?.email?.split('@')[0] || 'Google User',
      accountEmail: userInfo?.email,
      avatarUrl: userInfo?.picture,
      rawProfile: userInfo,
    }),
  },
  salesforce: {
    id: 'salesforce',
    name: 'Salesforce CRM',
    category: 'crm',
    description: 'Sync Leads, Opportunities, Accounts, and pipeline forecasts directly to Spine Sales projection.',
    icon: 'salesforce',
    authUrl: 'https://login.salesforce.com/services/oauth2/authorize',
    tokenUrl: 'https://login.salesforce.com/services/oauth2/token',
    userInfoUrl: 'https://login.salesforce.com/services/oauth2/userinfo',
    defaultScopes: ['api', 'id', 'refresh_token'],
    availableScopes: [
      { id: 'api', label: 'REST API Access', description: 'Access standard and custom CRM objects', recommended: true },
      { id: 'id', label: 'Identity URL', description: 'Access user profile and organization information', recommended: true },
      { id: 'refresh_token', label: 'Offline Access', description: 'Continuous synchronization without re-login', recommended: true },
    ],
    usePkce: true,
    clientIdEnvVar: 'SALESFORCE_CLIENT_ID',
    clientSecretEnvVar: 'SALESFORCE_CLIENT_SECRET',
    accountExtractor: (tokenData, userInfo) => ({
      accountId: userInfo?.user_id || tokenData?.id || 'salesforce_user',
      accountName: userInfo?.name || userInfo?.preferred_username || 'Salesforce Org',
      accountEmail: userInfo?.email,
      avatarUrl: userInfo?.photos?.picture || userInfo?.picture,
      rawProfile: userInfo,
    }),
  },
  slack: {
    id: 'slack',
    name: 'Slack',
    category: 'communication',
    description: 'Stream channels, thread highlights, and active discussions into Twin Context memory.',
    icon: 'slack',
    authUrl: 'https://slack.com/oauth/v2/authorize',
    tokenUrl: 'https://slack.com/api/oauth.v2.access',
    userInfoUrl: 'https://slack.com/api/users.identity',
    defaultScopes: ['channels:read', 'channels:history', 'users:read', 'users:read.email'],
    availableScopes: [
      { id: 'channels:read', label: 'Public Channels', description: 'List public workspace channels', recommended: true },
      { id: 'channels:history', label: 'Channel History', description: 'Read messages to extract context signals', recommended: true },
      { id: 'users:read', label: 'User Directory', description: 'Map teammates to Spine identity', recommended: true },
      { id: 'chat:write', label: 'Send Messages', description: 'Allow Twin to post governed notifications' },
    ],
    usePkce: false,
    clientIdEnvVar: 'SLACK_CLIENT_ID',
    clientSecretEnvVar: 'SLACK_CLIENT_SECRET',
    accountExtractor: (tokenData, userInfo) => {
      const authedUser = tokenData?.authed_user || {};
      const team = tokenData?.team || {};
      return {
        accountId: authedUser.id || 'slack_user',
        accountName: `${team.name || 'Slack Team'} (${authedUser.id || 'User'})`,
        accountEmail: userInfo?.user?.email,
        avatarUrl: userInfo?.user?.image_72,
        rawProfile: { ...tokenData, userInfo },
      };
    },
  },
  hubspot: {
    id: 'hubspot',
    name: 'HubSpot',
    category: 'crm',
    description: 'Link CRM contacts, marketing deals, and customer interaction timelines.',
    icon: 'hubspot',
    authUrl: 'https://app.hubspot.com/oauth/authorize',
    tokenUrl: 'https://api.hubapi.com/oauth/v1/token',
    userInfoUrl: 'https://api.hubapi.com/oauth/v1/access-tokens/',
    defaultScopes: ['crm.objects.contacts.read', 'crm.objects.deals.read', 'crm.objects.companies.read'],
    availableScopes: [
      { id: 'crm.objects.contacts.read', label: 'Contacts', description: 'Read customer contacts', recommended: true },
      { id: 'crm.objects.deals.read', label: 'Deals & Revenue', description: 'Read pipeline deals and revenue targets', recommended: true },
      { id: 'crm.objects.companies.read', label: 'Companies', description: 'Read organization records', recommended: true },
    ],
    usePkce: true,
    clientIdEnvVar: 'HUBSPOT_CLIENT_ID',
    clientSecretEnvVar: 'HUBSPOT_CLIENT_SECRET',
    accountExtractor: (tokenData, userInfo) => ({
      accountId: String(userInfo?.hub_id || userInfo?.user_id || 'hubspot_portal'),
      accountName: userInfo?.hub_domain || `HubSpot Portal (${userInfo?.hub_id || 'Active'})`,
      accountEmail: userInfo?.user,
      rawProfile: userInfo,
    }),
  },
  jira: {
    id: 'jira',
    name: 'Jira & Confluence (Atlassian)',
    category: 'productivity',
    description: 'Sync sprints, epics, bug tracking, and documentation into the Engineering workbench.',
    icon: 'jira',
    authUrl: 'https://auth.atlassian.com/authorize',
    tokenUrl: 'https://auth.atlassian.com/oauth/token',
    userInfoUrl: 'https://api.atlassian.com/me',
    defaultScopes: ['read:jira-work', 'read:jira-user', 'read:me', 'offline_access'],
    availableScopes: [
      { id: 'read:jira-work', label: 'Jira Work & Issues', description: 'Read project boards, tickets, and backlog', recommended: true },
      { id: 'read:jira-user', label: 'Jira Users', description: 'Map project assignees to workspace team', recommended: true },
      { id: 'read:confluence-content.all', label: 'Confluence Spaces', description: 'Search and sync Confluence documentation' },
      { id: 'offline_access', label: 'Continuous Sync', description: 'Maintain link with refresh tokens', recommended: true },
    ],
    usePkce: true,
    clientIdEnvVar: 'ATLASSIAN_CLIENT_ID',
    clientSecretEnvVar: 'ATLASSIAN_CLIENT_SECRET',
    additionalAuthParams: {
      audience: 'api.atlassian.com',
      prompt: 'consent',
    },
    accountExtractor: (tokenData, userInfo) => ({
      accountId: userInfo?.account_id || 'atlassian_user',
      accountName: userInfo?.name || 'Atlassian User',
      accountEmail: userInfo?.email,
      avatarUrl: userInfo?.picture,
      rawProfile: userInfo,
    }),
  },
  microsoft: {
    id: 'microsoft',
    name: 'Microsoft 365 / Azure AD',
    category: 'productivity',
    description: 'Sync Outlook mail, calendars, Teams channels, and OneDrive files.',
    icon: 'microsoft',
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
    defaultScopes: ['openid', 'profile', 'email', 'offline_access', 'User.Read', 'Files.Read'],
    availableScopes: [
      { id: 'User.Read', label: 'User Profile', description: 'Read user account information', recommended: true },
      { id: 'Files.Read', label: 'OneDrive Files', description: 'Read shared spreadsheets and documents', recommended: true },
      { id: 'Calendars.Read', label: 'Outlook Calendar', description: 'Sync events and executive scheduling' },
      { id: 'Mail.Read', label: 'Outlook Mail', description: 'Extract meeting requests and client communications' },
    ],
    usePkce: true,
    clientIdEnvVar: 'MICROSOFT_CLIENT_ID',
    clientSecretEnvVar: 'MICROSOFT_CLIENT_SECRET',
    accountExtractor: (tokenData, userInfo) => ({
      accountId: userInfo?.id || 'microsoft_user',
      accountName: userInfo?.displayName || userInfo?.userPrincipalName || 'Microsoft Account',
      accountEmail: userInfo?.mail || userInfo?.userPrincipalName,
      rawProfile: userInfo,
    }),
  },
  notion: {
    id: 'notion',
    name: 'Notion',
    category: 'productivity',
    description: 'Sync workspace pages, databases, project roadmaps, and meeting notes.',
    icon: 'notion',
    authUrl: 'https://api.notion.com/v1/oauth/authorize',
    tokenUrl: 'https://api.notion.com/v1/oauth/token',
    userInfoUrl: 'https://api.notion.com/v1/users/me',
    defaultScopes: [],
    availableScopes: [
      { id: 'workspace', label: 'Workspace Read Access', description: 'Read selected pages and databases', recommended: true }
    ],
    usePkce: false,
    clientIdEnvVar: 'NOTION_CLIENT_ID',
    clientSecretEnvVar: 'NOTION_CLIENT_SECRET',
    tokenAuthMethod: 'basic_header',
    accountExtractor: (tokenData, userInfo) => ({
      accountId: tokenData?.owner?.user?.id || tokenData?.workspace_id || 'notion_workspace',
      accountName: `${tokenData?.workspace_name || 'Notion Workspace'} (${tokenData?.owner?.user?.name || 'User'})`,
      accountEmail: tokenData?.owner?.user?.person?.email,
      avatarUrl: tokenData?.workspace_icon || tokenData?.owner?.user?.avatar_url,
      rawProfile: tokenData,
    }),
  },
  strava: {
    id: 'strava',
    name: 'Strava',
    category: 'custom',
    description: 'Sync athlete activities, telemetry, and club metrics for health and fitness capabilities.',
    icon: 'strava',
    authUrl: 'https://www.strava.com/oauth/authorize',
    tokenUrl: 'https://www.strava.com/oauth/token',
    userInfoUrl: 'https://www.strava.com/api/v3/athlete',
    defaultScopes: ['read', 'activity:read'],
    availableScopes: [
      { id: 'read', label: 'Read Profile', description: 'Access public athlete profile', recommended: true },
      { id: 'activity:read', label: 'Read Activities', description: 'Access activity log and routes', recommended: true },
      { id: 'activity:read_all', label: 'Read Private Activities', description: 'Access private activities' },
    ],
    usePkce: false,
    clientIdEnvVar: 'STRAVA_CLIENT_ID',
    clientSecretEnvVar: 'STRAVA_CLIENT_SECRET',
    accountExtractor: (tokenData, userInfo) => {
      const athlete = tokenData?.athlete || userInfo || {};
      return {
        accountId: String(athlete.id || 'strava_athlete'),
        accountName: `${athlete.firstname || 'Strava'} ${athlete.lastname || 'Athlete'}`.trim(),
        avatarUrl: athlete.profile || athlete.profile_medium,
        rawProfile: athlete,
      };
    },
  },
};

/**
 * Builds the complete OAuth Authorization URL with PKCE and signed state
 */
export function buildProviderAuthorizeUrl(options: {
  provider: OAuthProviderConfig;
  clientId: string;
  redirectUri: string;
  state: string;
  scopes?: string[];
  codeChallenge?: string;
}): string {
  const { provider, clientId, redirectUri, state, scopes, codeChallenge } = options;
  const requestedScopes = scopes && scopes.length > 0 ? scopes : provider.defaultScopes;

  const url = new URL(provider.authUrl);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', state);

  if (requestedScopes.length > 0) {
    const delimiter = provider.id === 'slack' || provider.id === 'github' ? ',' : ' ';
    url.searchParams.set('scope', requestedScopes.join(delimiter));
  }

  if (provider.usePkce && codeChallenge) {
    url.searchParams.set('code_challenge', codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');
  }

  if (provider.additionalAuthParams) {
    Object.entries(provider.additionalAuthParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  return url.toString();
}
