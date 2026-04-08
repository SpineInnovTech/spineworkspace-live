# Custom domains (Cloudflare)

**integratewise.ai** and **app.integratewise.ai** are in your DNS and resolving to Cloudflare IPs. To use them as **custom domains** with SSL/TLS (so they show up in the API and serve traffic correctly), attach them in the right place.

## App: app.integratewise.ai

- **Served by:** Cloudflare **Pages** (SPA from `apps/web`).
- **Where to attach:** Cloudflare Dashboard → **Workers & Pages** → your **Pages** project (e.g. **integratewise** or the one connected to this repo) → **Custom domains** → **Set up a custom domain** → add `app.integratewise.ai`.
- Cloudflare will provision an SSL/TLS certificate and route that hostname to the Pages deployment. No extra Worker needed for the app itself.

## Marketing: integratewise.ai

- **Served by:** Either the same Pages project (if you serve marketing from `apps/web`) or a separate **Pages** or **Workers** project for the marketing site (e.g. from **integratewise-marketing** repo).
- **Where to attach:** In that project → **Custom domains** → add `integratewise.ai` (and `www.integratewise.ai` if you use it).

## API / Gateway

- API traffic often goes to a **Worker** (e.g. **integratewise-gateway**) via **Routes** (e.g. `api.integratewise.ai/*` or `gateway.integratewise.ai/*`).
- **Routes** are set under **Workers & Pages** → **Overview** → **Routes** (or in the zone: **Workers Routes**). You add a route like `*integratewise.ai/api/*` → `integratewise-gateway`. No separate “custom domain” step for Workers — the route + zone’s DNS and SSL handle it.
- If the zone (e.g. **integratewise.ai**) is already in Cloudflare and DNS is active, SSL is usually **Full** or **Full (strict)** in **SSL/TLS** → Overview. The “0 custom domains” in the API refers to **Custom Domains** on the Worker/Pages resource (the hostnames you explicitly attach to that resource), not DNS or SSL in the zone.

## Summary

| Domain                            | Attach in                                   | Purpose          |
| --------------------------------- | ------------------------------------------- | ---------------- |
| **app.integratewise.ai**          | Pages project → Custom domains              | SPA (apps/web)   |
| **integratewise.ai**              | Pages or marketing project → Custom domains | Marketing / root |
| **API (e.g. api._ or gateway._)** | Zone → Workers Routes (and DNS)             | Gateway Worker   |

After adding the custom domain on the Pages project, it may take a few minutes for the certificate and the “custom domains” list to update.
