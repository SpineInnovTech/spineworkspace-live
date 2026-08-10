import { describe, expect, it, beforeEach } from 'vitest'
import {
  OmniRouter,
  createToolCall,
  createAgentIdentity,
  createSalesforceConnector,
  createGitHubConnector,
  createSlackConnector,
  registerBuiltinConnectors,
  BaseConnectorExecutor,
} from './index'

class MockEchoExecutor extends BaseConnectorExecutor {
  protected provider = "custom"

  async execute(ctx: any) {
    return this.successResult(
      {
        echoedTool: ctx.call.tool,
        echoedArgs: ctx.call.args,
        timestamp: new Date().toISOString(),
      },
      "custom-echo",
      Date.now()
    )
  }
}

describe('OmniRouter Engine and Registry', () => {
  let router: OmniRouter

  beforeEach(() => {
    router = new OmniRouter({ defaultMaxConcurrency: 10, defaultTimeoutMs: 5000 })
    registerBuiltinConnectors(router)
  })

  it('registers builtin connectors (Salesforce, GitHub, Slack)', () => {
    const connectors = router.listConnectors()
    expect(connectors.length).toBeGreaterThanOrEqual(3)

    const connectorIds = connectors.map((c) => c.id)
    expect(connectorIds).toContain('salesforce')
    expect(connectorIds).toContain('github')
    expect(connectorIds).toContain('slack')
  })

  it('finds connectors by provided tool name', () => {
    const sf = router.findConnectorByTool('salesforce.query')
    expect(sf).toBeDefined()
    expect(sf?.id).toBe('salesforce')

    const gh = router.findConnectorByTool('github.create_issue')
    expect(gh).toBeDefined()
    expect(gh?.id).toBe('github')

    const slack = router.findConnectorByTool('slack.post_message')
    expect(slack).toBeDefined()
    expect(slack?.id).toBe('slack')
  })

  it('allows registering and executing custom connector tools', async () => {
    router.registerConnector(
      {
        id: 'custom-echo',
        provider: 'custom',
        name: 'Custom Echo Provider',
        version: '1.0.0',
        tools: ['echo.ping', 'echo.pong'],
        healthy: true,
        maxConcurrency: 5,
        authConfig: { type: 'none' },
      },
      new MockEchoExecutor()
    )

    const caller = createAgentIdentity('triage-bot', 'user_123', {
      tenantId: 'tenant_enterprise_01',
    })

    const call = createToolCall('echo.ping', { message: 'hello omniroute' }, caller)
    const result = await router.execute(call)

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    const data = result.data as { echoedTool: string; echoedArgs: { message: string } }
    expect(data.echoedTool).toBe('echo.ping')
    expect(data.echoedArgs.message).toBe('hello omniroute')
  })

  it('handles tool execution failures cleanly when connector is missing', async () => {
    const caller = createAgentIdentity('triage-bot', 'user_123')
    const call = createToolCall('unregistered.tool', { query: 'test' }, caller)
    const result = await router.execute(call)

    expect(result.success).toBe(false)
    expect(result.error?.message).toContain('No connector provides tool')
  })

  it('maintains execution telemetry and stats', () => {
    const stats = router.getStats()
    expect(stats).toBeDefined()
    expect(stats.totalCalls).toBeGreaterThanOrEqual(0)
  })
})
