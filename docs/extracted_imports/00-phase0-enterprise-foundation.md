# Phase 0: IntegrateWise Enterprise Integration Foundation

## Context

IntegrateWise is an **Enterprise Integration** platform. The architecture must reflect MuleSoft best practices even though we're building in Next.js/TypeScript. This foundation must be established BEFORE building features.

**Founder**: Nirmal Prince J - 12+ years MuleSoft Integration Architect
**Company**: IntegrateWise LLP, Bengaluru

---

## Brand Identity

```css
:root {
  --iw-primary: #4267B2;      /* Logo blue */
  --iw-dark: #2D3748;         /* Headlines */
  --iw-accent: #E53E3E;       /* Red accent */
  --iw-muted: #718096;        /* Subtitles */
  --iw-bg: #F5F6F8;           /* Background */
  --iw-surface: #FFFFFF;      /* Cards */
}
```

---

## Repository Structure

```
integratewise-ai-workspace/
└── apps/
    └── integrationwise-os/
        └── lib/
            └── integratewise/
                ├── core/                    # 🆕 FOUNDATION
                │   ├── logging/
                │   ├── errors/
                │   ├── correlation/
                │   ├── resilience/
                │   └── validation/
                │
                ├── canonical/               # 🆕 DATA MODELS
                │   ├── models/
                │   └── transformers/
                │
                ├── api-layers/              # 🆕 API-LED
                │   ├── experience/
                │   ├── process/
                │   └── system/
                │
                └── ... (existing services)
```

---

# PART 1: LOGGING FRAMEWORK

## File: `lib/integratewise/core/logging/log-levels.ts`

```typescript
/**
 * IntegrateWise Log Levels
 * Following MuleSoft/Enterprise logging standards
 */

export const LOG_LEVELS = {
  TRACE: 0,   // Granular debugging - function entry/exit, variable values
  DEBUG: 1,   // Development details - payloads, mappings
  INFO: 2,    // Business events - user actions, completed operations
  WARN: 3,    // Recoverable issues - retries, degraded mode
  ERROR: 4,   // Failures needing attention - API errors, validation failures
  FATAL: 5,   // System cannot continue - DB down, critical config missing
} as const;

export type LogLevel = keyof typeof LOG_LEVELS;

// Default level based on environment
export function getDefaultLogLevel(): LogLevel {
  const env = process.env.NODE_ENV;
  const configuredLevel = process.env.LOG_LEVEL as LogLevel;
  
  if (configuredLevel && LOG_LEVELS[configuredLevel] !== undefined) {
    return configuredLevel;
  }
  
  switch (env) {
    case 'production': return 'INFO';
    case 'test': return 'WARN';
    default: return 'DEBUG';
  }
}
```

---

## File: `lib/integratewise/core/logging/log-types.ts`

```typescript
/**
 * IntegrateWise Log Entry Types
 */

import { LogLevel } from './log-levels';

export type ApiLayer = 'experience' | 'process' | 'system' | 'core';

export interface LogContext {
  // Identity - WHO
  correlationId: string;
  traceId?: string;
  spanId?: string;
  
  // User context
  userId?: string;
  orgId?: string;
  sessionId?: string;
  
  // Request context
  requestId?: string;
  ip?: string;
  userAgent?: string;
  
  // Classification - WHERE
  layer: ApiLayer;
  service: string;
  component: string;
  method?: string;
  path?: string;
}

export interface LogEntry {
  // Timing
  timestamp: string;
  duration?: number;
  
  // Classification
  level: LogLevel;
  context: LogContext;
  
  // Event
  event: string;
  message: string;
  
  // Data
  input?: Record<string, any>;
  output?: Record<string, any>;
  
  // Error details
  error?: {
    code: string;
    message: string;
    stack?: string;
    retryable: boolean;
    cause?: string;
  };
  
  // Performance metrics
  metrics?: {
    dbQueryTime?: number;
    externalApiTime?: number;
    transformTime?: number;
    queueTime?: number;
    totalTime?: number;
  };
  
  // Custom data
  metadata?: Record<string, any>;
}

export interface LoggerConfig {
  minLevel: LogLevel;
  service: string;
  enableConsole: boolean;
  enableStructured: boolean;
  maskSensitiveData: boolean;
  sensitiveFields: string[];
}
```

---

## File: `lib/integratewise/core/logging/sensitive-data-masker.ts`

