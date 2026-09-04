# Claude Code Prompt: Fix IntegrateWise Vercel Build + Numerology Service

## Context
IntegrateWise is an AI-powered workspace platform. The Vercel build is failing due to pnpm workspace protocol incompatibility.

## Brand Identity
**Logo**: Connector symbol with nodes (represents integration)
**Tagline**: "Enterprise Integration"

### Brand Colors
```css
:root {
  /* Primary */
  --iw-primary: #4267B2;        /* Logo blue */
  --iw-primary-dark: #3B5998;   /* Darker blue */
  --iw-primary-light: #5B7FC7;  /* Lighter blue */
  
  /* Neutrals */
  --iw-dark: #2D3748;           /* Headlines, dark text */
  --iw-text: #4A5568;           /* Body text */
  --iw-muted: #718096;          /* Muted text, subtitles */
  --iw-light: #A0AEC0;          /* Disabled, placeholders */
  
  /* Backgrounds */
  --iw-bg: #F5F6F8;             /* Page background */
  --iw-surface: #FFFFFF;        /* Cards, inputs */
  --iw-surface-hover: #EDF2F7;  /* Hover states */
  
  /* Accents */
  --iw-accent: #E53E3E;         /* Red accent (from logo underline) */
  --iw-success: #38A169;        /* Success green */
  --iw-warning: #D69E2E;        /* Warning amber */
  --iw-info: #3182CE;           /* Info blue */
}
```

---

## Part A: Fix Vercel Build Error

### Problem
Branch `claude/implement-integratewise-system-SQDMY` failing with:
```
npm error Unsupported URL Type "workspace:": workspace:*
```

Vercel detects pnpm-lock.yaml but runs `npm install` in subdirectory instead of `pnpm install` from root.

### Repository Structure
```
integratewise-ai-workspace/
├── apps/
│   └── integrationwise-os/     # Next.js 14 app
│       └── package.json        # Has workspace:* dependencies
├── packages/
│   ├── ui/
│   ├── db/
│   ├── config/
│   └── auth/
├── pnpm-workspace.yaml
├── turbo.json
├── package.json                # packageManager: pnpm@9.15.9
└── pnpm-lock.yaml
```

### Fix 1: Create vercel.json at repository ROOT

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "installCommand": "pnpm install --frozen-lockfile",
  "buildCommand": "pnpm turbo build --filter=integrationwise-os",
  "outputDirectory": "apps/integrationwise-os/.next",
  "framework": "nextjs",
  "git": {
    "deploymentEnabled": {
      "main": true,
      "claude/*": true
    }
  }
}
```

### Fix 2: Verify turbo.json pipeline

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"]
    }
  }
}
```

### Fix 3: Verify root package.json

```json
{
  "name": "integratewise-ai-workspace",
  "private": true,
  "packageManager": "pnpm@9.15.9",
  "engines": {
    "node": ">=20.0.0",
    "pnpm": ">=9.0.0"
  },
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "lint": "turbo lint"
  }
}
```

### Fix 4: Create .nvmrc at root

```
20.18.0
```

---

## Part B: Implement Numerology Service

### Context
IntegrateWise shows personalized insights IMMEDIATELY after user enters name (Step 2 of onboarding). This creates the "wow" moment before asking for email.

### File Location
```
apps/integrationwise-os/lib/integratewise/
├── numerology/                 ❌ CREATE THIS
│   ├── numerology-service.ts
│   └── index.ts
```

### File 1: numerology-service.ts

