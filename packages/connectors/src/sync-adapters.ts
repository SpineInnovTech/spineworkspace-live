/**
 * Sync Adapters — Wraps each real-API connector's existing methods into a unified sync() interface.
 * Pattern: call connector's existing API methods -> map to normalized { entity_type, name, source, source_id, data }.
 * Supports: phase: 'creamy' (top N), phase: 'needed' (cursor-based), since (delta).
 *
 * Spine principle: sync() produces entities shaped for the Spine pipeline.
 */

export interface SyncOptions {
  phase?: "creamy" | "needed" | "delta";
  since?: string;
  cursor?: string;
  limit?: number;
  entityType?: string;
}

export interface NormalizedEntity {
  entity_type: string;
  name: string;
  source: string;
  source_id: string;
  data: Record<string, any>;
}

export interface SyncResult {
  entities: NormalizedEntity[];
  next_cursor?: string;
}

// ── HubSpot ──────────────────────────────────────────────────────────────────

function mapHubSpotContact(r: any): NormalizedEntity {
  const p = r.properties || r;
  return {
    entity_type: "contact",
    name: [p.firstname, p.lastname].filter(Boolean).join(" ") || p.email || "Unknown",
    source: "hubspot",
    source_id: String(r.id || p.hs_object_id || ""),
    data: {
      email: p.email,
      phone: p.phone,
      company: p.company,
      lifecycle_stage: p.lifecyclestage,
      ...p,
    },
  };
}

function mapHubSpotCompany(r: any): NormalizedEntity {
  const p = r.properties || r;
  return {
    entity_type: "account",
    name: p.name || p.domain || "Unknown",
    source: "hubspot",
    source_id: String(r.id || p.hs_object_id || ""),
    data: {
      domain: p.domain,
      industry: p.industry,
      city: p.city,
      country: p.country,
      num_employees: p.numberofemployees,
      ...p,
    },
  };
}

function mapHubSpotDeal(r: any): NormalizedEntity {
  const p = r.properties || r;
  return {
    entity_type: "deal",
    name: p.dealname || "Untitled Deal",
    source: "hubspot",
    source_id: String(r.id || p.hs_object_id || ""),
    data: {
      amount_usd: Number(p.amount) || 0,
      stage: p.dealstage,
      close_date: p.closedate,
      pipeline: p.pipeline,
      ...p,
    },
  };
}

export async function syncHubSpot(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const entities: NormalizedEntity[] = [];
  let nextCursor: string | undefined;

  if (!opts.entityType || opts.entityType === "contact") {
    const res = await connector.getContacts(limit, opts.cursor);
    entities.push(...(res.results || []).map(mapHubSpotContact));
    if (res.paging?.next?.after) nextCursor = res.paging.next.after;
  }
  if (!opts.entityType || opts.entityType === "account") {
    const res = await connector.getCompanies(limit, opts.cursor);
    entities.push(...(res.results || []).map(mapHubSpotCompany));
    if (res.paging?.next?.after && !nextCursor) nextCursor = res.paging.next.after;
  }
  if (!opts.entityType || opts.entityType === "deal") {
    const res = await connector.getDeals(limit, opts.cursor);
    entities.push(...(res.results || []).map(mapHubSpotDeal));
    if (res.paging?.next?.after && !nextCursor) nextCursor = res.paging.next.after;
  }

  return { entities, next_cursor: nextCursor };
}

// ── Salesforce ────────────────────────────────────────────────────────────────