```typescript
/**
 * Sensitive Data Masking for Logs
 * Never log passwords, tokens, PII in plain text
 */

const DEFAULT_SENSITIVE_FIELDS = [
  'password',
  'token',
  'accessToken',
  'access_token',
  'refreshToken',
  'refresh_token',
  'apiKey',
  'api_key',
  'secret',
  'authorization',
  'cookie',
  'ssn',
  'creditCard',
  'credit_card',
  'cardNumber',
  'card_number',
  'cvv',
  'pin',
  'bankAccount',
  'bank_account',
];

const EMAIL_REGEX = /([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
const PHONE_REGEX = /(\+?[1-9]\d{1,14})/g;

export class SensitiveDataMasker {
  private sensitiveFields: Set<string>;
  
  constructor(additionalFields: string[] = []) {
    this.sensitiveFields = new Set([
      ...DEFAULT_SENSITIVE_FIELDS,
      ...additionalFields.map(f => f.toLowerCase()),
    ]);
  }
  
  /**
   * Mask sensitive data in an object
   */
  mask(data: any, depth: number = 0): any {
    if (depth > 10) return '[MAX_DEPTH_EXCEEDED]';
    if (data === null || data === undefined) return data;
    
    if (typeof data === 'string') {
      return this.maskString(data);
    }
    
    if (Array.isArray(data)) {
      return data.map(item => this.mask(item, depth + 1));
    }
    
    if (typeof data === 'object') {
      const masked: Record<string, any> = {};
      
      for (const [key, value] of Object.entries(data)) {
        if (this.isSensitiveField(key)) {
          masked[key] = this.maskValue(value);
        } else {
          masked[key] = this.mask(value, depth + 1);
        }
      }
      
      return masked;
    }
    
    return data;
  }
  
  private isSensitiveField(fieldName: string): boolean {
    const lowerField = fieldName.toLowerCase();
    return this.sensitiveFields.has(lowerField) ||
           lowerField.includes('password') ||
           lowerField.includes('secret') ||
           lowerField.includes('token') ||
           lowerField.includes('key');
  }
  
  private maskValue(value: any): string {
    if (typeof value === 'string') {
      if (value.length <= 4) return '****';
      return value.substring(0, 2) + '****' + value.substring(value.length - 2);
    }
    return '****';
  }
  
  private maskString(str: string): string {
    // Mask emails: john.doe@example.com → j***@e***.com
    let masked = str.replace(EMAIL_REGEX, (match, local, domain) => {
      const maskedLocal = local[0] + '***';
      const domainParts = domain.split('.');
      const maskedDomain = domainParts[0][0] + '***.' + domainParts.slice(1).join('.');
      return `${maskedLocal}@${maskedDomain}`;
    });
    
    // Mask phone numbers: +1234567890 → +1***7890
    masked = masked.replace(PHONE_REGEX, (match) => {
      if (match.length <= 4) return '****';
      return match.substring(0, 2) + '****' + match.substring(match.length - 4);
    });
    
    return masked;
  }
}

export const sensitiveDataMasker = new SensitiveDataMasker();
```

---

## File: `lib/integratewise/core/logging/logger.ts`

