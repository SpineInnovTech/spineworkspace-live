import type { FormEvent } from "react";
import { useState } from "react";
import { LifeBuoy, Mail, Rocket, Users } from "lucide-react";
import { support } from "@/lib/api-client";
import { SectionHeading, SiteContainer } from "../SitePrimitives";

const interestOptions = [
  "Pilot or demo",
  "Implementation services",
  "Partnership",
  "Support",
  "General inquiry",
];

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [interest, setInterest] = useState(interestOptions[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await support.contact({
        name,
        email,
        company,
        request_kind: normalizeInterest(interest),
        message,
        source_surface: "public_contact_page",
        priority: interest === "Support" ? "high" : "normal",
        severity: interest === "Support" ? "high" : "medium",
      });

      setSuccessId(response.id || null);
      setName("");
      setEmail("");
      setCompany("");
      setInterest(interestOptions[0]);
      setMessage("");
    } catch (err: any) {
      setError(err.message || "We couldn't send your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-page-surface-grey py-14 lg:py-18">
      <SiteContainer>
        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="space-y-6">
            <SectionHeading
              eyebrow="Contact"
              title="Talk to the IntegrateWise team."
              description="Pilots, partnerships, implementation support, and product questions all start here."
            />

            <div className="grid gap-4">
              <ContactChannel
                icon={Rocket}
                title="Pilots and demos"
                copy="For pilots, workspace rollouts, and sales conversations."
                value="hello@integratewise.ai"
              />
              <ContactChannel
                icon={LifeBuoy}
                title="Support"
                copy="For workspace help, connector issues, and product support."
                value="connect@integratewise.ai"
              />
              <ContactChannel
                icon={Users}
                title="Partnerships"
                copy="For ecosystem, implementation, or channel discussions."
                value="hello@integratewise.ai"
              />
            </div>
          </div>

          <div className="rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
            {successId ? (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
                <p className="text-sm font-semibold text-emerald-900">Inquiry received</p>
                <p className="mt-2 text-sm leading-6 text-emerald-700">
                  We’ve routed your request into the support queue and will follow up shortly.
                </p>
                <p className="mt-3 text-xs font-medium text-emerald-800">Reference: {successId}</p>
                <button
                  type="button"
                  onClick={() => setSuccessId(null)}
                  className="mt-4 inline-flex rounded-2xl border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-900 transition hover:bg-white"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Name"
                    value={name}
                    onChange={setName}
                    placeholder="Your name"
                    required
                  />
                  <Field
                    label="Work email"
                    value={email}
                    onChange={setEmail}
                    placeholder="you@company.com"
                    required
                    type="email"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Company"
                    value={company}
                    onChange={setCompany}
                    placeholder="Company name"
                  />
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-page-slate-dark">
                      What are you interested in?
                    </span>
                    <select
                      className="w-full rounded-2xl border border-page-border-primary bg-page-surface-hover px-4 py-3 text-sm text-page-navy-dark outline-none transition focus:border-page-primary focus:bg-white"
                      value={interest}
                      onChange={(event) => setInterest(event.target.value)}
                    >
                      {interestOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-page-slate-dark">
                    Message
                  </span>
                  <textarea
                    className="min-h-36 w-full rounded-2xl border border-page-border-primary bg-page-surface-hover px-4 py-3 text-sm text-page-navy-dark outline-none transition focus:border-page-primary focus:bg-white"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Tell us about your workspace, tools, or rollout goal."
                    required
                  />
                </label>
                {error ? (
                  <p className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-page-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-page-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending inquiry..." : "Send inquiry"}
                </button>
              </form>
            )}

            <div className="mt-6 rounded-3xl bg-page-surface-hover p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-page-primary/10 p-2 text-page-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-page-navy-dark">Direct channels</p>
                  <p className="mt-2 text-sm leading-6 text-page-slate">
                    `hello@integratewise.ai` for demos, pilots, and partnerships.
                    `connect@integratewise.ai` for support and product help.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SiteContainer>
    </div>
  );
}

function ContactChannel({
  icon: Icon,
  title,
  copy,
  value,
}: {
  icon: typeof Mail;
  title: string;
  copy: string;
  value: string;
}) {
  return (
    <div className="rounded-3xl border border-page-border-light bg-white p-6 shadow-sm">
      <div className="inline-flex rounded-2xl bg-page-primary/10 p-3 text-page-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-5 text-lg font-semibold text-page-navy-dark">{title}</p>
      <p className="mt-2 text-sm leading-6 text-page-slate">{copy}</p>
      <p className="mt-4 text-sm font-semibold text-page-accent">{value}</p>
    </div>
  );
}

function normalizeInterest(interest: string) {
  return interest.toLowerCase().replace(/[^a-z0-9]+/g, "_");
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
