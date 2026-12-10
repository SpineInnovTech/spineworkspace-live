import type { ReactNode } from "react";

import Link from "@/components/marketing-link";
import { ProductFrame } from "@/components/product-frame";

const PILOT = "/contact?topic=pilot";
const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const h2 = "text-3xl font-bold tracking-tight text-[#0b1b3a] sm:text-4xl";
const body = "mt-4 max-w-3xl text-base leading-7 text-[#3d4d63]";
const btn =
  "inline-flex min-h-11 items-center rounded-md bg-[#1d4ed8] px-5 text-sm font-semibold text-white hover:bg-blue-800";
const btnQuiet =
  "inline-flex min-h-11 items-center rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0b1b3a] hover:bg-slate-50";

function Frame({ children }: { children: ReactNode }) {
  return <ProductFrame>{children}</ProductFrame>;
}

function Hero({
  eyebrow,
  title,
  sub,
  primary = { label: "Book a pilot", href: PILOT },
  secondary,
  note,
}: {
  eyebrow?: string;
  title: string;
  sub: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  note?: string;
}) {
  return (
    <header className={`${wrap} py-16 sm:py-24`}>
      {eyebrow ? (
        <p className="text-sm font-semibold text-[#1d4ed8]">{eyebrow}</p>
      ) : null}
      <h1 className="mt-3 max-w-4xl text-4xl font-bold tracking-tight text-[#0b1b3a] sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-[#3d4d63]">{sub}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className={btn} href={primary.href}>
          {primary.label}
        </Link>
        {secondary ? (
          <Link className={btnQuiet} href={secondary.href}>
            {secondary.label}
          </Link>
        ) : null}
      </div>
      {note ? <p className="mt-6 text-sm font-medium text-[#0b1b3a]">{note}</p> : null}
    </header>
  );
}

function Section({
  title,
  children,
  id,
}: {
  title?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={`${wrap} border-t border-[#dbe5ef] py-14`}>
      {title ? <h2 className={h2}>{title}</h2> : null}
      {children}
    </section>
  );
}

function Close({ title, text, label = "Book a pilot" }: { title: string; text?: string; label?: string }) {
  return (
    <section className={`${wrap} border-t border-[#dbe5ef] py-16`}>
      <h2 className={h2}>{title}</h2>
      {text ? <p className={body}>{text}</p> : null}
      <Link className={`${btn} mt-8`} href={PILOT}>
        {label}
      </Link>
    </section>
  );
}

function Cards({ items }: { items: { title: string; body: string; href?: string; link?: string }[] }) {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <article key={item.title} className="rounded-2xl border border-[#dbe5ef] bg-white p-6">
          <h3 className="text-lg font-semibold text-[#0b1b3a]">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-[#3d4d63]">{item.body}</p>
          {item.href && item.link ? (
            <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href={item.href}>
              {item.link}
            </Link>
          ) : null}
        </article>
      ))}
    </div>
  );
}

