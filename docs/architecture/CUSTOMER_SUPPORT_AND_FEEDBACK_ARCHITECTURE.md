# Customer Support And Feedback Architecture

This is the current v1 support architecture for IntegrateWise. It replaces the earlier fragmented setup of `mailto:` links, fake-success marketing forms, and the old Apps Script contact flow.

## Goals

- Make Gateway the single ingress for public enquiries and authenticated support/feedback.
- Keep v1 persistence in the existing in-process admin service.
- Use Zendesk as the external operational ticket system when configured.
- Keep IntegrateWise as the intake, context, analytics, and customer-memory layer.

## Current Runtime Shape

- **Public site**
  - `/contact` submits to `POST /api/v1/public/contact`
  - marketing newsletter sections submit to `POST /api/v1/public/newsletter`
  - marketing contact sections submit to `POST /api/v1/public/contact`
- **Authenticated app**
  - the in-app help widget submits support tickets to `POST /api/v1/support/tickets`
  - the same widget submits bug reports, feature requests, CSAT, and NPS through `/api/v1/support/*`
  - the widget reads recent activity from `GET /api/v1/support/me`
- **Gateway**
  - public support ingress bypasses JWT and rewrites into the admin service
  - authenticated support ingress validates Supabase JWT, resolves tenant context, enriches `x-user-*` headers, then rewrites into the admin service
- **Admin service**
  - stores `newsletter_subscribers`
  - stores `contact_submissions`
  - stores `support_tickets`
  - stores `feedback_submissions`
  - exposes admin-only list/update endpoints for ops views

## Canonical Routes

### Public

- `POST /api/v1/public/contact`
- `POST /api/v1/public/newsletter`

### Authenticated

- `POST /api/v1/support/tickets`
- `POST /api/v1/support/feedback`
- `POST /api/v1/support/csat`
- `POST /api/v1/support/nps`
- `GET /api/v1/support/me`

### Internal Admin Surface

- `GET /admin/contact-submissions`
- `GET /admin/support-tickets`
- `PATCH /admin/support-tickets/:ticketId`
- `GET /admin/feedback-submissions`

## Data Model

The support layer uses four stores:

- `newsletter_subscribers`
- `contact_submissions`
- `support_tickets`
- `feedback_submissions`

The support-facing tables now carry linkage and operational fields needed for routing and triage:

- `source_surface`
- `request_kind`
- `tenant_id`
- `user_id`
- `external_system`
- `external_ticket_id`
- `external_status`
- `priority`
- `severity`
- `owner`
- `sync_error`
- `metadata`

## Zendesk Integration

Zendesk is optional but first-class in v1.

- If `ZENDESK_SUBDOMAIN`, `ZENDESK_EMAIL`, and `ZENDESK_API_TOKEN` are configured, contact submissions and support tickets create Zendesk tickets immediately.
- Feedback can optionally create Zendesk tickets for high-severity bugs or low-score CSAT/NPS signals.
- If Zendesk is not configured, IntegrateWise still stores the intake and marks the external sync state as `pending_config` or `not_required`.

## Product Surfaces

- The public contact page and marketing forms are real API-backed submissions now.
- The in-app help widget is the current support drawer for customers.
- The service-domain fabric admin view is the current in-product support ops surface for admins.

## Current Boundaries

- v1 does **not** introduce a standalone `services/support` worker.
- v1 does **not** ship a separate help-center CMS.
- Self-serve help remains `/docs`, FAQ sections, and contextual support entry points in product.
