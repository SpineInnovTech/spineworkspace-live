import { Bot } from "lucide-react";

export type TwinButtonMode = "ask" | "assign" | "check";

interface TwinButtonProps {
  label: string;
  mode: TwinButtonMode;
  badge?: string;
  onClick: () => void;
}

const modeStyles: Record<TwinButtonMode, string> = {
  ask: "text-primary border-primary/20 hover:bg-primary/10",
  assign: "text-amber-600 border-amber-200 hover:bg-amber-50",
  check: "text-emerald-700 border-emerald-200 hover:bg-emerald-50",
};

export function TwinButton({ label, mode, badge, onClick }: TwinButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors border bg-white/50 ${modeStyles[mode]}`}
    >
      <div className="flex items-center gap-2.5">
        <Bot className="w-4 h-4" />
        <span>{label}</span>
      </div>
      {badge ? (
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive text-destructive-foreground">
          {badge}
        </span>
      ) : (
        <span className="text-[10px] opacity-50">Twin</span>
      )}
    </button>
  );
}
