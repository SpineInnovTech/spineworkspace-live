'use client'

/**
 * Generic Capability Shell UI
 * 
 * A universal component that adapts to any capability.
 * Handles execution, loading, errors, and results display.
 */

import React, { useState } from 'react'
import type { CapabilityDefinition, CapabilityInput, CapabilityOutput, CapabilityContext } from '@integratewise/capability-fabric'
import { useExecuteCapability } from '@integratewise/capability-fabric'

interface CapabilityShellProps {
  capability: CapabilityDefinition
  context: CapabilityContext
  onExecute?: (result: CapabilityOutput) => void
  autoExecute?: boolean
}

export function CapabilityShell({
  capability,
  context,
  onExecute,
  autoExecute = false,
}: CapabilityShellProps) {
  const { run, isLoading, error: executionError } = useExecuteCapability(capability.id)
  const [result, setResult] = useState<CapabilityOutput | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [params, setParams] = useState<Record<string, any>>({})

  React.useEffect(() => {
    if (autoExecute) {
      handleExecute()
    }
  }, [autoExecute])

  const handleExecute = async () => {
    const input: CapabilityInput = {
      context,
      params,
    }

    const result = await run(input)
    setResult(result)
    setShowResult(true)
    onExecute?.(result)
  }

  const handleParamChange = (key: string, value: any) => {
    setParams((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-background rounded-lg border border-border shadow-lg">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold">{capability.name}</h2>
          <span className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full font-medium">
            {capability.category}
          </span>
        </div>
        <p className="text-muted-foreground">{capability.description}</p>
      </div>

      {/* Metadata */}
      <div className="mb-6 p-4 bg-muted/50 rounded-lg">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold text-foreground">ID:</span>
            <p className="text-muted-foreground font-mono">{capability.id}</p>
          </div>
          <div>
            <span className="font-semibold text-foreground">Version:</span>
            <p className="text-muted-foreground">{capability.version}</p>
          </div>
        </div>
      </div>

      {/* Parameters */}
      {capability.handlers[0]?.requiredFields && capability.handlers[0].requiredFields.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-3">Parameters</h3>
          <div className="space-y-3">
            {capability.handlers[0].requiredFields.map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium mb-1">{field}</label>
                <input
                  type="text"
                  placeholder={`Enter ${field}`}
                  value={params[field] || ''}
                  onChange={(e) => handleParamChange(field, e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Context Display */}
      <div className="mb-6 p-4 bg-muted/50 rounded-lg">
        <h3 className="font-semibold mb-2 text-sm">Execution Context</h3>
        <div className="text-xs font-mono text-muted-foreground space-y-1">
          <p>User: {context.userId}</p>
          <p>Workspace: {context.workspaceId}</p>
          {context.organizationId && <p>Organization: {context.organizationId}</p>}
        </div>
      </div>

      {/* Execute Button */}
      <button
        onClick={handleExecute}
        disabled={isLoading}
        className="w-full px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⟳</span>
            Executing...
          </span>
        ) : (
          'Execute Capability'
        )}
      </button>

      {/* Execution Error */}
      {executionError && (
        <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p className="text-destructive font-medium text-sm">{executionError}</p>
        </div>
      )}

      {/* Results */}
      {showResult && result && (
        <div className="mt-6 border-t border-border pt-6">
          <h3 className="font-semibold mb-3">Results</h3>

          {/* Status */}
          <div className="mb-4 p-3 rounded-lg bg-muted/50">
            <span className="text-sm font-medium">
              Status:{' '}
              <span className={result.success ? 'text-green-600' : 'text-red-600'}>
                {result.success ? 'Success' : 'Failed'}
              </span>
            </span>
          </div>

          {/* Error Message */}
          {result.error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive font-mono">{result.error}</p>
            </div>
          )}

          {/* Data */}
          {result.data && (
            <div className="mb-4 p-4 bg-muted/30 rounded-lg">
              <p className="text-sm font-semibold mb-2">Data:</p>
              <pre className="text-xs overflow-auto max-h-48 text-muted-foreground font-mono bg-background p-2 rounded">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </div>
          )}

          {/* Metrics */}
          {result.metrics && (
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm font-semibold mb-2">Metrics:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Execution Time:</span>
                  <p className="font-mono">{result.metrics.executionTime}ms</p>
                </div>
                {result.metrics.confidence && (
                  <div>
                    <span className="text-muted-foreground">Confidence:</span>
                    <p className="font-mono">{(result.metrics.confidence * 100).toFixed(0)}%</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
