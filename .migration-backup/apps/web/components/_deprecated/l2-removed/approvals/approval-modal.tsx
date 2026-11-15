"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { PendingApproval } from "./pending-approvals-card";

export interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  approval: PendingApproval | null;
  onConfirm?: (approval: PendingApproval) => void;
  onApprove?: (approval: PendingApproval, feedback?: string) => Promise<void> | void;
  onReject?: (approval: PendingApproval, reason: string) => Promise<void> | void;
}

export function ApprovalModal({
  isOpen,
  onClose,
  approval,
  onConfirm,
  onApprove,
  onReject,
}: ApprovalModalProps) {
  if (!approval) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve Action</DialogTitle>
          <DialogDescription>
            Confirm execution of the proposed action for {approval.title}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm font-medium">{approval.title}</p>
          {approval.description && (
            <p className="text-sm text-muted-foreground mt-1">{approval.description}</p>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              if (onReject) {
                onReject(approval, "User dismissed");
              }
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (onApprove) {
                onApprove(approval);
              } else if (onConfirm) {
                onConfirm(approval);
              }
              onClose();
            }}
          >
            Confirm & Execute
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
