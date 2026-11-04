"use client";
import { X } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@spineworkspace/design-system/components/ui/button";
interface DetailDrawerProps { open: boolean; onClose: () => void; title: string; children: React.ReactNode; }
export function DetailDrawer({ open, onClose, title, children }: DetailDrawerProps) {
  useEffect(() => { if (!open) return; const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", handler); return () => document.removeEventListener("keydown", handler); }, [open, onClose]);
  if (!open) return null;
  return (<><button type="button" aria-label="Close detail panel" onClick={onClose} className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[1px]" /><aside role="complementary" aria-label={`${title} details`} className="fixed right-0 top-0 z-40 flex h-dvh w-full max-w-md flex-col border-l border-border bg-card shadow-xl"><div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4"><h2 className="text-sm font-semibold text-foreground">{title}</h2><Button variant="ghost" size="icon" className="size-8" onClick={onClose} aria-label="Close"><X className="size-4" /></Button></div><div className="flex-1 overflow-y-auto p-4">{children}</div></aside></>);
}