```typescript
/**
 * IntegrateWise Logger
 * Enterprise-grade structured logging
 */

import { LOG_LEVELS, LogLevel, getDefaultLogLevel } from './log-levels';
import { LogContext, LogEntry, LoggerConfig, ApiLayer } from './log-types';
import { sensitiveDataMasker, SensitiveDataMasker } from './sensitive-data-masker';

export class Logger {
  private config: LoggerConfig;
  private context: Partial<LogContext>;
  private masker: SensitiveDataMasker;
  private startTime?: number;
  
  constructor(
    context: Partial<LogContext>,
    config?: Partial<LoggerConfig>
  ) {
    this.context = context;
    this.config = {
      minLevel: config?.minLevel || getDefaultLogLevel(),
      service: config?.service || 'integratewise-os',
      enableConsole: config?.enableConsole ?? true,
      enableStructured: config?.enableStructured ?? true,
      maskSensitiveData: config?.maskSensitiveData ?? true,
      sensitiveFields: config?.sensitiveFields || [],
    };
    this.masker = new SensitiveDataMasker(this.config.sensitiveFields);
  }
  
  /**
   * Create a child logger with additional context
   */
  child(additionalContext: Partial<LogContext>): Logger {
    return new Logger(
      { ...this.context, ...additionalContext },
      this.config
    );
  }
  
  /**
   * Start a timed operation
   */
  startTimer(): void {
    this.startTime = performance.now();
  }
  
  /**
   * Get elapsed time since startTimer()
   */
  getElapsed(): number {
    if (!this.startTime) return 0;
    return Math.round(performance.now() - this.startTime);
  }
  
  // ===================
  // LOG LEVEL METHODS
  // ===================
  
  trace(event: string, message: string, data?: Partial<LogEntry>): void {
    this.log('TRACE', event, message, data);
  }
  
  debug(event: string, message: string, data?: Partial<LogEntry>): void {
    this.log('DEBUG', event, message, data);
  }
  
  info(event: string, message: string, data?: Partial<LogEntry>): void {
    this.log('INFO', event, message, data);
  }
  
  warn(event: string, message: string, data?: Partial<LogEntry>): void {
    this.log('WARN', event, message, data);
  }
  
  error(event: string, message: string, error?: Error | unknown, data?: Partial<LogEntry>): void {
    const errorDetails = this.formatError(error);
    this.log('ERROR', event, message, { ...data, error: errorDetails });
  }
  
  fatal(event: string, message: string, error?: Error | unknown, data?: Partial<LogEntry>): void {
    const errorDetails = this.formatError(error);
    this.log('FATAL', event, message, { ...data, error: errorDetails });
  }
  
  // ===================
  // SPECIALIZED LOGGERS
  // ===================
  
  /**
   * Log API request entry
   */
  requestStart(method: string, path: string, input?: any): void {
    this.startTimer();
    this.info('REQUEST_START', `${method} ${path}`, {
      input: input ? this.maskIfEnabled(input) : undefined,
      context: { ...this.context, method, path } as LogContext,
    });
  }
  
  /**
   * Log API request completion
   */
  requestEnd(method: string, path: string, statusCode: number, output?: any): void {
    const duration = this.getElapsed();
    const level: LogLevel = statusCode >= 500 ? 'ERROR' : statusCode >= 400 ? 'WARN' : 'INFO';
    
    this.log(level, 'REQUEST_END', `${method} ${path} → ${statusCode}`, {
      output: output ? this.maskIfEnabled(output) : undefined,
      duration,
      metadata: { statusCode },
    });
  }
  
  /**
   * Log external API call
   */
  externalCall(
    system: string,
    operation: string,
    params: { input?: any; output?: any; duration?: number; success: boolean; error?: any }
  ): void {
    const level: LogLevel = params.success ? 'DEBUG' : 'ERROR';
    const event = params.success ? 'EXTERNAL_CALL_SUCCESS' : 'EXTERNAL_CALL_FAILED';
    
    this.log(level, event, `${system}.${operation}`, {
      input: params.input ? this.maskIfEnabled(params.input) : undefined,
      output: params.output ? this.maskIfEnabled(params.output) : undefined,
      duration: params.duration,
      error: params.error ? this.formatError(params.error) : undefined,
      metadata: { system, operation },
    });
  }
  
  /**
   * Log database operation
   */
  dbOperation(
    operation: string,
    table: string,
    params: { duration?: number; rowCount?: number; success: boolean; error?: any }
  ): void {
    const level: LogLevel = params.success ? 'DEBUG' : 'ERROR';
    const event = params.success ? 'DB_OPERATION_SUCCESS' : 'DB_OPERATION_FAILED';
    
    this.log(level, event, `${operation} on ${table}`, {
      duration: params.duration,
      error: params.error ? this.formatError(params.error) : undefined,
      metadata: { operation, table, rowCount: params.rowCount },
    });
  }
  
  /**
   * Log business event (audit trail)
   */
  audit(
    action: string,
    resource: string,
    params: { resourceId?: string; before?: any; after?: any; actor?: string }
  ): void {
    this.info('AUDIT', `${action} ${resource}`, {
      metadata: {
        action,
        resource,
        resourceId: params.resourceId,
        before: params.before ? this.maskIfEnabled(params.before) : undefined,
        after: params.after ? this.maskIfEnabled(params.after) : undefined,
        actor: params.actor || this.context.userId,
      },
    });
  }
  
  /**
   * Log performance metrics
   */
  metrics(event: string, metrics: LogEntry['metrics']): void {
    this.debug('METRICS', event, { metrics });
  }
  
  // ===================
  // INTERNAL METHODS
  // ===================
  
  private log(level: LogLevel, event: string, message: string, data?: Partial<LogEntry>): void {
    // Check if this level should be logged
    if (LOG_LEVELS[level] < LOG_LEVELS[this.config.minLevel]) {
      return;
    }
    
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      context: {
        correlationId: this.context.correlationId || 'no-correlation-id',
        layer: this.context.layer || 'core',
        service: this.config.service,
        component: this.context.component || 'unknown',
        ...this.context,
      } as LogContext,
      event,
      message,
      duration: data?.duration ?? this.getElapsed() || undefined,
      input: data?.input,
      output: data?.output,
      error: data?.error,
      metrics: data?.metrics,
      metadata: data?.metadata,
    };
    
    this.output(entry);
  }
  
  private output(entry: LogEntry): void {
    if (!this.config.enableConsole) return;
    
    if (this.config.enableStructured) {
      // JSON structured logging (for log aggregators)
      console.log(JSON.stringify(entry));
    } else {
      // Human-readable logging (for development)
      const { level, context, event, message, duration, error } = entry;
      const prefix = `[${entry.timestamp}] [${level}] [${context.correlationId?.substring(0, 8)}] [${context.component}]`;
      const durationStr = duration ? ` (${duration}ms)` : '';
      
      if (error) {
        console.error(`${prefix} ${event}: ${message}${durationStr}`, error);
      } else {
        console.log(`${prefix} ${event}: ${message}${durationStr}`);
      }
    }
  }
  
  private formatError(error: unknown): LogEntry['error'] | undefined {
    if (!error) return undefined;
    
    if (error instanceof Error) {
      return {
        code: (error as any).code || 'UNKNOWN',
        message: error.message,
        stack: process.env.NODE_ENV !== 'production' ? error.stack : undefined,
        retryable: (error as any).retryable ?? false,
        cause: error.cause ? String(error.cause) : undefined,
      };
    }
    
    return {
      code: 'UNKNOWN',
      message: String(error),
      retryable: false,
    };
  }
  
  private maskIfEnabled(data: any): any {
    if (!this.config.maskSensitiveData) return data;
    return this.masker.mask(data);
  }
}

// ===================
// FACTORY FUNCTIONS
// ===================

/**
 * Create a logger for an API route
 */
export function createRouteLogger(
  layer: ApiLayer,
  component: string,
  correlationId: string
): Logger {
  return new Logger({
    correlationId,
    layer,
    component,
  });
}

/**
 * Create a logger for a service
 */
export function createServiceLogger(
  component: string,
  correlationId?: string
): Logger {
  return new Logger({
    correlationId: correlationId || 'service-init',
    layer: 'core',
    component,
  });
}
```

---

## File: `lib/integratewise/core/logging/index.ts`

```typescript
export * from './log-levels';
export * from './log-types';
export * from './logger';
export * from './sensitive-data-masker';
```

---

# PART 2: CORRELATION ID & TRACING

## File: `lib/integratewise/core/correlation/correlation-service.ts`

