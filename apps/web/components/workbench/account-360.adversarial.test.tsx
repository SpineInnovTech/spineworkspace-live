// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WorkbenchProjection } from "@spineworkspace/contracts";
import { Account360View } from "./account-360";
import type { AccountMaster, APIPortfolio, PlatformHealthMetric } from "@/components/l1/account-success/csm-intelligence-data";

// Mock useWorkspaceEntities
let mockAccountMaster: AccountMaster[] = [];
let mockApiPortfolio: APIPortfolio[] = [];
let mockPlatformHealth: PlatformHealthMetric[] = [];

vi.mock("@/hooks/use-workspace-entities", () => ({
  useWorkspaceEntities: (entityType: string) => {
    if (entityType === "account_master") {
      return { data: mockAccountMaster, isLoading: false, error: null, refetch: vi.fn() };
    }
    if (entityType === "api_portfolio") {
      return { data: mockApiPortfolio, isLoading: false, error: null, refetch: vi.fn() };
    }
    if (entityType === "platform_health") {
      return { data: mockPlatformHealth, isLoading: false, error: null, refetch: vi.fn() };
    }
    return { data: [], isLoading: false, error: null, refetch: vi.fn() };
  },
}));

afterEach(() => {
  cleanup();
  mockAccountMaster = [];
  mockApiPortfolio = [];
  mockPlatformHealth = [];
});

function createSubstantiatedProjection(overrides?: Partial<WorkbenchProjection>): WorkbenchProjection {
  return {
    projectionVersion: "v1",
    context: {
      bundleId: "b-substantiated",
      generatedAt: "2026-10-22T00:00:00.000Z",
      contentHash: "hash-123",
      freshness: "current",
      coverage: [
        { domain: "customer", coverage: "met" },
        { domain: "support", coverage: "met" },
        { domain: "commercial", coverage: "met" },
      ],
      projectionCoverage: {
        projectionId: "account-360",
        eligibility: "FULL",
        displayLabel: "Account 360",
        requiredContextDomains: ["customer", "commercial", "support"],
        supportingContextDomains: ["product_usage"],
        satisfiedDomains: ["customer", "commercial", "support"],
        missingRequiredDomains: [],
        missingSupportingDomains: [],
        coverage: 1.0,
        confidence: 0.95,
        claimSubstantiated: true,
      },
      entitySynthesis: {
        storyReady: true,
        stage: "optimization",
        bindingCoverage: 1.0,
        blockers: [],
      },
    },
    entities: [
      {
        entityId: "acc-1",
        entityType: "account",
        displayName: "Acme Corp",
        fields: {
          industry: "Technology",
          owner: "Sarah Jenkins",
          daysToRenewal: 45,
          healthScore: 88,
          renewalRiskLevel: "Low",
          contractType: "Enterprise Multi-Year",
          arr: 250000,
          primaryContact: "John Doe",
        },
      },
    ],
    kpis: [
      {
        kpiId: "kpi-nrr",
        name: "Net Revenue Retention",
        value: "118%",
        status: "healthy",
        explanation: "Expansion exceeding plan",
      },
      {
        kpiId: "kpi-health",
        name: "Account Health",
        value: "88/100",
        status: "healthy",
      },
      {
        kpiId: "kpi-csat",
        name: "CSAT Score",
        value: "4.8/5",
        status: "healthy",
      },
    ],
    signals: [
      {
        signalId: "sig-1",
        title: "Expansion Opportunity Identified",
        severity: "low",
        lifecycle: "active",
        description: "Customer added 50 new seats in EMEA region",
      },
    ],
    work: [
      {
        workId: "work-1",
        title: "Schedule Q4 Business Review",
        owner: "Sarah Jenkins",
        status: "in_progress",
        dueDate: "2026-11-15",
      },
    ],
    evidence: [
      {
        evidenceId: "ev-1",
        title: "Signed Order Form EMEA Seats",
        source: "Salesforce CRM",
        observedAt: "2026-10-20",
      },
    ],
    actions: [
      {
        actionId: "act-1",
        label: "Send Renewal Proposal",
        permitted: true,
        lifecycleState: "proposed",
      },
    ],
    approvals: [],
    twin: {
      whatChanged: "Customer expanded API usage by 24% over last 30 days.",
      whyItMatters: "Positioned strongly for multi-year renewal expansion.",
      preparedNextStep: "Draft renewal agreement with tier discount.",
      recommendationReady: true,
    },
    ...overrides,
  } as WorkbenchProjection;
}

