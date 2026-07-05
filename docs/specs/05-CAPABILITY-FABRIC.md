# 05: Capability Fabric

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Capability Fabric** is the registry and execution engine for all actions in IntegrateWise. Every action (Close Deal, Send Email, Add to Campaign, Create Invoice) is a **capability**.

Capabilities are signal-triggered, twin-proposed, governance-approved, and workflow-chainable.

---

## 1. Responsibilities

The Capability Fabric owns:

- **Capability Registry**: All capabilities in a workspace (50-200+)
- **Capability Definitions**: Input schema, output schema, permissions
- **Capability Invocation**: Request → Validation → Governance → Execution → Result
- **Capability Versioning**: Multiple versions of same capability in parallel
- **Capability Chaining**: Capabilities that invoke other capabilities
- **Rollback**: Undo a capability invocation with full data restoration

---

## 2. Capability Definition

### Capability Schema
```json
{
  "id": "cap_close_deal",
  "workspaceId": "wsp_sales-2024",
  "name": "Close Deal",
  "version": "1.0.0",
  "status": "published|draft|deprecated|archived",
  
  "description": "Close a Salesforce deal and create follow-up activity",
  
  "inputs": {
    "dealId": {
      "type": "string",
      "pattern": "^ent_.*",
      "required": true,
      "description": "The deal entity ID to close"
    },
    "closedStatus": {
      "type": "string",
      "enum": ["closed-won", "closed-lost"],
      "default": "closed-won",
      "required": true
    },
    "followUpDate": {
      "type": "string",
      "format": "date",
      "required": false
    }
  },
  
  "outputs": {
    "dealId": { "type": "string" },
    "newStatus": { "type": "string" },
    "followUpActivityId": { "type": "string", "nullable": true }
  },
  
  "errors": [
    {
      "code": "DEAL_NOT_FOUND",
      "message": "Deal does not exist in Spine",
      "recoverable": false
    },
    {
      "code": "DEAL_ALREADY_CLOSED",
      "message": "Deal is already closed",
      "recoverable": false
    },
    {
      "code": "INSUFFICIENT_PERMISSIONS",
      "message": "User does not have permission to close deals",
      "recoverable": false
    },
    {
      "code": "CONNECTOR_TIMEOUT",
      "message": "Salesforce connector timeout",
      "recoverable": true
    }
  ],
  
  "permissions": {
    "requiredRoles": ["sales", "manager"],
    "requiredScopes": ["salesforce:write"]
  },
  
  "governance": {
    "confidenceThreshold": 0.7,        // Twin confidence to auto-execute
    "autoApproveForRoles": ["admin"],  // Auto-approve without review
    "requiresApprovalForRoles": ["sales"],
    "approvalChainPolicy": "manager_plus_finance" // Custom policy
  },
  
  "signals": {
    "triggers": [
      {
        "signalType": "deal_ready_to_close",
        "confidence": ">0.8",
        "autoInvoke": false              // Propose, don't auto-execute
      }
    ]
  },
  
  "execution": {
    "handler": {
      "type": "connector",              // connector|workflow|lambda|webhook
      "connectorId": "con_salesforce-prod",
      "action": "update_opportunity",
      "async": false
    },
    "timeout": 30,                      // seconds
    "retryPolicy": {
      "maxRetries": 3,
      "backoffMultiplier": 2,
      "initialDelayMs": 100
    },
    "rollbackStrategy": {
      "type": "none|restore-version|custom-action",
      "customAction": null
    }
  },
  
  "audit": {
    "trackChanges": true,
    "logFields": ["dealId", "closedStatus", "result"],
    "notifyChannels": ["slack", "email"]
  },
  
  "metadata": {
    "owner": "sales-team",
    "tags": ["salesforce", "deal-management"],
    "usageCount": 1250,
    "lastExecutedAt": "2024-07-05T12:00:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

## 3. Capability Lifecycle

```
DRAFT (Creation)
  ↓ (User submits)