```typescript
/**
 * Correlation ID Service
 * Track requests across all layers and external calls
 */

import { headers } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

export const CORRELATION_HEADER = 'x-correlation-id';
export const TRACE_HEADER = 'x-trace-id';
export const SPAN_HEADER = 'x-span-id';
export const REQUEST_ID_HEADER = 'x-request-id';

export interface TraceContext {
  correlationId: string;
  traceId: string;
  spanId: string;
  requestId: string;
  parentSpanId?: string;
}

/**
 * Get or create correlation ID from request headers
 */
export function getCorrelationId(): string {
  try {
    const headersList = headers();
    return headersList.get(CORRELATION_HEADER) || uuidv4();
  } catch {
    // Called outside of request context
    return uuidv4();
  }
}

/**
 * Create full trace context for a request
 */
export function createTraceContext(parentContext?: Partial<TraceContext>): TraceContext {
  const correlationId = parentContext?.correlationId || getCorrelationId();
  
  return {
    correlationId,
    traceId: parentContext?.traceId || uuidv4(),
    spanId: uuidv4(),
    requestId: uuidv4(),
    parentSpanId: parentContext?.spanId,
  };
}

/**
 * Create headers to propagate trace context to external calls
 */
export function createTraceHeaders(context: TraceContext): Record<string, string> {
  return {
    [CORRELATION_HEADER]: context.correlationId,
    [TRACE_HEADER]: context.traceId,
    [SPAN_HEADER]: context.spanId,
    [REQUEST_ID_HEADER]: context.requestId,
  };
}

/**
 * Extract trace context from incoming headers
 */
export function extractTraceContext(): TraceContext {
  try {
    const headersList = headers();
    
    return {
      correlationId: headersList.get(CORRELATION_HEADER) || uuidv4(),
      traceId: headersList.get(TRACE_HEADER) || uuidv4(),
      spanId: uuidv4(), // Always new span for this service
      requestId: headersList.get(REQUEST_ID_HEADER) || uuidv4(),
      parentSpanId: headersList.get(SPAN_HEADER) || undefined,
    };
  } catch {
    return createTraceContext();
  }
}
```

---

## File: `lib/integratewise/core/correlation/index.ts`

```typescript
export * from './correlation-service';
```

---

# PART 3: ERROR HANDLING FRAMEWORK

## File: `lib/integratewise/core/errors/error-codes.ts`

```typescript
/**
 * IntegrateWise Error Codes
 * Standardized error classification
 */

export interface ErrorDefinition {
  code: string;
  message: string;
  httpStatus: number;
  retryable: boolean;
  category: 'validation' | 'authentication' | 'authorization' | 'integration' | 'system' | 'business';
}

export const ERROR_CODES: Record<string, ErrorDefinition> = {
  // ===================
  // VALIDATION ERRORS (VAL_xxx) - 400
  // ===================
  VAL_001: {
    code: 'VAL_001',
    message: 'Invalid request body',
    httpStatus: 400,
    retryable: false,
    category: 'validation',
  },
  VAL_002: {
    code: 'VAL_002',
    message: 'Missing required field',
    httpStatus: 400,
    retryable: false,
    category: 'validation',
  },
  VAL_003: {
    code: 'VAL_003',
    message: 'Invalid field format',
    httpStatus: 400,
    retryable: false,
    category: 'validation',
  },
  VAL_004: {
    code: 'VAL_004',
    message: 'Value out of range',
    httpStatus: 400,
    retryable: false,
    category: 'validation',
  },
  
  // ===================
  // AUTHENTICATION ERRORS (AUTH_xxx) - 401
  // ===================
  AUTH_001: {
    code: 'AUTH_001',
    message: 'Authentication required',
    httpStatus: 401,
    retryable: false,
    category: 'authentication',
  },
  AUTH_002: {
    code: 'AUTH_002',
    message: 'Invalid credentials',
    httpStatus: 401,
    retryable: false,
    category: 'authentication',
  },
  AUTH_003: {
    code: 'AUTH_003',
    message: 'Token expired',
    httpStatus: 401,
    retryable: true,
    category: 'authentication',
  },
  AUTH_004: {
    code: 'AUTH_004',
    message: 'Invalid token',
    httpStatus: 401,
    retryable: false,
    category: 'authentication',
  },
  
  // ===================
  // AUTHORIZATION ERRORS (AUTHZ_xxx) - 403
  // ===================
  AUTHZ_001: {
    code: 'AUTHZ_001',
    message: 'Access denied',
    httpStatus: 403,
    retryable: false,
    category: 'authorization',
  },
  AUTHZ_002: {
    code: 'AUTHZ_002',
    message: 'Insufficient permissions',
    httpStatus: 403,
    retryable: false,
    category: 'authorization',
  },
  AUTHZ_003: {
    code: 'AUTHZ_003',
    message: 'Resource not in tenant scope',
    httpStatus: 403,
    retryable: false,
    category: 'authorization',
  },
  
  // ===================
  // INTEGRATION ERRORS (INT_xxx) - 502, 503, 504
  // ===================
  INT_001: {
    code: 'INT_001',
    message: 'External service unavailable',
    httpStatus: 503,
    retryable: true,
    category: 'integration',
  },
  INT_002: {
    code: 'INT_002',
    message: 'External service timeout',
    httpStatus: 504,
    retryable: true,
    category: 'integration',
  },
  INT_003: {
    code: 'INT_003',
    message: 'External service error',
    httpStatus: 502,
    retryable: true,
    category: 'integration',
  },
  INT_004: {
    code: 'INT_004',
    message: 'Rate limit exceeded',
    httpStatus: 429,
    retryable: true,
    category: 'integration',
  },
  INT_005: {
    code: 'INT_005',
    message: 'Connector authentication failed',
    httpStatus: 401,
    retryable: false,
    category: 'integration',
  },
  INT_006: {
    code: 'INT_006',
    message: 'Invalid connector response',
    httpStatus: 502,
    retryable: true,
    category: 'integration',
  },
  
  // ===================
  // SYSTEM ERRORS (SYS_xxx) - 500
  // ===================
  SYS_001: {
    code: 'SYS_001',
    message: 'Internal server error',
    httpStatus: 500,
    retryable: false,
    category: 'system',
  },
  SYS_002: {
    code: 'SYS_002',
    message: 'Database connection failed',
    httpStatus: 500,
    retryable: true,
    category: 'system',
  },
  SYS_003: {
    code: 'SYS_003',
    message: 'Configuration error',
    httpStatus: 500,
    retryable: false,
    category: 'system',
  },
  SYS_004: {
    code: 'SYS_004',
    message: 'Service initialization failed',
    httpStatus: 500,
    retryable: false,
    category: 'system',
  },
  
  // ===================
  // BUSINESS ERRORS (BUS_xxx) - 422
  // ===================
  BUS_001: {
    code: 'BUS_001',
    message: 'Business rule violation',
    httpStatus: 422,
    retryable: false,
    category: 'business',
  },
  BUS_002: {
    code: 'BUS_002',
    message: 'Resource not found',
    httpStatus: 404,
    retryable: false,
    category: 'business',
  },
  BUS_003: {
    code: 'BUS_003',
    message: 'Resource already exists',
    httpStatus: 409,
    retryable: false,
    category: 'business',
  },
  BUS_004: {
    code: 'BUS_004',
    message: 'Operation not allowed in current state',
    httpStatus: 422,
    retryable: false,
    category: 'business',
  },
  BUS_005: {
    code: 'BUS_005',
    message: 'Quota exceeded',
    httpStatus: 422,
    retryable: false,
    category: 'business',
  },
};
```

