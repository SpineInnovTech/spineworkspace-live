from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches

from build_architecture_brief import BLUE, MUTED, TEAL, add_bullet, add_callout, add_footer, add_heading, add_table, add_text


OUTPUT = Path(__file__).with_name("IntegrateWise-Daily-Work-Product-Story.docx")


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
    add_text(doc, "Your Work,\nReady for You", size=30, color=BLUE, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=10)
    add_text(doc, "A buyer-first product story for an AI work partner that handles the lifting while people stay in control.", size=13, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, after=28)
    add_callout(doc, "The promise", "The hard lifting, handled. You stay in control.")
    add_text(doc, "Product and sales narrative", size=9.5, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)

    doc.add_page_break()
    add_heading(doc, "1. The Work People Are Tired Of")
    add_text(doc, "People do not wake up wanting a memory system, a governance framework, or another AI tool. They want the daily grind to get lighter.")
    add_text(doc, "Their day starts by opening CRM, chat, email, notes, support, and spreadsheets just to answer one question: what changed, what matters, and where do I begin? The same context is pulled together again for meetings, decisions, follow-ups, and status requests. When a fire drill interrupts, the thread disappears.")
    add_callout(doc, "The real pain", "I waste hours doing work that should already be done. I lose context when I switch tools or step away. I do not know what changed, what matters, or what to do next.")
    add_heading(doc, "What people actually want", level=2)
    for item in [
        "Show me what changed without making me check every tool.",
        "Bring together the context I need before I start the work.",
        "Help me notice what I would have missed.",
        "Give me a useful first draft instead of another blank page.",
        "Keep the thread of my work intact when I leave and return.",
    ]:
        add_bullet(doc, item)

    doc.add_page_break()
    add_heading(doc, "2. What IntegrateWise Feels Like")
    add_text(doc, "IntegrateWise connects the tools a person already uses and prepares their work before they arrive. It shows what changed, what needs attention, and where the user left off. It pulls together context, finds patterns, and gets a strong first draft ready.")
    add_text(doc, "The user does not need to understand how it works. They should only feel that their work is ready for them.")
    add_table(doc, ["Moment", "Before", "With IntegrateWise"], [
        ("Morning", "Rebuild context across email, chat, CRM, notes, and dashboards.", "Open one place. See what changed, what matters, and what needs attention."),
        ("Preparing", "Gather history, status, and activity from several tools.", "Open the work item. The relevant context is already assembled."),
        ("Deciding", "Pull facts under pressure and hope nothing is missing.", "Review the important changes, evidence, and a clear explanation."),
        ("Following through", "Start from zero and manually remember the next step.", "Review a grounded draft and see what remains pending."),
        ("Returning", "Try to remember where the work stopped.", "Pick up from the same thread and see what changed while away."),
    ], [1.05, 2.7, 2.75])

    doc.add_page_break()
    add_heading(doc, "3. The AI Does the Hard Lifting")
    add_text(doc, "AI is not the destination or a blank chat box. It is how the repetitive work is already in progress when the user opens the product.")
    add_table(doc, ["AI helps by", "What the user experiences"], [
        ("Finding", "One place to answer a question instead of searching across multiple tools."),
        ("Remembering", "The app preserves the work, decisions, and unresolved threads that matter."),
        ("Noticing", "A quiet signal when a change, risk, or pattern deserves attention."),
        ("Organizing", "Relevant preparation for a meeting, review, escalation, or decision."),
        ("Drafting", "A useful first draft based on real context, ready to review and edit."),
        ("Tracking", "Clear visibility into what is pending, proposed, approved, and complete."),
        ("Connecting", "An understandable pattern rather than isolated updates from different tools."),
    ], [1.55, 4.95])
    add_callout(doc, "Simple rule", "AI reads, connects, remembers, notices, organizes, drafts, and tracks. The user decides.")

    doc.add_page_break()
    add_heading(doc, "4. The User Stays in Control")
    add_text(doc, "Trust comes from clear boundaries, not from hiding the AI. Every suggestion is grounded in connected information. The user can review the reason, edit the draft, and decide whether anything happens next.")
    add_table(doc, ["AI can", "AI cannot"], [
        ("Surface what changed and why it may matter.", "Send messages, change records, or trigger work without approval."),
        ("Assemble the context for a decision or task.", "Make business decisions for the user."),
        ("Prepare a first draft using connected information.", "Pretend certainty when the source information is incomplete."),
        ("Track proposals and follow-through.", "Replace the user with autonomous activity."),
    ], [3.25, 3.25])
    add_heading(doc, "The interaction model", level=2)
    add_text(doc, "The user sees a quiet signal, a clear recommendation, or a prepared outcome. They review it, make the call, and explicitly approve any follow-through. Nothing runs on its own.")

    doc.add_page_break()
    add_heading(doc, "5. The Product, Seen Through Work")
    add_text(doc, "The first screen is the user’s work—not an architecture diagram, feature catalogue, or chatbot.")
    add_callout(doc, "Morning view", "Here is what changed since yesterday. Here is what needs your attention. Here is where you left off.")
    add_heading(doc, "When the user opens a work item", level=2)
    for item in [
        "The important people, activity, changes, history, and open questions are already there.",
        "A quiet signal explains something worth noticing and points to the evidence behind it.",
        "A specific assignment—such as “prepare a renewal brief”—returns a prepared result, not a generic chat response.",
        "The user reviews, edits, and approves before any external action happens.",
    ]:
        add_bullet(doc, item)
    add_heading(doc, "One experience, different work", level=2)
    add_text(doc, "Customer Success may see renewals and stakeholder risk. Operations may see exceptions. Engineering may see incidents. Leadership may see priorities. The product does not need a separate philosophy for every role: it prepares the work, makes change visible, and keeps people in control.")

    doc.add_page_break()
    add_heading(doc, "6. Sales Story & Demo")
    add_text(doc, "Start with a familiar moment: the last time the buyer had to open several tools to prepare for one customer, project, incident, or decision. Then show the relief.")
    add_table(doc, ["Demo moment", "What to show", "What it proves"], [
        ("Start of day", "What changed, what needs attention, and where the user left off.", "The product reduces context reconstruction."),
        ("One work item", "The account, project, or issue with context already assembled.", "The product turns scattered tools into prepared work."),
        ("Quiet signal", "A meaningful change with the source information behind it.", "AI helps users notice what matters."),
        ("Prepared draft", "A follow-up, brief, or summary based on real context.", "AI creates a useful starting point, not generic text."),
        ("Review and approval", "The user edits and explicitly decides what happens next.", "The user remains in control."),
    ], [1.25, 3.05, 2.2])
    add_callout(doc, "The close", "Your work, ready for you. The hard lifting, handled. You stay in control.")

    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build_document()
