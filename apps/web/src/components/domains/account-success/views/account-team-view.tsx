/**
 * Account Team View — From Project Task Organizer
 * Internal + Client team with engagement, champions, and contact info.
 */
import { Users, Mail, Phone, Star, UserX, UserCheck, MessageSquare } from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  title: string;
  company: "Internal" | "Client";
  email: string;
  phone?: string;
  initials: string;
  status: "active" | "champion" | "departed";
  engagement: "high" | "medium" | "low";
  lastContact: string;
  keyResponsibilities: string[];
  notes?: string;
  color: string;
}

const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Sarah Kim",
    role: "Customer Success Manager",
    title: "Senior CSM",
    company: "Internal",
    email: "sarah.kim@integratewise.com",
    phone: "+1 (555) 123-4567",
    initials: "SK",
    status: "active",
    engagement: "high",
    lastContact: "Today",
    keyResponsibilities: ["Account Strategy", "Executive Relationships", "Renewal Management"],
    color: "var(--iw-signal-info)",
  },
  {
    id: "2",
    name: "Mike Chen",
    role: "Solutions Architect",
    title: "Enterprise Solutions Architect",
    company: "Internal",
    email: "mike.chen@integratewise.com",
    phone: "+1 (555) 234-5678",
    initials: "MC",
    status: "active",
    engagement: "high",
    lastContact: "2 days ago",
    keyResponsibilities: ["Technical Strategy", "Architecture Guidance", "Expansion Proposals"],
    color: "var(--iw-signal-success)",
  },
  {
    id: "3",
    name: "Ana Rodriguez",
    role: "Technical Account Manager",
    title: "Senior TAM",
    company: "Internal",
    email: "ana.rodriguez@integratewise.com",
    initials: "AR",
    status: "active",
    engagement: "high",
    lastContact: "1 day ago",
    keyResponsibilities: ["Technical Health", "Training Delivery", "Best Practices"],
    color: "#9C27B0",
  },
  {
    id: "4",
    name: "Tom Wilson",
    role: "Support Engineer",
    title: "Senior Support Engineer",
    company: "Internal",
    email: "tom.wilson@integratewise.com",
    initials: "TW",
    status: "active",
    engagement: "medium",
    lastContact: "3 days ago",
    keyResponsibilities: ["Issue Resolution", "Technical Support", "Escalation Management"],
    color: "var(--iw-signal-warning)",
  },
  {
    id: "5",
    name: "John Doe",
    role: "VP of Engineering",
    title: "Vice President, Engineering",
    company: "Client",
    email: "john.doe@nexlify.com",
    phone: "+1 (555) 345-6789",
    initials: "JD",
    status: "champion",
    engagement: "high",
    lastContact: "1 day ago",
    keyResponsibilities: ["Technical Decision Maker", "Budget Authority", "Strategic Alignment"],
    color: "var(--iw-signal-info)",
  },
  {
    id: "6",
    name: "Jane Smith",
    role: "Senior Developer",
    title: "Senior Full Stack Developer",
    company: "Client",
    email: "jane.smith@nexlify.com",
    initials: "JS",
    status: "champion",
    engagement: "medium",
    lastContact: "5 days ago",
    keyResponsibilities: ["Technical Integration", "API Implementation", "Code Review"],
    notes: "New technical champion (Oct 25) replacing Mark Johnson",
    color: "var(--iw-signal-success)",
  },
  {
    id: "7",
    name: "Mark Johnson",
    role: "Lead Developer",
    title: "Lead Developer (Former)",
    company: "Client",
    email: "mark.johnson@nexlify.com",
    initials: "MJ",
    status: "departed",
    engagement: "low",
    lastContact: "Oct 25, 2025",
    keyResponsibilities: ["Former Technical Champion"],
    notes: "Left company Oct 25, 2025. Jane Smith is replacement.",
    color: "#9E9E9E",
  },
  {
    id: "8",
    name: "Lisa Park",
    role: "Product Manager",
    title: "Senior Product Manager",
    company: "Client",
    email: "lisa.park@nexlify.com",
    initials: "LP",
    status: "active",
    engagement: "medium",
    lastContact: "1 week ago",
    keyResponsibilities: ["Feature Requests", "Product Feedback", "Roadmap Alignment"],
    color: "#9C27B0",
  },
];