---

## File: `lib/integratewise/core/errors/integration-error.ts`

```typescript
/**
 * IntegrateWise Custom Error Classes
 */

import { ERROR_CODES, ErrorDefinition } from './error-codes';

export class IntegrationError extends Error {
  public readonly code: string;
  public readonly httpStatus: number;
  public readonly retryable: boolean;
  public readonly category: string;
  public readonly correlationId: string;
  public readonly details?: Record<string, any>;
  public readonly source?: string;
  public readonly timestamp: string;
  
  constructor(
    errorCode: keyof typeof ERROR_CODES | ErrorDefinition,
    correlationId: string,
    options?: {
      message?: string;
      details?: Record<string, any>;
      source?: string;
      cause?: Error;
    }
  ) {
    const definition = typeof errorCode === 'string' 
      ? ERROR_CODES[errorCode] 
      : errorCode;
    
    const message = options?.message || definition.message;
    super(message);
    
    this.name = 'IntegrationError';
    this.code = definition.code;
    this.httpStatus = definition.httpStatus;
    this.retryable = definition.retryable;
    this.category = definition.category;
    this.correlationId = correlationId;
    this.details = options?.details;
    this.source = options?.source;
    this.timestamp = new Date().toISOString();
    
    if (options?.cause) {
      this.cause = options.cause;
    }
    
    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }
  
  /**
   * Convert to API response format
   */
  toResponse(): {
    success: false;
    error: {
      code: string;
      message: string;
      correlationId: string;
      retryable: boolean;
      details?: Record<string, any>;
      timestamp: string;
    };
  } {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        correlationId: this.correlationId,
        retryable: this.retryable,
        details: this.details,
        timestamp: this.timestamp,
      },
    };
  }
  
  /**
   * Convert to log format
   */
  toLogFormat(): Record<string, any> {
    return {
      code: this.code,
      message: this.message,
      httpStatus: this.httpStatus,
      retryable: this.retryable,
      category: this.category,
      correlationId: this.correlationId,
      details: this.details,
      source: this.source,
      stack: this.stack,
      cause: this.cause ? String(this.cause) : undefined,
    };
  }
}

/**
 * Validation Error - for input validation failures
 */
export class ValidationError extends IntegrationError {
  constructor(
    correlationId: string,
    options?: {
      message?: string;
      field?: string;
      value?: any;
      constraint?: string;
    }
  ) {
    super('VAL_001', correlationId, {
      message: options?.message,
      details: {
        field: options?.field,
        value: options?.value,
        constraint: options?.constraint,
      },
    });
    this.name = 'ValidationError';
  }
}

/**
 * Connector Error - for external service failures
 */
export class ConnectorError extends IntegrationError {
  constructor(
    correlationId: string,
    connector: string,
    options?: {
      errorCode?: keyof typeof ERROR_CODES;
      message?: string;
      details?: Record<string, any>;
      cause?: Error;
    }
  ) {
    super(options?.errorCode || 'INT_003', correlationId, {
      message: options?.message,
      details: options?.details,
      source: connector,
      cause: options?.cause,
    });
    this.name = 'ConnectorError';
  }
}
```

---

## File: `lib/integratewise/core/errors/error-handler.ts`

```typescript
/**
 * Global Error Handler
 * Centralized error processing for API routes
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { IntegrationError, ValidationError } from './integration-error';
import { ERROR_CODES } from './error-codes';
import { Logger } from '../logging/logger';

export interface ErrorHandlerOptions {
  logger: Logger;
  correlationId: string;
  includeStack?: boolean;
}

/**
 * Handle any error and return appropriate NextResponse
 */
export function handleError(
  error: unknown,
  options: ErrorHandlerOptions
): NextResponse {
  const { logger, correlationId, includeStack = false } = options;
  
  // Already an IntegrationError
  if (error instanceof IntegrationError) {
    logger.error(error.code, error.message, error);
    return NextResponse.json(error.toResponse(), { status: error.httpStatus });
  }
  
  // Zod validation error
  if (error instanceof ZodError) {
    const validationError = new ValidationError(correlationId, {
      message: 'Validation failed',
      field: error.errors[0]?.path.join('.'),
      constraint: error.errors[0]?.message,
    });
    validationError.details = { errors: error.errors };
    
    logger.warn('VAL_001', 'Validation failed', { error: validationError.toLogFormat() });
    return NextResponse.json(validationError.toResponse(), { status: 400 });
  }
  
  // Standard Error
  if (error instanceof Error) {
    const integrationError = new IntegrationError('SYS_001', correlationId, {
      message: process.env.NODE_ENV === 'production' 
        ? 'An unexpected error occurred' 
        : error.message,
      cause: error,
    });
    
    logger.error('SYS_001', error.message, error);
    
    const response = integrationError.toResponse();
    if (includeStack && process.env.NODE_ENV !== 'production') {
      response.error.details = { stack: error.stack };
    }
    
    return NextResponse.json(response, { status: 500 });
  }
  
  // Unknown error type
  const unknownError = new IntegrationError('SYS_001', correlationId, {
    message: 'An unexpected error occurred',
  });
  
  logger.error('SYS_001', 'Unknown error type', { error: String(error) });
  return NextResponse.json(unknownError.toResponse(), { status: 500 });
}
```

