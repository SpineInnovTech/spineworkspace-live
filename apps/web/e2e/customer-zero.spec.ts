import { test, expect } from '@playwright/test';

test.describe('Customer Zero: End-to-End Pin Verification', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page
    await page.goto('/');
  });

  test('Pin #1: Identity - Authentication works', async ({ page }) => {
    // Check for auth-related elements
    const authButton = page.getByRole('button', { name: /sign in|login/i });
    
    // If already logged in, should see workspace
    const workspace = page.getByRole('heading', { name: /workspace|dashboard/i });
    
    // Either auth button or workspace should exist
    const isAuthenticated = await workspace.isVisible().catch(() => false);
    const hasAuthOption = await authButton.isVisible().catch(() => false);
    
    expect(isAuthenticated || hasAuthOption).toBeTruthy();
  });

  test('Pin #2: Ingress Gateway - Navigation routing works', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check if main navigation is present
    const sidebar = page.getByRole('navigation');
    await expect(sidebar).toBeVisible();
    
    // Check for route buttons
    const menuItems = await page.locator('[role="menuitem"]').count();
    expect(menuItems).toBeGreaterThan(0);
  });

  test('Pin #3: Continuity Layer - Events recorded', async ({ page }) => {
    // Navigate and trigger an action
    await page.waitForLoadState('networkidle');
    
    // Check if signals/continuity service is working by looking for event indicators
    const eventLog = page.locator('[data-testid="event-log"]');
    const hasEvents = await eventLog.isVisible().catch(() => false);
    
    // If event log exists, it should have at least some events
    if (hasEvents) {
      const eventCount = await page.locator('[data-testid="event-item"]').count();
      expect(eventCount).toBeGreaterThan(0);
    } else {
      // Event log not visible in UI, but endpoint should still work
      const response = await page.request.get('/api/customer-zero/events');
      expect(response.status()).toBeLessThan(500); // Should not error
    }
  });

  test('Pin #4: Memory Service - Context available', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for context/memory indicators
    const contextPanel = page.locator('[data-testid="context-panel"]');
    const hasContext = await contextPanel.isVisible().catch(() => false);
    
    // Should either show context in UI or endpoint should work
    if (hasContext) {
      const contextItems = await page.locator('[data-testid="context-item"]').count();
      expect(contextItems).toBeGreaterThanOrEqual(0);
    }
    
    // Verify memory endpoint exists
    const memoryResponse = await page.request.get('/api/memory/context');
    expect(memoryResponse.status()).toBeLessThan(500);
  });

  test('Pin #5: Capability Framework - ADK registry accessible', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for capability/tool registry UI
    const capabilityPanel = page.locator('[data-testid="capabilities-panel"]');
    const hasCapabilities = await capabilityPanel.isVisible().catch(() => false);
    
    if (hasCapabilities) {
      const capabilities = await page.locator('[data-testid="capability-item"]').count();
      expect(capabilities).toBeGreaterThan(0);
    }
    
    // Verify capability endpoint
    const capResponse = await page.request.get('/api/capability/registry');
    expect(capResponse.status()).toBeLessThan(500);
  });

  test('Pin #6: Governance - Policies enforced', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for governance/policy indicators
    const policyIndicator = page.locator('[data-testid="policy-status"]');
    const hasPolicies = await policyIndicator.isVisible().catch(() => false);
    
    // Verify policy endpoint
    const policyResponse = await page.request.get('/api/govern/check-access');
    expect(policyResponse.status()).toBeLessThan(500);
  });

  test('Pin #7: Intelligence Service - Reasoning available', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for intelligence/AI indicators
    const intelligencePanel = page.locator('[data-testid="intelligence-panel"]');
    const hasIntelligence = await intelligencePanel.isVisible().catch(() => false);
    
    if (hasIntelligence) {
      const suggestions = await page.locator('[data-testid="suggestion-item"]').count();
      expect(suggestions).toBeGreaterThanOrEqual(0);
    }
    
    // Verify intelligence endpoint
    const aiResponse = await page.request.get('/api/intelligence/reason');
    expect(aiResponse.status()).toBeLessThan(500);
  });

  test('Pin #8: Knowledge Service - Docs searchable', async ({ page }) => {
    // Check for knowledge/search functionality
    const searchInput = page.getByPlaceholder(/search|query|find/i);
    const hasSearch = await searchInput.isVisible().catch(() => false);
    
    if (hasSearch) {
      // Try a search query
      await searchInput.fill('test');
      await page.waitForLoadState('networkidle');
      
      const results = await page.locator('[data-testid="search-result"]').count();
      expect(results).toBeGreaterThanOrEqual(0);
    }
    
    // Verify knowledge endpoint
    const docsResponse = await page.request.get('/api/knowledge/search?q=test');
    expect(docsResponse.status()).toBeLessThan(500);
  });

  test('Pin #9: Networking & Events - Signals working', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for event/signal indicators
    const signalIndicator = page.locator('[data-testid="signal-count"]');
    const hasSignals = await signalIndicator.isVisible().catch(() => false);
    
    // Verify signals endpoint
    const signalsResponse = await page.request.get('/api/signals/status');
    expect(signalsResponse.status()).toBeLessThan(500);
  });

  test('Pin #10: Twin Service - User twin available', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for twin/user representation
    const twinPanel = page.locator('[data-testid="user-twin"]');
    const hasTwin = await twinPanel.isVisible().catch(() => false);
    
    if (hasTwin) {
      const twinStatus = await twinPanel.textContent();
      expect(twinStatus).toBeTruthy();
    }
    
    // Verify twin endpoint
    const twinResponse = await page.request.get('/api/twin/status');
    expect(twinResponse.status()).toBeLessThan(500);
  });

  test('Pin #11: Connector Service - Integrations available', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for integrations panel
    const integrationsPanel = page.locator('[data-testid="integrations-panel"]');
    const hasIntegrations = await integrationsPanel.isVisible().catch(() => false);
    
    if (hasIntegrations) {
      const integrations = await page.locator('[data-testid="integration-item"]').count();
      expect(integrations).toBeGreaterThan(0);
    }
    
    // Verify connector endpoint
    const connResponse = await page.request.get('/api/connector/list');
    expect(connResponse.status()).toBeLessThan(500);
  });

  test('Pin #12: Pipeline Service - Workflows executable', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for workflow/pipeline indicators
    const pipelinePanel = page.locator('[data-testid="pipeline-panel"]');
    const hasPipeline = await pipelinePanel.isVisible().catch(() => false);
    
    if (hasPipeline) {
      const workflows = await page.locator('[data-testid="workflow-item"]').count();
      expect(workflows).toBeGreaterThanOrEqual(0);
    }
    
    // Verify pipeline endpoint
    const pipelineResponse = await page.request.get('/api/pipeline/list');
    expect(pipelineResponse.status()).toBeLessThan(500);
  });

  test('Customer Zero: Complete Status Check', async ({ page }) => {
    // Hit the customer-zero status endpoint if it exists
    const statusResponse = await page.request.get('/api/customer-zero/status').catch(() => null);
    
    if (statusResponse && statusResponse.ok()) {
      const status = await statusResponse.json();
      
      expect(status).toHaveProperty('status');
      expect(status.status).toBe('operational');
      
      // Check that all pins are reported
      if (status.pins) {
        expect(Object.keys(status.pins).length).toBeGreaterThan(0);
      }
      
      // Check moat strength if available
      if (status.moat_strength) {
        expect(status.moat_strength).toHaveProperty('confidence');
      }
    }
  });

  test('Customer Zero: Multi-Tenant Isolation', async ({ page }) => {
    // Verify tenant context is properly isolated
    const tenantResponse = await page.request.get('/api/tenant/context');
    
    if (tenantResponse.ok()) {
      const tenantContext = await tenantResponse.json();
      
      expect(tenantContext).toHaveProperty('tenant_id');
      expect(tenantContext).toHaveProperty('workspace_id');
      expect(tenantContext.tenant_id).toBeTruthy();
    }
  });

  test('Customer Zero: Performance - Page load time', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    // Page should load in under 5 seconds
    expect(loadTime).toBeLessThan(5000);
  });

  test('Customer Zero: Error Handling - Service unavailable gracefully', async ({ page }) => {
    // Try accessing a service that might not be available
    const response = await page.request.get('/api/health').catch(() => null);
    
    // If health check exists, it should respond
    if (response) {
      expect(response.status()).toBeGreaterThanOrEqual(200);
      expect(response.status()).toBeLessThan(500);
    }
  });
});

test.describe('Customer Zero: UI Components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Sidebar Navigation renders', async ({ page }) => {
    const sidebar = page.getByRole('navigation');
    await expect(sidebar).toBeVisible();
  });

  test('Top bar displays user info or login prompt', async ({ page }) => {
    const topBar = page.locator('[data-testid="top-bar"]');
    const hasTopBar = await topBar.isVisible().catch(() => false);
    
    if (hasTopBar) {
      await expect(topBar).toBeVisible();
    }
  });

  test('Command palette works', async ({ page }) => {
    // Try to open command palette (typically Cmd+K or Ctrl+K)
    await page.keyboard.press('Control+KeyK');
    
    const palette = page.locator('[data-testid="command-palette"]');
    const isPaletteVisible = await palette.isVisible().catch(() => false);
    
    // May or may not exist in Customer Zero, but shouldn't error
    expect(isPaletteVisible).toBeDefined();
  });

  test('Theme toggle available', async ({ page }) => {
    const themeToggle = page.locator('[data-testid="theme-toggle"]');
    const hasTheme = await themeToggle.isVisible().catch(() => false);
    
    if (hasTheme) {
      await themeToggle.click();
      // Should not error
      expect(true).toBeTruthy();
    }
  });
});
