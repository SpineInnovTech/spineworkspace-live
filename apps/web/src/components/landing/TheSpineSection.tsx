import { Check, X } from "lucide-react";

export function TheSpineSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-white to-gray-50/50">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Your tools <span className="text-[var(--iw-mkt-accent)]">don't talk to each other</span>.
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            <span className="font-bold text-foreground">The result?</span> You become the system
            connecting your own software.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-24">
          {/* Without Spine */}
          <div className="bg-white border-2 border-red-100 rounded-2xl p-8 relative shadow-sm">
            <div className="absolute -top-3 left-6 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              TODAY
            </div>
            <h3 className="text-xl font-bold text-red-900 mb-6">Disconnected Chaos</h3>
            <ul className="space-y-4">
              {[
                "CRM says one thing",
                "Finance shows another number",
                "Sales conversations live in WhatsApp",
                "Operations has its own spreadsheets",
                "You manually connect everything",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-muted-foreground">
                  <div className="mt-1 bg-red-100 p-1 rounded-full shrink-0">
                    <X className="w-3 h-3 text-red-500" strokeWidth={3} />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* With Spine */}
          <div className="bg-[var(--iw-mkt-text)] border-2 border-[var(--iw-mkt-accent)] rounded-2xl p-8 relative shadow-xl">
            <div className="absolute -top-3 left-6 bg-[var(--iw-mkt-accent)] text-[var(--iw-mkt-text)] text-xs font-bold px-3 py-1 rounded-full">
              WITH INTEGRATEWISE
            </div>
            <h3 className="text-xl font-bold text-[var(--iw-mkt-accent)] mb-6">Connected Intelligence</h3>
            <ul className="space-y-4">
              {[
                "Your systems stay in sync automatically",
                "Sales conversations auto-update billing",
                "Machine health flows to dispatch alerts",
                "Email orders trigger inventory checks",
                "One workspace connecting everything",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-300">
                  <div className="mt-1 bg-[var(--iw-mkt-accent)] p-1 rounded-full shrink-0">
                    <Check className="w-3 h-3 text-[var(--iw-mkt-text)]" strokeWidth={3} />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 md:p-12 text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            One Spine. <span className="text-[var(--iw-mkt-accent)]">Many Windows.</span>
          </h3>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            The same raw data shape-shifts instantly depending on who is looking at it.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 bg-[var(--iw-mkt-accent-light)] text-[var(--iw-mkt-accent)] rounded-xl flex items-center justify-center font-bold text-xl mb-4">
                Sales
              </div>
              <p className="font-medium text-foreground">Sees Activity & Pipeline</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">
                Ops
              </div>
              <p className="font-medium text-foreground">Sees Compliance & Money</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">
                CS
              </div>
              <p className="font-medium text-foreground">Sees Health & Risk</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