PENDING_REVIEW (Awaiting admin review)
  ↓ (Admin approves)
PUBLISHED (Active in workspace)
  ├─→ DEPRECATED (New version exists)
  └─→ ARCHIVED (End of life)
```

### Versioning Strategy

```
cap_close_deal@1.0.0 (PUBLISHED)
cap_close_deal@1.1.0 (PUBLISHED)    # Backwards compatible
cap_close_deal@2.0.0 (DRAFT)         # Breaking change
```

**Rule**: Only one major version active at a time. Users can opt into new versions manually.

---

## 4. Capability Invocation Flow

### Request
```json
POST /api/workspaces/{workspaceId}/capabilities/{capabilityId}/invoke

Body: {
  "inputs": {
    "dealId": "ent_deal_123",
    "closedStatus": "closed-won",
    "followUpDate": "2024-07-10"
  },
  "context": {
    "userId": "usr_alice@acme.com",
    "source": "user|signal|workflow"   // Who triggered
  },
  "governance": {
    "skipApproval": false,
    "priorityLevel": "normal|high"
  }
}
```

### Response
```json
{
  "invocationId": "inv_xyz789",
  "capabilityId": "cap_close_deal",
  "status": "pending|approved|executing|completed|failed",
  
  "governance": {
    "requiresApproval": true,
    "approvalToken": "tok_gov_abc123",
    "approvalChain": [
      {
        "level": 1,
        "role": "manager",
        "userId": "usr_manager@acme.com",
        "status": "pending|approved|rejected",
        "response": null,
        "responseAt": null
      }
    ],
    "confidence": 0.65
  },
  
  "result": null,                      // Null until completed
  
  "timeline": [
    {
      "timestamp": "2024-07-05T12:00:00Z",
      "event": "invoked",
      "actor": "usr_alice@acme.com",
      "details": { ... }
    },
    {
      "timestamp": "2024-07-05T12:01:00Z",
      "event": "awaiting_approval",
      "approvalToken": "tok_gov_abc123"
    }
  ],
  
  "createdAt": "2024-07-05T12:00:00Z",
  "updatedAt": "2024-07-05T12:00:00Z"
}
```

---

## 5. Execution Handlers

### Handler Types

#### 1. Connector Handler
```json
{
  "type": "connector",
  "connectorId": "con_salesforce-prod",
  "action": "update_opportunity",
  "mapping": {
    "inputs.dealId": "externalId",
    "inputs.closedStatus": "StageName"
  }
}
```

**Flow**: Invocation → Connector SDK → Salesforce API → Result

#### 2. Workflow Handler
```json
{
  "type": "workflow",
  "workflowId": "wf_close_deal_and_notify",
  "mode": "sequential|parallel"
}
```

**Flow**: Invocation → Workflow Engine → Execute sub-capabilities → Result

#### 3. Lambda Handler
```json
{
  "type": "lambda",
  "functionUrl": "https://worker-abc.cloudflare.workers.dev",
  "timeout": 30
}
```

**Flow**: Invocation → HTTP POST to Worker → Execute custom logic → Result

#### 4. Webhook Handler
```json
{
  "type": "webhook",
  "url": "https://external-system.com/webhooks/close-deal",
  "method": "POST",
  "headers": { "Authorization": "Bearer {secret}" }
}
```

**Flow**: Invocation → HTTP POST to external URL → Await callback → Result

---

## 6. Capability APIs

### Registry
```
GET /api/workspaces/{workspaceId}/capabilities
  → List all capabilities

GET /api/workspaces/{workspaceId}/capabilities/{capabilityId}
  → Get capability definition

POST /api/workspaces/{workspaceId}/capabilities
  → Create new capability (draft)

PUT /api/workspaces/{workspaceId}/capabilities/{capabilityId}
  → Update capability definition

DELETE /api/workspaces/{workspaceId}/capabilities/{capabilityId}
  → Archive capability
