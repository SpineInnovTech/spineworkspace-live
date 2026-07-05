# 13: Marketplace

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Marketplace** is the extension ecosystem for IntegrateWise. Custom Connectors, Signals, Capabilities, and Workflows can be packaged and shared across tenants.

---

## 1. Responsibilities

The Marketplace owns:

- **Package Registry**: Versioned extensions (Connectors, Capabilities, etc.)
- **Publishing**: Developer submission and approval workflow
- **Billing**: Revenue sharing, licensing, subscriptions
- **Discovery**: Categorization, search, ratings
- **Versioning**: Semantic versioning, deprecation policies
- **Documentation**: Auto-generated from package metadata

---

## 2. Extension Types

### Connectors
```json
{
  "id": "mkt_connector-zendesk",
  "type": "connector",
  "name": "Zendesk Support Connector",
  "version": "1.0.0",
  "author": "IntegrateWise",
  "description": "Sync support tickets and customer data",
  "sourceEntityTypes": ["Ticket", "Customer"],
  "spineEntityTypes": ["SupportTicket", "Contact"],
  "documentationUrl": "...",
  "status": "published|draft|deprecated"
}
```

### Capabilities
```json
{
  "id": "mkt_capability-send-slack",
  "type": "capability",
  "name": "Send Slack Message",
  "version": "1.0.0",
  "author": "Company X",
  "description": "Send a message to a Slack channel",
  "inputs": [
    { "name": "channel", "type": "string" },
    { "name": "message", "type": "string" }
  ],
  "outputs": [
    { "name": "message_id", "type": "string" }
  ]
}
```

### Signals
```json
{
  "id": "mkt_signal-engagement-drop",
  "type": "signal",
  "name": "Engagement Drop Detection",
  "version": "1.0.0",
  "author": "Data Team",
  "description": "Detect 50% drop in email engagement",
  "requires": ["email_open_events"]
}
```

### Workflows
```json
{
  "id": "mkt_workflow-lead-nurture",
  "type": "workflow",
  "name": "Lead Nurturing Sequence",
  "version": "1.0.0",
  "author": "Sales Operations",
  "description": "Automated email sequence for cold leads"
}
```

---

## 3. Publishing Workflow

### Step 1: Submit
Developer uploads package with metadata:
- Name, description, version
- Source code (GitHub repo link)
- Tests (pass before submission)
- Docs (README, examples)
- Pricing (free, subscription, revenue share)

### Step 2: Review
IntegrateWise team:
- Verifies functionality
- Checks security
- Reviews documentation
- Tests compatibility

### Step 3: Publish
- Assign marketplace ID (mkt_*)
- Version released to Marketplace
- Developer dashboard updated

### Step 4: Monitor
- Track ratings, adoption
- Flag security issues
- Manage deprecations

---

## 4. Inputs & Outputs

### Inputs
- **Package Submission** (code, metadata, tests)
- **Pricing Configuration** (licensing model)
- **User Requests** (feedback, feature requests)

### Outputs
- **Published Package** (discoverable in Marketplace)
- **API Key** (for developers)
- **Revenue Reports** (for revenue-sharing packages)

---

## 5. APIs

```
GET /marketplace
  input: { type?: "connector|capability|signal|workflow", query?: "...", limit?: 50 }
  output: { packages: [{id, name, author, version, rating, downloads}...] }

GET /marketplace/{package_id}
  output: { id, name, description, version, docs, pricing, ratings, reviews }

POST /marketplace/submit
  input: { name, type, description, repo_url, pricing_model }
  output: { submission_id, status: "review_queued" }

GET /marketplace/submissions/{submission_id}
  output: { status, feedback?, approved_version? }

POST /marketplace/{package_id}/install
  input: { workspace_id, config?: {...} }
  output: { installed: true, installation_id }

GET /marketplace/{package_id}/reviews
  output: { reviews: [{author, rating, comment, date}...], avg_rating }

POST /marketplace/{package_id}/reviews
  input: { rating: 1-5, comment }
  output: { review_posted: true }
```

---

## 6. Licensing Models

- **Free**: No licensing cost, code open-source
- **Freemium**: Free base, paid premium features
- **Subscription**: Monthly/yearly fee per workspace
- **Pay-as-you-go**: Usage-based billing (API calls, data synced)
- **Revenue Share**: 80/20 split (developer/IntegrateWise)

---

## 7. Security & Compliance

- **Code Review**: All packages reviewed for vulnerabilities
- **Rate Limiting**: Prevent malicious API usage
- **Data Access**: Packages can only access granted scopes
- **Deprecation**: Old versions sunset with 6-month notice
- **Audit Trail**: All installs/updates logged

---

## 8. Builtin Packages (MVP)

- **Connectors**: Salesforce, HubSpot, Jira, Google Workspace (provided by IntegrateWise)
- **Capabilities**: Send email, create task, close deal, send Slack
- **Signals**: Stalled deals, churn risk, budget approved
- **Workflows**: Deal close, lead nurture, churn prevention

---

## 9. Developer Documentation

Every published package includes auto-generated:
- OpenAPI/Swagger spec (for Capabilities)
- Webhook documentation (for Connectors)
- Installation guide
- Configuration examples
- Troubleshooting guide

---

## Cross-References

- **[Connector Framework](08-CONNECTOR-FRAMEWORK.md)**: Connector packages
- **[Capability Fabric](05-CAPABILITY-FABRIC.md)**: Capability packages
- **[SDKs](17-SDKS.md)**: Developer tools for packaging