```typescript
/**
 * IntegrateWise Numerology Service
 * Pythagorean calculation for personality insights
 * Used in onboarding Step 2: Persona Reveal
 */

// Pythagorean letter-to-number mapping
const PYTHAGOREAN_MAP: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9,
  j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9,
  s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8
};

// Life Path personality profiles
const LIFE_PATH_PROFILES: Record<number, PersonaProfile> = {
  1: {
    archetype: 'The Pioneer',
    workStyle: 'Independent Leader',
    strengths: ['Initiative', 'Innovation', 'Self-reliance'],
    growthAreas: ['Collaboration', 'Patience'],
    compatibleTools: ['Todoist', 'Notion'],
    aiAgentMatch: 'productivity_coach',
    dailyFocusTip: 'Start your day with your most challenging task - you thrive on conquering obstacles.'
  },
  2: {
    archetype: 'The Diplomat',
    workStyle: 'Collaborative Partner',
    strengths: ['Teamwork', 'Mediation', 'Sensitivity'],
    growthAreas: ['Decision-making', 'Self-assertion'],
    compatibleTools: ['Slack', 'Notion'],
    aiAgentMatch: 'relationship_manager',
    dailyFocusTip: 'Schedule collaborative work in the morning when your empathy is strongest.'
  },
  3: {
    archetype: 'The Communicator',
    workStyle: 'Creative Expressionist',
    strengths: ['Creativity', 'Communication', 'Optimism'],
    growthAreas: ['Focus', 'Follow-through'],
    compatibleTools: ['Notion', 'Canva'],
    aiAgentMatch: 'creative_director',
    dailyFocusTip: 'Capture ideas immediately - your best insights come in bursts.'
  },
  4: {
    archetype: 'The Builder',
    workStyle: 'Systematic Planner',
    strengths: ['Organization', 'Reliability', 'Discipline'],
    growthAreas: ['Flexibility', 'Spontaneity'],
    compatibleTools: ['Todoist', 'Google Sheets'],
    aiAgentMatch: 'operations_analyst',
    dailyFocusTip: 'Build routines that compound - consistency is your superpower.'
  },
  5: {
    archetype: 'The Explorer',
    workStyle: 'Adaptive Innovator',
    strengths: ['Adaptability', 'Curiosity', 'Resourcefulness'],
    growthAreas: ['Commitment', 'Stability'],
    compatibleTools: ['Notion', 'Calendar'],
    aiAgentMatch: 'growth_strategist',
    dailyFocusTip: 'Time-box your exploration - channel your curiosity into focused sprints.'
  },
  6: {
    archetype: 'The Nurturer',
    workStyle: 'Supportive Leader',
    strengths: ['Responsibility', 'Care', 'Problem-solving'],
    growthAreas: ['Boundaries', 'Self-care'],
    compatibleTools: ['Salesforce', 'Slack'],
    aiAgentMatch: 'customer_success_manager',
    dailyFocusTip: 'Protect time for yourself - you can\'t pour from an empty cup.'
  },
  7: {
    archetype: 'The Analyst',
    workStyle: 'Strategic Thinker',
    strengths: ['Analysis', 'Intuition', 'Wisdom'],
    growthAreas: ['Action bias', 'Openness'],
    compatibleTools: ['Notion', 'Google Sheets'],
    aiAgentMatch: 'data_scientist',
    dailyFocusTip: 'Set analysis time limits - trust your intuition after the data is in.'
  },
  8: {
    archetype: 'The Achiever',
    workStyle: 'Results-Driven Executive',
    strengths: ['Leadership', 'Ambition', 'Efficiency'],
    growthAreas: ['Delegation', 'Work-life balance'],
    compatibleTools: ['Salesforce', 'Todoist'],
    aiAgentMatch: 'executive_coach',
    dailyFocusTip: 'Measure what matters - focus on outcomes, not just activity.'
  },
  9: {
    archetype: 'The Humanitarian',
    workStyle: 'Visionary Leader',
    strengths: ['Vision', 'Compassion', 'Inspiration'],
    growthAreas: ['Practical details', 'Letting go'],
    compatibleTools: ['Notion', 'Slack'],
    aiAgentMatch: 'vision_architect',
    dailyFocusTip: 'Connect daily tasks to your bigger purpose - meaning fuels your productivity.'
  }
};

export interface PersonaProfile {
  archetype: string;
  workStyle: string;
  strengths: string[];
  growthAreas: string[];
  compatibleTools: string[];
  aiAgentMatch: string;
  dailyFocusTip: string;
}

export interface NumerologyResult {
  name: string;
  expressionNumber: number;
  profile: PersonaProfile;
  calculation: {
    letterValues: Array<{ letter: string; value: number }>;
    sum: number;
    reducedTo: number;
  };
}

export class NumerologyService {
  /**
   * Calculate expression number from name using Pythagorean method
   */
  calculateExpressionNumber(name: string): number {
    const cleanName = name.toLowerCase().replace(/[^a-z]/g, '');
    
    let sum = 0;
    for (const letter of cleanName) {
      sum += PYTHAGOREAN_MAP[letter] || 0;
    }
    
    // Reduce to single digit (except master numbers 11, 22, 33)
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = String(sum).split('').reduce((acc, d) => acc + parseInt(d), 0);
    }
    
    // Map master numbers to their base for profile lookup
    if (sum === 11) return 2;
    if (sum === 22) return 4;
    if (sum === 33) return 6;
    
    return sum;
  }
  
  /**
   * Get detailed calculation breakdown
   */
  getCalculationBreakdown(name: string): Array<{ letter: string; value: number }> {
    const cleanName = name.toLowerCase().replace(/[^a-z]/g, '');
    return cleanName.split('').map(letter => ({
      letter: letter.toUpperCase(),
      value: PYTHAGOREAN_MAP[letter] || 0
    }));
  }
  
  /**
   * Get full numerology result for a name
   */
  analyze(name: string): NumerologyResult {
    const expressionNumber = this.calculateExpressionNumber(name);
    const letterValues = this.getCalculationBreakdown(name);
    const sum = letterValues.reduce((acc, lv) => acc + lv.value, 0);
    
    return {
      name,
      expressionNumber,
      profile: LIFE_PATH_PROFILES[expressionNumber] || LIFE_PATH_PROFILES[1],
      calculation: {
        letterValues,
        sum,
        reducedTo: expressionNumber
      }
    };
  }
  
  /**
   * Get AI agent recommendation based on profile
   */
  getAgentRecommendation(expressionNumber: number): string {
    return LIFE_PATH_PROFILES[expressionNumber]?.aiAgentMatch || 'productivity_coach';
  }
  
  /**
   * Get tool recommendations based on profile
   */
  getToolRecommendations(expressionNumber: number): string[] {
    return LIFE_PATH_PROFILES[expressionNumber]?.compatibleTools || ['Todoist', 'Notion'];
  }
}

// Singleton export
export const numerologyService = new NumerologyService();
```