export function LaunchHome() {
  return (
    <Frame>
      <Hero
        eyebrow="The governed record of your business"
        title="Your tools change. Your continuity doesn't."
        sub="Spine connects the systems you already run on, reconciles what they say into one record, and lets your people and their AI work from it, with you approving what matters."
        secondary={{ label: "See how it works", href: "#how" }}
        note="Keep your applications. Choose your AI. Own the record."
      />
      <Section title="Every handoff costs you something.">
        <p className={body}>
          Your CRM says the account is healthy. Support has escalations open. Finance is chasing an overdue invoice. The account manager who knew all of it left last quarter. No one sees the whole picture until the renewal call.
        </p>
        <p className={body}>
          That cost has a name: continuity debt. You pay it every time context breaks, in a handoff, a tool switch, a reorganisation, or a new AI chat that starts from zero.
        </p>
      </Section>
      <Section title="You rolled out AI. Your team uses it to write emails.">
        <p className={body}>
          Not because the models are weak. Because they don't know your business, they forget between conversations, and no one can let them act without a way to check what they did.
        </p>
        <p className={body}>
          Spine supplies what the models lack: a governed record they can read, and an approval step before they act.
        </p>
      </Section>
      <Section id="how" title="How it works">
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Connect", "Link the systems your team already uses: CRM, support desk, email and calendar, billing. Nothing to replace."],
            ["Reconcile", "Spine turns what those systems say into one record per account. Duplicates merge. Conflicts surface. Every fact keeps its source."],
            ["Work", "Your team and Twin work from the same record. Twin prepares and proposes, people approve, and Spine writes the change back and checks it landed."],
          ].map(([title, text], index) => (
            <li key={title} className="rounded-2xl border border-[#dbe5ef] p-6">
              <p className="text-sm font-semibold text-[#1d4ed8]">0{index + 1}</p>
              <h3 className="mt-2 text-lg font-semibold text-[#0b1b3a]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#3d4d63]">{text}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Truth you own. AI you rent. Approval in between.">
        <Cards
          items={[
            { title: "Truth you own", body: "One reconciled record of your business, with a source behind every fact. It belongs to you, not to an app or a model." },
            { title: "AI you rent", body: "Twin works on the model you choose, inside Spine Workspace or the AI tools you already use. Change models without losing what your business knows." },
            { title: "Approval in between", body: "AI prepares and proposes. People decide. Every action is recorded with who approved it." },
          ]}
        />
      </Section>
      <Section title="One record. Two ways to use it.">
        <Cards
          items={[
            { title: "Spine Workspace", body: "Where your team works. Each account's full story in one place, a queue of what needs you today, and Twin alongside. Start with one team and add more when you're ready.", href: "/workspace", link: "Explore Spine Workspace" },
            { title: "Spine Platform", body: "The foundation underneath. It connects your systems, keeps the record and enforces your rules for Spine Workspace, for Claude and ChatGPT, and for your own applications.", href: "/platform", link: "Explore Spine Platform" },
          ]}
        />
      </Section>
      <Section title="First, account teams.">
        <p className={body}>
          Account teams feel continuity debt first. Every renewal depends on history scattered across systems and people. Spine Workspace launches with two editions built for them.
        </p>
        <Cards
          items={[
            { title: "Account Success", body: "Health, commitments, risks and renewals for every account.", href: "/workspace/account-success", link: "See Account Success" },
            { title: "Technical Account Success", body: "Every integration, escalation and technical promise, in one record.", href: "/workspace/technical-account-success", link: "See Technical Account Success" },
          ]}
        />
        <p className={body}>More teams follow on the same record: sales, support, finance, operations and others.</p>
      </Section>
      <Section title="We run our own company on it.">
        <p className={body}>
          Spine InnovTech's own accounts, commitments and decisions live in Spine. We use every capability on this site ourselves before we sell it.
        </p>
      </Section>
      <Section>
        <blockquote className="max-w-3xl">
          <p className="text-2xl font-semibold leading-snug text-[#0b1b3a]">
            “For years I was the human API, carrying context between seven systems to keep one customer. Spine is what I needed then.”
          </p>
          <footer className="mt-4 text-sm text-[#3d4d63]">Nirmal Prince J, Founder and CEO</footer>
        </blockquote>
        <Link className="mt-6 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/about">
          Read our story
        </Link>
      </Section>
      <Close
        title="Bring one account team. See the whole picture."
        text="A Spine pilot connects your core systems for one team and one edition, and shows you the reconciled record for your own accounts."
      />
    </Frame>
  );
}

export function LaunchWorkspace() {
  return (
    <Frame>
      <Hero
        eyebrow="Spine Workspace"
        title="Your team and its AI, working from the same record."
        sub="Spine Workspace brings each account's full story into one place, from CRM, support, email, calendar and billing, with Twin preparing the work and your team deciding what happens next."
        secondary={{ label: "See Account Success", href: "/workspace/account-success" }}
      />
      <Section title="The day starts with what needs you">
        <p className={body}>
          Home shows what changed overnight, what is waiting for your approval and which commitments fall due. Not a dashboard to interpret: a list of work to move forward.
        </p>
      </Section>
      <Section title="Everything in its place">
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[#dbe5ef] text-[#0b1b3a]">
                <th className="py-3 pr-4 font-semibold">Area</th>
                <th className="py-3 font-semibold">What it holds</th>
              </tr>
            </thead>
            <tbody className="text-[#3d4d63]">
              {[
                ["Home", "Today's work: approvals waiting, tasks, alerts, recent accounts"],
                ["Communications", "Email, meetings, calls and chat, linked to the accounts they concern"],
                ["Memory", "What the organisation knows: decisions, commitments, call notes, documents"],
                ["Personal", "Your own notes and working knowledge, private to you"],
                ["Work", "Your team's edition, such as Account Success, with views built for the job"],
                ["Platform", "Connections, rules and the capabilities your team can use"],
                ["Administration", "People, roles, permissions, audit and billing, shown only to those who manage them"],
              ].map(([area, holds]) => (
                <tr key={area} className="border-b border-[#eef3f8]">
                  <th className="py-3 pr-4 font-semibold text-[#0b1b3a]">{area}</th>
                  <td className="py-3">{holds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="What changes">
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[#dbe5ef]">
                <th className="py-3 pr-4 font-semibold">Before Spine</th>
                <th className="py-3 font-semibold">With Spine Workspace</th>
              </tr>
            </thead>
            <tbody className="text-[#3d4d63]">
              {[
                ["An account review assembled from a stack of browser tabs", "History, open issues and commitments in one view, each with its source"],
                ["Promises lost in email threads", "Every commitment logged with an owner and a due date"],
                ["A new account owner starts from zero", "The record, the decisions and the reasons move with the account"],
                ["AI drafts that need fact-checking", "Twin drafts from the record and shows where each fact came from"],
                ["Updating the CRM after every call", "Approved changes written back to the source system"],
              ].map(([before, after]) => (
                <tr key={before} className="border-b border-[#eef3f8]">
                  <td className="py-3 pr-4">{before}</td>
                  <td className="py-3">{after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Twin, in the flow of work">
        <p className={body}>
          Twin sits inside every account, not in a separate chat window. It prepares reviews, drafts follow-ups and flags risks. Anything that changes a system or reaches a customer waits for approval.
        </p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/platform/twin">
          Meet Twin
        </Link>
      </Section>
      <Section title="Buy what you need">
        <p className={body}>
          Start with one edition for one team. Add editions as more teams join. They share the same record, so the second team starts with history, not a blank page. Or take every edition together.
        </p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/pricing">
          See pricing
        </Link>
      </Section>
      <Section title="Editions">
        <p className="mt-6 text-sm font-semibold text-[#0b1b3a]">Available at launch</p>
        <p className={body}>Account Success · Technical Account Success</p>
        <p className="mt-6 text-sm font-semibold text-[#0b1b3a]">In development</p>
        <p className={body}>Sales · Customer Support · Finance and Billing · Revenue Operations · Marketing · Operations · Product · Engineering · Executive</p>
      </Section>
      <Close title="Bring one team. See your accounts in one place." />
    </Frame>
  );
}

export function LaunchPlatform() {
  const rows = [
    ["Connect", "Link a system once, for the whole company. Every team, every AI tool and every application uses that one connection."],
    ["Reconcile", "Records from different systems are matched, de-duplicated and linked into one account history. Conflicts are shown, not hidden."],
    ["Remember", "Decisions, commitments and conversations stay with the account after people move on."],
    ["Govern", "Roles, permissions and policies decide what each person and each AI can see and do."],
    ["Act", "Approved actions run in the system they belong to: update the CRM, open a ticket, send the email."],
    ["Verify", "Spine checks that an action produced the intended result, not only that the call succeeded."],
  ];
  return (
    <Frame>
      <Hero
        eyebrow="Spine Platform"
        title="The foundation that keeps your business record straight."
        sub="Spine Platform connects your systems, reconciles what they say into one governed record, and serves it wherever work happens: in Spine Workspace, in Claude and ChatGPT, or in your own applications."
        primary={{ label: "Talk to us", href: PILOT }}
        secondary={{ label: "Read the security overview", href: "/security" }}
      />
      <Section title="What it does">
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <tbody>
              {rows.map(([name, text]) => (
                <tr key={name} className="border-b border-[#eef3f8]">
                  <th className="py-3 pr-4 align-top font-semibold text-[#0b1b3a]">{name}</th>
                  <td className="py-3 text-[#3d4d63]">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Every fact has a source">
        <p className={body}>
          Each fact keeps a trail back to the system and the moment it came from. When two systems disagree, you see both and decide.
        </p>
      </Section>
      <Section title="Connect once, use everywhere">
        <p className={body}>
          Connections belong to your company, not to an app or a person. Connect your CRM from Spine Workspace, and Twin, Claude and your own applications can use it under the same rules. Credentials are held in a dedicated vault and never reach the browser.
        </p>
      </Section>
      <Section title="Three ways in">
        <Cards
          items={[
            { title: "Spine Workspace", body: "For your teams.", href: "/workspace", link: "Explore Spine Workspace" },
            { title: "Spine for Claude and ChatGPT", body: "Your record inside the AI tools people already use.", href: "/claude-and-chatgpt", link: "See Spine for Claude and ChatGPT" },
            { title: "APIs", body: "For your own applications and data teams.", href: "/developers", link: "Read the docs" },
          ]}
        />
      </Section>
      <Section title="Priced on work, not seats">
        <p className={body}>Spine Platform is metered on the records it processes. Not per connector, not per seat.</p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/pricing">
          See pricing
        </Link>
      </Section>
      <Section title="For developers">
        <p className={body}>
          Spine Platform exposes its tools over HTTP APIs and the Model Context Protocol (MCP), with OAuth sign-in.
        </p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/developers">
          Read the docs
        </Link>
      </Section>
      <Close title="Tell us which systems you run on. We'll show you the record they add up to." label="Talk to us" />
    </Frame>
  );
}

export function LaunchAccountSuccess() {
  return (
    <Frame>
      <Hero
        eyebrow="Spine Workspace for Account Success"
        title="Know every account the way your best account manager does."
        sub="One reconciled view of each customer (health, commitments, risks and renewal) built from the systems your team already uses, with Twin preparing the work."
      />
      <Section title="Most of an account review is spent assembling it.">
        <p className={body}>
          The health score lives in one tool, the escalations in another, the promises in someone's inbox and the invoice status with finance. By the time it is all assembled, the meeting has started. When an account manager moves on, much of it leaves with them.
        </p>
      </Section>
      <Section title="What you get">
        <Cards
          items={[
            { title: "One record per account", body: "Contacts, contracts, usage, tickets, invoices, meetings and email, reconciled and linked. Every fact shows its source." },
            { title: "Commitments, tracked", body: "What your team promised, to whom, by when, and whether it was done. Picked up from calls and email, confirmed by people." },
            { title: "Risk you see early", body: "Signals from support, usage and billing combine into one view of account health, each traceable to its source." },
            { title: "Reviews prepared for you", body: "Twin drafts the quarterly review or renewal brief from the record. You edit, approve and send." },
            { title: "Handoffs without starting over", body: "When an account changes owner, its history, decisions and open commitments go with it." },
            { title: "Updates without double entry", body: "Approve a change in Spine and it is written to the CRM." },
          ]}
        />
      </Section>
      <Section title="Example, a Monday renewal check">
        <p className="mt-3 text-sm font-semibold text-[#1d4ed8]">Example</p>
        <ol className="mt-4 max-w-3xl list-decimal space-y-3 pl-5 text-sm leading-6 text-[#3d4d63]">
          <li>Home shows a renewal 60 days out, with two open escalations and a late invoice.</li>
          <li>Twin has drafted a renewal brief: usage trend, open issues, commitments made at the last review, and which customer contacts have gone quiet.</li>
          <li>You correct one point, approve the brief and ask Twin to draft a note to the customer's sponsor.</li>
          <li>The draft waits for your approval. You approve it; it goes out from your mailbox and is logged on the account.</li>
          <li>A week later, Spine shows whether the escalations closed and the invoice was paid.</li>
        </ol>
      </Section>
      <Section title="Who it's for">
        <p className={body}>Heads of customer success, account managers, customer success managers and renewal managers.</p>
      </Section>
      <Close title="Bring your accounts. We'll show you what you've been missing." />
    </Frame>
  );
}

export function LaunchTechnicalAccountSuccess() {
  return (
    <Frame>
      <Hero
        eyebrow="Spine Workspace for Technical Account Success"
        title="Every integration, every escalation, every technical promise, in one record."
        sub="For technical account managers and solution architects who carry a customer's technical history in their heads. Spine keeps it in the record instead."
      />
      <Section title="Technical history is the first thing lost in a handoff.">
        <p className={body}>
          Which systems the customer runs, which versions, which workarounds you agreed, which fix was promised for which release, and why the architecture looks the way it does. It lives in tickets, chat threads, call notes and one engineer's memory.
        </p>
      </Section>
      <Section title="What you get">
        <Cards
          items={[
            { title: "The customer's technical landscape", body: "Environments, integrations, versions and owners, linked to the account." },
            { title: "Escalations with their history", body: "Every incident, its root cause, the workaround and who signed off." },
            { title: "Technical commitments", body: "Fixes promised, release dates and follow-ups, each with an owner and a due date." },
            { title: "Decisions with reasons", body: "Architecture decisions recorded with the context that produced them, so the next engineer knows why." },
            { title: "Technical reviews prepared", body: "Twin drafts the technical section of the quarterly review from the record. You approve it before it reaches the customer." },
          ]}
        />
      </Section>
      <Section title="Example, taking over an account">
        <p className="mt-3 text-sm font-semibold text-[#1d4ed8]">Example</p>
        <ol className="mt-4 max-w-3xl list-decimal space-y-3 pl-5 text-sm leading-6 text-[#3d4d63]">
          <li>You inherit a strategic account on Monday.</li>
          <li>The record shows its integrations, the escalations of the last two quarters with their root causes, and the fixes promised for the next release.</li>
          <li>Twin summarises the decisions behind the current architecture, with links to the calls and tickets they came from.</li>
          <li>You walk into your first customer call knowing what your predecessor knew.</li>
        </ol>
      </Section>
      <Section title="Who it's for">
        <p className={body}>Technical account managers, solution architects, customer engineers and support escalation leads.</p>
      </Section>
      <Section title="Built by someone who did this job">
        <p className={body}>
          Spine was built by an integration architect who spent 13 years connecting enterprise systems and keeping technical customers on track.
        </p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/about">
          Our story
        </Link>
      </Section>
      <Close title="The next handoff doesn't have to start from zero." />
    </Frame>
  );
}

export function LaunchTwin() {
  return (
    <Frame>
      <Hero
        eyebrow="Twin"
        title="AI that knows the account before you ask."
        sub="Twin reads the same governed record your team does. It prepares the work, drafts what needs drafting and proposes what should happen next. People approve what matters."
        primary={{ label: "See Twin in a pilot", href: PILOT }}
      />
      <Section title="How Twin works">
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            ["Notices", "Twin watches the record for changes that matter to your role: a renewal approaching, an escalation reopened, a commitment overdue."],
            ["Prepares", "It assembles what you need (briefs, summaries, drafts) from the record, with sources."],
            ["Proposes", "It suggests the next action: a reply, a CRM update, a ticket."],
            ["Waits for approval", "Anything that changes a system or reaches a customer needs a person's approval, under rules you set."],
            ["Acts", "Approved actions run in the system they belong to."],
            ["Checks", "Twin confirms the action had the intended effect and records the outcome on the account."],
          ].map(([title, text], index) => (
            <li key={title} className="rounded-2xl border border-[#dbe5ef] p-6">
              <p className="text-sm font-semibold text-[#1d4ed8]">0{index + 1}</p>
              <h3 className="mt-2 font-semibold text-[#0b1b3a]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#3d4d63]">{text}</p>
            </li>
          ))}
        </ol>
        <p className={body}>Each pass leaves the record richer for the next one.</p>
      </Section>
      <Section title="What Twin will and won't do">
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[#dbe5ef]">
                <th className="py-3 pr-4 font-semibold">Twin does</th>
                <th className="py-3 font-semibold">Twin does not</th>
              </tr>
            </thead>
            <tbody className="text-[#3d4d63]">
              {[
                ["Prepare reviews, briefs and drafts", "Make consequential decisions on its own"],
                ["Flag risks and overdue commitments", "Act beyond the permissions of the person it works for"],
                ["Propose actions with the facts behind them", "Present a guess as a fact: its claims link to their sources"],
                ["Work inside Spine Workspace, Claude and ChatGPT", "Share one person's private notes with the organisation without approval"],
              ].map(([yes, no]) => (
                <tr key={yes} className="border-b border-[#eef3f8]">
                  <td className="py-3 pr-4">{yes}</td>
                  <td className="py-3">{no}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="The model can change. Your record stays.">
        <p className={body}>Twin runs on leading AI models. Spine keeps the record, so changing the model does not mean starting over.</p>
      </Section>
      <Section title="One Twin, wherever you work">
        <p className={body}>
          Twin sits on every account in Spine Workspace. Through Spine for Claude and ChatGPT, the same record and the same approval rules follow you into the AI tools you already use.
        </p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/claude-and-chatgpt">
          Spine for Claude and ChatGPT
        </Link>
      </Section>
      <Close title="Give your AI a memory of your business, and a person to answer to." />
    </Frame>
  );
}

export function LaunchClaude() {
  return (
    <Frame>
      <Hero
        eyebrow="Spine for Claude and ChatGPT"
        title="Your business record, inside the AI you already use."
        sub="Connect Spine once. Claude and ChatGPT can then answer from your governed account record and propose actions, under the same approval rules as Spine Workspace."
        primary={{ label: "Request access", href: PILOT }}
      />
      <p className={`${wrap} -mt-8 text-sm text-[#3d4d63]`}>Private alpha.</p>
      <Section title="A brilliant model with no memory of your business.">
        <p className={body}>
          An AI assistant can write a polished renewal email for a customer it knows nothing about. Spine gives it the account: history, open issues, commitments and the people who matter, with sources it can cite.
        </p>
      </Section>
      <Section title="Getting started">
        <ol className="mt-6 max-w-3xl list-decimal space-y-3 pl-5 text-sm leading-6 text-[#3d4d63]">
          <li>Add Spine from the app directory in Claude or ChatGPT.</li>
          <li>Sign in with your work account.</li>
          <li>Connect the two or three systems your team relies on most. For account teams, that is usually CRM, support desk and email.</li>
          <li>Ask about an account.</li>
        </ol>
      </Section>
      <Section title="Questions to try">
        <ul className="mt-6 max-w-3xl list-disc space-y-3 pl-5 text-sm leading-6 text-[#3d4d63]">
          <li>“What did we promise this customer at the last review, and what is still open?”</li>
          <li>“Prepare my renewal brief for this account, with sources.”</li>
          <li>“Which of my accounts have an open escalation and an overdue invoice?”</li>
          <li>“Draft a follow-up to this week's call and log it to the account.” The draft waits for your approval.</li>
        </ul>
      </Section>
      <Section title="The rules come with it">
        <ul className="mt-6 max-w-3xl list-disc space-y-3 pl-5 text-sm leading-6 text-[#3d4d63]">
          <li>The AI sees only what your role can see.</li>
          <li>Actions follow the same approval rules as in Spine Workspace.</li>
          <li>Answers can point back to the records they used.</li>
          <li>Connections stay with your company; the same record serves every AI tool you connect.</li>
        </ul>
      </Section>
      <Section title="For developers">
        <p className={body}>Spine is available as a remote MCP server with OAuth sign-in.</p>
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#1d4ed8]" href="/developers/mcp">
          Endpoint and documentation
        </Link>
      </Section>
      <Close title="Keep the AI you like. Give it the business it's missing." label="Request access" />
    </Frame>
  );
}

/** Security overview stays unpublished until C5, C7, C8, C9, C10 and C22 are verified. */
export function LaunchSecurityHeld() {
  return (
    <Frame>
      <Hero
        title="Built so you can prove what happened."
        sub="Spine is designed for the moment someone asks who changed what, on whose approval, and based on which facts."
        primary={{ label: "Contact us", href: "/contact" }}
      />
      <Section title="This overview is not published yet.">
        <p className={body}>
          The security overview goes live when sign-in, identity, credential handling, approval records and access rules have been verified on the live service. Until then, this page does not describe those controls as done, and it does not offer a security pack.
        </p>
        <p className={body}>
          To report a security issue, email security@spineworkspace.com.
        </p>
      </Section>
    </Frame>
  );
}

export function LaunchPricing() {
  const plans = [
    ["Pilot", "One team, one edition", "One Spine Workspace edition, Spine Platform, two or three connected systems, onboarding with the founder", "Talk to us"],
    ["Spine Workspace", "Teams working in Spine", "Editions bought one at a time or all together. Twin included.", "Talk to us"],
    ["Spine Platform", "Every customer; also available on its own", "Connections, the governed record, approvals and audit, Spine for Claude and ChatGPT, APIs", "Talk to us"],
    ["Enterprise", "Several teams or business units", "Custom approval policies, dedicated support, contract terms", "Talk to us"],
  ];
  return (
    <Frame>
      <Hero
        title="Pay for the work Spine does. Not for seats or connectors."
        sub="Spine Platform is metered on the records it processes. Spine Workspace is priced by edition. Start with one team and grow from there. Prices are not published yet."
        primary={{ label: "Book a pilot", href: PILOT }}
      />
      <Section title="Plans">
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[#dbe5ef]">
                {["Plan", "For", "What's included", "Price"].map((heading) => (
                  <th key={heading} className="py-3 pr-4 font-semibold text-[#0b1b3a]">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[#3d4d63]">
              {plans.map((row) => (
                <tr key={row[0]} className="border-b border-[#eef3f8]">
                  {row.map((cell) => (
                    <td key={cell} className="py-3 pr-4 align-top">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Common questions">
        <div className="mt-6 space-y-6">
          <div>
            <h3 className="font-semibold text-[#0b1b3a]">Why not charge per connector?</h3>
            <p className={body}>Connections belong to your company and are shared by every team and AI tool. Charging for each one would penalise using Spine properly.</p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0b1b3a]">What counts as a record processed?</h3>
            <p className={body}>The unit is not published yet. We confirm it with you before a pilot. It is not a charge per seat or per connector.</p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0b1b3a]">Can we start with one team?</h3>
            <p className={body}>Yes. Start with one edition. Teams you add later share the same record.</p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0b1b3a]">Do we need to replace our CRM?</h3>
            <p className={body}>No. Spine works across the systems you already run.</p>
          </div>
        </div>
      </Section>
      <Close title="Start with one team and one edition." />
    </Frame>
  );
}

export function LaunchAbout() {
  return (
    <Frame>
      <Hero
        title="We build the record your business runs on."
        sub="Spine InnovTech Private Limited is a Bengaluru company building Spine, the governed record that lets people and AI work from the same truth."
        primary={{ label: "Book a pilot", href: PILOT }}
      />
      <Section title="Our story">
        <div className="mt-6 max-w-3xl space-y-4 text-base leading-7 text-[#3d4d63]">
          <p>For more than 13 years I was a MuleSoft integration architect, and later a customer success manager in Salesforce's MuleSoft division. My job was connecting enterprise systems and keeping the customers who depended on them.</p>
          <p>The moment that started Spine was a renewal. An $8 million account was at stake, and the truth about it was split across seven systems that didn't talk to each other. So I became the connection. I carried context from one tool to the next, reconciled what each one said, and held the account's history in my head. I was the human API.</p>
          <p>None of what I assembled lived anywhere but with me. The next person in my seat would have started from zero.</p>
          <p>Every company has people like that. When they leave, the continuity leaves with them. AI was supposed to help, but an assistant that forgets every conversation and can't be trusted to act just adds one more place for context to go missing.</p>
          <p>Spine is the system I needed then: one reconciled record across every tool, that people and AI can both work from, with a person approving what matters.</p>
          <p className="font-semibold text-[#0b1b3a]">Nirmal Prince J, Founder and CEO</p>
        </div>
      </Section>
      <Section title="What we believe">
        <Cards
          items={[
            { title: "Truth you own", body: "Your business record belongs to you, not to a vendor or a model." },
            { title: "AI you rent", body: "Use the best model for the job, and change it without losing what your business knows." },
            { title: "Approval in between", body: "AI prepares and proposes. People decide." },
          ]}
        />
      </Section>
      <Section title="How we work">
        <ul className="mt-6 max-w-3xl list-disc space-y-3 pl-5 text-sm leading-6 text-[#3d4d63]">
          <li>We run Spine InnovTech on Spine.</li>
          <li>We don't claim what we can't show you on screen.</li>
          <li>We start narrow, with account teams, and earn the next team.</li>
        </ul>
        <p className={body}>Spine InnovTech Private Limited · Bengaluru, India · hello@spineworkspace.com</p>
      </Section>
    </Frame>
  );
}
