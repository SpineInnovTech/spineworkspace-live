/**
 * Personal Domain Views — Today, Tasks, Goals, Calendar, Notes
 * Cherry-picked from Personal Workspace Design
 */
import { useMemo, useState } from "react";
import {
  Sun,
  CloudSun,
  Moon,
  Check,
  Clock,
  Flame,
  Heart,
  BookOpen,
  Dumbbell,
  Brain,
  ChevronRight,
  Sparkles,
  MapPin,
  Users,
  Zap,
  Coffee,
  Calendar,
  Plus,
  Star,
  Target,
  TrendingUp,
  FileText,
  CheckCircle,
  Circle,
  Edit3,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Progress } from "../../ui/progress";
import { cn } from "../../ui/utils";

function getTimeContext() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 9)
    return {
      period: "morning",
      greeting: "Good morning",
      icon: Coffee,
      tip: "Plan your day and set intentions",
    };
  if (hour >= 9 && hour < 17)
    return {
      period: "day",
      greeting: "Good afternoon",
      icon: Sun,
      tip: "Focus on deep work and tasks",
    };
  if (hour >= 17 && hour < 21)
    return {
      period: "evening",
      greeting: "Good evening",
      icon: CloudSun,
      tip: "Wind down and reflect",
    };
  return { period: "night", greeting: "Good night", icon: Moon, tip: "Prepare for tomorrow" };
}

const quotes = [
  "The secret of getting ahead is getting started. - Mark Twain",
  "Small daily improvements lead to staggering long-term results.",
  "You don't have to be great to start, but you have to start to be great.",
];

const todayEvents = [
  {
    id: 1,
    title: "Morning Yoga",
    time: "7:00 - 7:45 AM",
    color: "#95E1D3",
    category: "Health",
    icon: Dumbbell,
  },
  {
    id: 2,
    title: "Team Standup",
    time: "9:30 - 9:45 AM",
    color: "#4ECDC4",
    category: "Work",
    icon: Users,
  },
  {
    id: 3,
    title: "Deep Work: Project Alpha",
    time: "10:00 - 12:00 PM",
    color: "#A8D8EA",
    category: "Focus",
    icon: Brain,
  },
  {
    id: 4,
    title: "Lunch with Alex",
    time: "12:30 - 1:30 PM",
    color: "#AA96DA",
    category: "Social",
    icon: Users,
  },
  {
    id: 5,
    title: "Design Review",
    time: "2:00 - 3:00 PM",
    color: "#4ECDC4",
    category: "Work",
    icon: Users,
  },
  {
    id: 6,
    title: "Read: Atomic Habits",
    time: "8:00 - 9:00 PM",
    color: "#F38181",
    category: "Learning",
    icon: BookOpen,
  },
];

const tasksData = [
  {
    id: 1,
    title: "Reply to Sarah's email",
    done: false,
    time: "5 min",
    priority: "high",
    list: "Inbox",
  },
  {
    id: 2,
    title: "Review grocery list",
    done: true,
    time: "3 min",
    priority: "low",
    list: "Personal",
  },
  {
    id: 3,
    title: "Book dentist appointment",
    done: false,
    time: "5 min",
    priority: "medium",
    list: "Personal",
  },
  {
    id: 4,
    title: "Prepare QBR slides",
    done: false,
    time: "2 hours",
    priority: "high",
    list: "Work",
  },
  { id: 5, title: "Call mom", done: false, time: "15 min", priority: "medium", list: "Personal" },
];

const goalsData = [
  {
    id: 1,
    name: "Read 24 books this year",
    current: 8,
    target: 24,
    unit: "books",
    color: "#F38181",
    icon: BookOpen,
  },
  {
    id: 2,
    name: "Run 500 miles",
    current: 142,
    target: 500,
    unit: "miles",
    color: "#95E1D3",
    icon: Dumbbell,
  },
  {
    id: 3,
    name: "Meditate daily",
    current: 45,
    target: 365,
    unit: "days",
    color: "#AA96DA",
    icon: Brain,
  },
  {
    id: 4,
    name: "Learn Spanish",
    current: 28,
    target: 100,
    unit: "lessons",
    color: "#4ECDC4",
    icon: BookOpen,
  },
];

const habitsData = [
  { id: 1, name: "Meditate", done: true, streak: 12, color: "#AA96DA", icon: Brain },
  { id: 2, name: "Exercise", done: false, streak: 5, color: "#95E1D3", icon: Dumbbell },
  { id: 3, name: "Read 30 mins", done: false, streak: 23, color: "#F38181", icon: BookOpen },
  { id: 4, name: "Drink 8 glasses", done: true, streak: 30, color: "#A8D8EA", icon: Heart },
];

