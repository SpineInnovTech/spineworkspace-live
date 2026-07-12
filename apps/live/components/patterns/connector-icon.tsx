import {
  Boxes,
  Building2,
  CreditCard,
  Database,
  FileText,
  GitBranch,
  Hash,
  LifeBuoy,
  MessageSquare,
  Plug,
  Sparkles,
  Wand2,
  Webhook,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tokenMeta: Record<string, { icon: typeof Plug; bg: string }> = {
  slack: { icon: Hash, bg: "bg-gradient-to-br from-fuchsia-500 to-purple-600" },
  salesforce: { icon: Building2, bg: "bg-gradient-to-br from-sky-500 to-blue-600" },
  hubspot: { icon: MessageSquare, bg: "bg-gradient-to-br from-orange-500 to-amber-600" },
  zendesk: { icon: LifeBuoy, bg: "bg-gradient-to-br from-emerald-500 to-teal-600" },
  github: { icon: GitBranch, bg: "bg-gradient-to-br from-slate-700 to-slate-900" },
  gdrive: { icon: FileText, bg: "bg-gradient-to-br from-yellow-400 to-green-500" },
  snowflake: { icon: Database, bg: "bg-gradient-to-br from-cyan-500 to-sky-600" },
  notion: { icon: FileText, bg: "bg-gradient-to-br from-slate-500 to-slate-700" },
  stripe: { icon: CreditCard, bg: "bg-gradient-to-br from-indigo-500 to-violet-600" },
  jira: { icon: Boxes, bg: "bg-gradient-to-br from-blue-500 to-indigo-600" },
  openai: { icon: Sparkles, bg: "bg-gradient-to-br from-teal-500 to-emerald-600" },
  gemini: { icon: Wand2, bg: "bg-gradient-to-br from-blue-500 to-violet-600" },
  perplexity: { icon: Sparkles, bg: "bg-gradient-to-br from-cyan-500 to-teal-600" },
  mcp: { icon: Workflow, bg: "bg-gradient-to-br from-slate-500 to-zinc-700" },
  apiWrapper: { icon: Webhook, bg: "bg-gradient-to-br from-orange-500 to-rose-600" },
};

interface ConnectorIconProps {
  token: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = { sm: "size-8 rounded-lg", md: "size-10 rounded-xl", lg: "size-12 rounded-2xl" };
const iconSizeClasses = { sm: "size-4", md: "size-5", lg: "size-6" };

export function ConnectorIcon({ token, size = "md", className }: ConnectorIconProps) {
  const meta = tokenMeta[token] ?? { icon: Plug, bg: "bg-gradient-to-br from-slate-400 to-slate-600" };
  const Icon = meta.icon;

  return (
    <div className={cn("flex shrink-0 items-center justify-center text-white shadow-sm", sizeClasses[size], meta.bg, className)}>
      <Icon className={iconSizeClasses[size]} />
    </div>
  );
}