```

### Invocation
```
POST /api/workspaces/{workspaceId}/capabilities/{capabilityId}/invoke
  → Invoke capability (may require approval)

GET /api/workspaces/{workspaceId}/invocations/{invocationId}
  → Get invocation status

POST /api/workspaces/{workspaceId}/invocations/{invocationId}/approve
  Body: { "approvalToken": "...", "decision": "approve|reject" }
  → Approve pending invocation

POST /api/workspaces/{workspaceId}/invocations/{invocationId}/rollback
  → Rollback completed invocation (restore prior version)
```

### Versioning
```
GET /api/workspaces/{workspaceId}/capabilities/{capabilityId}/versions
  → List all versions

GET /api/workspaces/{workspaceId}/capabilities/{capabilityId}/versions/{version}
  → Get specific version

POST /api/workspaces/{workspaceId}/capabilities/{capabilityId}/versions/{version}/promote
  → Promote version to published
```

---

## 7. State Transitions

```
User Invokes Capability
  ↓
Validate Inputs (against schema)
  ↓
Check Permissions (user role, scopes)
  ↓
Run Governance Engine
  ├─→ Auto-execute? (high confidence, auto-approve role)
  │    ↓
  │    Execute Handler
  │    ↓
  │    Result
  │
  └─→ Require Approval? (low confidence, restricted role)
       ↓
       Mint Approval Token
       ↓
       Notify Approvers
       ↓
       Await Approval
       ↓
       Execute Handler (if approved)
       ↓
       Result
```

---

## 8. Failure Handling

### Input Validation Failure
**Problem**: Inputs don't match schema.  
**Response**: 400 Bad Request with schema errors.  
**Recovery**: User fixes inputs, re-invokes.

### Insufficient Permissions
**Problem**: User lacks required role or scope.  
**Response**: 403 Forbidden.  
**Recovery**: Manager grants role/scope, user re-invokes.

### Connector Timeout
**Problem**: Connector takes too long to respond.  
**Response**: Retry with exponential backoff.  
**Recovery**: Automatic (up to 3 times). Manual retry if all fail.

### Approval Rejection
**Problem**: Approver rejects invocation.  
**Response**: Invocation marked as "rejected".  
**Recovery**: User addresses feedback, re-invokes.

### Execution Failure (Recoverable)
**Problem**: Handler returns error, but can retry.  
**Response**: Automatic retry up to `retryPolicy.maxRetries`.  
**Recovery**: Automatic backoff with exponential delay.

### Execution Failure (Non-Recoverable)
**Problem**: Handler returns error, can't retry.  
**Response**: Invocation marked as "failed".  
**Recovery**: Alert user, suggest manual action.

### Rollback Failure
**Problem**: Rollback can't restore prior version.  
**Response**: Mark invocation as "failed_rollback".  
**Recovery**: Data steward manual recovery.

---

## 9. Extension Points

### Custom Capability
External systems can register capabilities:
```
POST /api/workspaces/{workspaceId}/capabilities
  Body: { name: "custom-capability", inputs: { ... }, handler: { ... } }
```

### Custom Handler Type
```
POST /api/workspaces/{workspaceId}/handler-types
  Body: {
    "name": "grpc",
    "executor": "https://handler-executor.com/grpc"
  }
```

### Lifecycle Hook
Capabilities can subscribe to capability events:
```
POST /api/workspaces/{workspaceId}/capabilities/{capabilityId}/subscriptions
  Body: {
    "event": "invocation.completed",
    "callback": "https://external.com/hook"
  }
```

---

## Next Steps

- Read [09 Governance Engine](./09-GOVERNANCE-ENGINE.md) for approval logic
- Read [06 Twin Runtime](./06-TWIN-RUNTIME.md) to understand capability proposals
- Read [11 Workflow Engine](./11-WORKFLOW-ENGINE.md) for chaining capabilities

---

**Version**: 1.0  
**Maintained By**: IntegrateWise Platform Team  
**Last Updated**: July 5, 2026
