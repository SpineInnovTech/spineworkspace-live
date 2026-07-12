/**
 * Signal handlers — Process and dispatch signals to subscribers
 */

import { SignalMessage } from "./index";
import { SignalStore } from "./store";

export interface Env {
  SIGNALS_DB: D1Database;
}

export class SignalHandler {
  /**
   * Process a signal through the handler chain
   */
  async processSignal(signal: SignalMessage, env: Env): Promise<void> {
    const store = new SignalStore(env.SIGNALS_DB);

    // Get subscriptions for this signal type
    const subscriptions = await store.getSubscriptions(
      signal.tenant_id,
      signal.signal_type
    );

    if (!subscriptions.length) {
      console.log(
        `[signals] No subscribers for ${signal.signal_type} in tenant ${signal.tenant_id}`
      );
      return;
    }

    // Dispatch to each subscriber
    for (const sub of subscriptions) {
      try {
        // Check filter matches
        if (sub.filter && !this.matchesFilter(signal, sub.filter)) {
          continue;
        }

        // Call handler
        await this.dispatchToHandler(signal, sub.handler_url);

        // Update stats
        await store.updateSubscriptionStats(sub.id, true);
      } catch (err) {
        console.error(
          `[signals] Failed to dispatch to ${sub.handler_url}:`,
          err
        );
        await store.updateSubscriptionStats(sub.id, false, String(err));
      }
    }

    // Mark signal as processed
    await store.markProcessed(signal.id);
  }

  /**
   * Dispatch signal to handler endpoint
   */
  private async dispatchToHandler(
    signal: SignalMessage,
    handlerUrl: string
  ): Promise<void> {
    const response = await fetch(handlerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Signal-Type": signal.signal_type,
        "X-Tenant-ID": signal.tenant_id,
        "X-Signal-ID": signal.id,
        "X-Request-ID": signal.request_id || "unknown",
      },
      body: JSON.stringify(signal),
    });

    if (!response.ok) {
      throw new Error(
        `Handler returned ${response.status}: ${response.statusText}`
      );
    }
  }

  /**
   * Check if signal matches filter criteria
   */
  private matchesFilter(signal: SignalMessage, filter: Record<string, any>): boolean {
    for (const [key, value] of Object.entries(filter)) {
      const signalValue = (signal as any)[key];

      if (typeof value === "object" && value !== null) {
        // Deep match
        if (!this.deepMatch(signalValue, value)) {
          return false;
        }
      } else {
        // Exact match
        if (signalValue !== value) {
          return false;
        }
      }
    }

    return true;
  }

  private deepMatch(value: any, criteria: any): boolean {
    if (typeof criteria !== "object") {
      return value === criteria;
    }

    for (const [k, v] of Object.entries(criteria)) {
      if (value[k] !== v) {
        return false;
      }
    }

    return true;
  }
}