---

## File: `lib/integratewise/core/errors/index.ts`

```typescript
export * from './error-codes';
export * from './integration-error';
export * from './error-handler';
```

---

# PART 4: RESILIENCE (CIRCUIT BREAKER + RETRY)

## File: `lib/integratewise/core/resilience/circuit-breaker.ts`

```typescript
/**
 * Circuit Breaker Pattern
 * Prevent cascading failures from external service outages
 */

import { Logger } from '../logging/logger';

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerConfig {
  name: string;
  failureThreshold: number;      // Number of failures before opening
  successThreshold: number;      // Number of successes to close from half-open
  timeout: number;               // Time in ms before trying half-open
  monitorInterval?: number;      // Health check interval
}

export interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailure?: Date;
  lastSuccess?: Date;
  totalCalls: number;
  totalFailures: number;
}

export class CircuitBreaker {
  private state: CircuitState = 'CLOSED';
  private failures = 0;
  private successes = 0;
  private lastFailure?: Date;
  private lastSuccess?: Date;
  private totalCalls = 0;
  private totalFailures = 0;
  private logger: Logger;
  
  constructor(
    private config: CircuitBreakerConfig,
    logger?: Logger
  ) {
    this.logger = logger || new Logger({
      component: `circuit-breaker-${config.name}`,
      layer: 'core',
      correlationId: 'system',
    });
  }
  
  /**
   * Execute a function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    this.totalCalls++;
    
    // Check if circuit is open
    if (this.state === 'OPEN') {
      if (this.shouldAttemptReset()) {
        this.transitionTo('HALF_OPEN');
      } else {
        this.logger.warn('CIRCUIT_OPEN', `Circuit ${this.config.name} is OPEN, rejecting call`);
        throw new Error(`Circuit breaker ${this.config.name} is OPEN`);
      }
    }
    
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  /**
   * Get current circuit breaker stats
   */
  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      lastFailure: this.lastFailure,
      lastSuccess: this.lastSuccess,
      totalCalls: this.totalCalls,
      totalFailures: this.totalFailures,
    };
  }
  
  /**
   * Manually reset the circuit breaker
   */
  reset(): void {
    this.transitionTo('CLOSED');
    this.failures = 0;
    this.successes = 0;
    this.logger.info('CIRCUIT_RESET', `Circuit ${this.config.name} manually reset`);
  }
  
  private onSuccess(): void {
    this.lastSuccess = new Date();
    this.successes++;
    
    if (this.state === 'HALF_OPEN') {
      if (this.successes >= this.config.successThreshold) {
        this.transitionTo('CLOSED');
        this.failures = 0;
        this.successes = 0;
      }
    } else {
      this.failures = 0; // Reset failure count on success
    }
  }
  
  private onFailure(): void {
    this.lastFailure = new Date();
    this.failures++;
    this.totalFailures++;
    
    if (this.state === 'HALF_OPEN') {
      this.transitionTo('OPEN');
      this.successes = 0;
    } else if (this.failures >= this.config.failureThreshold) {
      this.transitionTo('OPEN');
    }
  }
  
  private shouldAttemptReset(): boolean {
    if (!this.lastFailure) return true;
    return Date.now() - this.lastFailure.getTime() >= this.config.timeout;
  }
  
  private transitionTo(newState: CircuitState): void {
    const oldState = this.state;
    this.state = newState;
    
    this.logger.info('CIRCUIT_STATE_CHANGE', `Circuit ${this.config.name}: ${oldState} → ${newState}`, {
      metadata: {
        circuit: this.config.name,
        oldState,
        newState,
        failures: this.failures,
        successes: this.successes,
      },
    });
  }
}

// Registry of circuit breakers by name
const circuitBreakers = new Map<string, CircuitBreaker>();

/**
 * Get or create a circuit breaker by name
 */
export function getCircuitBreaker(config: CircuitBreakerConfig): CircuitBreaker {
  if (!circuitBreakers.has(config.name)) {
    circuitBreakers.set(config.name, new CircuitBreaker(config));
  }
  return circuitBreakers.get(config.name)!;
}
```

---

## File: `lib/integratewise/core/resilience/retry-policy.ts`

