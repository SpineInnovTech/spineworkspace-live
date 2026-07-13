from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUTPUT = Path(__file__).with_name("IntegrateWise-Platform-Architecture-Reference.docx")
BLUE = "0B2545"
TEAL = "14B8A6"
INK = "18212F"
MUTED = "617084"
PALE = "EAF4F4"
GRAY = "F3F6F8"


def set_cell_shading(cell, fill):
    properties = cell._tc.get_or_add_tcPr()
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill)
    properties.append(shading)


def set_cell_margins(cell, top=90, start=120, bottom=90, end=120):
    properties = cell._tc.get_or_add_tcPr()
    margins = properties.first_child_found_in("w:tcMar")
    if margins is None:
        margins = OxmlElement("w:tcMar")
        properties.append(margins)
    for side, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = margins.find(qn(f"w:{side}"))
        if node is None:
            node = OxmlElement(f"w:{side}")
            margins.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_widths(table, widths):
    table.autofit = False
    for row in table.rows:
        for index, width in enumerate(widths):
            cell = row.cells[index]
            cell.width = Inches(width)
            width_node = cell._tc.get_or_add_tcPr().first_child_found_in("w:tcW")
            width_node.set(qn("w:w"), str(int(width * 1440)))
            width_node.set(qn("w:type"), "dxa")


def set_run(run, size=11, color=INK, bold=None, italic=None):
    run.font.name = "Aptos"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Aptos")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Aptos")
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_text(doc, value, size=11, color=INK, bold=None, italic=None, align=None, after=6):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(after)
    paragraph.paragraph_format.line_spacing = 1.12
    if align is not None:
        paragraph.alignment = align
    run = paragraph.add_run(value)
    set_run(run, size=size, color=color, bold=bold, italic=italic)
    return paragraph


def add_bullet(doc, value):
    paragraph = doc.add_paragraph(style="List Bullet")
    paragraph.paragraph_format.space_after = Pt(4)
    paragraph.paragraph_format.line_spacing = 1.12
    set_run(paragraph.add_run(value), size=10.5)
    return paragraph


def add_heading(doc, value, level=1):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(16 if level == 1 else 10)
    paragraph.paragraph_format.space_after = Pt(6)
    run = paragraph.add_run(value)
    set_run(run, size=16 if level == 1 else 12.5, color=BLUE, bold=True)
    return paragraph


