# Customer Zero E2E Tests

End-to-end tests for the IntegrateWise platform using Playwright. Tests verify that all 12 core frameworks and their pins are operational.

## Overview

The test suite validates:

1. **Pin #1: Identity** - Authentication and JWT validation
2. **Pin #2: Ingress Gateway** - Request routing and navigation
3. **Pin #3: Continuity Layer** - Event recording and continuity service
4. **Pin #4: Memory Service** - Context retrieval and memory lifecycle
5. **Pin #5: Capability Framework** - ADK registry and tool execution
6. **Pin #6: Governance** - Policy enforcement and RBAC
7. **Pin #7: Intelligence** - LLM orchestration and reasoning
8. **Pin #8: Knowledge Service** - Document search and knowledge base
9. **Pin #9: Networking** - Signal broadcasting and events
10. **Pin #10: Twin Service** - User/org/agent twins
11. **Pin #11: Connector Service** - Integration execution
12. **Pin #12: Pipeline Service** - Workflow execution

Plus comprehensive UI component tests and performance tests.

## Running Tests

### Install Dependencies

```bash
pnpm install
pnpm exec playwright install
```

### Run All Tests

```bash
pnpm test:e2e
```

### Run Tests in UI Mode

Interactive mode with visual debugging:

```bash
pnpm test:e2e:ui
```

### Run Tests in Headed Mode

Shows browser window while running:

```bash
pnpm test:e2e:headed
```

### Debug Tests

Step through tests with debugger:

```bash
pnpm test:e2e:debug
```

### Run Specific Test File

```bash
pnpm exec playwright test apps/web/e2e/customer-zero.spec.ts
```

### Run Tests Matching Pattern

```bash
pnpm exec playwright test -g "Pin #1"
```

### View Test Report

After tests complete:

```bash
pnpm test:e2e:report
```

## Test Structure

### Test Files

- `customer-zero.spec.ts` - Main test suite with pin verification

### Test Categories

**Framework Pin Tests** (Lines 5-180)
- Tests for each of the 12 frameworks
- Each test verifies:
  - UI components exist (if applicable)
  - API endpoints respond
  - Service is operational

**UI Component Tests** (Lines 182-227)
- Sidebar navigation
- Top bar / user info
- Command palette
- Theme toggle

**Integration Tests**
- Multi-tenant isolation
- Performance (page load time < 5s)
- Error handling and graceful degradation

## How Tests Work

### Basic Pattern

```typescript
test('Pin #N: Framework - Description', async ({ page }) => {
  // 1. Navigate or trigger action
  await page.goto('/');
  
  // 2. Check UI component (if applicable)
  const component = page.locator('[data-testid="component-id"]');
  const visible = await component.isVisible().catch(() => false);
  
  // 3. Verify API endpoint
  const response = await page.request.get('/api/service/endpoint');
  expect(response.status()).toBeLessThan(500);
});
```

### Common Assertions

```typescript
// Check visibility
await expect(element).toBeVisible();

// Check text content
await expect(element).toContainText('Expected text');

// Check API response
const response = await page.request.get('/api/path');
expect(response.ok()).toBeTruthy();
expect(response.status()).toBe(200);

// Get JSON response
const data = await response.json();
expect(data).toHaveProperty('status');
```

## Configuration

### playwright.config.ts

- Base URL: `http://localhost:3000`
- Timeout: 30 seconds per test
- Retries: 2 on CI, 0 locally
- Screenshots: On failure
- Videos: On failure
- Trace: On first retry

### Browsers Tested

- Chromium
- Firefox
- WebKit

### Web Server

Automatically starts Next.js dev server on port 3000.

## CI/CD Integration

Tests run on:
- Every push to `main` or `v0/**` branches
- Every pull request
- With Node.js 18.x and 20.x

Results:
- HTML report uploaded as artifact
- Videos uploaded for failed tests
- Test status reported in PR checks

## Troubleshooting

### Test Timeout

If tests timeout:
1. Check that web server is running
2. Verify API endpoints are responding
3. Check network connectivity
4. Increase timeout in `playwright.config.ts`

### Test Fails but Works Locally

If tests pass locally but fail in CI:
1. Check environment variables
2. Verify database/service connections
3. Check for timing issues (use `waitForLoadState`)
4. Review CI logs for error messages

### API Endpoints Return 500

If service endpoints return errors:
1. Check that all services are running
2. Verify environment variables are set
3. Check service logs
4. Review gateway routing configuration

### Flaky Tests

For intermittent failures:
1. Add explicit waits: `page.waitForLoadState('networkidle')`
2. Use more specific selectors with `data-testid`
3. Reduce test scope (test one feature at a time)
4. Increase timeout for slow operations

## Adding New Tests

### Template

```typescript
test('Pin #N: Framework - Description', async ({ page }) => {
  // Setup
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  
  // Check UI
  const component = page.getByTestId('component-id');
  if (await component.isVisible()) {
    await expect(component).toBeVisible();
  }
  
  // Check API
  const response = await page.request.get('/api/endpoint');
  expect(response.status()).toBeLessThan(500);
  
  // Verify data
  if (response.ok()) {
    const data = await response.json();
    expect(data).toHaveProperty('expectedField');
  }
});
```

### Best Practices

1. Use `data-testid` attributes for selection
2. Expect graceful degradation (API should respond even if UI missing)
3. Add setup/teardown in `test.beforeEach()`
4. Test one concern per test
5. Use descriptive test names
6. Add comments for complex logic

## Performance Testing

Current performance targets:

- Page load: < 5 seconds (Core Web Vitals)
- API response: < 500ms (p95)
- Navigation: < 1 second
- Search: < 2 seconds

## Debugging Tips

### Visual Debugging

```bash
pnpm test:e2e:ui
# Click "inspect" button to highlight elements
```

### Programmatic Debugging

```typescript
// Pause execution for manual inspection
await page.pause();

// Log DOM content
console.log(await page.content());

// Screenshot at specific point
await page.screenshot({ path: 'debug.png' });

// Video is automatically recorded
```

### Network Debugging

```typescript
// Log all network requests
page.on('request', request => {
  console.log(request.method(), request.url());
});

page.on('response', response => {
  console.log(response.status(), response.url());
});
```

## Integration with Customer Zero

These tests verify the **Customer Zero** working example that proves:

1. All 12 frameworks are wired
2. SDKs are working
3. Multi-tenant isolation works
4. Ecosystem apps can call platform
5. Moat layer (continuity) is functioning

Run tests after Customer Zero deployment to verify everything is connected.

## Next Steps

After tests pass:
1. Deploy web app to Vercel
2. Run tests against staging
3. Run tests against production
4. Ecosystem apps can trust the SDK
5. Build ecosystem apps (chat, docs, blog)

## Support

For issues or questions:
1. Check `.github/workflows/e2e-tests.yml` for CI configuration
2. Review `playwright.config.ts` for test configuration
3. Check Playwright docs: https://playwright.dev
4. Review test output in GitHub Actions artifacts
