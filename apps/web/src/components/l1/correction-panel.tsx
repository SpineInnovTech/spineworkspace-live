/**
 * Correction Panel — §16.4 Spec Compliance
 *
 * Users must be able to correct Twin assumptions, remove memories,
 * change preferences, identify incorrect relationships, report stale
 * context, or prevent similar suggestions.
 */

import { useState } from "react";
import {
  X,
  AlertCircle,
  Brain,
  Heart,
  Clock,
  Ban,
  Check,
  Undo2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type CorrectionType =
  | "assumption"
  | "memory"
  | "preference"
  | "stale"
  | "similar";

export interface CorrectionPayload {
  type: CorrectionType;
  description: string;
  preventSimilar: boolean;
  /** The original insight/memory/item being corrected */
  targetId: string;
  targetType: "insight" | "memory" | "preference" | "context";
  /** Optional: the corrected value */
  correctedValue?: string;
}

export interface CorrectionPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The item being corrected */
  targetId: string;
  targetType: "insight" | "memory" | "preference" | "context";
  targetLabel?: string;
  onSubmit: (payload: CorrectionPayload) => Promise<void>;
}

// ─── Config ──────────────────────────────────────────────────────────────────

const CORRECTION_TYPES: {
  value: CorrectionType;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "assumption",
    label: "Incorrect Assumption",
    description: "Twin made an incorrect inference or conclusion",
    icon: <Brain className="w-4 h-4 text-violet-500" />,
  },
  {
    value: "memory",
    label: "Remove Memory",
    description: "Delete a learned memory that is wrong or unwanted",
    icon: <AlertCircle className="w-4 h-4 text-orange-500" />,
  },
  {
    value: "preference",
    label: "Change Preference",
    description: "Update a preference Twin has learned about you",
    icon: <Heart className="w-4 h-4 text-pink-500" />,
  },
  {
    value: "stale",
    label: "Report Stale Context",
    description: "The information shown is outdated or no longer relevant",
    icon: <Clock className="w-4 h-4 text-amber-500" />,
  },
  {
    value: "similar",
    label: "Prevent Similar Suggestions",
    description: "Don't show this type of suggestion again",
    icon: <Ban className="w-4 h-4 text-red-500" />,
  },
];

// ─── Component ───────────────────────────────────────────────────────────────

export function CorrectionPanel({
  open,
  onOpenChange,
  targetId,
  targetType,
  targetLabel,
  onSubmit,
}: CorrectionPanelProps) {
  const [correctionType, setCorrectionType] = useState<CorrectionType>("assumption");
  const [description, setDescription] = useState("");
  const [preventSimilar, setPreventSimilar] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!description.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        type: correctionType,
        description: description.trim(),
        preventSimilar,
        targetId,
        targetType,
      });
      setSubmitted(true);
    } catch {
      // Error handled by parent
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setDescription("");
    setCorrectionType("assumption");
    setPreventSimilar(false);
    onOpenChange(false);
  };

  const selectedType = CORRECTION_TYPES.find((t) => t.value === correctionType);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px]">
        {submitted ? (
          /* Success State */
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium">Correction Submitted</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Twin will learn from this feedback.
                {preventSimilar && " Similar suggestions will be suppressed."}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" onClick={handleClose}>
                Close
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setDescription("");
                }}
              >
                <Undo2 className="w-3 h-3 mr-1" />
                Submit Another
              </Button>
            </div>
          </div>
        ) : (
          /* Correction Form */
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                Correct Twin
                {targetLabel && (
                  <Badge variant="secondary" className="text-xs font-normal">
                    {targetLabel}
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription>
                Help Twin learn by correcting this {targetType}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* Correction Type */}
              <div className="space-y-2">
                <Label>What needs correcting?</Label>
                <Select
                  value={correctionType}
                  onValueChange={(v) => setCorrectionType(v as CorrectionType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CORRECTION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          {type.icon}
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedType && (
                  <p className="text-xs text-muted-foreground">
                    {selectedType.description}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label>Describe the correction</Label>
                <Textarea
                  placeholder={
                    correctionType === "assumption"
                      ? "What did Twin get wrong? What is the correct information?"
                      : correctionType === "memory"
                        ? "Why should this memory be removed?"
                        : correctionType === "preference"
                          ? "What is your actual preference?"
                          : correctionType === "stale"
                            ? "What information is outdated?"
                            : "What type of suggestion should be prevented?"
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Prevent Similar Toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="space-y-0.5">
                  <Label className="text-sm">Prevent similar suggestions</Label>
                  <p className="text-xs text-muted-foreground">
                    Twin won't suggest this type of thing again
                  </p>
                </div>
                <Switch
                  checked={preventSimilar}
                  onCheckedChange={setPreventSimilar}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!description.trim() || submitting}
              >
                {submitting ? "Submitting..." : "Submit Correction"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