### File 2: index.ts

```typescript
export * from './numerology-service';
```

### File 3: Update main index.ts

Add to `apps/integrationwise-os/lib/integratewise/index.ts`:
```typescript
// ... existing exports ...
export * from './numerology';
```

---

## Validation Commands

```bash
# Local test after fixes
pnpm install --frozen-lockfile
pnpm turbo build --filter=integrationwise-os

# Test numerology service
node -e "
const { NumerologyService } = require('./apps/integrationwise-os/lib/integratewise/numerology/numerology-service');
const svc = new NumerologyService();
console.log(svc.analyze('Nirmal'));
"
```

---

## Commit Message

```
fix(build): Configure Vercel for pnpm monorepo + Add Numerology Service

BUILD FIX:
- Add vercel.json with pnpm install command
- Configure correct output directory for monorepo
- Enable deployment for main and claude/* branches
- Add .nvmrc for Node version consistency

NUMEROLOGY SERVICE:
- Pythagorean letter-to-number calculation
- 9 life path personality profiles
- Work style, strengths, growth areas for each type
- AI agent matching per personality
- Tool recommendations per profile
- Daily focus tips

Used in onboarding Step 2: Persona Reveal (immediate value)

Fixes: EUNSUPPORTEDPROTOCOL workspace:* error
```

---

## Success Criteria

- [ ] Vercel deployment reaches READY state
- [ ] Build logs show `pnpm install` not `npm install`
- [ ] No workspace:* protocol errors
- [ ] Numerology service exports correctly
- [ ] `analyze('Nirmal')` returns valid profile
