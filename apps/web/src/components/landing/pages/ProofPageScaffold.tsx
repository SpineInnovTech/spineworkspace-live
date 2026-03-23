import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

type ActionLink = {
  label: string;
  to: string;
};

type HeroStat = {
  label: string;
  value: string;
  detail?: string;
};

type ProofHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: ActionLink;
  secondaryAction?: ActionLink;
  stats?: HeroStat[];
};

type SectionIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
};

type ProofCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  bullets?: string[];
};

type FlowStep = {
  label: string;
  title: string;
  description: string;
};

type StepFlowProps = {
  steps: FlowStep[];
};

type CtaBandProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: ActionLink;
  secondaryAction?: ActionLink;
};

export function ProofHero({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  stats = [],
}: ProofHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#D9E0EC] bg-[linear-gradient(180deg,#F8FAFD_0%,#EEF2F8_100%)]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-[#4154A3]/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-iw-mkt-accent/10 blur-3xl" />
      </div>

      <div className="container mx-auto px-4 py-18 md:py-24 relative">
        <div className="max-w-4xl">
          <Badge variant="outline" className="mb-5 border-[#C9D4E5] bg-white/80 text-[#4154A3]">
            {eyebrow}
          </Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-[#1B2544] md:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#52627D] md:text-xl">
            {description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-[#4154A3] px-6 text-white hover:bg-[#33438B]"
            >
              <Link to={primaryAction.to}>
                {primaryAction.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            {secondaryAction ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-[#C9D4E5] bg-white/80 px-6 text-[#1B2544] hover:bg-white"
              >
                <Link to={secondaryAction.to}>{secondaryAction.label}</Link>
              </Button>
            ) : null}
          </div>
        </div>

        {stats.length > 0 ? (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {stats.map((stat) => (
              <Card
                key={stat.label}
                className="border-[#D9E0EC] bg-white/90 shadow-[0_16px_40px_rgba(30,41,59,0.06)]"
              >
                <CardContent className="space-y-1 p-6">
                  <p className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                    {stat.value}
                  </p>
                  <p className="text-sm font-medium text-[#4154A3]">{stat.label}</p>
                  {stat.detail ? (
                    <p className="text-sm leading-6 text-[#63728D]">{stat.detail}</p>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function SectionBlock({
  eyebrow,
  title,
  description,
  children,
}: SectionIntroProps & { children: ReactNode }) {
  return (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <Badge variant="outline" className="mb-4 border-[#D9E0EC] bg-white text-[#4154A3]">
            {eyebrow}
          </Badge>
          <h2 className="text-3xl font-semibold tracking-tight text-[#1B2544] md:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-lg leading-8 text-[#5C6B85]">{description}</p>
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export function ProofCard({ icon: Icon, title, description, bullets = [] }: ProofCardProps) {
  return (
    <Card className="h-full border-[#D9E0EC] bg-white shadow-[0_14px_34px_rgba(30,41,59,0.05)]">
      <CardContent className="p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4154A3]">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="mt-5 text-xl font-semibold text-[#1B2544]">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-[#5F6E93]">{description}</p>
        {bullets.length > 0 ? (
          <ul className="mt-5 space-y-2">
            {bullets.map((bullet) => (
              <li key={bullet} className="text-sm leading-6 text-[#41506A]">
                {bullet}
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function StepFlow({ steps }: StepFlowProps) {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      {steps.map((step, index) => (
        <Card
          key={step.label}
          className="relative overflow-hidden border-[#D9E0EC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7F9FC_100%)]"
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="outline" className="border-[#D9E0EC] bg-white text-[#4154A3]">
                {step.label}
              </Badge>
              <span className="text-xs font-medium text-[#8B97AE]">0{index + 1}</span>
            </div>
            <h3 className="mt-5 text-lg font-semibold text-[#1B2544]">{step.title}</h3>
            <p className="mt-3 text-sm leading-7 text-[#5F6E93]">{step.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function CtaBand({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
}: CtaBandProps) {
  return (
    <section className="pb-20 pt-6">
      <div className="container mx-auto px-4">
        <div className="rounded-[32px] border border-[#CBD5E3] bg-[linear-gradient(135deg,#1B2544_0%,#33438B_55%,var(--iw-mkt-accent)_140%)] px-6 py-10 text-white shadow-[0_20px_60px_rgba(27,37,68,0.25)] md:px-10">
          <Badge variant="outline" className="border-white/20 bg-white/10 text-white">
            {eyebrow}
          </Badge>
          <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-white/80">{description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-white px-6 text-[#1B2544] hover:bg-white/90"
            >
              <Link to={primaryAction.to}>{primaryAction.label}</Link>
            </Button>
            {secondaryAction ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-white/20 bg-white/10 px-6 text-white hover:bg-white/15"
              >
                <Link to={secondaryAction.to}>{secondaryAction.label}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
