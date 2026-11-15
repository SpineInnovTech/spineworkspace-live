# GenSpark Opus Prompt: SpineWorkspace API Routes + Spine Wiring

## Context

SpineWorkspace is an AI-powered workspace platform with a 5-step onboarding flow. Backend services exist but API routes need implementation.

## Brand Identity

**Logo**: Connector symbol with nodes (represents integration)
**Tagline**: "Enterprise Integration"

### Brand Colors (Extract from Logo)

```css
:root {
  /* Primary - Logo Blue */
  --iw-primary: #4267b2;
  --iw-primary-dark: #3b5998;
  --iw-primary-light: #5b7fc7;

  /* Text Colors */
  --iw-dark: #2d3748; /* Headlines */
  --iw-text: #4a5568; /* Body text */
  --iw-muted: #718096; /* Subtitles */

  /* Backgrounds */
  --iw-bg: #f5f6f8; /* Page background */
  --iw-surface: #ffffff; /* Cards */

  /* Accent */
  --iw-accent: #e53e3e; /* Red accent line */
  --iw-success: #38a169;
  --iw-warning: #d69e2e;
}
```

---

## Existing Services (Use These)

```
apps/integrationwise-os/lib/spineworkspace/
├── numerology/numerology-service.ts    # Use for ai-insights
├── agents/agents-service.ts            # 15 agents, 3 personas
├── health/health-scores-service.ts     # 9 hub health scores
├── subscription/pricing-config.ts      # Plan limits
└── flow/
    ├── triage-service.ts
    ├── brainstorming-service.ts
    └── insights-service.ts
```

## Database Schema (Neon PostgreSQL)

Tables with `iw_` prefix:

- iw_users, iw_organizations, iw_accounts, iw_contacts
- iw_tasks, iw_notes, iw_deals, iw_events
- iw_loader_runs, iw_integrations, iw_sync_runs
- iw_health_scores, iw_engagement_scores

Connection: `process.env.DATABASE_URL`

---

## API Route 1: POST /api/ai-insights

**File**: `apps/integrationwise-os/app/api/ai-insights/route.ts`

**Purpose**: Returns numerology-based persona insights from name

```typescript
import { NextRequest, NextResponse } from "next/server";
import { numerologyService } from "@/lib/spineworkspace/numerology";

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json();

    if (!name || typeof name !== "string" || name.length < 2) {
      return NextResponse.json({ error: "Name is required (min 2 characters)" }, { status: 400 });
    }

    const result = numerologyService.analyze(name);

    return NextResponse.json({
      success: true,
      data: {
        name: result.name,
        archetype: result.profile.archetype,
        workStyle: result.profile.workStyle,
        strengths: result.profile.strengths,
        growthAreas: result.profile.growthAreas,
        compatibleTools: result.profile.compatibleTools,
        aiAgentMatch: result.profile.aiAgentMatch,
        dailyFocus: result.profile.dailyFocusTip,
        expressionNumber: result.expressionNumber,
      },
    });
  } catch (error) {
    console.error("AI Insights error:", error);
    return NextResponse.json({ error: "Failed to generate insights" }, { status: 500 });
  }
}
```

---

## API Route 2: POST /api/ai-loader/demo

**File**: `apps/integrationwise-os/app/api/ai-loader/demo/route.ts`

**Purpose**: Parse natural language → structured tool actions

```typescript
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ParsedAction {
  tool: "calendar" | "notion" | "todoist" | "salesforce" | "slack";
  action: "create" | "update" | "query";
  data: Record<string, any>;
  confidence: number;
}

const SYSTEM_PROMPT = `You are an intent parser for SpineWorkspace, an Enterprise Integration platform.
Extract structured actions from natural language input.

Available tools: calendar, notion, todoist, salesforce, slack

Output JSON with this exact structure:
{
  "intent": "brief description of what user wants",
  "entities": {
    "dates": [],
    "people": [],
    "topics": []
  },
  "actions": [
    {
      "tool": "tool_name",
      "action": "create|update|query",
      "data": { relevant fields },
      "confidence": 0.0-1.0
    }
  ]
}