def add_callout(doc, title, body):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    set_table_widths(table, [6.5])
    cell = table.cell(0, 0)
    set_cell_shading(cell, PALE)
    set_cell_margins(cell, top=140, bottom=140, start=180, end=180)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    paragraph = cell.paragraphs[0]
    paragraph.paragraph_format.space_after = Pt(2)
    title_run = paragraph.add_run(title + " ")
    set_run(title_run, size=11, color=BLUE, bold=True)
    body_run = paragraph.add_run(body)
    set_run(body_run, size=11, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(3)


def add_table(doc, headers, rows, widths):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    set_table_widths(table, widths)
    for index, header in enumerate(headers):
        cell = table.rows[0].cells[index]
        set_cell_shading(cell, BLUE)
        set_cell_margins(cell)
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        run = cell.paragraphs[0].add_run(header)
        set_run(run, size=9.5, color="FFFFFF", bold=True)
    for row in rows:
        cells = table.add_row().cells
        for index, value in enumerate(row):
            cell = cells[index]
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            if len(table.rows) % 2 == 0:
                set_cell_shading(cell, GRAY)
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            set_run(paragraph.add_run(value), size=8.8)
    doc.add_paragraph().paragraph_format.space_after = Pt(3)


def add_footer(section):
    footer = section.footer
    paragraph = footer.paragraphs[0]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(0)
    set_run(paragraph.add_run("IntegrateWise  |  Platform & Product Reference"), size=8.5, color=MUTED)


def build_document():
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.8)
    section.bottom_margin = Inches(0.75)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)
    section.header_distance = Inches(0.35)
    section.footer_distance = Inches(0.35)
    add_footer(section)

    add_text(doc, "INTEGRATEWISE", size=12, color=TEAL, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=12)
    add_text(doc, "Operational Continuity\nPlatform & Product Architecture", size=28, color=BLUE, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=10)
    add_text(doc, "A product and platform reference for building governed, context-aware operational workspaces.", size=13, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, after=28)
    add_callout(doc, "Core thesis", "Product owns experience. Platform owns capability and authority. Providers are configurable execution substrates.")
    add_text(doc, "Prepared from the IntegrateWise Complete Platform and Product Architecture Writeup", size=9.5, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)

    doc.add_page_break()
    add_heading(doc, "1. Executive Summary")
    add_text(doc, "IntegrateWise is an operational continuity workspace. It connects the tools a company already uses, continuously organizes operational context, and gives every user a role-aware workspace with Twin, a governed AI partner.")
    add_text(doc, "The product does not ask organizations to replace systems of record. It creates a coherent operational layer across them: one that understands the active work, relevant context, meaningful change, required attention, decisions, and what should happen next.")
    add_callout(doc, "The promise", "Connect my tools. Understand my work. Show me what changed. Keep my context. Give me intelligence. Let me decide. Execute with control. Bring me back with continuity.")

    add_heading(doc, "2. The Three-Plane Architecture")
    add_table(doc, ["Plane", "Owns", "Rules"], [
        ("Product", "Landing, onboarding, workbench, governance UX, Twin UX, and admin experience.", "Consumes Platform contracts; never selects providers."),
        ("Platform", "15 stable domains, canonical state, capabilities, policy, configuration, and authority.", "Defines contracts and resolves governed behavior."),
        ("Provider", "Infrastructure and execution substrates: identity, storage, queues, AI, connectors, billing, and observability.", "Implements adapters behind Platform contracts."),
    ], [1.05, 2.8, 2.65])
    add_heading(doc, "Architecture Laws", level=2)
    for value in [
        "Product owns experience. Platform owns capability.",
        "Platform contracts are canonical; providers are replaceable.",
        "Provider SDKs never cross into product code or domain services outside their adapters.",
        "No model, agent, connector, or workflow writes directly to Spine.",
        "Deployment configuration selects infrastructure; application architecture does not.",
    ]:
        add_bullet(doc, value)

    doc.add_page_break()
    add_heading(doc, "3. The Platform Domains")
    add_table(doc, ["#", "Domain", "Capability boundary"], [
        ("01", "Identity", "Sessions, users, organizations, RBAC, service identity."),
        ("02", "Tenancy", "Tenant lifecycle, isolation, memberships, environments, tenant context."),
        ("03", "Configuration", "Runtime, provider, tenant, feature-policy, secrets references."),
        ("04", "Spine", "Canonical entities, IDs, entity graph, governed writes."),
        ("05", "Memory", "User, work, and org memory; retrieval, promotion, compaction."),
        ("06", "Continuity", "Context bundles, hydration, workspace transitions, history."),
        ("07", "Integration", "Connectors, OAuth, sync, ingestion, connection health."),
        ("08", "Capability", "Tools, actions, permissions, provider-backed capabilities."),
        ("09", "AI", "Runtime, model registry, gateway, routing, embeddings, reranking."),
        ("10", "Governance", "Policy, evidence, approvals, HITL, audit boundaries."),
        ("11", "Execution", "Jobs, workflows, queues, retries, schedules, events."),
        ("12", "Communication", "Email, notifications, webhooks, delivery channels."),
        ("13", "Commercial", "Plans, entitlements, metering, usage, billing abstraction."),
        ("14", "Operations", "Observability, audit, health, analytics, telemetry."),
        ("15", "Developer", "SDKs, API contracts, MCP, webhooks, CLI, schemas."),
    ], [0.45, 1.35, 4.7])

    doc.add_page_break()
    add_heading(doc, "4. Provider Independence")
    add_text(doc, "Every infrastructure and AI concern sits behind a stable Platform contract. Product surfaces request capability rather than referencing a provider, model, or transport directly.")
    add_table(doc, ["Concern", "Contract", "Adapter examples"], [
        ("Canonical state", "SpineStore", "Supabase, Postgres, D1"),
        ("Authentication", "AuthProvider", "Descope, Clerk, Supabase Auth, custom OIDC"),
        ("Cache", "CacheProvider", "Cloudflare KV, Upstash, Redis, memory"),
        ("AI inference", "AIProvider", "OpenAI, Anthropic, Google, OpenRouter, Azure, Bedrock, local"),
        ("AI transport", "AIGateway", "Direct, Cloudflare AI Gateway, OpenRouter, LiteLLM, Hermes"),
        ("External systems", "Connector / OAuth contracts", "Nango, MCP, direct OAuth, custom connectors"),
    ], [1.35, 1.3, 3.85])
    add_heading(doc, "AI Execution Chain", level=2)
    add_text(doc, "Twin asks for intelligence. Hermes determines execution. Governance determines permission. The router determines capability and model. The gateway determines transport. The provider performs inference. No model owns truth or workflow state.")
    add_heading(doc, "Integration vs. Configuration", level=2)
    add_table(doc, ["", "Integration Manager", "Configuration Manager"], [
        ("Question", "What external systems are connected?", "How should the platform behave?"),
        ("Authority", "Connectivity", "Runtime configuration"),
        ("Output", "Connected capability", "Effective configuration"),
        ("Credentials", "Connection binding and references", "Never owns credentials"),
    ], [1.1, 2.7, 2.7])

    doc.add_page_break()
    add_heading(doc, "5. Canonical State, Governance & Delivery")
    add_text(doc, "Spine is canonical truth. Models, connectors, agents, and workflows do not write directly to canonical state. They cross governed boundaries so policy, evidence, approval, execution state, and audit remain legible.")
    add_callout(doc, "Governance as experience", "A governed proposal makes the intent, actor, entity, capability, evidence, policy result, risk, approval state, execution state, and audit reference understandable to the person making the decision.")
    add_heading(doc, "Live Product Contract", level=2)
    add_text(doc, "The Live product consumes the Platform through a unified client: Page → Surface → Hook / Query → Platform Client → Platform API. The same client supports mock and remote modes; UI components do not branch on which execution target is active.")
    for value in [
        "Mock behavior may be fake; contracts, routes, schemas, status codes, pagination, errors, and state transitions must be real.",
        "Frontend state is limited to presentation concerns such as selected tabs, filters, drafts, and optimistic UI.",
        "Platform state remains authoritative for tenants, entities, memory, approvals, connections, execution, entitlements, AI records, and audit.",
        "Admin experience belongs to Live; admin authority belongs to Platform.",
    ]:
        add_bullet(doc, value)

    doc.add_page_break()
    add_heading(doc, "6. The Universal Workbench")
    add_text(doc, "IntegrateWise is not a separate product for every function. It is a universal workbench whose stable interaction model is projected into different operational contexts.")
    add_table(doc, ["Object", "Question"], [
        ("Work", "What am I doing?"),
        ("Context", "What am I working on?"),
        ("Change", "What changed?"),
        ("Attention", "What needs me?"),
        ("Intelligence", "What should I understand?"),
        ("Decision", "What must I decide or approve?"),
        ("Continuity", "Where was I and what happens next?"),
    ], [1.6, 4.9])
    add_heading(doc, "Twin: a governed operational partner", level=2)
    for value in [
        "Ask your Twin for analysis, explanation, and operational intelligence.",
        "Assign your Twin bounded work through Platform capabilities and execution contracts.",
        "Check with your Twin for accumulated observations, changes, risks, recommendations, and proposals.",
    ]:
        add_bullet(doc, value)
    add_heading(doc, "Connected work, progressively hydrated", level=2)
    add_text(doc, "The connection experience is Select connector → Review capabilities → Connect → Authorize → Hydrate → Ready. Users see business tools and outcomes—not OAuth mechanics, MCP, or integration infrastructure. Instant, operational, and historical hydration allow work to begin before every record is processed.")

    doc.add_page_break()
    add_heading(doc, "7. Product Experience Principles")
    add_table(doc, ["Principle", "Meaning"], [
        ("Calm and dense", "Operational information is rich but understandable; no dashboard noise."),
        ("Continuous", "The product remembers where a user was, what changed, and what remains unresolved."),
        ("Intelligent but controlled", "Twin proposes and executes through governed capability boundaries."),
        ("Enterprise-ready", "Partial, stale, unavailable, and permission-limited data are explicit states."),
        ("Desktop-first", "The workbench remains coherent across sizes through drawers and progressive disclosure."),
    ], [1.7, 4.8])
    add_heading(doc, "Core Product Loop", level=2)
    add_text(doc, "My Work → Current Context → What Changed → What Needs Me → What Twin Understands → Decide → Execute → Continue", size=12, color=BLUE, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=16)
    add_callout(doc, "Final principle", "Design one continuous operational experience. Users should never need to understand the internal architecture to move their work forward.")

    doc.add_page_break()
    add_heading(doc, "8. Stakeholder Narrative")
    add_text(doc, "Operational teams do not lack applications. They lack continuity across applications. IntegrateWise creates a governed workspace across the tools they already use, preserves the context around work, and makes change, attention, intelligence, decisions, and execution easier to act on.")
    add_heading(doc, "What to demonstrate", level=2)
    for value in [
        "Home: what changed, what needs attention, recent work, and Twin observations.",
        "Context 360: a coherent view across connected systems.",
        "Twin: contextual analysis or a bounded assignment with visible source context.",
        "Governed action: evidence, policy, approval state, and expected execution.",
        "Continuity: a relevant operational thread is recoverable when the user returns.",
    ]:
        add_bullet(doc, value)
    add_heading(doc, "Evidence to add before commercial use", level=2)
    add_text(doc, "The source architecture does not include market sizing, pricing, customer results, or security certification claims. Add only validated customer discovery, design-partner evidence, workflow metrics, initial ICP definition, connector reliability data, and competitive analysis before using this material in a fundraising or commercial process.")
    add_text(doc, "IntegrateWise: the place where operational work regains continuity.", size=15, color=BLUE, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)

    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build_document()
