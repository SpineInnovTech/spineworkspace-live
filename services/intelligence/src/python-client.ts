/**
 * Python Intelligence Client
 * Circuit breaker pattern for calling Python AI service
 */

export interface PythonAnalyzeRequest {
  signal_id: string;
  tenant_id: string;
  entity_type: string;
  entity_id: string;
  hydration_bucket: string;
  entity_data: Record<string, unknown>;
  context?: {
    signals?: unknown[];
    activities?: unknown[];
  };
}

export interface PythonAnalyzeResponse {
  signal_id: string;
  analysis: {
    category: 'churn_risk' | 'expansion_opportunity' | 'health_decline' | 'engagement_spike' | 'other';
    confidence: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
    reasoning: string;
    key_indicators: Array<{
      name: string;
      value: number;
      trend: 'up' | 'down' | 'stable';
    }>;
  };
  recommended_action?: {
    type: string;
    description: string;
    priority: number;
    estimated_impact: string;
  };
  requires_approval: boolean;
  auto_execute: boolean;
}

interface CircuitBreakerState {
  failures: number;
  lastFailureTime: number;
  state: 'closed' | 'open' | 'half-open';
}

// In-memory circuit breaker state (per-isolate)
const circuitBreakers: Map<string, CircuitBreakerState> = new Map();

export class PythonIntelligenceClient {
  private config: {
    baseUrl: string;
    timeoutMs: number;
    retries: number;
    retryDelayMs: number;
    circuitBreakerThreshold: number;
    circuitBreakerTimeoutMs: number;
  };

  constructor(env: { PYTHON_INTELLIGENCE_URL?: string }) {
    this.config = {
      baseUrl: env.PYTHON_INTELLIGENCE_URL || 'https://python-intelligence.integratewise.ai',
      timeoutMs: 30000,
      retries: 2,
      retryDelayMs: 1000,
      circuitBreakerThreshold: 5,
      circuitBreakerTimeoutMs: 60000,
    };
  }

  async analyze(request: PythonAnalyzeRequest): Promise<PythonAnalyzeResponse | null> {
    const circuitKey = 'python-intelligence';
    
    // Check circuit breaker
    if (!this.canExecute(circuitKey)) {
      console.warn('[PythonClient] Circuit breaker is OPEN, using fallback');
      return this.createFallbackResponse(request);
    }

    const url = `${this.config.baseUrl}/analyze`;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.config.retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-ID': request.signal_id,
          },
          body: JSON.stringify(request),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Python service error: ${response.status} - ${errorText}`);
        }

        const result = await response.json() as PythonAnalyzeResponse;
        
        // Record success
        this.recordSuccess(circuitKey);
        
        // Log success
        this.logCall(request.signal_id, request.tenant_id, 'success', Date.now() - (Date.now() - this.config.timeoutMs));
        
        return result;

      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on 4xx errors
        if (error instanceof Error && error.message.includes('4')) {
          break;
        }

        if (attempt < this.config.retries) {
          await this.sleep(this.config.retryDelayMs * Math.pow(2, attempt));
        }
      }
    }

    // All retries failed
    this.recordFailure(circuitKey);
    this.logCall(request.signal_id, request.tenant_id, 'failed', 0, lastError?.message);
    
    return this.createFallbackResponse(request);
  }

  private canExecute(key: string): boolean {
    const cb = circuitBreakers.get(key);
    if (!cb) return true;
    
    if (cb.state === 'open') {
      if (Date.now() - cb.lastFailureTime > this.config.circuitBreakerTimeoutMs) {
        cb.state = 'half-open';
        return true;
      }
      return false;
    }
    
    return true;
  }

  private recordSuccess(key: string): void {
    const cb = circuitBreakers.get(key);
    if (cb) {
      cb.failures = 0;
      cb.state = 'closed';
    }
  }

  private recordFailure(key: string): void {
    let cb = circuitBreakers.get(key);
    if (!cb) {
      cb = { failures: 0, lastFailureTime: 0, state: 'closed' };
      circuitBreakers.set(key, cb);
    }
    
    cb.failures++;
    cb.lastFailureTime = Date.now();
    
    if (cb.failures >= this.config.circuitBreakerThreshold) {
      cb.state = 'open';
      console.error(`[PythonClient] Circuit breaker OPENED for ${key}`);
    }
  }

  private createFallbackResponse(request: PythonAnalyzeRequest): PythonAnalyzeResponse {
    return {
      signal_id: request.signal_id,
      analysis: {
        category: 'other',
        confidence: 0,
        severity: 'low',
        reasoning: 'AI analysis unavailable - service error or circuit breaker open',
        key_indicators: [],
      },
      requires_approval: false,
      auto_execute: false,
    };
  }

  private async logCall(
    signalId: string,
    tenantId: string,
    status: 'success' | 'failed',
    latencyMs: number,
    error?: string
  ): Promise<void> {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      service: 'python-client',
      event: 'analysis_call',
      signal_id: signalId,
      tenant_id: tenantId,
      status,
      latency_ms: latencyMs,
      error,
    }));
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Factory function for easy instantiation
export function createPythonClient(env: { PYTHON_INTELLIGENCE_URL?: string }): PythonIntelligenceClient {
  return new PythonIntelligenceClient(env);
}
