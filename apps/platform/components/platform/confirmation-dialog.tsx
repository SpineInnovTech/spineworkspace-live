"use client";
import { AlertTriangle } from "lucide-react";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@spineworkspace/design-system/components/ui/dialog";
interface ConfirmationDialogProps { open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string; confirmLabel?: string; cancelLabel?: string; variant?: "default" | "destructive"; onConfirm: () => void; loading?: boolean; }
export function ConfirmationDialog({ open, onOpenChange, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", variant = "default", onConfirm, loading }: ConfirmationDialogProps) {
  return (<Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle className="flex items-center gap-2">{variant === "destructive" ? <AlertTriangle className="size-4 text-destructive" /> : null}{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>{cancelLabel}</Button><Button variant={variant} onClick={onConfirm} disabled={loading}>{loading ? "Working…" : confirmLabel}</Button></DialogFooter></DialogContent></Dialog>);
}
