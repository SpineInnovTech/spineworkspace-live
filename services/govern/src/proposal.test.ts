/**
 * Governed Cognition Proposal - Test Suite
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { scoreProposal, executeAction } from "./proposal";
import type { Proposal, ProposalStatus } from "@integratewise/types";

// =============================================================================
// MOCK D1 DATABASE
// =============================================================================

const createMockD1 = () => {
  const prepareMock = vi.fn();
  const bindMock = vi.fn();
  const firstMock = vi.fn();
  const allMock = vi.fn();
  const runMock = vi.fn();

  let activeSql = "";
  let boundStatus: string | null = null;

  // Chain bindings
  prepareMock.mockImplementation((sql) => {
    activeSql = sql;
    return {
      bind: bindMock.mockImplementation((...args) => {
        if (sql.includes("UPDATE governance_data")) {
          boundStatus = args[0];
        }
        return {
          first: firstMock,
          all: allMock,
          run: runMock,
        };
      }),
      first: firstMock,
      all: allMock,
      run: runMock,
    };
  });

  return {
    db: {
      prepare: prepareMock,
    } as any,
    prepareMock,
    bindMock,
    firstMock,
    allMock,
    runMock,
    getActiveSql: () => activeSql,
    getBoundStatus: () => boundStatus,
    setBoundStatus: (status: string | null) => {
      boundStatus = status;
    },
  };
};

const mockEnv = {
  D1: {} as any,
  SUPABASE_URL: "https://test.supabase.co",
  SUPABASE_SERVICE_KEY: "test-key",
  CACHE: {
    delete: vi.fn().mockResolvedValue(undefined),
  } as any,
  ENVIRONMENT: "test",
  SIGNATURE_KEY: "test-signature-key",
};

// =============================================================================
// TEST DATA FACTORIES
// =============================================================================

const createTestProposal = (overrides: Partial<Proposal> = {}): Proposal => ({
  id: "proposal-001",
  tenant_id: "tenant-001",
  status: "pending_review",
  governance_level: "manual",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  originating_entity_id: "account-001",
  originating_entity_type: "account",
  originating_signal: {
    signal_id: "signal-001",
    signal_category: "churn_risk",
    signal_confidence: 0.9,
    signal_severity: "high",
    key_indicators: [{ name: "nps", value: 12, trend: "down" }],
    reasoning: "Account has low NPS and high churn probability.",
  },
  lineage_id: "lineage-001",
  action_type: "create_task",
  action_target: {
    entity_id: "task-001",
    entity_type: "task",
  },
  action_parameters: {
    priority: "high",
    due_date: "2026-06-15",
  },
  action_description: "Escalate Salesforce churn warning to CSM",
  confidence: 0.92,
  reasoning_summary: "High risk account requires immediate intervention.",
  evidence_count: 5,
  ops_priority: "high",
  ops_surface: "queue",
  ...overrides,
});

// =============================================================================
// TEST CASES
// =============================================================================

describe("Governed Proposal Scoring & Operator Execution", () => {
  let mockD1: ReturnType<typeof createMockD1>;

  beforeEach(() => {
    mockD1 = createMockD1();
    vi.clearAllMocks();

    // Set default behavior for first() based on prepared SQL
    mockD1.firstMock.mockImplementation(() => {
      const sql = mockD1.getActiveSql();
      if (sql.includes("FROM governance_data")) {
        const currentStatus = mockD1.getBoundStatus() || "approved";
        return {
          proposal_data: JSON.stringify({
            id: "proposal-001",
            tenant_id: "tenant-001",
            status: currentStatus, // Returns the dynamically updated status!
            governance_level: "manual",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            originating_entity_id: "account-001",
            originating_entity_type: "account",
            originating_signal: {
              signal_id: "signal-001",
              signal_category: "churn_risk",
              signal_confidence: 0.9,
              signal_severity: "high",
              key_indicators: [{ name: "nps", value: 12, trend: "down" }],
              reasoning: "Account has low NPS.",
            },
            lineage_id: "lineage-001",
            action_type: "create_task",
            action_target: {
              entity_id: "task-001",
              entity_type: "task",
            },
            action_parameters: {
              priority: "high",
              due_date: "2026-06-15",
            },
            action_description: "Escalate Salesforce churn warning to CSM",
            confidence: 0.92,
            reasoning_summary: "High risk account requires immediate intervention.",
            evidence_count: 5,
            ops_priority: "high",
            ops_surface: "queue",
          }),
        };
      }
      if (sql.includes("FROM grow_data") || sql.includes("FROM build_data")) {
        return {
          data: JSON.stringify({
            id: "account-100",
            name: "Acme Corp",
            health_score: 80,
          }),
        };
      }
      return null;
    });
  });

  describe("scoreProposal()", () => {
    it("should score high-quality, high-evidence proposal for auto-approval (>= 0.85)", async () => {
      const proposal = createTestProposal({
        evidence_count: 5,
        confidence: 0.95,
        action_description: "Proactively send onboarding guidelines email to stakeholder",
        reasoning_summary: "High confidence signal derived from platform usage data.",
      });

      // Clear D1 mock first to mock specific queries
      mockD1.firstMock.mockReset();
      mockD1.firstMock.mockResolvedValueOnce({ id: "account-001" }); // Originating entity exists
      mockD1.firstMock.mockResolvedValueOnce({ id: "task-001" }); // Target entity exists
      mockD1.allMock.mockResolvedValueOnce({ results: [] }); // No recent overlapping proposals (highly novel)

      const result = await scoreProposal(mockD1.db, proposal);

      expect(result.score).toBeGreaterThanOrEqual(0.85);
      expect(result.decision).toBe("auto_approved");
      expect(result.breakdown.evidence_quality).toBe(1.0);
      expect(result.breakdown.category_fit).toBe(1.0);
      expect(result.breakdown.novelty).toBe(1.0);
    });

    it("should auto-reject vague proposals with low specificity (< 0.60)", async () => {
      const proposal = createTestProposal({
        evidence_count: 0,
        confidence: 0.4,
        originating_signal: {
          signal_id: "signal-002",
          signal_category: "unknown_category",
          signal_confidence: 0.4,
          signal_severity: "low",
          key_indicators: [],
          reasoning: "Vague warning.",
        },
        action_description: "do something about stuff",
        reasoning_summary: "something is happening somewhere",
      });

      // Clear D1 mock first to mock specific queries
      mockD1.firstMock.mockReset();
      mockD1.firstMock.mockResolvedValueOnce(null);
      mockD1.firstMock.mockResolvedValueOnce(null);
      mockD1.allMock.mockResolvedValueOnce({ results: [] });

      const result = await scoreProposal(mockD1.db, proposal);

      expect(result.score).toBeLessThan(0.6);
      expect(result.decision).toBe("rejected");
      expect(result.reasoning).toContain("Auto-rejected");
    });
  });

  describe("executeAction()", () => {
    it("should execute create_task by inserting to build_data and link_data D1 tables", async () => {
      const proposal = createTestProposal({
        action_type: "create_task",
        action_target: {
          entity_id: "task-100",
          entity_type: "task",
        },
        action_parameters: {
          priority: "urgent",
          doc_type: "Playbook",
        },
      });

      // Mock D1 run execute result
      mockD1.runMock.mockResolvedValue({ success: true });

      const env = { ...mockEnv, D1: mockD1.db };

      await executeAction(env, proposal);

      // Verify D1 prepared queries
      expect(mockD1.prepareMock).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO build_data")
      );
      expect(mockD1.prepareMock).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO link_data")
      );
      expect(mockD1.prepareMock).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE governance_data")
      );
    });

    it("should execute update_entity by merging parameters, updating D1, and invalidating KV", async () => {
      const proposal = createTestProposal({
        action_type: "update_entity",
        action_target: {
          entity_id: "account-100",
          entity_type: "account",
        },
        action_parameters: {
          health_score: 95,
        },
      });

      mockD1.runMock.mockResolvedValue({ success: true });

      const env = { ...mockEnv, D1: mockD1.db };

      await executeAction(env, proposal);

      // Verify UPDATE statement
      expect(mockD1.prepareMock).toHaveBeenCalledWith(expect.stringContaining("UPDATE grow_data"));
      expect(env.CACHE.delete).toHaveBeenCalledWith("entity:account-100");
    });
  });
});