Examples:
Input: "Schedule team standup tomorrow 9am and create Notion notes page"
Output: {
  "intent": "schedule meeting with notes",
  "entities": {"dates": ["tomorrow 9am"], "people": ["team"], "topics": ["standup"]},
  "actions": [
    {"tool": "calendar", "action": "create", "data": {"title": "Team Standup", "datetime": "tomorrow 9:00 AM", "attendees": ["team"]}, "confidence": 0.95},
    {"tool": "notion", "action": "create", "data": {"title": "Team Standup Notes", "type": "page"}, "confidence": 0.90}
  ]
}`;

export async function POST(request: NextRequest) {
  try {
    const { input, context = "personal" } = await request.json();

    if (!input || typeof input !== "string") {
      return NextResponse.json({ error: "Input text is required" }, { status: 400 });
    }

    // Parse with OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Context: ${context}\nInput: ${input}` },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 1000,
    });

    const parsed = JSON.parse(completion.choices[0].message.content || "{}");

    // Generate preview for each action
    const preview: Record<string, any> = {};
    for (const action of parsed.actions || []) {
      if (action.tool === "calendar") {
        preview.calendar = {
          title: action.data.title,
          datetime: action.data.datetime,
          icon: "📅",
        };
      }
      if (action.tool === "notion") {
        preview.notion = {
          pageTitle: action.data.title,
          type: action.data.type || "page",
          icon: "📝",
        };
      }
      if (action.tool === "todoist") {
        preview.todoist = {
          task: action.data.title || action.data.task,
          priority: action.data.priority || "normal",
          icon: "✅",
        };
      }
      if (action.tool === "salesforce") {
        preview.salesforce = {
          object: action.data.object || "Task",
          fields: action.data,
          icon: "☁️",
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        input,
        parsed: {
          intent: parsed.intent,
          entities: parsed.entities,
          confidence: Math.max(...(parsed.actions?.map((a: ParsedAction) => a.confidence) || [0])),
        },
        actions: (parsed.actions || []).map((a: ParsedAction) => ({
          ...a,
          status: "simulated", // Demo mode - nothing actually created
        })),
        preview,
      },
    });
  } catch (error) {
    console.error("AI Loader error:", error);
    return NextResponse.json({ error: "Failed to parse input" }, { status: 500 });
  }
}
```

---

## API Route 3: GET /api/demo-data

**File**: `apps/integrationwise-os/app/api/demo-data/route.ts`

**Purpose**: Return mock data for dashboard preview (OS or CS context)

```typescript
import { NextRequest, NextResponse } from "next/server";

// Demo data for OS context (Personal Productivity)
const OS_DEMO_DATA = {
  user: {
    name: "Demo User",
    avatar: null,
    plan: "free",
  },
  tasks: [
    { id: "1", title: "Review Q1 OKRs", status: "in_progress", priority: "high", due: "Today" },
    {
      id: "2",
      title: "Prepare team standup notes",
      status: "pending",
      priority: "medium",
      due: "Today",
    },
    {
      id: "3",
      title: "Update project timeline",
      status: "pending",
      priority: "low",
      due: "Tomorrow",
    },
    {
      id: "4",
      title: "Schedule 1:1 with manager",
      status: "pending",
      priority: "medium",
      due: "This week",
    },
    {
      id: "5",
      title: "Complete training module",
      status: "completed",
      priority: "low",
      due: "Yesterday",
    },
  ],
  meetings: [
    { id: "1", title: "Team Standup", time: "9:00 AM", duration: "15 min", attendees: 5 },
    { id: "2", title: "Product Review", time: "2:00 PM", duration: "1 hour", attendees: 8 },
    { id: "3", title: "1:1 with Sarah", time: "4:00 PM", duration: "30 min", attendees: 2 },
  ],
  focus: {
    score: 78,
    streak: 5,
    todayMinutes: 180,
    topCategory: "Deep Work",
    nextBreak: "45 min",
  },
  insights: [
    {
      type: "productivity",
      message: "You're 23% more focused in mornings. Consider scheduling deep work before noon.",
      icon: "💡",
    },
    {
      type: "suggestion",
      message: "3 tasks are overdue. Want me to help reschedule?",
      action: "reschedule",
      icon: "📋",
    },
    { type: "achievement", message: "5-day focus streak! Keep it up!", icon: "🔥" },
  ],
  connectedTools: ["todoist", "notion", "calendar"],
};

