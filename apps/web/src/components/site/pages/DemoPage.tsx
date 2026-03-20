import { CalendarClock, PlayCircle, Sparkles, Workflow } from "lucide-react";
import {
  ListCard,
  PrimaryLinkButton,
  SecondaryLinkButton,
  SectionHeading,
  SiteContainer,
} from "../SitePrimitives";

export function DemoPage() {
  return (
    <div className="bg-page-surface-grey py-14 lg:py-18">
      <SiteContainer>
        <div className="rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <SectionHeading
                eyebrow="5-minute tour"
                title="Watch a Spine go from zero to signal."
                description="In this 5-minute tour, we connect tools, build the Spine, and show you a live signal-to-approval workflow."
              />

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PrimaryLinkButton to="/contact">Book 30-min Spine session</PrimaryLinkButton>
                <SecondaryLinkButton to="/signup">Start free workspace</SecondaryLinkButton>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-page-surface-hover p-5">
                  <p className="text-sm font-semibold text-page-navy-dark">What you’ll see</p>
                  <p className="mt-2 text-sm leading-6 text-page-slate">
                    Connect Slack, email, or CRM. Build the first Spine. See a churn or revenue
                    signal. Review the brief. Approve the action.
                  </p>
                </div>
                <div className="rounded-2xl bg-page-surface-hover p-5">
                  <p className="text-sm font-semibold text-page-navy-dark">Why it matters</p>
                  <p className="mt-2 text-sm leading-6 text-page-slate">
                    You’ll see the full operating model, not just a chatbot. Truth, context,
                    reasoning, governance, and approved execution live together.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-page-border-light bg-page-navy-dark p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/60">
                    Demo preview
                  </p>
                  <p className="mt-2 text-2xl font-semibold">Zero to signal</p>
                </div>
                <div className="rounded-full bg-white/10 p-3">
                  <PlayCircle className="h-6 w-6" />
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-white/10 bg-[linear-gradient(135deg,rgba(65,84,163,0.25),rgba(235,67,121,0.22))] p-5">
                <div className="rounded-[20px] bg-white/90 p-5 text-page-navy-dark">
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      ["Connect", "Slack, Gmail, CRM"],
                      ["Build Spine", "Accounts, contacts, context"],
                      ["Approve", "Brief to action"],
                    ].map(([title, copy]) => (
                      <div key={title} className="rounded-2xl bg-page-surface-hover p-4">
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="mt-2 text-xs leading-5 text-page-slate">{copy}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-2xl border border-page-border-light bg-white p-4">
                    <p className="text-sm font-semibold text-page-navy-dark">Live workflow</p>
                    <div className="mt-4 space-y-3">
                      {[
                        "Account health dropped after support escalations and a missed executive reply.",
                        "AI prepares a contextual brief with evidence from CRM, support, and email.",
                        "Human approves save-plan outreach and write-back into the system of record.",
                      ].map((line) => (
                        <div key={line} className="flex items-start gap-3 text-sm text-page-slate-dark">
                          <span className="mt-1.5 h-2 w-2 rounded-full bg-page-accent" />
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <ListCard
            title="Connect your first tool"
            description="Start with one source of real operational truth."
            items={[
              "Slack, Gmail, or Outlook for communications context",
              "HubSpot, Salesforce, Zoho, or support tools for structured entities",
              "Files and docs for evidence and background knowledge",
            ]}
          />
          <ListCard
            title="See the unified timeline"
            description="One view that fuses structured records with contextual evidence."
            items={[
              "Unified account timeline across systems",
              "Signals and risks tied to actual evidence",
              "AI brief grounded in the live Spine",
            ]}
          />
          <ListCard
            title="Approve the next action"
            description="Nothing executes blindly."
            items={[
              "Proposed next-best action",
              "Govern and HITL review checkpoint",
              "Approved write-back into connected tools",
            ]}
          />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {[
            [Workflow, "Live product workflow", "See the connect -> build -> signal -> approval loop in one guided story."],
            [Sparkles, "Context-aware AI", "The demo shows AI reasoning on real context, not generic prompt output."],
            [CalendarClock, "Higher-intent session", "For complex teams, book a 30-minute Spine session with rollout discussion."],
          ].map(([Icon, title, description]) => (
            <div key={title as string} className="rounded-3xl border border-page-border-light bg-white p-6 shadow-sm">
              <div className="inline-flex rounded-2xl bg-page-primary/10 p-3 text-page-primary">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-5 text-lg font-semibold text-page-navy-dark">{title as string}</p>
              <p className="mt-2 text-sm leading-6 text-page-slate">{description as string}</p>
            </div>
          ))}
        </div>
      </SiteContainer>
    </div>
  );
}
