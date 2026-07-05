# 12: Entity Framework

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Entity Framework** defines how custom entity types are declared, validated, and composed in IntegrateWise. It provides a registry, schema validation, and cross-system interoperability.

---

## 1. Responsibilities

The Entity Framework owns:

- **Entity Type Registry**: Canonical schema for each entity type
- **Field Validation**: Type checking, required fields, constraints
- **Custom Fields**: Extensibility for workspace-specific fields
- **Cross-System Mapping**: How external entities map to Spine types
- **Inheritance**: Entity type hierarchies (e.g., Contact extends Party)
- **Versioning**: Schema evolution without breaking existing data

---

## 2. Entity Type Definition

### Builtin Entity Types
```json
{
  "type": "Company",
  "inherits": "Entity",
  "fields": [
    {
      "name": "name",
      "dataType": "string",
      "required": true,
      "validate": { "minLength": 1, "maxLength": 255 }
    },
    {
      "name": "domain",
      "dataType": "string",
      "required": false,
      "validate": { "pattern": "^[a-z0-9.-]+$" }
    },
    {
      "name": "industry",
      "dataType": "enum",
      "enum_values": ["technology", "healthcare", "finance", "other"],
      "required": false
    },
    {
      "name": "employee_count",
      "dataType": "integer",
      "required": false,
      "validate": { "min": 1, "max": 1000000 }
    }
  ],
  "relationships": [
    { "type": "Contact", "cardinality": "1:N", "name": "contacts" },
    { "type": "Deal", "cardinality": "1:N", "name": "deals" }
  ]
}
```

### Custom Entity Type
```json
{
  "id": "ent_type_custom-01",
  "workspaceId": "wsp_sales-2024",
  "name": "Decision Maker",
  "inherits": "Contact",
  "fields": [
    {
      "name": "decision_criteria",
      "dataType": "string",
      "required": false
    },
    {
      "name": "budget_authority",
      "dataType": "boolean",
      "required": false
    },
    {
      "name": "approval_timeframe_days",
      "dataType": "integer",
      "required": false
    }
  ],
  "createdAt": "2024-07-05T12:00:00Z"
}
```

---

## 3. Field Types

- **string**: Text fields (name, email, url)
- **integer**: Whole numbers (count, days, amount)
- **decimal**: Floating point (price, percentage, ratio)
- **boolean**: True/false
- **date**: ISO 8601 date
- **datetime**: ISO 8601 timestamp
- **enum**: Fixed set of values
- **json**: Arbitrary JSON object
- **reference**: Link to another entity (foreign key)
- **array**: Homogeneous list (emails: [string])

---

## 4. Inputs & Outputs

### Inputs
- **Entity Type Definitions** (registry updates)
- **Entity Instances** (Connector pushes, Twin creates)
- **Validation Requests** (before Spine insert)

### Outputs
- **Validation Results** (pass/fail + error details)
- **Type Registry** (TypeScript/Protobuf code generation)
- **Swagger/OpenAPI** (auto-generated API docs)

---

## 5. APIs

```
GET /entity-types
  output: { types: [{name, fields: [...], relationships: [...]}...] }

GET /entity-types/{type_name}
  output: { name, fields, relationships, inherits, custom?: true }

POST /entity-types
  input: { name, inherits?, fields: [...], relationships: [...] }
  output: { type_name, created: true }

POST /entity-types/validate
  input: { type: "Contact", data: {...} }
  output: { valid: true, errors: [] }

DELETE /entity-types/{type_name}
  input: { cascade?: false }
  output: { deleted: true }
```

---

## 6. Validation Rules

When inserting/updating an entity:

```
1. Check if entity.type exists in registry
2. For each required field: assert not null/undefined
3. For each field: assert dataType matches (string, int, etc.)
4. For custom constraints: apply validate rules
5. For references: assert target entity exists
6. For relationships: enforce cardinality
7. If all pass: insert to Spine
8. If any fail: return 400 with field errors
```

---

## 7. Builtin Types

- **Entity** (base class, all inherit from this)
- **Contact** (email, phone, role)
- **Company** (domain, industry, size)
- **Deal** (value, stage, close_date)
- **Opportunity** (similar to Deal)
- **Account** (similar to Company)
- **Task** (assignee, due_date, status)
- **Event** (datetime, participants)
- **Document** (file_id, created_by)

---

## 8. Type Evolution

When adding a field to an existing type:

```
{
  "operation": "add_field",
  "type": "Contact",
  "field": {
    "name": "preferred_language",
    "dataType": "enum",
    "enum_values": ["en", "es", "fr"],
    "required": false,
    "default": "en"
  }
}
```

All existing Contact instances receive the default value.

---

## 9. Relationship Cardinality

- **1:1** (Company ↔ PrimaryContact)
- **1:N** (Company → Contacts)
- **N:N** (Deal ↔ Products via pivot table)

---

## Cross-References

- **[Operational Spine](02-OPERATIONAL-SPINE.md)**: Storage layer
- **[Connector Framework](08-CONNECTOR-FRAMEWORK.md)**: Entity ingestion