```typescript
/**
 * Retry Policy
 * Configurable retry logic with exponential backoff
 */

import { Logger } from '../logging/logger';

export interface RetryConfig {
  maxAttempts: number;
  initialDelay: number;      // ms
  maxDelay: number;          // ms
  backoffMultiplier: number;
  retryableErrors?: string[];
  retryableStatusCodes?: number[];
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
  retryableStatusCodes: [408, 429, 500, 502, 503, 504],
};

export interface RetryResult<T> {
  success: boolean;
  result?: T;
  error?: Error;
  attempts: number;
  totalTime: number;
}

export class RetryPolicy {
  private config: RetryConfig;
  private logger: Logger;
  
  constructor(config: Partial<RetryConfig> = {}, logger?: Logger) {
    this.config = { ...DEFAULT_RETRY_CONFIG, ...config };
    this.logger = logger || new Logger({
      component: 'retry-policy',
      layer: 'core',
      correlationId: 'system',
    });
  }
  
  /**
   * Execute a function with retry logic
   */
  async execute<T>(
    fn: () => Promise<T>,
    context?: { operation?: string; correlationId?: string }
  ): Promise<RetryResult<T>> {
    const startTime = Date.now();
    let lastError: Error | undefined;
    
    for (let attempt = 1; attempt <= this.config.maxAttempts; attempt++) {
      try {
        const result = await fn();
        
        return {
          success: true,
          result,
          attempts: attempt,
          totalTime: Date.now() - startTime,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (!this.shouldRetry(lastError, attempt)) {
          this.logger.warn('RETRY_EXHAUSTED', `All ${attempt} attempts failed`, {
            metadata: {
              operation: context?.operation,
              attempts: attempt,
              error: lastError.message,
            },
          });
          break;
        }
        
        const delay = this.calculateDelay(attempt);
        
        this.logger.debug('RETRY_ATTEMPT', `Attempt ${attempt} failed, retrying in ${delay}ms`, {
          metadata: {
            operation: context?.operation,
            attempt,
            maxAttempts: this.config.maxAttempts,
            delay,
            error: lastError.message,
          },
        });
        
        await this.sleep(delay);
      }
    }
    
    return {
      success: false,
      error: lastError,
      attempts: this.config.maxAttempts,
      totalTime: Date.now() - startTime,
    };
  }
  
  private shouldRetry(error: Error, attempt: number): boolean {
    if (attempt >= this.config.maxAttempts) return false;
    
    // Check if error is retryable
    const errorCode = (error as any).code;
    const statusCode = (error as any).httpStatus || (error as any).statusCode;
    
    if (this.config.retryableErrors?.includes(errorCode)) return true;
    if (this.config.retryableStatusCodes?.includes(statusCode)) return true;
    if ((error as any).retryable === true) return true;
    
    // Default: retry on network errors
    if (error.message.includes('ECONNREFUSED')) return true;
    if (error.message.includes('ETIMEDOUT')) return true;
    if (error.message.includes('ENOTFOUND')) return true;
    
    return false;
  }
  
  private calculateDelay(attempt: number): number {
    const delay = this.config.initialDelay * Math.pow(this.config.backoffMultiplier, attempt - 1);
    // Add jitter (±10%)
    const jitter = delay * 0.1 * (Math.random() * 2 - 1);
    return Math.min(delay + jitter, this.config.maxDelay);
  }
  
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Create a retry policy for a specific connector
 */
export function createConnectorRetryPolicy(
  connectorName: string,
  overrides?: Partial<RetryConfig>
): RetryPolicy {
  const logger = new Logger({
    component: `retry-${connectorName}`,
    layer: 'system',
    correlationId: 'system',
  });
  
  return new RetryPolicy(overrides, logger);
}
```

---

## File: `lib/integratewise/core/resilience/index.ts`

```typescript
export * from './circuit-breaker';
export * from './retry-policy';
```

---

# PART 5: API MIDDLEWARE

## File: `lib/integratewise/core/middleware/api-middleware.ts`

```typescript
/**
 * API Middleware
 * Wraps route handlers with logging, correlation, and error handling
 */

import { NextRequest, NextResponse } from 'next/server';
import { extractTraceContext, TraceContext } from '../correlation/correlation-service';
import { createRouteLogger, Logger } from '../logging/logger';
import { handleError } from '../errors/error-handler';
import { ApiLayer } from '../logging/log-types';

export interface ApiContext {
  trace: TraceContext;
  logger: Logger;
  request: NextRequest;
}

export type ApiHandler = (
  context: ApiContext
) => Promise<NextResponse>;

/**
 * Create a wrapped API route handler with full observability
 */
export function createApiHandler(
  layer: ApiLayer,
  component: string,
  handler: ApiHandler
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const trace = extractTraceContext();
    const logger = createRouteLogger(layer, component, trace.correlationId);
    
    // Log request start
    const method = request.method;
    const path = new URL(request.url).pathname;
    logger.requestStart(method, path);
    
    try {
      // Execute handler
      const response = await handler({ trace, logger, request });
      
      // Log request end
      const status = response.status;
      logger.requestEnd(method, path, status);
      
      // Add correlation headers to response
      response.headers.set('x-correlation-id', trace.correlationId);
      response.headers.set('x-trace-id', trace.traceId);
      
      return response;
    } catch (error) {
      // Log and handle error
      const errorResponse = handleError(error, {
        logger,
        correlationId: trace.correlationId,
      });
      
      logger.requestEnd(method, path, errorResponse.status);
      
      // Add correlation headers
      errorResponse.headers.set('x-correlation-id', trace.correlationId);
      
      return errorResponse;
    }
  };
}
```

---

## File: `lib/integratewise/core/middleware/rate-limiter.ts`

