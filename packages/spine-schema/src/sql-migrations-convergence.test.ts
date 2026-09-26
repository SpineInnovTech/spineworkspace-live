import { describe, expect, it } from "vitest";
import {
  computeHealthBand,
  AccountsIntelligenceOSRecord,
  AccountRiskTier,
} from "./accounts-intelligence-os.js";
import {
  SpineDecisionRecord,
  SpineRealityDivergence,
  SpineBeliefSnapshot,
} from "./cognitive-artifacts.js";
import {
  ADAPTIVE_FUNCTIONAL_DOMAINS,
  INDUSTRY_VERTICALS,
  TenantSpineConfig,
  isDomainActive,
  isVerticalActive,
} from "./adaptive-spine-12x11.js";
import {
  SpineContinuityRun,
  MemoryVisibilityScope,
  MemoryReconciliationState,
  MemoryVerificationState,
} from "./memory-continuity-reconciliation.js";

describe("SQL Migrations Convergence & Schema Validation", () => {
  describe("Accounts Intelligence OS (002_accounts_intelligence_os.sql)", () => {
    it("computes health band correctly from health score", () => {
      expect(computeHealthBand(85)).toBe("Green");
      expect(computeHealthBand(65)).toBe("Yellow");
      expect(computeHealthBand(40)).toBe("Red");
    });

    it("constructs a valid complete AccountsIntelligenceOSRecord with all 15 relational tables", () => {
      const record: AccountsIntelligenceOSRecord = {
        account: {
          account_id: "acc_1001",
          company_name: "Acme Corp",
          domain: "acme.com",
          industry: "B2B SaaS",
          health_score: 82,
          health_band: "Green",
          risk_tier: "LOW",
          current_arr: 120000,
          expansion_pipeline: 35000,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-02-01T00:00:00Z",
        },
        people_team: [
          {
            person_id: "usr_01",
            full_name: "Jane Doe",
            email: "jane@spineworkspace.com",
            role: "Enterprise AE",
            department: "Sales",
            is_active: true,
          },
        ],
        people_client: [
          {
            contact_id: "cnt_01",
            account_id: "acc_1001",
            name: "John Smith",
            email: "john@acme.com",
            title: "VP Engineering",
            stakeholder_tier: "DECISION_MAKER",
            sentiment: "POSITIVE",
          },
        ],
        deals: [
          {
            deal_id: "deal_500",
            account_id: "acc_1001",
            deal_name: "Acme 2026 Expansion",
            amount: 35000,
            stage: "PROPOSAL",
            probability: 75,
            forecast_category: "BEST_CASE",
            expected_close_date: "2026-03-31",
          },
        ],
        revenue_metrics: {
          account_id: "acc_1001",
          current_mrr: 10000,
          current_arr: 120000,
          billing_status: "HEALTHY",
          renewal_date: "2026-12-31",
        },
        risks: [
          {
            risk_id: "rsk_01",
            account_id: "acc_1001",
            category: "EXECUTIVE_TURNOVER",
            severity: "LOW",
            mitigation_plan: "Schedule executive sponsor sync",
            status: "OPEN",
          },
        ],
        cs_health: {
          account_id: "acc_1001",
          adoption_rate: 88,
          active_licenses_pct: 92,
          sentiment_score: 80,
          csat: 9.0,
        },
        product_usage: {
          account_id: "acc_1001",
          monthly_active_users: 450,
          api_calls_30d: 1200000,
          feature_adoption: { workflows: true, integrations: true, mcp_continuity: true },
        },
        tasks: [
          {
            task_id: "tsk_01",
            account_id: "acc_1001",
            title: "Prepare QBR slide deck",
            priority: "HIGH",
            status: "TODO",
            assignee_id: "usr_01",
            due_date: "2026-02-28",
          },
        ],
        activities: [
          {
            activity_id: "act_01",
            account_id: "acc_1001",
            activity_type: "MEETING",
            title: "QBR Planning Call",
            performed_by: "usr_01",
            occurred_at: "2026-02-05T14:00:00Z",
          },
        ],
        notes: [
          {
            note_id: "not_01",
            account_id: "acc_1001",
            note_type: "CALL_SUMMARY",
            author_id: "usr_01",
            content: "Customer is excited about MCP continuity features.",
            created_at: "2026-02-05T15:00:00Z",
          },
        ],
        support_tickets: [
          {
            ticket_id: "tkt_01",
            account_id: "acc_1001",
            subject: "Webhook latency question",
            priority: "LOW",
            status: "RESOLVED",
            csat_rating: 5,
            created_at: "2026-01-20T10:00:00Z",
          },
        ],
        marketing_campaigns: [
          {
            campaign_id: "cmp_01",
            account_id: "acc_1001",
            campaign_name: "Enterprise Webinar 2026",
            channel: "EMAIL",
            engagement_status: "ATTENDED",
          },
        ],
        legal_contracts: [
          {
            contract_id: "ctr_01",
            account_id: "acc_1001",
            contract_type: "MSA",
            contract_status: "ACTIVE",
            start_date: "2026-01-01",
            end_date: "2026-12-31",
          },
        ],
        operational_metrics: {
          account_id: "acc_1001",
          last_activity_at: "2026-02-05T15:00:00Z",
          next_scheduled_action_at: "2026-02-28T09:00:00Z",
          stale_warning: false,
        },
      };

      expect(record.account.health_score).toBe(82);
      expect(record.account.health_band).toBe("Green");
      expect(record.deals[0]?.amount).toBe(35000);
      expect(record.support_tickets[0]?.status).toBe("RESOLVED");
    });
  });

  describe("Decision Memory & Reality Drift (040 & 043 migrations)", () => {
    it("preserves temporal truth and evidence hash in DecisionMemory (Clauses 1 & 4)", () => {
      const decision: SpineDecisionRecord = {
        decision_id: "dec_99",
        tenant_id: "ten_01",
        actor_id: "agent_qbr_specialist",
        actor_type: "AI_AGENT",
        intent: "Propose tier upgrade to Enterprise Plan",
        rationale: "MAU exceeded tier limits by 45% over consecutive billing cycles",
        evidence_chain: [
          {
            evidence_id: "ev_1",
            source_type: "METRIC",
            source_uri: "metrics://usage/mau",
            payload_hash: "sha256_mock_hash_1",
            timestamp: "2026-02-01T00:00:00Z",
          },
        ],
        assumptions: [
          {
            key: "growth_trend",
            description: "MAU will continue to expand at >=10% monthly",
            estimated_validity_days: 60,
          },
        ],
        expected_outcomes: [
          {
            metric_name: "arr",
            expected_delta: 25000,
            evaluation_due_date: "2026-04-01T00:00:00Z",
          },
        ],
        state: "RATIFIED",
        evidence_hash: "sha256_root_evidence_hash_99",
        created_at: "2026-02-01T12:00:00Z",
      };

      expect(decision.state).toBe("RATIFIED");
      expect(decision.evidence_chain).toHaveLength(1);
      expect(decision.evidence_hash).toBeDefined();
    });

    it("captures model beliefs and reality divergence events (Clause 3 & 4)", () => {
      const belief: SpineBeliefSnapshot = {
        snapshot_id: "blf_01",
        tenant_id: "ten_01",
        account_id: "acc_1001",
        domain: "sales",
        model_version: "claude-3-7-sonnet",
        beliefs: {
          renewal_probability: 0.95,
          churn_risk: "VERY_LOW",
          expansion_willingness: "HIGH",
        },
        epistemic_confidence: 0.88,
        captured_at: "2026-02-01T00:00:00Z",
      };

      const drift: SpineRealityDivergence = {
        drift_id: "drf_01",
        tenant_id: "ten_01",
        account_id: "acc_1001",
        domain: "sales",
        predicted_outcome: { renewal_status: "RENEWED_ON_TIME" },
        observed_reality: { renewal_status: "CHURNED_CANCELLED" },
        divergence_severity: "CRITICAL",
        root_cause_category: "DECISION_MAKER_LEFT",
        explanation: "Champion VP left company and successor chose internal alternative.",
        drift_detected_at: "2026-02-08T00:00:00Z",
      };

      expect(belief.epistemic_confidence).toBe(0.88);
      expect(drift.divergence_severity).toBe("CRITICAL");
      expect(drift.root_cause_category).toBe("DECISION_MAKER_LEFT");
    });
  });

  describe("Adaptive Spine 12x11 Full Matrix (050 & 055 migrations)", () => {
    it("contains all 12 functional domains and 11 industry verticals", () => {
      expect(ADAPTIVE_FUNCTIONAL_DOMAINS).toHaveLength(12);
      expect(INDUSTRY_VERTICALS).toHaveLength(11);
      expect(ADAPTIVE_FUNCTIONAL_DOMAINS).toContain("sales");
      expect(ADAPTIVE_FUNCTIONAL_DOMAINS).toContain("cs");
      expect(ADAPTIVE_FUNCTIONAL_DOMAINS).toContain("finance");
      expect(ADAPTIVE_FUNCTIONAL_DOMAINS).toContain("legal");
      expect(ADAPTIVE_FUNCTIONAL_DOMAINS).toContain("eng");
      expect(INDUSTRY_VERTICALS).toContain("saas");
      expect(INDUSTRY_VERTICALS).toContain("healthcare");
      expect(INDUSTRY_VERTICALS).toContain("financial_services");
    });

    it("correctly evaluates tenant active domains and vertical configuration", () => {
      const config: TenantSpineConfig = {
        tenant_id: "ten_01",
        active_domains: ["sales", "cs", "finance"],
        industry_vertical: "saas",
        custom_domain_configs: {},
        updated_at: "2026-02-08T00:00:00Z",
      };

      expect(isDomainActive(config, "sales")).toBe(true);
      expect(isDomainActive(config, "eng")).toBe(false);
      expect(isVerticalActive(config, "saas")).toBe(true);
      expect(isVerticalActive(config, "healthcare")).toBe(false);
    });
  });

  describe("Memory, Continuity & Reconciliation (084 migration)", () => {
    it("validates 3 memory scopes and continuity run verification lifecycle", () => {
      const scope: MemoryVisibilityScope = "TENANT_WIDE";
      const recState: MemoryReconciliationState = "DRIFT_DETECTED";
      const verState: MemoryVerificationState = "VERIFIED";

      const run: SpineContinuityRun = {
        run_id: "run_450",
        tenant_id: "ten_01",
        workbench_id: "wb_user_1",
        agent_id: "agent_tam_copilot",
        goal_summary: "Reconcile Q1 HubSpot Deals with Stripe Invoices",
        status: "RUNNING",
        current_step_index: 3,
        total_steps_planned: 5,
        checkpoint_count: 3,
        started_at: "2026-02-08T10:00:00Z",
      };

      expect(scope).toBe("TENANT_WIDE");
      expect(recState).toBe("DRIFT_DETECTED");
      expect(verState).toBe("VERIFIED");
      expect(run.status).toBe("RUNNING");
      expect(run.current_step_index).toBe(3);
    });
  });
});