/* ═══════════ Today View ═══════════ */
export function TodayView() {
  const [wins, setWins] = useState(tasksData.filter((t) => !t.done).slice(0, 3));
  const [habits, setHabits] = useState(habitsData);
  const [mood, setMood] = useState<number | null>(null);

  const ctx = getTimeContext();
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  const completedTasks = wins.filter((w) => w.done).length;
  const completedHabits = habits.filter((h) => h.done).length;
  const Icon = ctx.icon;
  const moods = ["😔", "😐", "🙂", "😊", "🤩"];

  const toggleWin = (id: number) => {
    setWins((prev) => prev.map((w) => (w.id === id ? { ...w, done: !w.done } : w)));
  };

  const toggleHabit = (id: number) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Greeting Card */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/10">
        <CardContent className="p-6">
          <div className="relative z-10">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-1">{ctx.greeting}, Alex</h1>
                <p className="text-muted-foreground text-sm">{ctx.tip}</p>
                <p className="text-muted-foreground text-xs mt-3 italic max-w-md">
                  &ldquo;{quote}&rdquo;
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="w-6 h-6 text-primary" />
              </div>
            </div>

            {/* Progress */}
            <div className="mt-4 flex items-center gap-4">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span>Today&apos;s Progress</span>
                  <span>
                    {completedHabits}/{habits.length} habits · {completedTasks}/{wins.length} tasks
                  </span>
                </div>
                <Progress
                  value={((completedHabits + completedTasks) / (habits.length + wins.length)) * 100}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schedule */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Today&apos;s Schedule</CardTitle>
            <Button variant="ghost" size="sm">
              <Calendar className="w-4 h-4 mr-1" /> View Calendar
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {todayEvents.map((event) => {
              const Icon = event.icon;
              return (
                <div
                  key={event.id}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${event.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: event.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-muted-foreground">{event.time}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {event.category}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Quick Wins + Habits */}
        <div className="space-y-4">
          {/* Quick Wins */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Quick Wins</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {wins.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => toggleWin(w.id)}
                >
                  <div
                    className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center",
                      w.done ? "bg-primary border-primary" : "border-muted-foreground"
                    )}
                  >
                    {w.done && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1">
                    <p className={cn("text-sm", w.done && "line-through text-muted-foreground")}>
                      {w.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{w.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Habits */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Daily Habits</CardTitle>
              <div className="flex items-center gap-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-xs">
                  {Math.max(...habits.map((h) => h.streak))} day streak
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-2">
                {habits.map((h) => {
                  const Icon = h.icon;
                  return (
                    <button
                      key={h.id}
                      onClick={() => toggleHabit(h.id)}
                      className={cn(
                        "p-3 rounded-xl flex flex-col items-center gap-1 transition-all",
                        h.done ? "bg-primary/10" : "bg-muted hover:bg-muted/80"
                      )}
                    >
                      <Icon className="w-5 h-5" style={{ color: h.color }} />
                      <span className="text-xs font-medium">{h.name}</span>
                      <span
                        className={cn(
                          "text-[10px]",
                          h.done ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        {h.streak}🔥
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mood Tracker */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">How are you feeling?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center gap-2">
            {moods.map((m, idx) => (
              <button
                key={idx}
                onClick={() => setMood(idx)}
                className={cn(
                  "w-12 h-12 rounded-xl text-2xl transition-all hover:scale-110",
                  mood === idx ? "bg-primary/20 ring-2 ring-primary" : "bg-muted"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ═══════════ Tasks View ═══════════ */
export function TasksView() {
  const [tasks, setTasks] = useState(tasksData);
  const [filter, setFilter] = useState("all");
  const [list, setList] = useState("all");

  const filtered = useMemo(() => {
    let t = tasks;
    if (filter === "done") t = t.filter((x) => x.done);
    if (filter === "todo") t = t.filter((x) => !x.done);
    if (list !== "all") t = t.filter((x) => x.list === list);
    return t;
  }, [tasks, filter, list]);

  const lists = ["all", "Inbox", "Work", "Personal"];
  const toggleTask = (id: number) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Tasks</h2>
          <p className="text-sm text-muted-foreground">
            {tasks.filter((t) => !t.done).length} tasks remaining
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> Add Task
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {lists.map((l) => (
          <Button
            key={l}
            variant={list === l ? "default" : "outline"}
            size="sm"
            onClick={() => setList(l)}
          >
            {l.charAt(0).toUpperCase() + l.slice(1)}
          </Button>
        ))}
        <div className="flex-1" />
        {["all", "todo", "done"].map((f) => (
          <Button
            key={f}
            variant={filter === f ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </Button>
        ))}
      </div>

      {/* Task List */}
      <Card>
        <div className="divide-y">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer"
              onClick={() => toggleTask(t.id)}
            >
              <div
                className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                  t.done ? "bg-primary border-primary" : "border-muted-foreground"
                )}
              >
                {t.done && <Check className="w-3 h-3 text-white" />}
              </div>
              <div className="flex-1">
                <p className={cn("text-sm", t.done && "line-through text-muted-foreground")}>
                  {t.title}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{t.time}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {t.list}
                  </Badge>
                  <Badge
                    variant={
                      t.priority === "high"
                        ? "destructive"
                        : t.priority === "medium"
                          ? "secondary"
                          : "outline"
                    }
                    className="text-[10px]"
                  >
                    {t.priority}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════ Goals View ═══════════ */
export function GoalsView() {
  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Goals</h2>
          <p className="text-sm text-muted-foreground">Track your long-term objectives</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> New Goal
        </Button>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goalsData.map((g) => {
          const Icon = g.icon;
          const progress = (g.current / g.target) * 100;
          return (
            <Card key={g.id} className="p-4">
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${g.color}20` }}
                >
                  <Icon className="w-5 h-5" style={{ color: g.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{g.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {g.current} / {g.target} {g.unit}
                  </p>
                </div>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between mt-2">
                <span className="text-xs text-muted-foreground">
                  {progress.toFixed(0)}% complete
                </span>
                <span className="text-xs text-muted-foreground">
                  {g.target - g.current} {g.unit} remaining
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Milestones */}
      <Card className="p-4">
        <CardHeader className="px-0 pt-0">
          <CardTitle className="text-sm">Recent Milestones</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {[
            {
              goal: "Read 24 books",
              milestone: "Finished 'Atomic Habits'",
              date: "Yesterday",
              icon: BookOpen,
            },
            {
              goal: "Run 500 miles",
              milestone: "Completed first 100 miles",
              date: "3 days ago",
              icon: Dumbbell,
            },
            {
              goal: "Learn Spanish",
              milestone: "Finished Level 1",
              date: "1 week ago",
              icon: Star,
            },
          ].map((m, idx) => {
            const Icon = m.icon;
            return (
              <div key={idx} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{m.milestone}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.goal} · {m.date}
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  🏆
                </Badge>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════ Calendar View ═══════════ */
export function CalendarView() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentDate = new Date();

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Calendar</h2>
          <p className="text-sm text-muted-foreground">
            {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> Add Event
        </Button>
      </div>

      <Card className="p-4">
        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {days.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }, (_, i) => {
            const day = i - 2; // Offset for demo
            const isToday = day === currentDate.getDate();
            const hasEvent = [5, 12, 15, 20, 25].includes(day);
            return (
              <button
                key={i}
                className={cn(
                  "aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all hover:bg-muted",
                  isToday && "bg-primary text-primary-foreground hover:bg-primary/90",
                  day < 1 && "opacity-30"
                )}
              >
                <span>{day > 0 ? day : ""}</span>
                {hasEvent && !isToday && (
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Upcoming Events */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Upcoming Events</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {todayEvents.slice(0, 4).map((e) => {
            const Icon = e.icon;
            return (
              <div key={e.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${e.color}20` }}
                >
                  <Icon className="w-5 h-5" style={{ color: e.color }} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{e.title}</p>
                  <p className="text-xs text-muted-foreground">{e.time}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

/* ═══════════ Notes View ═══════════ */
export function NotesView() {
  const [notes] = useState([
    {
      id: 1,
      title: "Meeting Notes: Q1 Planning",
      content: "Key takeaways from the quarterly planning session...",
      date: "2 hours ago",
      tags: ["work", "planning"],
    },
    {
      id: 2,
      title: "Book Summary: Atomic Habits",
      content: "The 4 laws of behavior change are: make it obvious, make it attractive...",
      date: "Yesterday",
      tags: ["books", "personal"],
    },
    {
      id: 3,
      title: "Project Alpha Ideas",
      content: "Brainstorming session ideas for the new feature launch...",
      date: "2 days ago",
      tags: ["work", "ideas"],
    },
  ]);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Notes</h2>
          <p className="text-sm text-muted-foreground">Capture ideas and thoughts</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> New Note
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notes.map((n) => (
          <Card key={n.id} className="p-4 hover:shadow-md transition-all cursor-pointer">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium">{n.title}</h3>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="w-7 h-7">
                  <Edit3 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{n.content}</p>
            <div className="flex items-center justify-between mt-3">
              <div className="flex gap-1">
                {n.tags.map((t) => (
                  <Badge key={t} variant="outline" className="text-[10px]">
                    {t}
                  </Badge>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">{n.date}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