const engagementConfig = {
  high: { color: "var(--iw-signal-success)", dots: 3 },
  medium: { color: "var(--iw-signal-warning)", dots: 2 },
  low: { color: "var(--iw-signal-critical)", dots: 1 },
};

const statusConfig = {
  active: {
    color: "var(--iw-signal-success)",
    bg: "rgba(16, 185, 129, 0.15)",
    label: "Active",
    icon: <UserCheck size={10} />,
  },
  champion: {
    color: "var(--iw-signal-warning)",
    bg: "rgba(245, 158, 11, 0.15)",
    label: "Champion",
    icon: <Star size={10} />,
  },
  departed: {
    color: "#9E9E9E",
    bg: "rgba(158, 158, 158, 0.15)",
    label: "Departed",
    icon: <UserX size={10} />,
  },
};

export function AccountTeamView() {
  const internalTeam = teamMembers.filter((m) => m.company === "Internal");
  const clientTeam = teamMembers.filter((m) => m.company === "Client");
  const champions = teamMembers.filter((m) => m.status === "champion");

  const renderMemberCard = (member: TeamMember) => {
    const engagement = engagementConfig[member.engagement];
    const status = statusConfig[member.status];

    return (
      <div
        key={member.id}
        className={`rounded-xl border bg-card overflow-hidden transition-all hover:shadow-md hover:border-[var(--iw-signal-info)]/30 ${
          member.status === "departed" ? "opacity-60" : ""
        }`}
        style={{ borderColor: "var(--border)" }}
      >
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-white text-xs shrink-0 font-bold"
              style={{ backgroundColor: member.color }}
            >
              {member.initials}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <h3 className="text-sm font-semibold text-foreground">{member.name}</h3>
                <span
                  className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] uppercase font-semibold"
                  style={{ backgroundColor: status.bg, color: status.color }}
                >
                  {status.icon} {status.label}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mb-2">{member.title}</div>

              {member.status !== "departed" && (
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] text-muted-foreground">Engagement:</span>
                  <div className="flex items-center gap-0.5">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: i < engagement.dots ? engagement.color : "var(--border)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {member.notes && (
                <div
                  className="rounded-lg px-3 py-1.5 mb-3"
                  style={{ backgroundColor: "rgba(245, 158, 11, 0.15)" }}
                >
                  <span
                    className="text-[10px] font-medium"
                    style={{ color: "var(--iw-signal-warning)" }}
                  >
                    {member.notes}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-1 mb-3">
                {member.keyResponsibilities.map((resp, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-[10px] text-muted-foreground bg-muted/50"
                  >
                    {resp}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Mail size={11} /> {member.email}
                </span>
                {member.phone && (
                  <span className="flex items-center gap-1">
                    <Phone size={11} /> {member.phone}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-muted-foreground">
                  Last contact: {member.lastContact}
                </span>
                {member.status !== "departed" && (
                  <button
                    className="text-[10px] font-semibold flex items-center gap-0.5 hover:underline"
                    style={{ color: "var(--iw-signal-info)" }}
                  >
                    <MessageSquare size={10} /> Contact
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-auto p-4 space-y-6">
      {/* Hero */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, var(--iw-signal-info) 0%, #2563eb 50%, #1d4ed8 100%)",
          boxShadow: "0 4px 20px rgba(59, 130, 246, 0.2)",
        }}
      >
        <div className="p-6 text-white">
          <div className="flex items-center gap-3 mb-6">
            <Users size={28} className="text-white/90" />
            <h1 className="text-2xl font-bold">Account Team</h1>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                Total Team
              </div>
              <div className="text-2xl font-bold">{teamMembers.length}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                Internal
              </div>
              <div className="text-2xl font-bold">{internalTeam.length}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">Client</div>
              <div className="text-2xl font-bold">{clientTeam.length}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                Champions
              </div>
              <div className="text-2xl font-bold">{champions.length}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground px-1">IntegrateWise Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {internalTeam.map(renderMemberCard)}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground px-1">Client Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clientTeam.map(renderMemberCard)}
        </div>
      </div>
    </div>
  );
}