// Demo data for CS context (Customer Success)
const CS_DEMO_DATA = {
  user: {
    name: "Demo CSM",
    avatar: null,
    plan: "pro",
  },
  accounts: [
    {
      id: "1",
      name: "Acme Corp",
      health: 85,
      mrr: 15000,
      status: "healthy",
      lastContact: "2 days ago",
    },
    {
      id: "2",
      name: "TechStart Inc",
      health: 62,
      mrr: 8500,
      status: "attention",
      lastContact: "1 week ago",
    },
    {
      id: "3",
      name: "GlobalFin",
      health: 45,
      mrr: 25000,
      status: "at_risk",
      lastContact: "2 weeks ago",
    },
    {
      id: "4",
      name: "DataDrive",
      health: 92,
      mrr: 12000,
      status: "healthy",
      lastContact: "Yesterday",
    },
    {
      id: "5",
      name: "CloudNine",
      health: 78,
      mrr: 9500,
      status: "healthy",
      lastContact: "3 days ago",
    },
  ],
  atRisk: [
    {
      id: "3",
      name: "GlobalFin",
      risk: "High",
      reason: "No login in 14 days",
      daysSinceContact: 14,
      mrr: 25000,
    },
    {
      id: "2",
      name: "TechStart Inc",
      risk: "Medium",
      reason: "Support tickets up 50%",
      daysSinceContact: 7,
      mrr: 8500,
    },
  ],
  renewals: [
    { id: "1", name: "Acme Corp", date: "2026-02-15", value: 180000, probability: 95 },
    { id: "4", name: "DataDrive", date: "2026-02-28", value: 144000, probability: 88 },
    { id: "3", name: "GlobalFin", date: "2026-03-15", value: 300000, probability: 45 },
  ],
  nps: {
    score: 42,
    trend: "up",
    responses: 156,
    promoters: 68,
    detractors: 12,
  },
  insights: [
    {
      type: "alert",
      message: "GlobalFin hasn't logged in for 14 days. Schedule check-in?",
      action: "schedule",
      icon: "🚨",
    },
    {
      type: "opportunity",
      message: "Acme Corp usage up 40%. Good time for expansion conversation.",
      action: "expand",
      icon: "📈",
    },
    { type: "renewal", message: "3 renewals in next 30 days worth $624K", icon: "🔄" },
  ],
  healthScores: {
    portfolio: 74,
    trend: "stable",
    bySegment: {
      enterprise: 82,
      midMarket: 71,
      smb: 69,
    },
  },
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const context = searchParams.get("context") || "os";

  if (context === "cs") {
    return NextResponse.json({
      success: true,
      context: "cs",
      data: CS_DEMO_DATA,
    });
  }

  return NextResponse.json({
    success: true,
    context: "os",
    data: OS_DEMO_DATA,
  });
}
```

---

## API Route 4: Spine Writer Service

**File**: `apps/integrationwise-os/lib/spineworkspace/spine/spine-writer.ts`

**Purpose**: Log loader runs and persist data to Neon PostgreSQL

```typescript
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export class SpineWriter {
  /**
   * Log an AI Loader run to the database
   */
  async logLoaderRun(params: {
    userId?: string;
    sessionId: string;
    rawInput: string;
    parsedOutput: any;
    actionsTaken: any[];
    context: "os" | "cs";
  }) {
    const result = await sql`
      INSERT INTO iw_loader_runs (
        user_id,
        session_id,
        raw_input,
        parsed_output,
        actions_taken,
        context,
        created_at
      ) VALUES (
        ${params.userId || null},
        ${params.sessionId},
        ${params.rawInput},
        ${JSON.stringify(params.parsedOutput)},
        ${JSON.stringify(params.actionsTaken)},
        ${params.context},
        NOW()
      )
      RETURNING id, created_at
    `;
    return result[0];
  }

  /**
   * Create a task from loader output
   */
  async createTask(params: {
    userId: string;
    orgId: string;
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string;
    source?: string;
  }) {
    const result = await sql`
      INSERT INTO iw_tasks (
        user_id,
        org_id,
        title,
        description,
        status,
        priority,
        due_date,
        source,
        created_at
      ) VALUES (
        ${params.userId},
        ${params.orgId},
        ${params.title},
        ${params.description || null},
        ${params.status || "pending"},
        ${params.priority || "normal"},
        ${params.dueDate || null},
        ${params.source || "ai_loader"},
        NOW()
      )
      RETURNING *
    `;
    return result[0];
  }

  /**
   * Create a note from loader output
   */
  async createNote(params: {
    userId: string;
    orgId: string;
    content: string;
    source?: string;
    relatedTo?: { type: string; id: string };
  }) {
    const result = await sql`
      INSERT INTO iw_notes (
        user_id,
        org_id,
        content,
        source,
        related_type,
        related_id,
        created_at
      ) VALUES (
        ${params.userId},
        ${params.orgId},
        ${params.content},
        ${params.source || "ai_loader"},
        ${params.relatedTo?.type || null},
        ${params.relatedTo?.id || null},
        NOW()
      )
      RETURNING *
    `;
    return result[0];
  }

  /**
   * Log a conversation turn
   */
  async logConversation(params: {
    userId: string;
    sessionId: string;
    role: "user" | "assistant";
    content: string;
    metadata?: Record<string, any>;
  }) {
    const result = await sql`
      INSERT INTO iw_conversations (
        user_id,
        session_id,
        role,
        content,
        metadata,
        created_at
      ) VALUES (
        ${params.userId},
        ${params.sessionId},
        ${params.role},
        ${params.content},
        ${JSON.stringify(params.metadata || {})},
        NOW()
      )
      RETURNING id, created_at
    `;
    return result[0];
  }
}

