import { Calendar as CalendarIcon, Users, Clock } from "lucide-react";
import { todaysCalendar } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const upcomingEvents = [
  {
    date: "Mon Jun 2",
    time: "9:00am",
    title: "Team standup",
    attendees: ["NK", "JT", "SK"],
    type: "internal",
  },
  {
    date: "Mon Jun 2",
    time: "10:30am",
    title: "Atlas Corp — Pricing Call",
    attendees: ["NK", "SC"],
    type: "client",
  },
  {
    date: "Mon Jun 2",
    time: "2:00pm",
    title: "Meridian Ltd — Renewal Review",
    attendees: ["NK", "MT"],
    type: "client",
  },
  {
    date: "Mon Jun 2",
    time: "4:00pm",
    title: "Pipeline review with Sales",
    attendees: ["NK", "JT", "SK"],
    type: "internal",
  },
  {
    date: "Tue Jun 3",
    time: "11:00am",
    title: "Vertex Inc — Proposal walk-through",
    attendees: ["NK", "PM"],
    type: "client",
  },
  {
    date: "Tue Jun 3",
    time: "3:00pm",
    title: "Q2 board prep",
    attendees: ["NK"],
    type: "internal",
  },
  {
    date: "Wed Jun 4",
    time: "10:00am",
    title: "Solaris Group — Onboarding kick-off",
    attendees: ["NK", "LB", "SK"],
    type: "client",
  },
];

export default function CalendarPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Calendar</h2>
        <p className="text-xs text-[#555] mt-0.5">Scheduling, events, and reminders</p>
      </div>

      {/* Today strip */}
      <div>
        <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-2">
          Today — Mon Jun 2
        </p>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {todaysCalendar.map((e, i) => (
            <div
              key={i}
              className={cn(
                "shrink-0 rounded-xl border px-4 py-3 min-w-[160px]",
                e.type === "client"
                  ? "bg-indigo-500/5 border-indigo-500/20"
                  : "bg-[#0d0d0d] border-[#1a1a1a]"
              )}
            >
              <p className="text-xs font-mono text-[#444]">{e.time}</p>
              <p className="text-sm font-medium text-white mt-1 leading-snug">{e.title}</p>
              <span
                className={cn(
                  "text-[10px] mt-2 inline-block px-1.5 py-0.5 rounded",
                  e.type === "client"
                    ? "bg-indigo-500/15 text-indigo-300"
                    : "bg-[#1e1e1e] text-[#555]"
                )}
              >
                {e.type}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming */}
      <div>
        <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-2">
          Upcoming Week
        </p>
        <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl overflow-hidden">
          {upcomingEvents.map((e, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center gap-4 px-4 py-3",
                i < upcomingEvents.length - 1 && "border-b border-[#111]"
              )}
            >
              <div className="w-16 shrink-0">
                <p className="text-[10px] text-[#444] font-mono">{e.date}</p>
                <p className="text-xs text-[#666] font-mono">{e.time}</p>
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-[#ccc]">{e.title}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {e.attendees.map((a) => (
                  <div
                    key={a}
                    className="h-5 w-5 rounded-full bg-[#1e1e1e] flex items-center justify-center text-[9px] font-semibold text-[#666]"
                  >
                    {a}
                  </div>
                ))}
              </div>
              <span
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded shrink-0",
                  e.type === "client"
                    ? "bg-indigo-500/10 text-indigo-400"
                    : "bg-[#1a1a1a] text-[#555]"
                )}
              >
                {e.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
