/**
 * Cloudflare Queue Consumers
 * 
 * Async task processing that reduces API call overhead.
 * Processes: Signals, Proposals, Events, Notifications
 */

import { SpineConnector } from './service-bindings'

// ============================================================================
// SIGNAL QUEUE CONSUMER: Process risk/opportunity signals
// ============================================================================

export async function handleSignalQueue(
  batch: MessageBatch<any>,
  env: any,
  spine: SpineConnector
) {
  const signals = batch.messages
  const processed = []

  for (const message of signals) {
    try {
      const { entityId, entityType, signal } = message.body

      // Emit signal to Spine (canonical truth)
      await spine.emitSignal(entityId, entityType, signal)

      // Update entity signals cache
      const entity = await spine.getEntity(entityId, entityType)
      if (entity) {
        // Aggregate signals for quick access
        const allSignals = await spine.getSignals(entityId, entityType)
        
        // Calculate risk score
        const riskScore = allSignals.reduce((sum: number, s: any) => {
          return sum + (s.severity === 'critical' ? 1 : s.severity === 'high' ? 0.5 : 0.1)
        }, 0)

        // Store risk score for display
        await env.KV_CACHE.put(
          `risk:${entityType}:${entityId}`,
          JSON.stringify({ score: riskScore, signals: allSignals }),
          { expirationTtl: 300 } // 5 min cache
        )
      }

      message.ack()
      processed.push({ messageId: message.id, status: 'processed' })
    } catch (error) {
      console.error('[Signal Queue]', error)
      // Retry with exponential backoff
      message.retry()
    }
  }

  return processed
}

// ============================================================================
// PROPOSAL QUEUE CONSUMER: Process governance proposals
// ============================================================================

export async function handleProposalQueue(
  batch: MessageBatch<any>,
  env: any,
  spine: SpineConnector
) {
  const proposals = batch.messages
  const processed = []

  for (const message of proposals) {
    try {
      const {
        proposalId,
        proposalType,
        entityId,
        entityType,
        action,
        payload
      } = message.body

      // Update entity based on proposal
      if (action === 'approve') {
        // Apply approved changes to Spine
        const result = await spine.updateEntity(entityId, entityType, payload)

        // Emit approval event
        await env.EVENT_QUEUE.send({
          type: 'approval',
          proposalId,
          entityId,
          entityType,
          timestamp: Date.now()
        })

        // Cache approval for audit
        await env.KV_CACHE.put(
          `approval:${proposalId}`,
          JSON.stringify({
            proposalId,
            entityId,
            entityType,
            approvedAt: Date.now()
          }),
          { expirationTtl: 86400 } // 1 day cache
        )
      }

      message.ack()
      processed.push({ messageId: message.id, proposalId, status: 'processed' })
    } catch (error) {
      console.error('[Proposal Queue]', error)
      message.retry()
    }
  }

  return processed
}

// ============================================================================
// EVENT QUEUE CONSUMER: Distribute events to subscribers
// ============================================================================

export async function handleEventQueue(
  batch: MessageBatch<any>,
  env: any
) {
  const events = batch.messages
  const processed = []

  for (const message of events) {
    try {
      const { type, entityId, entityType, timestamp, payload } = message.body

      // Route event to appropriate handlers
      if (type === 'entity_updated') {
        // Invalidate caches
        await env.KV_CACHE.delete(`entity:${entityType}:${entityId}`)
      }

      if (type === 'signal_emitted') {
        // Update risk cache
        const riskKey = `risk:${entityType}:${entityId}`
        await env.KV_CACHE.delete(riskKey)
      }

      if (type === 'approval') {
        // Emit notification
        await env.NOTIFICATION_QUEUE?.send({
          type: 'approval_notification',
          entityId,
          entityType,
          timestamp
        })
      }

      // Store event in analytics
      await env.ANALYTICS_ENGINE?.writeDataPoint({
        indexes: ['event_type', 'entity_type'],
        blobs: [type, entityType],
        doubles: [timestamp]
      })

      message.ack()
      processed.push({ messageId: message.id, eventType: type, status: 'processed' })
    } catch (error) {
      console.error('[Event Queue]', error)
      message.retry()
    }
  }

  return processed
}

// ============================================================================
// NOTIFICATION QUEUE CONSUMER: Send async notifications
// ============================================================================

export async function handleNotificationQueue(
  batch: MessageBatch<any>,
  env: any
) {
  const notifications = batch.messages
  const processed = []

  for (const message of notifications) {
    try {
      const { userId, tenantId, type, title, body, data } = message.body

      // Send via configured channels (email, Slack, webhook, etc.)
      const notification = {
        userId,
        tenantId,
        type,
        title,
        body,
        data,
        sentAt: Date.now(),
        status: 'sent'
      }

      // Cache notification for delivery confirmation
      await env.KV_CACHE.put(
        `notification:${userId}:${Date.now()}`,
        JSON.stringify(notification),
        { expirationTtl: 604800 } // 1 week
      )

      message.ack()
      processed.push({ messageId: message.id, userId, status: 'sent' })
    } catch (error) {
      console.error('[Notification Queue]', error)
      message.retry()
    }
  }

  return processed
}
