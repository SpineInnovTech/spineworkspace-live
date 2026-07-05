# 17: SDKs

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **SDK Suite** provides developer tools for building Connectors, Capabilities, Signals, and Workflows for the IntegrateWise platform.

---

## 1. Responsibilities

The SDKs own:

- **Type Definitions**: TypeScript interfaces for all entities
- **Client Libraries**: HTTP clients (Node.js, Python, Go)
- **Authentication**: JWT, OAuth token management
- **Local Testing**: Mock Spine for offline dev
- **Code Generation**: Scaffold new extensions
- **Documentation**: API reference + examples

---

## 2. SDK Languages

### TypeScript/JavaScript (Primary)
```bash
npm install @integratewise/sdk
```

### Python
```bash
pip install integratewise-sdk
```

### Go
```bash
go get github.com/integratewise/go-sdk
```

### Java
```xml
<dependency>
  <groupId>com.integratewise</groupId>
  <artifactId>sdk</artifactId>
  <version>1.0.0</version>
</dependency>
```

---

## 3. TypeScript SDK

### Installation & Setup
```typescript
import { IntegrateWise } from '@integratewise/sdk'

const client = new IntegrateWise({
  apiKey: process.env.INTEGRATEWISE_API_KEY,
  baseURL: 'https://api.integratewise.com',
  workspace: 'wsp_sales-2024'
})
```

### Spine Queries
```typescript
// Read entity
const contact = await client.spine.entities.get('ent_abc123')

// Query entities
const deals = await client.spine.entities.list({
  type: 'Deal',
  filter: { status: 'in_progress', value: { $gt: 100000 } },
  limit: 100
})

// Create entity
const newDeal = await client.spine.entities.create({
  type: 'Deal',
  data: { name: 'Big Deal', value: 500000, stage: 'proposal' }
})

// Update entity
const updated = await client.spine.entities.update('ent_abc123', {
  data: { stage: 'negotiation' }
})

// Get timeline
const history = await client.spine.timeline.list({
  entityId: 'ent_abc123',
  limit: 50
})
```

### Capabilities
```typescript
// Invoke capability
const result = await client.capabilities.invoke('cap_close-deal', {
  dealId: 'ent_abc123',
  discountPercent: 10
})
// returns { execution_id, status: "queued" }

// Wait for completion
const execution = await client.capabilities.waitFor(result.execution_id, {
  timeout: 30000
})
// returns { status: "completed", output: {...} }
```

### Signals
```typescript
// Get signal instances
const instances = await client.signals.instances({
  signalId: 'sig_stalled-deals',
  limit: 10
})

// Dismiss signal
await client.signals.instances.dismiss(instance.id, {
  reason: 'false_positive'
})
```

---

## 4. Building a Connector

```typescript
import { Connector } from '@integratewise/sdk'

class SalesforceConnector extends Connector {
  name = 'Salesforce'
  
  async authenticate() {
    // OAuth flow
    return { credentials: {...} }
  }
  
  async syncEntities() {
    const sfApi = this.createApiClient('salesforce')
    
    // Query Salesforce
    const contacts = await sfApi.query(`
      SELECT Id, Name, Email
      FROM Contact
      WHERE LastModifiedDate > ${this.lastSyncAt}
    `)
    
    // Map to Spine entities
    const entities = contacts.map(c => ({
      type: 'Contact',
      externalId: c.Id,
      data: {
        name: c.Name,
        email: c.Email
      }
    }))
    
    // Sync to Spine
    return this.spine.upsertMany(entities)
  }
  
  async pushChanges(delta) {
    // Push entity changes back to Salesforce
    const sfApi = this.createApiClient('salesforce')
    await sfApi.update(`Contact/${delta.externalId}`, delta.data)
  }
}
```

---

## 5. Building a Capability

```typescript
import { Capability } from '@integratewise/sdk'

class CloseDealCapability extends Capability {
  name = 'Close Deal'
  description = 'Close a deal and notify owner'
  
  inputs = [
    { name: 'dealId', type: 'string', required: true },
    { name: 'discountPercent', type: 'number', required: false }
  ]
  
  outputs = [
    { name: 'closedAt', type: 'string' }
  ]
  
  async invoke({ dealId, discountPercent }) {
    // Read from Spine
    const deal = await this.spine.entities.get(dealId)
    
    // Compute
    const finalValue = deal.data.value * (1 - (discountPercent || 0) / 100)
    
    // Update Spine
    await this.spine.entities.update(dealId, {
      data: {
        status: 'closed',
        finalValue,
        closedAt: new Date().toISOString()
      }
    })
    
    // Publish event (Twin picks up)
    await this.events.publish('deal.closed', {
      dealId,
      finalValue
    })
    
    return { closedAt: new Date().toISOString() }
  }
}
```

---

## 6. Building a Signal

```typescript
import { Signal } from '@integratewise/sdk'

class StalledDealsSignal extends Signal {
  name = 'Stalled Deals'
  type = 'rule_based'
  
  async detect() {
    const stalledDeals = await this.spine.entities.list({
      type: 'Deal',
      filter: {
        status: 'in_progress',
        updated_at: {
          $lt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
        }
      }
    })
    
    return stalledDeals.map(deal => ({
      severity: 'high',
      entityId: deal.id,
      confidence: 0.95,
      context: {
        dealValue: deal.data.value,
        daysStalled: Math.floor(
          (Date.now() - deal.updated_at) / (24 * 60 * 60 * 1000)
        )
      },
      suggestedActions: ['follow_up_call', 'discount_proposal']
    }))
  }
}
```

---

## 7. Testing

```typescript
import { MockSpine } from '@integratewise/sdk/testing'

describe('CloseDealCapability', () => {
  let capability
  let spine
  
  beforeEach(() => {
    spine = new MockSpine()
    capability = new CloseDealCapability({ spine })
  })
  
  test('closes deal and updates spine', async () => {
    // Seed mock data
    spine.entities.create({
      id: 'ent_deal123',
      type: 'Deal',
      data: { name: 'Test Deal', value: 100000, status: 'in_progress' }
    })
    
    // Invoke capability
    const result = await capability.invoke({
      dealId: 'ent_deal123',
      discountPercent: 10
    })
    
    // Assert
    expect(result.closedAt).toBeDefined()
    const updated = spine.entities.get('ent_deal123')
    expect(updated.data.status).toBe('closed')
    expect(updated.data.finalValue).toBe(90000)
  })
})
```

---

## 8. CLI Tools

```bash
# Create new extension
integratewise create connector --name zendesk
integratewise create capability --name "Send Email"
integratewise create signal --name "Churn Risk"

# Test locally
integratewise test

# Deploy to marketplace
integratewise publish --version 1.0.0

# View logs
integratewise logs --follow
```

---

## 9. Documentation Generation

SDKs auto-generate:
- **TypeScript Definitions** (.d.ts files)
- **OpenAPI Spec** (for Capabilities)
- **API Reference** (HTML)
- **Code Examples** (markdown)

---

## Cross-References

- **[Marketplace](13-MARKETPLACE.md)**: SDK publishing
- **[Connector Framework](08-CONNECTOR-FRAMEWORK.md)**: Connector SDK details
- **[Capability Fabric](05-CAPABILITY-FABRIC.md)**: Capability SDK details
