import { LayoutDashboard, Workflow, Link2, Bell, ShieldAlert, BarChart3, Settings } from "lucide-react";

export function NarrativeSection() {
  return (
    <section className="py-24 bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            One workspace. <span className="font-serif italic text-emerald-600">Everything connected.</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Your dashboard shows what matters. A smart assistant surfaces risks and opportunities — and waits for your approval.
          </p>
        </div>

        {/* Browser Mockup */}
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-gray-200 overflow-hidden">
          {/* Browser Header */}
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-amber-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
            <div className="ml-4 flex-1">
              <div className="bg-white border border-gray-200 rounded-md h-6 max-w-sm w-full mx-auto shadow-sm"></div>
            </div>
          </div>

          <div className="flex h-[500px]">
            {/* Sidebar */}
            <div className="w-64 bg-gray-50 border-r border-gray-200 p-4 hidden md:flex flex-col">
              <div className="flex items-center gap-2 mb-8 px-2 text-emerald-600 font-bold">
                <div className="w-6 h-6 bg-emerald-600 rounded-md"></div>
                IntegrateWise
              </div>
              <nav className="space-y-1">
                {[
                  { icon: LayoutDashboard, label: "Dashboard", active: true },
                  { icon: Workflow, label: "Workflows" },
                  { icon: Link2, label: "Connections" },
                  { icon: Bell, label: "Notifications", badge: "3" },
                  { icon: BarChart3, label: "Analytics" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
                      item.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full text-xs">
                        {item.badge}
                      </span>
                    )}
                  </div>
                ))}
              </nav>
              <div className="mt-auto space-y-1">
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Security</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-8 bg-white overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">Morning Overview</h3>
                  <p className="text-gray-500 text-sm">Here's what needs your attention today.</p>
                </div>
                <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  System Healthy
                </div>
              </div>

              {/* Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {[
                  { title: "Active Integrations", value: "24", trend: "+2 this week", color: "emerald" },
                  { title: "Data Synced", value: "1.2M", trend: "Rows today", color: "blue" },
                  { title: "Anomalies Detected", value: "0", trend: "All clear", color: "gray" },
                ].map((stat, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <h4 className="text-gray-500 text-sm font-medium mb-2">{stat.title}</h4>
                    <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                    <div className={`text-sm text-${stat.color}-600`}>{stat.trend}</div>
                  </div>
                ))}
              </div>

              {/* Activity Stream Placeholder */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <h4 className="font-bold text-gray-900 mb-4">Recent Autonomous Actions</h4>
                <div className="space-y-4">
                  {[
                    { action: "Updated Salesforce contact based on support ticket", time: "2 mins ago", icon: "🟢" },
                    { action: "Synced Shopify inventory with ERP", time: "15 mins ago", icon: "🟢" },
                    { action: "Alerted CS team about low engagement score", time: "1 hour ago", icon: "🟡" },
                  ].map((activity, i) => (
                    <div key={i} className="flex items-start gap-3 border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                      <div className="mt-1">{activity.icon}</div>
                      <div>
                        <p className="text-gray-900 text-sm font-medium">{activity.action}</p>
                        <p className="text-gray-500 text-xs">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