export async function syncSalesforce(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const entities: NormalizedEntity[] = [];
  const salesforceOrgId =
    connector?.organizationId ||
    connector?.orgId ||
    connector?.config?.organizationId ||
    connector?.config?.orgId ||
    connector?.config?.provider_workspace_id ||
    null;
  const sinceClause = opts.since ? ` WHERE LastModifiedDate > ${opts.since}` : "";

  if (!opts.entityType || opts.entityType === "account") {
    const res = await connector.query(
      `SELECT Id, Name, Industry, BillingCountry, NumberOfEmployees, Website FROM Account${sinceClause} LIMIT ${limit}`
    );
    entities.push(
      ...(res.records || []).map((r: any) => ({
        entity_type: "account",
        name: r.Name || "Unknown",
        source: "salesforce",
        source_id: r.Id,
        data: {
          industry_vertical: r.Industry,
          country: r.BillingCountry,
          num_employees: r.NumberOfEmployees,
          website: r.Website,
          source_org_id: salesforceOrgId,
        },
      }))
    );
  }
  if (!opts.entityType || opts.entityType === "contact") {
    const res = await connector.query(
      `SELECT Id, FirstName, LastName, Email, Phone, Department FROM Contact${sinceClause} LIMIT ${limit}`
    );
    entities.push(
      ...(res.records || []).map((r: any) => ({
        entity_type: "contact",
        name: [r.FirstName, r.LastName].filter(Boolean).join(" ") || r.Email || "Unknown",
        source: "salesforce",
        source_id: r.Id,
        data: {
          email: r.Email,
          phone: r.Phone,
          department: r.Department,
          source_org_id: salesforceOrgId,
        },
      }))
    );
  }
  if (!opts.entityType || opts.entityType === "opportunity" || opts.entityType === "renewal") {
    const res = await connector.query(
      `SELECT Id, Name, Amount, StageName, CloseDate FROM Opportunity${sinceClause} LIMIT ${limit}`
    );
    for (const r of res.records || []) {
      if (!opts.entityType || opts.entityType === "opportunity") {
        entities.push({
          entity_type: "opportunity",
          name: r.Name || "Untitled",
          source: "salesforce",
          source_id: r.Id,
          data: {
            estimated_value_usd: r.Amount,
            pipeline_stage: r.StageName,
            expected_close_date: r.CloseDate,
            source_org_id: salesforceOrgId,
          },
        });
      }
      if (!opts.entityType || opts.entityType === "renewal") {
        entities.push({
          entity_type: "renewal",
          name: r.Name || "Renewal Opportunity",
          source: "salesforce",
          source_id: `${r.Id}:renewal`,
          data: {
            contract_value: r.Amount,
            status: r.StageName,
            renewal_date: r.CloseDate,
            source_org_id: salesforceOrgId,
          },
        });
      }
    }
  }

  return { entities };
}

// ── Stripe ────────────────────────────────────────────────────────────────────

export async function syncStripe(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const entities: NormalizedEntity[] = [];

  if (!opts.entityType || opts.entityType === "account") {
    const res = (await connector.getCustomers?.({ limit })) || { data: [] };
    entities.push(
      ...(res.data || []).map((c: any) => ({
        entity_type: "account",
        name: c.name || c.email || "Unknown",
        source: "stripe",
        source_id: c.id,
        data: { email: c.email, currency: c.currency, created: c.created, balance: c.balance },
      }))
    );
  }
  if (!opts.entityType || opts.entityType === "invoice") {
    const res = (await connector.getInvoices?.({ limit })) || { data: [] };
    entities.push(
      ...(res.data || []).map((i: any) => ({
        entity_type: "invoice",
        name: `Invoice ${i.number || i.id}`,
        source: "stripe",
        source_id: i.id,
        data: {
          amount_cents: i.amount_due,
          currency: i.currency,
          status: i.status,
          due_date: i.due_date,
        },
      }))
    );
  }
  if (!opts.entityType || opts.entityType === "subscription") {
    const res = (await connector.getSubscriptions?.({ limit })) || { data: [] };
    entities.push(
      ...(res.data || []).map((s: any) => ({
        entity_type: "subscription",
        name: `Sub ${s.id}`,
        source: "stripe",
        source_id: s.id,
        data: {
          status: s.status,
          plan_id: s.plan?.id,
          current_period_start: s.current_period_start,
          current_period_end: s.current_period_end,
        },
      }))
    );
  }

  return { entities };
}

// ── GitHub ────────────────────────────────────────────────────────────────────