export const spineWriter = new SpineWriter();
```

**File**: `apps/integrationwise-os/lib/spineworkspace/spine/index.ts`

```typescript
export * from "./spine-writer";
```

---

## Database Migration (If tables don't exist)

```sql
-- iw_loader_runs table
CREATE TABLE IF NOT EXISTS iw_loader_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  session_id TEXT NOT NULL,
  raw_input TEXT NOT NULL,
  parsed_output JSONB,
  actions_taken JSONB,
  context TEXT CHECK (context IN ('os', 'cs')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- iw_conversations table
CREATE TABLE IF NOT EXISTS iw_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  session_id TEXT NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_loader_runs_session ON iw_loader_runs(session_id);
CREATE INDEX idx_loader_runs_user ON iw_loader_runs(user_id);
CREATE INDEX idx_conversations_session ON iw_conversations(session_id);
```

---

## Environment Variables Required

```env
DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
OPENAI_API_KEY=sk-...
```

---

## Test Commands

```bash
# Test AI Insights
curl -X POST http://localhost:3000/api/ai-insights \
  -H "Content-Type: application/json" \
  -d '{"name": "Nirmal"}'

# Expected Response:
# {
#   "success": true,
#   "data": {
#     "name": "Nirmal",
#     "archetype": "The Diplomat",
#     "workStyle": "Collaborative Partner",
#     "strengths": ["Teamwork", "Mediation", "Sensitivity"],
#     ...
#   }
# }

# Test AI Loader Demo
curl -X POST http://localhost:3000/api/ai-loader/demo \
  -H "Content-Type: application/json" \
  -d '{"input": "Schedule standup tomorrow 9am and add notes to Notion"}'

# Test Demo Data (OS)
curl "http://localhost:3000/api/demo-data?context=os"

# Test Demo Data (CS)
curl "http://localhost:3000/api/demo-data?context=cs"
```

---

## File Structure Summary

```
apps/integrationwise-os/
├── app/
│   └── api/
│       ├── ai-insights/
│       │   └── route.ts          # POST - Numerology persona
│       ├── ai-loader/
│       │   └── demo/
│       │       └── route.ts      # POST - Parse natural language
│       └── demo-data/
│           └── route.ts          # GET - Mock dashboard data
│
└── lib/
    └── spineworkspace/
        ├── spine/
        │   ├── spine-writer.ts   # Database write operations
        │   └── index.ts
        └── index.ts              # Update exports
```

---

## Commit Message

```
feat(api): Add onboarding API routes + Spine writer

API Routes:
- POST /api/ai-insights - Numerology-based persona reveal
- POST /api/ai-loader/demo - Natural language → tool actions (GPT-4 Turbo)
- GET /api/demo-data - Mock data for dashboard preview (OS/CS context)

Spine Writer:
- logLoaderRun() - Track all AI Loader interactions
- createTask() - Persist tasks from loader output
- createNote() - Persist notes from loader output
- logConversation() - Track conversation history

All routes work without authentication (demo mode)
Database: Neon PostgreSQL with iw_* tables
```

---

## Success Criteria

- [ ] POST /api/ai-insights returns persona for any name
- [ ] POST /api/ai-loader/demo parses natural language into actions
- [ ] GET /api/demo-data?context=os returns OS mock data
- [ ] GET /api/demo-data?context=cs returns CS mock data
- [ ] SpineWriter successfully logs to database
- [ ] No authentication required (demo mode)
