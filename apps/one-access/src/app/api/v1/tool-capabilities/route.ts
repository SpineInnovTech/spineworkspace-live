/**
 * Tool Capability Matrix API
 *
 * What can each connected tool actually do, and who may invoke those actions?
 */

import { NextRequest, NextResponse } from "next/server";

// GET /api/v1/tool-capabilities - Tool Capability Matrix
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";

  const matrix = {
    tools: [
      {
        id: "hubspot",
        name: "HubSpot",
        capabilities: [
          { id: "crm.contacts.read", name: "Read Contacts", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "crm.companies.read", name: "Read Companies", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "crm.deals.read", name: "Read Deals", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "crm.deals.update", name: "Update Deals", read: true, create: false, update: true, delete: false, trigger: false, approval: "conditional" },
          { id: "crm.deals.create", name: "Create Deals", read: true, create: true, update: false, delete: false, trigger: false, approval: "conditional" },
          { id: "crm.tickets.read", name: "Read Tickets", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
        ],
      },
      {
        id: "salesforce",
        name: "Salesforce",
        capabilities: [
          { id: "crm.accounts.read", name: "Read Accounts", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "crm.opportunities.read", name: "Read Opportunities", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "crm.opportunities.update", name: "Update Opportunities", read: true, create: false, update: true, delete: false, trigger: false, approval: "conditional" },
          { id: "crm.leads.read", name: "Read Leads", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "crm.cases.read", name: "Read Cases", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
        ],
      },
      {
        id: "slack",
        name: "Slack",
        capabilities: [
          { id: "messaging.channels.read", name: "Read Channels", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "messaging.messages.read", name: "Read Messages", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "messaging.messages.send", name: "Send Message", read: false, create: true, update: false, delete: false, trigger: false, approval: "conditional" },
          { id: "messaging.messages.edit", name: "Edit Message", read: false, create: false, update: true, delete: false, trigger: false, approval: "conditional" },
          { id: "messaging.files.read", name: "Read Files", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
        ],
      },
      {
        id: "github",
        name: "GitHub",
        capabilities: [
          { id: "code.repos.read", name: "Read Repositories", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "code.issues.read", name: "Read Issues", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "code.issues.create", name: "Create Issue", read: true, create: true, update: false, delete: false, trigger: false, approval: "conditional" },
          { id: "code.pulls.read", name: "Read Pull Requests", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "code.pulls.create", name: "Create PR", read: true, create: true, update: false, delete: false, trigger: false, approval: "conditional" },
          { id: "code.actions.read", name: "Read Actions", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
        ],
      },
      {
        id: "stripe",
        name: "Stripe",
        capabilities: [
          { id: "payments.customers.read", name: "Read Customers", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "payments.payments.read", name: "Read Payments", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "payments.subscriptions.read", name: "Read Subscriptions", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
          { id: "payments.subscriptions.update", name: "Update Subscriptions", read: true, create: false, update: true, delete: false, trigger: false, approval: "financial_writes" },
          { id: "payments.invoices.read", name: "Read Invoices", read: true, create: false, update: false, delete: false, trigger: false, approval: "none" },
        ],
      },
    ],
    access_controls: {
      hosts: {
        "integratewise-web": { hubspot: ["crm.contacts.read", "crm.deals.read", "crm.deals.update"], salesforce: ["crm.accounts.read", "crm.opportunities.read"], slack: ["messaging.channels.read", "messaging.messages.send"], github: ["code.repos.read", "code.issues.read", "code.pulls.read"], stripe: ["payments.customers.read"] },
        "integratewise-platform": { hubspot: ["crm.contacts.read", "crm.deals.read", "crm.deals.update", "crm.deals.create"], salesforce: ["crm.accounts.read", "crm.opportunities.read", "crm.opportunities.update"], slack: ["messaging.channels.read", "messaging.messages.send", "messaging.messages.edit"], github: ["code.repos.read", "code.issues.read", "code.issues.create", "code.pulls.read", "code.pulls.create"], stripe: ["payments.customers.read", "payments.subscriptions.read", "payments.subscriptions.update"] },
        chatgpt: { hubspot: ["crm.contacts.read", "crm.deals.read"], salesforce: ["crm.accounts.read", "crm.opportunities.read"], slack: ["messaging.channels.read"], github: [], stripe: [] },
        claude: { hubspot: ["crm.contacts.read", "crm.deals.read"], salesforce: ["crm.accounts.read", "crm.opportunities.read"], slack: ["messaging.channels.read"], github: [], stripe: [] },
      },
      roles: {
        admin: { hubspot: ["crm.contacts.read", "crm.companies.read", "crm.deals.read", "crm.deals.update", "crm.deals.create", "crm.tickets.read"], salesforce: ["crm.accounts.read", "crm.opportunities.read", "crm.opportunities.update", "crm.leads.read", "crm.cases.read"], slack: ["messaging.channels.read", "messaging.messages.read", "messaging.messages.send", "messaging.messages.edit", "messaging.files.read"], github: ["code.repos.read", "code.issues.read", "code.issues.create", "code.pulls.read", "code.pulls.create", "code.actions.read"], stripe: ["payments.customers.read", "payments.payments.read", "payments.subscriptions.read", "payments.subscriptions.update", "payments.invoices.read"] },
        sales: { hubspot: ["crm.contacts.read", "crm.companies.read", "crm.deals.read", "crm.deals.update", "crm.deals.create"], salesforce: ["crm.accounts.read", "crm.opportunities.read", "crm.opportunities.update", "crm.leads.read"], slack: ["messaging.channels.read", "messaging.messages.send"], github: [], stripe: [] },
        support: { hubspot: ["crm.contacts.read", "crm.tickets.read"], salesforce: ["crm.cases.read"], slack: ["messaging.channels.read", "messaging.messages.read", "messaging.messages.send"], github: [], stripe: ["payments.customers.read", "payments.invoices.read"] },
        engineering: { hubspot: [], salesforce: [], slack: ["messaging.channels.read", "messaging.messages.read"], github: ["code.repos.read", "code.issues.read", "code.pulls.read", "code.actions.read"], stripe: [] },
      },
      agents: {
        triage: { hubspot: ["crm.contacts.read", "crm.deals.read"], salesforce: ["crm.accounts.read", "crm.opportunities.read"], slack: ["messaging.channels.read", "messaging.messages.read"], github: ["code.issues.read"], stripe: [] },
        twin: { hubspot: ["crm.contacts.read", "crm.deals.read", "crm.tickets.read"], salesforce: ["crm.accounts.read", "crm.opportunities.read", "crm.cases.read"], slack: ["messaging.channels.read", "messaging.messages.read"], github: ["code.issues.read", "code.pulls.read"], stripe: ["payments.customers.read", "payments.invoices.read"] },
        "co-worker": { hubspot: ["crm.contacts.read", "crm.deals.read", "crm.deals.update"], salesforce: ["crm.accounts.read", "crm.opportunities.read", "crm.opportunities.update"], slack: ["messaging.channels.read", "messaging.messages.send"], github: ["code.issues.create", "code.pulls.create"], stripe: ["payments.customers.read", "payments.subscriptions.update"] },
      },
    },
  };

  return NextResponse.json({ matrix, tenant_id: tenantId });
}