describe("Empirical Challenge: Account 360 Surface", () => {
  describe("Suite 1: Tab Transitions across all 4 tabs", () => {
    it("renders Health tab by default and preserves fixed anatomy across all 4 tab switches", () => {
      mockAccountMaster = [
        {
          accountId: "acc-1",
          accountName: "Acme Corp",
          csmNarrative: "Strong health with expanding API usage.",
          industryVertical: "Technology",
          industrySubSector: "SaaS",
          contractType: "Enterprise Multi-Year",
          contractStartDate: "2025-01-01",
          contractEndDate: "2027-01-01",
          renewalDate: "2027-01-01",
          daysToRenewal: 45,
          renewalRiskLevel: "Low",
          arr: 250000,
          acv: 125000,
          customerSuccessManager: "Sarah Jenkins",
          accountExecutive: "Mike Ross",
          solutionsArchitect: "Alex Chen",
          executiveSponsorCustomer: "Jane Smith",
          executiveSponsorMuleSoft: "VP Eng",
          healthScore: 92,
          healthScoreTrend3M: "Improving",
          healthScoreChange: 4,
          spRating: "A+",
          customerAnnualRevenue: 50000000,
          employeeCount: 450,
          geography: "North America",
          country: "USA",
          primaryContactName: "John Doe",
          primaryContactEmail: "john@acme.com",
          primaryContactRole: "VP Tech",
          accountStatus: "Active",
          lastEngagementDate: "2026-10-15",
          nextEngagementDue: "2026-11-01",
          engagementCadence: "Weekly",
          createdDate: "2024-01-01",
          lastModified: "2026-10-20",
          modifiedBy: "system",
          dataSource: "salesforce",
        },
      ];

      mockApiPortfolio = [
        {
          apiId: "api-acme-1",
          account: "Acme Corp",
          apiName: "Orders API",
          apiType: "System",
          apiVersion: "2.1",
          businessCapability: "Order Management",
          linkedValueStreams: ["stream-1"],
          linkedStrategicObjectives: ["obj-1"],
          environment: "Production",
          monthlyTransactions: 1500000,
          avgResponseTimeMs: 42,
          slaTargetMs: 100,
          slaCompliancePercent: 99.8,
          errorRatePercent: 0.05,
          uptimePercent: 99.98,
          consumingApplications: ["Web Checkout", "Mobile App"],
          businessCriticality: "Critical",
          healthStatus: "Healthy",
          ownerTeam: "Core Platform",
          lastSyncFromAnypoint: "2026-10-21",
          linkedMetrics: [],
        },
      ];

      mockPlatformHealth = [
        {
          metricId: "m-acme-1",
          account: "Acme Corp",
          metricCategory: "Core Services",
          metricName: "Order Processing Latency P99",
          metricType: "SLA",
          currentValue: 48,
          targetValue: 80,
          thresholdWarning: 70,
          thresholdCritical: 100,
          unit: "ms",
          measurementFrequency: "Continuous",
          healthStatus: "Healthy",
          healthStatusNumerical: 95,
          trendIsGood: true,
          lastMeasured: "2026-10-21",
          linkedCapability: "Order Fulfillment",
          linkedStrategicObjectives: [],
          linkedValueStream: "stream-1",
          dataSource: "Datadog",
          businessImpactStatement: "Direct impact on checkout abandonment rate",
        },
      ];

      render(<Account360View projection={createSubstantiatedProjection()} />);

      // Fixed anatomy check
      expect(screen.getByTestId("workbench-context-header")).toBeTruthy();
      expect(screen.getByTestId("kpi-strip")).toBeTruthy();
      expect(screen.getByTestId("twin-rail")).toBeTruthy();
      expect(screen.getByTestId("account-360-tabs")).toBeTruthy();

      // Tab 1: Health (default active)
      const tabHealth = screen.getByTestId("tab-health");
      expect(tabHealth.getAttribute("aria-selected")).toBe("true");
      expect(screen.getByTestId("tab-content-health")).toBeTruthy();
      expect(screen.getByText("Account Health & Sentiment")).toBeTruthy();
      expect(screen.getByText("Score: 92/100")).toBeTruthy();
      expect(screen.queryByTestId("tab-content-renewals")).toBeNull();
      expect(screen.queryByTestId("tab-content-api_portfolio")).toBeNull();
      expect(screen.queryByTestId("tab-content-platform_health")).toBeNull();

      // Tab 2: Switch to Renewals
      const tabRenewals = screen.getByTestId("tab-renewals");
      fireEvent.click(tabRenewals);
      expect(tabRenewals.getAttribute("aria-selected")).toBe("true");
      expect(tabHealth.getAttribute("aria-selected")).toBe("false");
      expect(screen.getByTestId("tab-content-renewals")).toBeTruthy();
      expect(screen.getByText("Renewal & Commercial Status")).toBeTruthy();
      expect(screen.getByText("$250K")).toBeTruthy(); // ARR
      expect(screen.getByText("Commercial Account Team")).toBeTruthy();
      expect(screen.getByText("Mike Ross")).toBeTruthy(); // AE
      expect(screen.queryByTestId("tab-content-health")).toBeNull();

      // Fixed anatomy still mounted
      expect(screen.getByTestId("workbench-context-header")).toBeTruthy();
      expect(screen.getByTestId("kpi-strip")).toBeTruthy();
      expect(screen.getByTestId("twin-rail")).toBeTruthy();

      // Tab 3: Switch to API Portfolio
      const tabApi = screen.getByTestId("tab-api_portfolio");
      fireEvent.click(tabApi);
      expect(tabApi.getAttribute("aria-selected")).toBe("true");
      expect(screen.getByTestId("tab-content-api_portfolio")).toBeTruthy();
      expect(screen.getByTestId("api-portfolio-card")).toBeTruthy();
      expect(screen.getByText("Orders API")).toBeTruthy();
      expect(screen.getAllByText("1.5M")[0]).toBeTruthy(); // Monthly txns
      expect(screen.getAllByText(/42ms/).length).toBeGreaterThanOrEqual(1); // Latency
      expect(screen.queryByTestId("tab-content-renewals")).toBeNull();

      // Tab 4: Switch to Platform Health
      const tabPlatform = screen.getByTestId("tab-platform_health");
      fireEvent.click(tabPlatform);
      expect(tabPlatform.getAttribute("aria-selected")).toBe("true");
      expect(screen.getByTestId("tab-content-platform_health")).toBeTruthy();
      expect(screen.getByTestId("platform-health-card")).toBeTruthy();
      expect(screen.getByText("Order Processing Latency P99")).toBeTruthy();
      expect(screen.getByText("48 ms")).toBeTruthy();
      expect(screen.queryByTestId("tab-content-api_portfolio")).toBeNull();

      // Switch back to Health
      fireEvent.click(tabHealth);
      expect(tabHealth.getAttribute("aria-selected")).toBe("true");
      expect(screen.getByTestId("tab-content-health")).toBeTruthy();
      expect(screen.queryByTestId("tab-content-platform_health")).toBeNull();
    });
  });

  describe("Suite 2: Unpopulated entity states & honest empty state rendering", () => {
    it("renders honest empty state cards across all tabs when entity arrays are empty without throwing", () => {
      mockAccountMaster = [];
      mockApiPortfolio = [];
      mockPlatformHealth = [];

      render(<Account360View projection={createSubstantiatedProjection()} />);

      // Health Tab with empty account_master falls back to projection fields gracefully
      expect(screen.getByTestId("tab-content-health")).toBeTruthy();
      expect(screen.getByText("Score: 88/100")).toBeTruthy();

      // Renewals Tab with empty account_master falls back to projection fields and shows empty narrative
      fireEvent.click(screen.getByTestId("tab-renewals"));
      expect(screen.getByTestId("tab-content-renewals")).toBeTruthy();
      expect(
        screen.getByText(/No additional renewal narrative notes recorded\. Account is operating under standard contract terms\./)
      ).toBeTruthy();

      // API Portfolio Tab shows honest empty state banner
      fireEvent.click(screen.getByTestId("tab-api_portfolio"));
      expect(screen.getByTestId("tab-content-api_portfolio")).toBeTruthy();
      expect(screen.getByText("No API endpoints linked to this account")).toBeTruthy();
      expect(
        screen.getByText(/Technical integration portfolio data will appear once API gateways/)
      ).toBeTruthy();
      expect(screen.queryByTestId("api-portfolio-card")).toBeNull();

      // Platform Health Tab shows honest empty state banner
      fireEvent.click(screen.getByTestId("tab-platform_health"));
      expect(screen.getByTestId("tab-content-platform_health")).toBeTruthy();
      expect(screen.getByText("No platform health telemetry recorded")).toBeTruthy();
      expect(
        screen.getByText(/Infrastructure metrics, latency SLIs, and uptime monitoring will appear here/)
      ).toBeTruthy();
      expect(screen.queryByTestId("platform-health-card")).toBeNull();
    });

    it("handles extreme missing data: undefined fields, empty projection entities, empty KPIs without crashing", () => {
      mockAccountMaster = [];
      mockApiPortfolio = [];
      mockPlatformHealth = [];

      const sparseProjection = createSubstantiatedProjection({
        entities: [],
        kpis: [],
        signals: [],
        work: [],
        evidence: [],
        actions: [],
        approvals: [],
      });

      render(<Account360View projection={sparseProjection} />);

      // Check default fallback title
      expect(screen.getByRole("heading", { name: "Account" })).toBeTruthy();
      expect(screen.getByText("No KPIs in this context.")).toBeTruthy();
      expect(screen.getByText("No open work for this account.")).toBeTruthy();

      // Check all 4 tabs don't throw
      fireEvent.click(screen.getByTestId("tab-renewals"));
      expect(screen.getByTestId("tab-content-renewals")).toBeTruthy();

      fireEvent.click(screen.getByTestId("tab-api_portfolio"));
      expect(screen.getByTestId("tab-content-api_portfolio")).toBeTruthy();

      fireEvent.click(screen.getByTestId("tab-platform_health"));
      expect(screen.getByTestId("tab-content-platform_health")).toBeTruthy();
    });
  });

  describe("Suite 3: Cross-Account Scoping & Client-Side Leak Prevention", () => {
    it("strictly isolates data between accounts with completely distinct names and IDs", () => {
      // Anchor is "Acme Corp" (acc-1)
      mockAccountMaster = [
        {
          accountId: "acc-1",
          accountName: "Acme Corp",
          csmNarrative: "Acme narrative",
          industryVertical: "Tech",
          industrySubSector: "SaaS",
          contractType: "Annual",
          contractStartDate: "2025-01-01",
          contractEndDate: "2026-01-01",
          renewalDate: "2026-01-01",
          daysToRenewal: 30,
          renewalRiskLevel: "Low",
          arr: 100000,
          acv: 100000,
          customerSuccessManager: "CSM Acme",
          accountExecutive: "AE Acme",
          solutionsArchitect: "SA Acme",
          executiveSponsorCustomer: "Sponsor Acme",
          executiveSponsorMuleSoft: "MuleSoft Acme",
          healthScore: 85,
          healthScoreTrend3M: "Stable",
          healthScoreChange: 0,
          spRating: "A",
          customerAnnualRevenue: 10000000,
          employeeCount: 100,
          geography: "US",
          country: "US",
          primaryContactName: "Contact Acme",
          primaryContactEmail: "c@acme.com",
          primaryContactRole: "Lead",
          accountStatus: "Active",
          lastEngagementDate: "2026-10-01",
          nextEngagementDue: "2026-11-01",
          engagementCadence: "Monthly",
          createdDate: "2025-01-01",
          lastModified: "2026-10-01",
          modifiedBy: "sys",
          dataSource: "sfdc",
        },
        {
          accountId: "acc-999",
          accountName: "Zeta Logistics",
          csmNarrative: "LEAKED ZETA NARRATIVE",
          industryVertical: "Logistics",
          industrySubSector: "Freight",
          contractType: "Monthly",
          contractStartDate: "2025-01-01",
          contractEndDate: "2026-01-01",
          renewalDate: "2026-01-01",
          daysToRenewal: 10,
          renewalRiskLevel: "Critical",
          arr: 999999,
          acv: 999999,
          customerSuccessManager: "CSM Zeta",
          accountExecutive: "AE Zeta",
          solutionsArchitect: "SA Zeta",
          executiveSponsorCustomer: "Sponsor Zeta",
          executiveSponsorMuleSoft: "MuleSoft Zeta",
          healthScore: 20,
          healthScoreTrend3M: "Declining",
          healthScoreChange: -15,
          spRating: "C",
          customerAnnualRevenue: 5000000,
          employeeCount: 50,
          geography: "EU",
          country: "DE",
          primaryContactName: "Contact Zeta",
          primaryContactEmail: "c@zeta.com",
          primaryContactRole: "VP",
          accountStatus: "At Risk",
          lastEngagementDate: "2026-10-01",
          nextEngagementDue: "2026-10-15",
          engagementCadence: "Daily",
          createdDate: "2025-01-01",
          lastModified: "2026-10-01",
          modifiedBy: "sys",
          dataSource: "sfdc",
        },
      ];

      mockApiPortfolio = [
        {
          apiId: "api-acme",
          account: "Acme Corp",
          apiName: "Acme Orders API",
          apiType: "System",
          apiVersion: "1.0",
          businessCapability: "Orders",
          linkedValueStreams: [],
          linkedStrategicObjectives: [],
          environment: "Production",
          monthlyTransactions: 500000,
          avgResponseTimeMs: 50,
          slaTargetMs: 100,
          slaCompliancePercent: 99,
          errorRatePercent: 0.1,
          uptimePercent: 99.9,
          consumingApplications: [],
          businessCriticality: "High",
          healthStatus: "Healthy",
          ownerTeam: "Acme Team",
          lastSyncFromAnypoint: "2026-10-01",
          linkedMetrics: [],
        },
        {
          apiId: "api-zeta",
          account: "Zeta Logistics",
          apiName: "Zeta Secret Freight API",
          apiType: "System",
          apiVersion: "1.0",
          businessCapability: "Freight",
          linkedValueStreams: [],
          linkedStrategicObjectives: [],
          environment: "Production",
          monthlyTransactions: 100000,
          avgResponseTimeMs: 200,
          slaTargetMs: 100,
          slaCompliancePercent: 90,
          errorRatePercent: 5.0,
          uptimePercent: 95.0,
          consumingApplications: [],
          businessCriticality: "Critical",
          healthStatus: "Critical",
          ownerTeam: "Zeta Team",
          lastSyncFromAnypoint: "2026-10-01",
          linkedMetrics: [],
        },
      ];

      mockPlatformHealth = [
        {
          metricId: "m-acme",
          account: "Acme Corp",
          metricCategory: "Core",
          metricName: "Acme Service Uptime",
          metricType: "SLA",
          currentValue: 99.9,
          targetValue: 99.9,
          thresholdWarning: 99.0,
          thresholdCritical: 98.0,
          unit: "%",
          measurementFrequency: "Continuous",
          healthStatus: "Healthy",
          healthStatusNumerical: 100,
          trendIsGood: true,
          lastMeasured: "2026-10-01",
          linkedCapability: "Uptime",
          linkedStrategicObjectives: [],
          linkedValueStream: "",
          dataSource: "Cloudwatch",
          businessImpactStatement: "Acme core SLA",
        },
        {
          metricId: "m-zeta",
          account: "Zeta Logistics",
          metricCategory: "Core",
          metricName: "Zeta Database Lock Latency",
          metricType: "Operational",
          currentValue: 5000,
          targetValue: 100,
          thresholdWarning: 500,
          thresholdCritical: 1000,
          unit: "ms",
          measurementFrequency: "Continuous",
          healthStatus: "Critical",
          healthStatusNumerical: 20,
          trendIsGood: false,
          lastMeasured: "2026-10-01",
          linkedCapability: "DB",
          linkedStrategicObjectives: [],
          linkedValueStream: "",
          dataSource: "Datadog",
          businessImpactStatement: "Zeta internal failure",
        },
      ];

      render(<Account360View projection={createSubstantiatedProjection()} />);

      // Verify Acme narrative is present, Zeta narrative is absent
      expect(screen.getByText(/Acme narrative/)).toBeTruthy();
      expect(screen.queryByText(/LEAKED ZETA NARRATIVE/)).toBeNull();

      // Check API Portfolio tab
      fireEvent.click(screen.getByTestId("tab-api_portfolio"));
      expect(screen.getByText("Acme Orders API")).toBeTruthy();
      expect(screen.queryByText("Zeta Secret Freight API")).toBeNull();

      // Check Platform Health tab
      fireEvent.click(screen.getByTestId("tab-platform_health"));
      expect(screen.getByText("Acme Service Uptime")).toBeTruthy();
      expect(screen.queryByText("Zeta Database Lock Latency")).toBeNull();
    });

    it("VULNERABILITY PROOF: Substring and ID prefix collisions cause cross-account data leaks", () => {
      // Anchor account is: accountId = "acc-1", displayName = "Acme"
      // Colliding accounts:
      // Account B: accountId = "acc-10" (collides because 'acc10'.includes('acc1') is true)
      // Account C: displayName = "Acme Global" (collides because 'acmeglobal'.includes('acme') is true)
      // Account D: displayName = "A" (collides because 'acme'.includes('a') is true)

      mockApiPortfolio = [
        {
          apiId: "api-target",
          account: "Acme",
          accountId: "acc-1",
          apiName: "Authorized Target API",
          apiType: "System",
          apiVersion: "1.0",
          businessCapability: "Target",
          linkedValueStreams: [],
          linkedStrategicObjectives: [],
          environment: "Production",
          monthlyTransactions: 1000,
          avgResponseTimeMs: 10,
          slaTargetMs: 50,
          slaCompliancePercent: 100,
          errorRatePercent: 0,
          uptimePercent: 100,
          consumingApplications: [],
          businessCriticality: "Low",
          healthStatus: "Healthy",
          ownerTeam: "Target Team",
          lastSyncFromAnypoint: "2026-10-01",
          linkedMetrics: [],
        } as any,
        {
          apiId: "api-leaked-prefix-id",
          account: "Different Company",
          accountId: "acc-10", // Collides with acc-1!
          apiName: "LEAKED API: Acc-10 Prefix Collision",
          apiType: "System",
          apiVersion: "1.0",
          businessCapability: "Secret",
          linkedValueStreams: [],
          linkedStrategicObjectives: [],
          environment: "Production",
          monthlyTransactions: 5000,
          avgResponseTimeMs: 20,
          slaTargetMs: 50,
          slaCompliancePercent: 100,
          errorRatePercent: 0,
          uptimePercent: 100,
          consumingApplications: [],
          businessCriticality: "Critical",
          healthStatus: "Healthy",
          ownerTeam: "Unrelated Team",
          lastSyncFromAnypoint: "2026-10-01",
          linkedMetrics: [],
        } as any,
        {
          apiId: "api-leaked-substring-name",
          account: "Acme Global Industries", // Collides with "Acme"!
          accountId: "acc-888",
          apiName: "LEAKED API: Acme Global Substring Collision",
          apiType: "System",
          apiVersion: "1.0",
          businessCapability: "Secret",
          linkedValueStreams: [],
          linkedStrategicObjectives: [],
          environment: "Production",
          monthlyTransactions: 9999,
          avgResponseTimeMs: 30,
          slaTargetMs: 50,
          slaCompliancePercent: 100,
          errorRatePercent: 0,
          uptimePercent: 100,
          consumingApplications: [],
          businessCriticality: "Critical",
          healthStatus: "Healthy",
          ownerTeam: "Acme Global Team",
          lastSyncFromAnypoint: "2026-10-01",
          linkedMetrics: [],
        } as any,
      ];

      const proj = createSubstantiatedProjection({
        entities: [
          {
            entityId: "acc-1",
            entityType: "account",
            displayName: "Acme",
            fields: { owner: "Test" },
          },
        ],
      });

      render(<Account360View projection={proj} />);

      fireEvent.click(screen.getByTestId("tab-api_portfolio"));

      // Target API must be present
      expect(screen.getByText("Authorized Target API")).toBeTruthy();

      // EMPIRICAL TEST: Check if the unassigned/different company's APIs leaked!
      const leakedApi1 = screen.queryByText("LEAKED API: Acc-10 Prefix Collision");
      const leakedApi2 = screen.queryByText("LEAKED API: Acme Global Substring Collision");

      // We document empirically whether the leak occurred:
      // If matchesAccount uses `includes`, these WILL be found in the DOM (demonstrating the vulnerability)!
      const leakDetected = Boolean(leakedApi1) || Boolean(leakedApi2);
      console.log("Adversarial Leak Check Result:", {
        leakedPrefixAcc10: Boolean(leakedApi1),
        leakedSubstringAcmeGlobal: Boolean(leakedApi2),
      });

      // Assert that a strict scoping mechanism SHOULD NOT leak them
      // (This will fail if the code leaks, proving the bug!)
      expect(leakedApi1).toBeNull();
      expect(leakedApi2).toBeNull();
    });

    it("VULNERABILITY PROOF: AccountMaster prefix match leaks commercial data when foreign account precedes anchor", () => {
      // Anchor is "acc-1" (Acme)
      // AccountMaster has "acc-10" (Zeta) first, then "acc-1" (Acme)
      mockAccountMaster = [
        {
          accountId: "acc-10",
          accountName: "Zeta Corporation",
          csmNarrative: "CRITICAL LEAK: ZETA COMMERCIAL DATA",
          industryVertical: "Finance",
          industrySubSector: "Banking",
          contractType: "Trial",
          contractStartDate: "2026-01-01",
          contractEndDate: "2026-02-01",
          renewalDate: "2026-02-01",
          daysToRenewal: 5,
          renewalRiskLevel: "Critical",
          arr: 9999999,
          acv: 9999999,
          customerSuccessManager: "Foreign CSM",
          accountExecutive: "Foreign AE",
          solutionsArchitect: "Foreign SA",
          executiveSponsorCustomer: "Foreign Sponsor",
          executiveSponsorMuleSoft: "Foreign MuleSoft",
          healthScore: 12,
          healthScoreTrend3M: "Declining",
          healthScoreChange: -40,
          spRating: "D",
          customerAnnualRevenue: 1000000,
          employeeCount: 10,
          geography: "APAC",
          country: "SG",
          primaryContactName: "Foreign Contact",
          primaryContactEmail: "foreign@zeta.com",
          primaryContactRole: "Unknown",
          accountStatus: "At Risk",
          lastEngagementDate: "2026-10-01",
          nextEngagementDue: "2026-10-02",
          engagementCadence: "Daily",
          createdDate: "2026-01-01",
          lastModified: "2026-10-01",
          modifiedBy: "sys",
          dataSource: "sfdc",
        },
        {
          accountId: "acc-1",
          accountName: "Acme",
          csmNarrative: "LEGITIMATE ACME NARRATIVE",
          industryVertical: "Tech",
          industrySubSector: "SaaS",
          contractType: "Enterprise",
          contractStartDate: "2025-01-01",
          contractEndDate: "2027-01-01",
          renewalDate: "2027-01-01",
          daysToRenewal: 120,
          renewalRiskLevel: "Low",
          arr: 500000,
          acv: 250000,
          customerSuccessManager: "Acme CSM",
          accountExecutive: "Acme AE",
          solutionsArchitect: "Acme SA",
          executiveSponsorCustomer: "Acme Sponsor",
          executiveSponsorMuleSoft: "Acme MuleSoft",
          healthScore: 95,
          healthScoreTrend3M: "Improving",
          healthScoreChange: 5,
          spRating: "AAA",
          customerAnnualRevenue: 50000000,
          employeeCount: 500,
          geography: "US",
          country: "US",
          primaryContactName: "Acme Contact",
          primaryContactEmail: "c@acme.com",
          primaryContactRole: "Lead",
          accountStatus: "Active",
          lastEngagementDate: "2026-10-01",
          nextEngagementDue: "2026-11-01",
          engagementCadence: "Monthly",
          createdDate: "2025-01-01",
          lastModified: "2026-10-01",
          modifiedBy: "sys",
          dataSource: "sfdc",
        },
      ];

      const proj = createSubstantiatedProjection({
        entities: [
          {
            entityId: "acc-1",
            entityType: "account",
            displayName: "Acme",
            fields: { owner: "Test" },
          },
        ],
      });

      render(<Account360View projection={proj} />);

      // On Health tab:
      // If Zeta was incorrectly matched due to 'acc10'.includes('acc1'),
      // Zeta's narrative and health score (12/100) will be shown instead of Acme's (95/100)!
      const leakedNarrative = screen.queryByText(/CRITICAL LEAK: ZETA COMMERCIAL DATA/);
      console.log("AccountMaster Prefix Leak Result:", {
        leakedNarrativeDetected: Boolean(leakedNarrative),
      });

      // Strict scoping MUST match Acme, NOT Zeta
      expect(leakedNarrative).toBeNull();
      expect(screen.getByText(/LEGITIMATE ACME NARRATIVE/)).toBeTruthy();
      expect(screen.getByText("Score: 95/100")).toBeTruthy();
    });
  });
});
