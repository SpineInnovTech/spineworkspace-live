import { Check, X } from "lucide-react";

export function TheSpineSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-white to-gray-50/50">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            What Is <span className="text-emerald-600">The Spine</span>?
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            <span className="font-bold text-foreground">The Spine is intelligent plumbing</span> that connects all your business systems—CRM, Tally, WhatsApp, machines, emails, bots, product usage, and historical data—into one living nervous system.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-24">
          {/* Without Spine */}
          <div className="bg-white border-2 border-red-100 rounded-2xl p-8 relative shadow-sm">
            <div className="absolute -top-3 left-6 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              WITHOUT SPINE
            </div>
            <h3 className="text-xl font-bold text-red-900 mb-6">Disconnected Chaos</h3>
            <ul className="space-y-4">
              {[
                "Tally doesn't talk to WhatsApp",
                "CRM doesn't know what Sales said",
                "Machines break, but accounting doesn't see it",
                "Email orders stuck, inventory blind",
                "Historical patterns lost",
                "You are the human cable",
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
          <div className="bg-slate-900 border-2 border-emerald-500 rounded-2xl p-8 relative shadow-xl">
            <div className="absolute -top-3 left-6 bg-emerald-500 text-slate-900 text-xs font-bold px-3 py-1 rounded-full">
              WITH SPINE
            </div>
            <h3 className="text-xl font-bold text-emerald-400 mb-6">Connected Intelligence</h3>
            <ul className="space-y-4">
              {[
                "Tally ↔ WhatsApp ↔ CRM synchronized",
                "Sales conversations auto-update billing",
                "Machine health flows to dispatch alerts",
                "Email orders trigger inventory checks",
                "Historical patterns predict future",
                "System is the cable",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-300">
                  <div className="mt-1 bg-emerald-500 p-1 rounded-full shrink-0">
                    <Check className="w-3 h-3 text-slate-900" strokeWidth={3} />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 md:p-12 text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            One Spine. <span className="text-emerald-600">Many Windows.</span>
          </h3>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            The same raw data shape-shifts instantly depending on who is looking at it.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">Rev</div>
              <p className="font-medium text-foreground">Sees Activity & Pipeline</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">Ops</div>
              <p className="font-medium text-foreground">Sees Compliance & Money</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">CSM</div>
              <p className="font-medium text-foreground">Sees Health & Risk</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
