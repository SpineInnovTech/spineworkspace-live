/**
 * Engineering — Sprint Board View
 * Real module for CTX_TECH. Kanban-style sprint board with stories, tasks, and progress tracking.
 */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { GitBranch, Clock, User, Target, TrendingUp, Calendar } from "lucide-react";

interface Story {
  id: string;
  title: string;
  description: string;
  status: "backlog" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high";
  assignee?: { name: string; initials: string };
  storyPoints: number;
  epic?: string;
  labels: string[];
}

const STUB_STORIES: Story[] = [
  {
    id: "IW-101",
    title: "Implement real-time dashboard updates",
    description: "Add WebSocket support for live dashboard metrics",
    status: "in_progress",
    priority: "high",
    assignee: { name: "Raj Patel", initials: "RP" },
    storyPoints: 8,
    epic: "Real-time Features",
    labels: ["Frontend", "WebSocket", "Dashboard"],
  },
  {
    id: "IW-102",
    title: "Optimize database queries for large tenants",
    description: "Improve query performance for customers with 10k+ records",
    status: "review",
    priority: "high",
    assignee: { name: "Sarah Chen", initials: "SC" },
    storyPoints: 5,
    epic: "Performance",
    labels: ["Backend", "Database", "Performance"],
  },
  {
    id: "IW-103",
    title: "Add bulk import for CSV data",
    description: "Allow users to upload and import CSV files",
    status: "backlog",
    priority: "medium",
    storyPoints: 13,
    epic: "Data Management",
    labels: ["Import", "CSV", "Data"],
  },
  {
    id: "IW-104",
    title: "Fix mobile responsive layout issues",
    description: "Dashboard sidebar breaks on mobile devices",
    status: "done",
    priority: "medium",
    assignee: { name: "Alex Kim", initials: "AK" },
    storyPoints: 3,
    epic: "Mobile",
    labels: ["Frontend", "Mobile", "CSS"],
  },
];

const COLUMNS = [
  { id: "backlog", title: "Backlog", color: "bg-muted" },
  { id: "in_progress", title: "In Progress", color: "bg-blue-500/10" },
  { id: "review", title: "Review", color: "bg-orange-500/10" },
  { id: "done", title: "Done", color: "bg-green-500/10" },
] as const;

const PRIORITY_CONFIG = {
  low: { color: "text-muted-foreground", bg: "bg-muted/50" },
  medium: { color: "text-blue-600", bg: "bg-blue-500/10" },
  high: { color: "text-orange-600", bg: "bg-orange-500/10" },
};

export function SprintBoardView() {
  const [stories] = useState(STUB_STORIES);
  const [selectedEpic, setSelectedEpic] = useState<string>("all");

  const epics = ["all", ...Array.from(new Set(stories.map((s) => s.epic).filter(Boolean)))];

  const filtered = stories.filter((story) => selectedEpic === "all" || story.epic === selectedEpic);

  const sprintStats = {
    totalPoints: filtered.reduce((sum, s) => sum + s.storyPoints, 0),
    completedPoints: filtered
      .filter((s) => s.status === "done")
      .reduce((sum, s) => sum + s.storyPoints, 0),
    inProgress: filtered.filter((s) => s.status === "in_progress").length,
    totalStories: filtered.length,
  };

  const completionRate =
    sprintStats.totalPoints > 0
      ? Math.round((sprintStats.completedPoints / sprintStats.totalPoints) * 100)
      : 0;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Sprint Board
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Current sprint progress and story management. Track development velocity and completion.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedEpic}
            onChange={(e) => setSelectedEpic(e.target.value)}
            className="px-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
            aria-label="Filter by epic"
          >
            {epics.map((epic) => (
              <option key={epic} value={epic}>
                {epic === "all" ? "All Epics" : epic}
              </option>
            ))}
          </select>
          <Button size="sm">New Story</Button>
        </div>
      </div>

      {/* Sprint Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Completion</span>
            </div>
            <div className="text-2xl font-bold">{completionRate}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">Story Points</span>
            </div>
            <div className="text-2xl font-bold">
              {sprintStats.completedPoints}/{sprintStats.totalPoints}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <GitBranch className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-muted-foreground">In Progress</span>
            </div>
            <div className="text-2xl font-bold">{sprintStats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Stories</span>
            </div>
            <div className="text-2xl font-bold">{sprintStats.totalStories}</div>
          </CardContent>
        </Card>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[400px]">
        {COLUMNS.map((column) => {
          const columnStories = filtered.filter((s) => s.status === column.id);
          return (
            <Card key={column.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>{column.title}</span>
                  <Badge variant="outline" className="text-xs">
                    {columnStories.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                {columnStories.map((story) => {
                  const priorityConfig = PRIORITY_CONFIG[story.priority];
                  return (
                    <Card
                      key={story.id}
                      className="border-border hover:border-primary/50 transition-colors cursor-pointer"
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-xs font-medium text-primary">{story.id}</span>
                          <Badge
                            className={`${priorityConfig.color} ${priorityConfig.bg} text-[10px] px-1.5 py-0.5`}
                          >
                            {story.priority}
                          </Badge>
                        </div>
                        <h4 className="text-sm font-medium mb-2 line-clamp-2">{story.title}</h4>
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                          {story.description}
                        </p>

                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            {story.assignee && (
                              <div className="flex items-center gap-1">
                                <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[9px] font-medium">
                                  {story.assignee.initials}
                                </div>
                              </div>
                            )}
                            <span className="text-muted-foreground">{story.storyPoints}pt</span>
                          </div>
                          {story.epic && (
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0.5">
                              {story.epic}
                            </Badge>
                          )}
                        </div>

                        {story.labels.length > 0 && (
                          <div className="flex gap-1 mt-2 flex-wrap">
                            {story.labels.slice(0, 3).map((label) => (
                              <Badge
                                key={label}
                                variant="outline"
                                className="text-[9px] px-1.5 py-0.5"
                              >
                                {label}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}

                {columnStories.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-xs">
                    No stories in {column.title.toLowerCase()}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