export async function syncGitHub(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const entities: NormalizedEntity[] = [];

  if (!opts.entityType || opts.entityType === "project") {
    const repos = (await connector.getRepos?.()) || [];
    entities.push(
      ...(Array.isArray(repos) ? repos : repos.data || []).slice(0, limit).map((r: any) => ({
        entity_type: "project",
        name: r.name || r.full_name,
        source: "github",
        source_id: String(r.id),
        data: {
          full_name: r.full_name,
          language: r.language,
          stars: r.stargazers_count,
          url: r.html_url,
        },
      }))
    );
  }
  if (!opts.entityType || opts.entityType === "ticket") {
    const issues = (await connector.getIssues?.()) || [];
    entities.push(
      ...(Array.isArray(issues) ? issues : issues.data || []).slice(0, limit).map((i: any) => ({
        entity_type: "ticket",
        name: i.title,
        source: "github",
        source_id: String(i.id),
        data: {
          state: i.state,
          labels: i.labels?.map((l: any) => l.name),
          assignee: i.assignee?.login,
        },
      }))
    );
  }

  return { entities };
}

// ── Jira ──────────────────────────────────────────────────────────────────────

export async function syncJira(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 50;
  const entities: NormalizedEntity[] = [];

  const issues = (await connector.getIssues?.({ maxResults: limit })) || { issues: [] };
  entities.push(
    ...(issues.issues || []).map((i: any) => ({
      entity_type: "ticket",
      name: `${i.key}: ${i.fields?.summary || "Untitled"}`,
      source: "jira",
      source_id: i.id || i.key,
      data: {
        key: i.key,
        status: i.fields?.status?.name,
        priority: i.fields?.priority?.name,
        assignee: i.fields?.assignee?.displayName,
        project: i.fields?.project?.name,
      },
    }))
  );

  return { entities };
}

// ── Notion ────────────────────────────────────────────────────────────────────

export async function syncNotion(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const entities: NormalizedEntity[] = [];

  const pages = (await connector.getPages?.({ page_size: limit })) || { results: [] };
  entities.push(
    ...(pages.results || []).map((p: any) => ({
      entity_type: "file",
      name:
        p.properties?.title?.title?.[0]?.text?.content ||
        p.properties?.Name?.title?.[0]?.text?.content ||
        "Untitled",
      source: "notion",
      source_id: p.id,
      data: {
        url: p.url,
        created_time: p.created_time,
        last_edited_time: p.last_edited_time,
        object: p.object,
      },
    }))
  );

  return { entities };
}

// ── Slack ─────────────────────────────────────────────────────────────────────

export async function syncSlack(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const channels = (await connector.getChannels?.()) || { channels: [] };
  const list = channels.channels || channels || [];
  return {
    entities: (Array.isArray(list) ? list.slice(0, limit) : []).map((c: any) => ({
      entity_type: "audience",
      name: c.name || c.id,
      source: "slack",
      source_id: c.id,
      data: {
        is_private: c.is_private,
        num_members: c.num_members,
        topic: c.topic?.value,
        purpose: c.purpose?.value,
      },
    })),
  };
}

// ── Gmail ─────────────────────────────────────────────────────────────────────

export async function syncGmail(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 50;
  const messages = (await connector.listMessages?.({ maxResults: limit })) || { messages: [] };
  return {
    entities: (messages.messages || []).map((m: any) => ({
      entity_type: "interaction_event",
      name: m.snippet || `Message ${m.id}`,
      source: "gmail",
      source_id: m.id,
      data: { thread_id: m.threadId, snippet: m.snippet, label_ids: m.labelIds },
    })),
  };
}

// ── Tableau ───────────────────────────────────────────────────────────────────

