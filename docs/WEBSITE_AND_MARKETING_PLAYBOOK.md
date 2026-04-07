# Website & Marketing Playbook

> Website structure, SEO strategy, content calendar, social media, and launch plan.

---

## Website Structure

### Sitemap

| Page                      | URL                        | Purpose                                      | CTA                            |
| ------------------------- | -------------------------- | -------------------------------------------- | ------------------------------ |
| Homepage                  | `/`                        | Hero + value prop + social proof             | "Start Free Trial"             |
| Product — Account Success | `/product/account-success` | CSM Hub, Intelligence Center, Strategic      | "Book a Demo"                  |
| Product — BizOps          | `/product/bizops`          | Founder Cockpit, CEO/COO/CIO views           | "Start Free Trial"             |
| Platform                  | `/platform`                | Entity 360, Twin, Identity Resolution, Trust | "See Architecture"             |
| Connectors                | `/connectors`              | Searchable grid of 51 connectors             | "Connect Your Stack"           |
| Pricing                   | `/pricing`                 | Tier comparison table                        | "Start Free" / "Talk to Sales" |
| Blog                      | `/blog`                    | Thought leadership, tutorials, case studies  | "Subscribe"                    |
| Docs                      | `/docs`                    | API reference, setup guides, connector docs  | —                              |
| About                     | `/about`                   | Team, mission, investors                     | "Join Us"                      |
| Security                  | `/security`                | SOC 2, RLS, encryption, compliance           | "Download Whitepaper"          |

### Homepage Sections (scroll order)

1. **Hero** — "Every system connected. Every entity understood." + demo video thumbnail
2. **Pain strip** — "Your CSMs check 8 tools to understand 1 account."
3. **How it works** — 3-step: Connect → Resolve → Act (animated)
4. **Product surfaces** — CSM Hub / Intelligence Center / Strategic (tabbed preview)
5. **Entity 360 demo** — interactive assembled profile with source badges
6. **Connector grid** — logo wall of 51 connectors with "See all" link
7. **Social proof** — design partner logos + quote carousel
8. **Pricing teaser** — "Starts at $499/mo" with link to full pricing
9. **CTA** — "Start your free trial in 2 minutes"

---

## SEO Strategy

### Primary Keywords (Account Success wedge)

| Keyword                        | Volume   | Difficulty | Intent        |
| ------------------------------ | -------- | ---------- | ------------- |
| customer success platform      | 2,400/mo | High       | Commercial    |
| customer health score software | 880/mo   | Medium     | Commercial    |
| CSM tools                      | 1,200/mo | Medium     | Informational |
| account health monitoring      | 590/mo   | Low        | Commercial    |
| QBR preparation tool           | 320/mo   | Low        | Commercial    |
| churn prediction software      | 1,100/mo | Medium     | Commercial    |

### Secondary Keywords (BizOps wedge)

| Keyword                   | Volume   | Difficulty | Intent        |
| ------------------------- | -------- | ---------- | ------------- |
| founder dashboard         | 720/mo   | Low        | Commercial    |
| business operating system | 1,600/mo | Medium     | Informational |
| SaaS metrics dashboard    | 1,400/mo | Medium     | Commercial    |
| startup KPI tracker       | 480/mo   | Low        | Commercial    |

### Technical SEO Checklist

- [ ] Server-side rendering for all product pages (Next.js SSR)
- [ ] Structured data: Organization, Product, FAQ schemas
- [ ] Sitemap.xml auto-generated, submitted to Search Console
- [ ] Core Web Vitals: LCP < 2.5s, FID < 100ms, CLS < 0.1
- [ ] Canonical URLs on all pages
- [ ] Open Graph + Twitter Card meta tags on every page
- [ ] Blog posts with schema markup (Article, HowTo)

---

## Content Calendar Framework (Monthly)

| Week | Blog Post                                               | Social (3x/week)                     | Email                       |
| ---- | ------------------------------------------------------- | ------------------------------------ | --------------------------- |
| 1    | "How to calculate customer health scores" (SEO)         | Pain-point posts, product tip        | Newsletter: monthly roundup |
| 2    | "Entity 360: Why one API changes everything" (Product)  | Architecture insight, team spotlight | Nurture: case study         |
| 3    | Guest post on SaaStr / First Round (Thought leadership) | Connector launch, customer quote     | Segment: CS leaders         |
| 4    | "The CSM's guide to QBR prep in 12 minutes" (Tutorial)  | Demo clip, founder story             | Segment: BizOps ICP         |

---

## Social Media Playbook

### Channels & Cadence

| Channel   | Audience                            | Cadence  | Content Type                               |
| --------- | ----------------------------------- | -------- | ------------------------------------------ |
| LinkedIn  | CS leaders, VPs, founders           | 3x/week  | Thought leadership, product insights, team |
| Twitter/X | Founders, developers, indie hackers | 5x/week  | Hot takes, product updates, threads        |
| YouTube   | All                                 | 2x/month | Demo walkthroughs, architecture deep dives |

### Content Pillars

1. **Pain & empathy** — "Your CSMs deserve better than 8 tabs" (40% of posts)
2. **Product & architecture** — "Why we chose Cloudflare Workers" (30% of posts)
3. **Customer stories** — "How [Company] cut QBR prep from 4 hours to 12 minutes" (20% of posts)
4. **Team & culture** — Behind the scenes, hiring, founder journey (10% of posts)

---

## Launch Announcement Template

### Press Release Structure

**Headline:** IntegrateWise Launches Universal Cognitive Operating System for Customer Success Teams

**Subhead:** New platform connects 51 SaaS tools, resolves customer identities, and surfaces actionable insights — reducing CSM data gathering by 70%.

**Body paragraphs:**

1. Problem statement (data fragmentation in CS)
2. Solution overview (Entity 360, Twin Trigger Engine, 51 connectors)
3. Key differentiators (identity resolution, trust layer, edge deployment)
4. Design partner quote
5. Availability and pricing
6. Founder quote on mission
7. Company boilerplate

**Distribution:** TechCrunch, SaaStr blog, Product Hunt, Hacker News, CS-specific newsletters (TheSuccessLeague, Vitally blog, Gain Grow Retain).
