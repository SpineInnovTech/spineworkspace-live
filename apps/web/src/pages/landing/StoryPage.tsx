import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

/**
 * Founder Story — Canonical narrative: Red Account, missing signature, 13 years of plumbing.
 * Source: Founder story document (Nirmal Prince J).
 */
export function StoryPage() {
  return (
    <div className="pb-20">
      <article className="max-w-2xl mx-auto px-4 py-16 md:py-24">
        <header className="mb-14">
          <p className="text-sm font-medium text-primary uppercase tracking-wider mb-2">
            The Founder Story
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-6">
            How a Red Account, a Missing Signature, and 13 Years of Plumbing Work Led to a New Category of Software
          </h1>
          <p className="text-muted-foreground">
            Nirmal Prince J · Founder & CEO, IntegrateWise LLP · Bengaluru, India
          </p>
        </header>

        {/* Chapter 1 */}
        <section className="mb-14">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">
            Chapter 1
          </h2>
          <h3 className="text-2xl font-bold text-foreground mb-6">
            The Man Who Built the Plumbing
          </h3>
          <blockquote className="border-l-4 border-primary pl-6 py-2 mb-6 text-lg text-foreground italic">
            I spent 13 years connecting enterprise systems — telecom, finance, healthcare, retail, insurance. I saw every kind of integration failure there is. But the one that kept me up at night wasn&apos;t a broken API. It was watching smart people make the wrong decisions because their tools couldn&apos;t talk to each other.
          </blockquote>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Nirmal Prince J&apos;s career began where most software problems are invisible — in the wiring behind enterprise systems. As a MuleSoft Integration Architect for over 13 years, he worked across some of the most complex data environments on the planet: telecom networks, financial institutions, hospital systems, retail supply chains, insurance platforms.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            His job was to make disconnected systems speak the same language. To build the invisible infrastructure that carries data from one place to another without loss, without duplication, and without ambiguity. He became one of the best in the world at it.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            But the more systems he connected, the more clearly he saw a deeper problem — one that no integration project could solve. The tools were connected. The data was flowing. And yet, the people using those tools still couldn&apos;t see the full picture. The CRM knew one thing. The support tool knew another. The project tracker knew a third. And nobody — not the software, not the dashboards, not the reports — could put it all together in a way that was actually useful for the human making a decision.
          </p>
          <p className="text-foreground font-medium mt-6">
            That problem would define the next chapter of his career. And change everything.
          </p>
        </section>

        {/* Chapter 2 */}
        <section className="mb-14">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">
            Chapter 2
          </h2>
          <h3 className="text-2xl font-bold text-foreground mb-6">
            The Red Account — When Everything Went Dark
          </h3>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 mb-6 font-mono text-sm">
            <span className="text-destructive font-semibold">STATUS: RED</span>
            <span className="text-muted-foreground mx-2">·</span>
            <span>ATTRITION RISK: 100%</span>
            <span className="text-muted-foreground mx-2">·</span>
            <span>CONTRACT VALUE: ~$8,000,000</span>
          </div>
          <p className="text-muted-foreground leading-relaxed mb-4">
            After more than a decade building enterprise integrations, Nirmal made a move that would prove to be the pivotal moment of his professional life. He joined Salesforce as a Customer Success Manager, responsible for managing MuleSoft accounts.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            He was managing four accounts when it happened. A fellow CSM left the company. Their biggest account — an enterprise relationship worth approximately $8 million — landed on Nirmal&apos;s desk with no warning, no handover, and no context.
          </p>
          <p className="text-foreground font-medium mb-6">
            Just a name. A number. And complete darkness.
          </p>

          <h4 className="text-lg font-semibold text-foreground mb-3">The Handover That Wasn&apos;t</h4>
          <p className="text-muted-foreground leading-relaxed mb-4">
            There was no transition document. No relationship history. No notes on stakeholder dynamics. No record of what had been promised, what had been delivered, or what was currently in dispute. The account had been marked Red — the highest severity status — indicating 100% attrition risk. But nobody could explain why.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Nirmal opened every tool in his stack. The CRM had surface-level data: account name, contract value, renewal date. The support ticket system had a scattered history of unresolved issues. The project tracker was effectively empty. Email threads existed across multiple inboxes, none of them synthesized. Internal Slack messages referenced decisions nobody had documented.
          </p>
          <p className="text-foreground font-medium mb-6">
            Every system had a fragment. No system had the story.
          </p>

          <blockquote className="border-l-4 border-primary pl-6 py-2 mb-6 text-foreground italic">
            The data existed. It was all there — in seven different places, in seven different formats, owned by seven different teams. But nobody could see across all of it at once. And without that view, the account was invisible.
          </blockquote>

          <h4 className="text-lg font-semibold text-foreground mb-3">Becoming the Integration Layer</h4>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Nirmal did what he had spent 13 years training himself to do. He became the integration layer.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            For weeks, he manually cross-referenced everything. Every support ticket against every CRM note. Every email thread against every project milestone. Every Slack message against every contract term. He read between the lines. He looked for patterns that no single tool would show. He searched for the signal buried inside the noise.
          </p>
          <p className="text-foreground font-medium mb-6">
            And he found it. Not one signal — two.
          </p>

          <h4 className="text-lg font-semibold text-foreground mb-3">The Two Hidden Signals</h4>
          <p className="text-muted-foreground leading-relaxed mb-2">
            <strong className="text-foreground">Signal 1: The Unsigned Contract</strong> — The contract — the $8 million agreement at the center of this entire relationship — had never actually been signed. Not by the client. Not by the vendor. An untold mystery that had quietly stalled every conversation, blocked every milestone, and created a slow-burning crisis that nobody could name because nobody knew it existed.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            This wasn&apos;t in the CRM. It wasn&apos;t in the support tool. It wasn&apos;t in any email marked urgent. It lived in the gap between systems — in the silence between records — visible only to someone willing to cross-reference everything manually and ask: why is nothing moving forward?
          </p>
          <p className="text-muted-foreground leading-relaxed mb-2">
            <strong className="text-foreground">Signal 2: The Hidden Conflict</strong> — The second signal was human. Buried deep in the records — fragments of notes, email tones, stakeholder interaction patterns — was evidence of significant interpersonal conflict between key decision-makers on the client side. An ego dynamic. A power struggle. The kind of tension that derails renewals not because the product fails, but because the relationship fractures at a level no dashboard will ever capture.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            This wasn&apos;t a metric. It wasn&apos;t a churn score. It wasn&apos;t a health signal any AI model trained on CRM data would surface. It was context — the kind of context that only emerges when you connect information across every source and read between the lines.
          </p>
        </section>

        {/* Chapter 3 */}
        <section className="mb-14">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">
            Chapter 3
          </h2>
          <h3 className="text-2xl font-bold text-foreground mb-6">
            The Save — $8 Million Back From the Edge
          </h3>
          <p className="text-muted-foreground leading-relaxed mb-4">
            With both signals identified, Nirmal had what he needed. He could now see the full picture — not the fragmented version trapped in seven disconnected tools, but the real story: what was actually wrong, why it was wrong, and what needed to happen to fix it.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            He resolved the unsigned contract, navigating the bureaucratic and legal complexity that had quietly frozen the relationship. He addressed the interpersonal dynamics with the care and precision that only someone who had already mapped the full context could manage — acknowledging what had gone unsaid, resetting expectations, rebuilding trust at the stakeholder level where the real decisions were made.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            He rebuilt the relationship from zero. Meeting by meeting. Conversation by conversation. System by system.
          </p>
          <p className="text-foreground font-medium mb-4">
            When renewal time came — they renewed.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-6">
            The full $8 million. An account that had been written off as 100% attrition — saved. Not because a better tool surfaced the right alert. Not because a dashboard showed the right metric at the right time. Because one person was willing to do what no software could do at that moment: manually connect every piece of data across every system, find the signals that no single tool could see, and act on them with the full weight of human judgment.
          </p>
          <blockquote className="border-l-4 border-primary pl-6 py-2 text-foreground italic">
            I saved it. But it nearly killed me to do it by hand. And in that moment, I knew two things with absolute certainty: this should never require one human being to do alone. And I was the only person in a position to build the system that would make sure it never did again.
          </blockquote>
        </section>

        {/* Chapter 4 */}
        <section className="mb-14">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">
            Chapter 4
          </h2>
          <h3 className="text-2xl font-bold text-foreground mb-6">
            The Birth of IntegrateWise
          </h3>
          <p className="text-muted-foreground leading-relaxed mb-4">
            The Red Account recovery was the origin event of IntegrateWise. Not a whiteboard exercise. Not a market research report. Not a gap in a competitive landscape analysis. A lived experience — a specific account, a specific crisis, a specific set of hidden signals that only became visible through weeks of manual integration work.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-6">
            Nirmal didn&apos;t set out to build another CRM, another analytics tool, or another workflow automation platform. He set out to automate everything he had done by hand: the cross-referencing, the signal discovery, the context building, the pattern recognition across disconnected systems, and the surfacing of insights that no individual tool could produce alone.
          </p>
          <p className="text-foreground font-medium mb-4">
            He had spent 13 years building the plumbing. Now he was going to build the brain.
          </p>

          <h4 className="text-lg font-semibold text-foreground mb-3">What IntegrateWise Actually Solves</h4>
          <p className="text-muted-foreground leading-relaxed mb-4">
            The Red Account story isn&apos;t just a compelling origin narrative. It&apos;s a precise technical specification for what IntegrateWise is built to do:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-6 pl-2">
            <li>Connect every data source into a single truth store — so nothing lives in a silo where it can&apos;t be seen.</li>
            <li>Normalize and enrich every data point — so signals from seven different tools can be read against each other.</li>
            <li>Surface hidden context automatically — the unsigned contract, the buried conflict, the pattern nobody noticed.</li>
            <li>Recommend action in full context — vendor goals and client goals simultaneously, never in isolation.</li>
            <li>Wait for human approval — because the highest-stakes decisions require human judgment, not automation alone.</li>
          </ul>
          <p className="text-foreground font-semibold mb-2">
            This is AI That Thinks in Context. Actions That Wait for Humans.
          </p>
          <p className="text-foreground font-semibold text-primary">
            This is IntegrateWise.
          </p>
        </section>

        {/* Timeline */}
        <section className="mb-14 rounded-xl border border-border bg-muted/30 p-6 md:p-8">
          <h3 className="text-xl font-bold text-foreground mb-6">The Journey</h3>
          <dl className="space-y-6">
            <div>
              <dt className="font-semibold text-foreground">2011</dt>
              <dd className="text-muted-foreground text-sm mt-1">Integration Architect. Began building enterprise integrations across telecom, finance, healthcare, retail, and insurance. 13+ years wiring the systems that power industries.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">13 Years</dt>
              <dd className="text-muted-foreground text-sm mt-1">MuleSoft Expert. Became one of India&apos;s leading MuleSoft Integration Architects. Seen every kind of integration failure — and fixed most of them.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">CSM Era</dt>
              <dd className="text-muted-foreground text-sm mt-1">Customer Success at Salesforce. Joined as a CSM managing MuleSoft enterprise accounts. Saw the same plumbing failures playing out at the human layer.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">The Crisis</dt>
              <dd className="text-muted-foreground text-sm mt-1">The Red Account. Inherited an $8M enterprise account marked 100% attrition risk with zero handover context. Spent weeks doing manually what no tool could do.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">The Discovery</dt>
              <dd className="text-muted-foreground text-sm mt-1">Two Hidden Signals. Found an unsigned contract nobody knew about. Found interpersonal conflicts buried in fragmented records.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">The Save</dt>
              <dd className="text-muted-foreground text-sm mt-1">$8M Renewed. Resolved both signals. Rebuilt the relationship from scratch. Full renewal.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">2025</dt>
              <dd className="text-muted-foreground text-sm mt-1">Founded IntegrateWise LLP in Bengaluru to automate the cross-referencing, signal discovery, context building, and approval-gated action.</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Now</dt>
              <dd className="text-muted-foreground text-sm mt-1">Building the category. IntegrateWise: Universal Cognitive Operating System. AI That Thinks in Context. Actions That Wait for Humans.</dd>
            </div>
          </dl>
        </section>

        {/* Close */}
        <footer className="border-t border-border pt-10">
          <blockquote className="text-2xl font-semibold text-foreground mb-8 leading-snug">
            We built it to save ourselves. Now it saves you.
          </blockquote>
          <p className="text-muted-foreground font-medium">
            Nirmal Prince J
          </p>
          <p className="text-sm text-muted-foreground">
            Founder & CEO · IntegrateWise LLP · Bengaluru, India
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/platform">See the Platform</Link>
            </Button>
          </div>
        </footer>
      </article>
    </div>
  );
}