export async function syncTableau(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 50;
  const entities: NormalizedEntity[] = [];

  const views = (await connector.getViews?.({ pageSize: limit })) || { views: [] };
  entities.push(
    ...(views.views || []).map((v: any, idx: number) => ({
      entity_type: "platform_health_metric",
      name: v.name || v.id || "Tableau View",
      source: "tableau",
      source_id: String(v.id || v.luid || v.name || `tableau-view-${Date.now()}-${idx}`),
      data: {
        workbook_name: v.workbook?.name,
        owner: v.owner?.name,
        content_url: v.contentUrl,
        sheet_type: v.sheetType,
        source_system: "tableau",
      },
    }))
  );

  const workbooks = (await connector.getWorkbooks?.({ pageSize: limit })) || { workbooks: [] };
  entities.push(
    ...(workbooks.workbooks || []).map((w: any, idx: number) => ({
      entity_type: "value_stream",
      name: w.name || w.id || "Tableau Workbook",
      source: "tableau",
      source_id: String(w.id || w.luid || w.name || `tableau-workbook-${Date.now()}-${idx}`),
      data: {
        project_name: w.projectName || w.project?.name,
        owner: w.owner?.name,
        size: w.size,
        source_system: "tableau",
      },
    }))
  );

  return { entities };
}

// ── Outlook ───────────────────────────────────────────────────────────────────

export async function syncOutlook(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 50;
  const messages = (await connector.getMessages?.({ top: limit })) || { value: [] };
  return {
    entities: (messages.value || []).map((m: any) => ({
      entity_type: "interaction_event",
      name: m.subject || `Message ${m.id}`,
      source: "outlook",
      source_id: m.id,
      data: {
        from: m.from?.emailAddress?.address,
        received: m.receivedDateTime,
        is_read: m.isRead,
      },
    })),
  };
}

// ── Linear ────────────────────────────────────────────────────────────────────

export async function syncLinear(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 50;
  const issues = (await connector.getIssues?.({ first: limit })) || { nodes: [] };
  return {
    entities: (issues.nodes || issues.issues || []).map((i: any) => ({
      entity_type: "ticket",
      name: `${i.identifier || ""}: ${i.title}`.trim(),
      source: "linear",
      source_id: i.id,
      data: {
        state: i.state?.name,
        priority: i.priority,
        assignee: i.assignee?.name,
        team: i.team?.name,
      },
    })),
  };
}

// ── Zendesk ───────────────────────────────────────────────────────────────────

export async function syncZendesk(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const tickets = (await connector.getTickets?.()) || { tickets: [] };
  const list = tickets.tickets || tickets || [];
  return {
    entities: (Array.isArray(list) ? list.slice(0, limit) : []).map((t: any) => ({
      entity_type: "ticket",
      name: t.subject || `Ticket #${t.id}`,
      source: "zendesk",
      source_id: String(t.id),
      data: {
        status: t.status,
        priority: t.priority,
        requester_id: t.requester_id,
        assignee_id: t.assignee_id,
      },
    })),
  };
}

// ── Intercom ──────────────────────────────────────────────────────────────────

export async function syncIntercom(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const contacts = (await connector.getContacts?.()) || { data: [] };
  const list = contacts.data || contacts || [];
  return {
    entities: (Array.isArray(list) ? list.slice(0, limit) : []).map((c: any) => ({
      entity_type: "contact",
      name: c.name || c.email || "Unknown",
      source: "intercom",
      source_id: c.id,
      data: { email: c.email, phone: c.phone, role: c.role, created_at: c.created_at },
    })),
  };
}

// ── Google Drive ──────────────────────────────────────────────────────────────

export async function syncGoogleDrive(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const files = (await connector.getFiles?.({ pageSize: limit })) || { files: [] };
  return {
    entities: (files.files || []).map((f: any) => ({
      entity_type: "file",
      name: f.name,
      source: "google-drive",
      source_id: f.id,
      data: {
        mime_type: f.mimeType,
        modified_time: f.modifiedTime,
        size: f.size,
        web_link: f.webViewLink,
      },
    })),
  };
}

// ── QuickBooks ─────────────────────────────────────────────────────────────────

