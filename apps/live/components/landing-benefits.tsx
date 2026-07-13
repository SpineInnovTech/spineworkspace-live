import { Card } from './ui/card';
import { Clock, AlertTriangle, Repeat, ArrowRight } from 'lucide-react';

const painPoints = [
  {
    icon: Clock,
    quote: '"I spend the first hour of every day just figuring out what happened."',
    persona: 'Account Executive',
  },
  {
    icon: AlertTriangle,
    quote: '"I have five tabs open and none of them talk to each other."',
    persona: 'Customer Success Manager',
  },
  {
    icon: Repeat,
    quote: '"My AI tool is a toy. It does not know my context. It forgets everything."',
    persona: 'Operations Manager',
  },
];

const dayInLife = [
  { time: 'Morning', before: 'Open 6 tools. Spend 45 min figuring out what changed.', after: 'Open one workspace. Your work is already organized.' },
  { time: 'Working', before: 'Switch between tabs to answer one question.', after: 'Click into an account. Everything is already assembled.' },
  { time: 'AI surfaces', before: 'Miss a risk because it was in a tool you were not looking at.', after: 'AI catches something you should see. You decide what to do.' },
  { time: 'Delegation', before: 'Spend 45 min gathering context for a meeting.', after: 'Assign to AI. It drafts from real context. You review and approve.' },
  { time: 'End of day', before: 'Context evaporates. Tomorrow you start from zero.', after: 'Context preserved. Tomorrow, nothing is lost.' },
];

export function LandingBenefits() {
  return (
    <section className="py-20 bg-background px-4">
      <div className="max-w-6xl mx-auto space-y-20">
        {/* Pain points */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              The daily grind is real.
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Every B2B team has the same conversation. Here is what they say.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {painPoints.map((pain, idx) => {
              const Icon = pain.icon;
              return (
                <Card key={idx} className="p-8 border-border">
                  <Icon className="w-8 h-8 text-muted-foreground mb-4" />
                  <blockquote className="text-lg text-foreground italic mb-4 leading-relaxed">
                    {pain.quote}
                  </blockquote>
                  <cite className="text-sm text-muted-foreground not-italic">— {pain.persona}</cite>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Day in the life */}
        <div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-center">
            A day with IntegrateWise
          </h2>
          <p className="text-xl text-muted-foreground mb-12 text-center max-w-2xl mx-auto">
            Before and after. The same day. Different experience.
          </p>

          <div className="space-y-4">
            {dayInLife.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-[120px_1fr_40px_1fr] gap-4 items-center p-6 rounded-lg bg-background-elevated border border-border">
                <div className="font-semibold text-accent">{item.time}</div>
                <div className="text-muted-foreground line-through opacity-60">{item.before}</div>
                <div className="flex justify-center">
                  <ArrowRight className="w-5 h-5 text-accent" />
                </div>
                <div className="text-foreground font-medium">{item.after}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