```typescript
/**
 * Rate Limiter
 * Token bucket algorithm for API rate limiting
 */

import { Logger } from '../logging/logger';
import { IntegrationError } from '../errors/integration-error';

interface RateLimitConfig {
  windowMs: number;        // Time window in milliseconds
  maxRequests: number;     // Max requests per window
}

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

// In-memory store (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>();

export class RateLimiter {
  private config: RateLimitConfig;
  private logger: Logger;
  
  constructor(config: RateLimitConfig, logger?: Logger) {
    this.config = config;
    this.logger = logger || new Logger({
      component: 'rate-limiter',
      layer: 'core',
      correlationId: 'system',
    });
  }
  
  /**
   * Check if request should be rate limited
   */
  check(key: string, correlationId: string): { allowed: boolean; remaining: number; resetAt: number } {
    const now = Date.now();
    const entry = rateLimitStore.get(key);
    
    // New window or window expired
    if (!entry || now - entry.windowStart >= this.config.windowMs) {
      rateLimitStore.set(key, { count: 1, windowStart: now });
      return {
        allowed: true,
        remaining: this.config.maxRequests - 1,
        resetAt: now + this.config.windowMs,
      };
    }
    
    // Within window
    if (entry.count < this.config.maxRequests) {
      entry.count++;
      return {
        allowed: true,
        remaining: this.config.maxRequests - entry.count,
        resetAt: entry.windowStart + this.config.windowMs,
      };
    }
    
    // Rate limited
    this.logger.warn('RATE_LIMITED', `Rate limit exceeded for key: ${key.substring(0, 8)}...`, {
      metadata: { key: key.substring(0, 8), limit: this.config.maxRequests },
    });
    
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.windowStart + this.config.windowMs,
    };
  }
  
  /**
   * Enforce rate limit, throwing error if exceeded
   */
  enforce(key: string, correlationId: string): void {
    const result = this.check(key, correlationId);
    
    if (!result.allowed) {
      throw new IntegrationError('INT_004', correlationId, {
        message: 'Rate limit exceeded',
        details: {
          retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000),
        },
      });
    }
  }
}

// Pre-configured rate limiters
export const apiRateLimiter = new RateLimiter({
  windowMs: 60 * 1000,    // 1 minute
  maxRequests: 100,       // 100 requests per minute
});

export const authRateLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  maxRequests: 10,           // 10 auth attempts
});
```

---

## File: `lib/integratewise/core/middleware/index.ts`

```typescript
export * from './api-middleware';
export * from './rate-limiter';
```

---

# PART 6: MAIN EXPORTS

## File: `lib/integratewise/core/index.ts`

```typescript
/**
 * IntegrateWise Core Foundation
 * Enterprise Integration Best Practices
 */

// Logging
export * from './logging';

// Correlation & Tracing
export * from './correlation';

// Error Handling
export * from './errors';

// Resilience (Circuit Breaker, Retry)
export * from './resilience';

// API Middleware
export * from './middleware';
```

---

# USAGE EXAMPLES

## Example 1: API Route with Full Observability

```typescript
// app/api/v1/tasks/route.ts
import { NextResponse } from 'next/server';
import { createApiHandler } from '@/lib/integratewise/core';
import { z } from 'zod';

const CreateTaskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
});

export const POST = createApiHandler('experience', 'tasks-api', async ({ logger, trace, request }) => {
  // Parse and validate
  const body = await request.json();
  const validated = CreateTaskSchema.parse(body);
  
  logger.info('TASK_CREATE_START', 'Creating new task', { input: validated });
  
  // Business logic...
  const task = { id: '123', ...validated };
  
  logger.audit('CREATE', 'task', { resourceId: task.id, after: task });
  
  return NextResponse.json({ success: true, data: task });
});
```

## Example 2: External API Call with Circuit Breaker

```typescript
import { getCircuitBreaker, createConnectorRetryPolicy, createServiceLogger } from '@/lib/integratewise/core';

const salesforceCircuit = getCircuitBreaker({
  name: 'salesforce',
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 30000,
});

const retryPolicy = createConnectorRetryPolicy('salesforce');

async function querySalesforce(soql: string, correlationId: string) {
  const logger = createServiceLogger('salesforce-connector', correlationId);
  
  return salesforceCircuit.execute(async () => {
    const result = await retryPolicy.execute(async () => {
      logger.debug('SF_QUERY_START', 'Executing SOQL query', { input: { soql } });
      
      const startTime = Date.now();
      const response = await fetch('https://salesforce.com/query', {
        method: 'POST',
        body: JSON.stringify({ q: soql }),
      });
      
      logger.externalCall('salesforce', 'query', {
        input: { soql },
        output: { status: response.status },
        duration: Date.now() - startTime,
        success: response.ok,
      });
      
      if (!response.ok) throw new Error(`SF Error: ${response.status}`);
      return response.json();
    });
    
    return result;
  });
}
```

---

# COMMIT MESSAGE

```
feat(core): Add Enterprise Integration Foundation

LOGGING FRAMEWORK:
- Structured JSON logging with log levels (TRACE→FATAL)
- Sensitive data masking (passwords, tokens, PII)
- Specialized loggers: request, external call, DB, audit
- Configurable per environment

CORRELATION & TRACING:
- Correlation ID propagation across layers
- Trace context (traceId, spanId, parentSpanId)
- Header propagation for external calls

ERROR HANDLING:
- Typed error codes by category (VAL, AUTH, INT, SYS, BUS)
- IntegrationError base class with toResponse()
- Global error handler for API routes
- Zod validation error mapping

RESILIENCE:
- Circuit Breaker pattern (CLOSED/OPEN/HALF_OPEN)
- Retry Policy with exponential backoff + jitter
- Connector-specific circuit breaker registry

API MIDDLEWARE:
- createApiHandler() wrapper with full observability
- Rate limiter (token bucket algorithm)
- Automatic correlation header injection

This establishes MuleSoft best practices in TypeScript/Next.js
```

---

# SUCCESS CRITERIA

- [ ] All files created in `lib/integratewise/core/`
- [ ] No TypeScript errors
- [ ] Logger outputs structured JSON in production
- [ ] Logger outputs human-readable in development
- [ ] Sensitive data masked in logs
- [ ] Circuit breaker state transitions logged
- [ ] Retry attempts logged with backoff times
- [ ] API routes return correlation headers
- [ ] Errors return consistent JSON structure

---

# ENVIRONMENT VARIABLES

```env
# Logging
LOG_LEVEL=DEBUG          # TRACE, DEBUG, INFO, WARN, ERROR, FATAL
LOG_FORMAT=structured    # structured, pretty

# Node
NODE_ENV=development     # development, production, test
```
