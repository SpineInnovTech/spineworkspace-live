import type { FormEvent } from "react";
import { useState } from "react";
import { Lock, ShieldCheck, Sparkles, Users } from "lucide-react";
import { APP_SIGNUP_URL } from "@/lib/app-urls";
import {
  ListCard,
  PrimaryLinkButton,
  SectionHeading,
  SiteContainer,
  SpinePreview,
} from "../SitePrimitives";

export function SignupPage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");

  const launchSignup = (provider?: string) => {
    const url = new URL(APP_SIGNUP_URL, window.location.origin);
    if (email) url.searchParams.set("email", email);
    if (role) url.searchParams.set("role", role);
    if (company) url.searchParams.set("company", company);
    if (provider) url.searchParams.set("provider", provider);
    window.location.assign(`${url.pathname}${url.search}`);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    launchSignup();
  };

  return (
    <div className="bg-page-surface-grey py-12 lg:py-18">
      <SiteContainer>
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
            <SectionHeading
              eyebrow="Create workspace"
              title="Create your IntegrateWise workspace in minutes."
              description="Connect your first tool, see your Spine, and get your first AI brief before your next meeting."
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-page-surface-hover p-4">
                <p className="text-sm font-semibold text-page-navy-dark">1 workspace</p>
                <p className="mt-2 text-sm text-page-slate">Spine + role-shaped views included.</p>
              </div>
              <div className="rounded-2xl bg-page-surface-hover p-4">
                <p className="text-sm font-semibold text-page-navy-dark">1 connected tool</p>
                <p className="mt-2 text-sm text-page-slate">Email, Slack, CRM, or support to start.</p>
              </div>
              <div className="rounded-2xl bg-page-surface-hover p-4">
                <p className="text-sm font-semibold text-page-navy-dark">Starter templates</p>
                <p className="mt-2 text-sm text-page-slate">CS, Sales/RevOps, and Founder setups.</p>
              </div>
            </div>

            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Work email"
                  type="email"
                  placeholder="you@company.com"
                  required
                  value={email}
                  onChange={setEmail}
                />
                <Field
                  label="Company"
                  placeholder="IntegrateWise"
                  value={company}
                  onChange={setCompany}
                />
              </div>

              <Field
                label="Role"
                placeholder="Customer Success, Sales, RevOps, Founder..."
                value={role}
                onChange={setRole}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="submit"
                  className="rounded-2xl bg-page-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-page-primary-dark"
                >
                  Create my workspace
                </button>
                <button
                  type="button"
                  onClick={() => launchSignup("google")}
                  className="rounded-2xl border border-page-border-primary bg-white px-5 py-3.5 text-sm font-semibold text-page-navy-dark transition-colors hover:bg-page-surface-hover"
                >
                  Continue with Google
                </button>
              </div>
            </form>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Data ownership", "Your data stays yours."],
                ["Approval-first AI", "Nothing acts without review."],
                ["Privacy by design", "Governed access and tenant isolation."],
              ].map(([title, copy]) => (
                <div key={title} className="rounded-2xl border border-page-border-light bg-page-surface-hover p-4">
                  <p className="text-sm font-semibold text-page-navy-dark">{title}</p>
                  <p className="mt-2 text-xs leading-5 text-page-slate">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <SpinePreview />

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
              <ListCard
                title="What happens after signup"
                description="The first-run flow is built to get you to a usable workspace quickly."
                items={[
                  "Choose the department or role you want the workspace to adapt around.",
                  "Connect your first tool and route it into the right data flow.",
                  "Shape the initial schema so the Spine reflects your operational reality.",
                  "Let the Creamy layer and normalizer build the first version of the workspace.",
                ]}
              />

              <div className="rounded-3xl border border-page-border-light bg-page-navy-dark p-6 text-white">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/60">
                  Trust and security
                </p>
                <div className="mt-5 space-y-4">
                  <TrustRow icon={ShieldCheck} title="Approval-first execution" />
                  <TrustRow icon={Lock} title="Governed AI on top of the Spine" />
                  <TrustRow icon={Users} title="Role-shaped views for each team" />
                  <TrustRow icon={Sparkles} title="Signals and briefs grounded in real context" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-page-border-light bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-page-primary">
                Want a guided start
              </p>
              <p className="mt-3 text-sm leading-6 text-page-slate-dark">
                If your first workspace needs more design help, implementation support, or a
                white-glove rollout, start with a demo session instead.
              </p>
              <div className="mt-5">
                <PrimaryLinkButton to="/demo">See the guided tour</PrimaryLinkButton>
              </div>
            </div>
          </div>
        </div>
      </SiteContainer>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-page-slate-dark">{label}</span>
      <input
        className="w-full rounded-2xl border border-page-border-primary bg-page-surface-hover px-4 py-3 text-sm text-page-navy-dark outline-none transition focus:border-page-primary focus:bg-white"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

function TrustRow({
  icon: Icon,
  title,
}: {
  icon: typeof ShieldCheck;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="rounded-xl bg-white/10 p-2">
        <Icon className="h-4 w-4 text-white" />
      </div>
      <p className="text-sm font-medium text-white/85">{title}</p>
    </div>
  );
}
