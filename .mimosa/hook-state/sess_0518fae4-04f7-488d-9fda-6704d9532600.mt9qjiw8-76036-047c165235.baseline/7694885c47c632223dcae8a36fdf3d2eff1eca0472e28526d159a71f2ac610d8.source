import { useState, useCallback } from "react";
import { toast } from "sonner";

export type CommandPayload = {
  action: string;
  entityType?: string;
  entityId?: string;
  data?: any;
};

export function useIntentCommand(projectionId: string) {
  const [isExecuting, setIsExecuting] = useState(false);

  const executeCommand = useCallback(
    async (payload: CommandPayload) => {
      setIsExecuting(true);

      // In a real implementation, this sends the WorkbenchCommand over Gateway/API
      console.log(`[Frontend -> Platform Command]`, {
        projectionId,
        ...payload,
        issuedAt: new Date().toISOString(),
        traceId: crypto.randomUUID(),
      });

      try {
        // Simulate network latency and Hermes execution
        await new Promise((resolve) => setTimeout(resolve, 800));
        toast.success(`Command executed: ${payload.action}`, {
          description: payload.entityId
            ? `Applied to ${payload.entityType} ${payload.entityId}`
            : undefined,
        });
        return { success: true };
      } catch (error) {
        toast.error("Command failed to execute");
        return { success: false, error };
      } finally {
        setIsExecuting(false);
      }
    },
    [projectionId]
  );

  return { executeCommand, isExecuting };
}