export async function syncQuickBooks(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const entities: NormalizedEntity[] = [];

  if (!opts.entityType || opts.entityType === "invoice") {
    const invoices = (await connector.getInvoices?.()) || [];
    entities.push(
      ...(Array.isArray(invoices) ? invoices : []).map((i: any) => ({
        entity_type: "invoice",
        name: `Invoice ${i.DocNumber || i.Id}`,
        source: "quickbooks",
        source_id: String(i.Id),
        data: {
          total: i.TotalAmt,
          balance: i.Balance,
          due_date: i.DueDate,
          status: i.Balance > 0 ? "OPEN" : "CLOSED",
        },
      }))
    );
  }
  if (!opts.entityType || opts.entityType === "account") {
    const customers = (await connector.getCustomers?.()) || [];
    entities.push(
      ...(Array.isArray(customers) ? customers : []).map((c: any) => ({
        entity_type: "account",
        name: c.DisplayName || c.CompanyName || "Unknown",
        source: "quickbooks",
        source_id: String(c.Id),
        data: {
          email: c.PrimaryEmailAddr?.Address,
          phone: c.PrimaryPhone?.FreeFormNumber,
          balance: c.Balance,
        },
      }))
    );
  }

  return { entities };
}

// ── Shopify ───────────────────────────────────────────────────────────────────

export async function syncShopify(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 50;
  const orders = (await connector.getOrders?.({ limit })) || { orders: [] };
  return {
    entities: (orders.orders || orders || []).map((o: any) => ({
      entity_type: "order",
      name: `Order ${o.name || o.order_number}`,
      source: "shopify",
      source_id: String(o.id),
      data: {
        total_price: o.total_price,
        currency: o.currency,
        financial_status: o.financial_status,
        fulfillment_status: o.fulfillment_status,
        customer_email: o.email,
      },
    })),
  };
}

// ── Mailchimp ─────────────────────────────────────────────────────────────────

export async function syncMailchimp(connector: any, opts: SyncOptions): Promise<SyncResult> {
  const limit = opts.phase === "creamy" ? 10 : opts.limit || 100;
  const lists = (await connector.getLists?.()) || { lists: [] };
  const list = lists.lists || lists || [];
  return {
    entities: (Array.isArray(list) ? list.slice(0, limit) : []).map((l: any) => ({
      entity_type: "audience",
      name: l.name,
      source: "mailchimp",
      source_id: l.id,
      data: {
        member_count: l.stats?.member_count,
        open_rate: l.stats?.open_rate,
        click_rate: l.stats?.click_rate,
      },
    })),
  };
}

// ── Mixpanel ──────────────────────────────────────────────────────────────────

export async function syncMixpanel(_connector: any, _opts: SyncOptions): Promise<SyncResult> {
  return { entities: [] }; // Mixpanel export API requires date range; sync returns events not entities
}

// ── Google Analytics ──────────────────────────────────────────────────────────

export async function syncGoogleAnalytics(
  _connector: any,
  _opts: SyncOptions
): Promise<SyncResult> {
  return { entities: [] }; // GA returns reports/metrics, not entity-shaped data
}

// ── Registry: provider name → sync function ──────────────────────────────────

export const SYNC_REGISTRY: Record<
  string,
  (connector: any, opts: SyncOptions) => Promise<SyncResult>
> = {
  hubspot: syncHubSpot,
  salesforce: syncSalesforce,
  stripe: syncStripe,
  github: syncGitHub,
  jira: syncJira,
  notion: syncNotion,
  slack: syncSlack,
  gmail: syncGmail,
  outlook: syncOutlook,
  linear: syncLinear,
  zendesk: syncZendesk,
  intercom: syncIntercom,
  "google-drive": syncGoogleDrive,
  quickbooks: syncQuickBooks,
  shopify: syncShopify,
  mailchimp: syncMailchimp,
  mixpanel: syncMixpanel,
  "google-analytics": syncGoogleAnalytics,
  tableau: syncTableau,
};

/**
 * Universal sync: resolve provider name to the correct sync function and execute.
 * Returns normalized entities ready for the Spine pipeline.
 */
export async function universalSync(
  provider: string,
  connector: any,
  opts: SyncOptions = {}
): Promise<SyncResult> {
  const syncFn = SYNC_REGISTRY[provider.toLowerCase()];
  if (!syncFn) return { entities: [] };
  return syncFn(connector, opts);
}
